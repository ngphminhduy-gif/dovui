import { useCallback, useEffect, useRef, useState } from 'react';
import { CartoonBackdrop } from './components/CartoonBackdrop';
import { EditorPanel } from './components/EditorPanel';
import { HomeMenu } from './components/HomeMenu';
import { OperatorHeader } from './components/OperatorHeader';
import { OperatorRound2 } from './components/OperatorRound2';
import { OperatorRound3 } from './components/OperatorRound3';
import { PlayerViewport } from './components/PlayerViewport';
import {
  DEFAULT_PRESENTATION_STATE,
  DEFAULT_ROUND2_ITEMS,
  DEFAULT_ROUND3_QUESTIONS,
} from './data/defaultQuizData';
import {
  OperatorView,
  PresentationState,
  Round2Item,
  Round3Question,
  SyncPayload,
} from './types/quiz';
import {
  clampPresentationState,
  nextPresentationStep,
  revealAllRound2Answers,
  sortRound2Items,
  toggleRound2AnswerIndex,
  validateAndNormalizeBackup,
} from './utils/quizLogic';
import { downloadBackupJson, loadQuizData, saveQuizData } from './utils/storage';
import {
  createSyncChannel,
  isRunningInIframe,
  SYNC_STORAGE_HEARTBEAT_KEY,
  SyncMessage,
  writeLivePayloadToStorage,
} from './utils/syncBridge';

function isPlayerModeUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('mode') === 'player';
}

function OperatorApp() {
  const [view, setView] = useState<OperatorView>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'round2';
    }
    return 'menu';
  });

  const [round2, setRound2] = useState<Round2Item[]>(() => loadQuizData().round2);
  const [round3, setRound3] = useState<Round3Question[]>(() => loadQuizData().round3);

  const [presentation, setPresentation] = useState<PresentationState>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return { ...DEFAULT_PRESENTATION_STATE, activeRound: 'round2' };
      }
    }
    return DEFAULT_PRESENTATION_STATE;
  });

  const [playerConnected, setPlayerConnected] = useState(false);
  const [headerNotice, setHeaderNotice] = useState<string | null>(null);
  const lastHeartbeatRef = useRef<number>(0);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const inIframe = isRunningInIframe();

  // Keep latest state in a ref for responding to REQUEST_STATE
  const latestPayloadRef = useRef<SyncPayload>({
    presentation,
    round2,
    round3,
    updatedAt: Date.now(),
  });

  useEffect(() => {
    document.body.dataset.state = view;
  }, [view]);

  // Persist quiz questions & answers
  useEffect(() => {
    saveQuizData(round2, round3);
    setPresentation((prev) => clampPresentationState(prev, round2.length, round3.length));
  }, [round2, round3]);

  // Broadcast state whenever presentation or quiz data changes
  useEffect(() => {
    const payload: SyncPayload = {
      presentation,
      round2,
      round3,
      updatedAt: Date.now(),
    };
    latestPayloadRef.current = payload;
    writeLivePayloadToStorage(payload);
    channelRef.current?.postMessage({
      type: 'STATE_UPDATE',
      payload,
    } satisfies SyncMessage);
  }, [presentation, round2, round3]);

  // Setup BroadcastChannel + storage heartbeat listener for Player status
  useEffect(() => {
    const channel = createSyncChannel();
    channelRef.current = channel;

    const markConnected = (ts: number) => {
      lastHeartbeatRef.current = ts;
      setPlayerConnected(true);
    };

    if (channel) {
      channel.onmessage = (event: MessageEvent<SyncMessage>) => {
        const msg = event.data;
        if (!msg) return;
        if (msg.type === 'REQUEST_STATE') {
          channel.postMessage({
            type: 'STATE_UPDATE',
            payload: latestPayloadRef.current,
          } satisfies SyncMessage);
        } else if (msg.type === 'PLAYER_HELLO' || msg.type === 'PLAYER_PING') {
          markConnected(msg.timestamp || Date.now());
          if (msg.type === 'PLAYER_HELLO') {
            channel.postMessage({
              type: 'STATE_UPDATE',
              payload: latestPayloadRef.current,
            } satisfies SyncMessage);
          }
        } else if (msg.type === 'PLAYER_BYE') {
          lastHeartbeatRef.current = 0;
          setPlayerConnected(false);
        }
      };

      // Ask if an existing player window is already open
      channel.postMessage({ type: 'OPERATOR_PING' } satisfies SyncMessage);
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === SYNC_STORAGE_HEARTBEAT_KEY) {
        if (e.newValue) {
          markConnected(Number(e.newValue) || Date.now());
        } else {
          lastHeartbeatRef.current = 0;
          setPlayerConnected(false);
        }
      }
    };
    window.addEventListener('storage', onStorage);

    const checkInterval = window.setInterval(() => {
      if (lastHeartbeatRef.current > 0 && Date.now() - lastHeartbeatRef.current > 5000) {
        setPlayerConnected(false);
      }
    }, 1500);

    return () => {
      window.clearInterval(checkInterval);
      window.removeEventListener('storage', onStorage);
      channel?.close();
      channelRef.current = null;
    };
  }, []);

  const handleNavigate = useCallback((nextView: OperatorView) => {
    setView(nextView);
    if (nextView === 'menu') {
      setPresentation((prev) => ({ ...prev, activeRound: 'idle' }));
    } else if (nextView === 'round1') {
      setPresentation((prev) => ({ ...prev, activeRound: 'round1' }));
    } else if (nextView === 'round2') {
      setPresentation((prev) => ({ ...prev, activeRound: 'round2' }));
    } else if (nextView === 'round3') {
      setPresentation((prev) => ({ ...prev, activeRound: 'round3' }));
    }
  }, []);

  const handleOpenPlayerWindow = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('mode', 'player');
    url.searchParams.delete('autostart');
    window.open(url.toString(), 'bible_quiz_player_tv', 'noopener=no');
  }, []);

  const handleSelectRound2Index = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(round2.length - 1, index));
      setPresentation((prev) => ({
        ...prev,
        activeRound: 'round2',
        round2Index: clamped,
        round2RevealedIndices: [],
      }));
    },
    [round2.length]
  );

  const handleToggleRound2Answer = useCallback((answerIdx: number) => {
    setPresentation((prev) => ({
      ...prev,
      round2RevealedIndices: toggleRound2AnswerIndex(prev.round2RevealedIndices, answerIdx),
    }));
  }, []);

  const handleToggleAllRound2Answers = useCallback(() => {
    setPresentation((prev) => {
      const item = round2[prev.round2Index];
      if (!item) return prev;
      const allShown =
        item.answers.length > 0 &&
        item.answers.every((_, idx) => prev.round2RevealedIndices.includes(idx));
      return {
        ...prev,
        round2RevealedIndices: allShown ? [] : revealAllRound2Answers(item.answers.length),
      };
    });
  }, [round2]);

  const handleSelectRound3Index = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(round3.length - 1, index));
      setPresentation((prev) => ({
        ...prev,
        activeRound: 'round3',
        round3Index: clamped,
        round3RevealStep: 0,
      }));
    },
    [round3.length]
  );

  const handleSetRound3RevealStep = useCallback((step: 0 | 1 | 2) => {
    setPresentation((prev) => ({
      ...prev,
      round3RevealStep: step,
    }));
  }, []);

  // Global Operator Keyboard Shortcuts: ArrowLeft / ArrowRight, Space, Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        handleNavigate('menu');
        return;
      }

      if (view === 'round2') {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handleSelectRound2Index(presentation.round2Index - 1);
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleSelectRound2Index(presentation.round2Index + 1);
          return;
        }
        if (e.key === ' ') {
          e.preventDefault();
          const currentR2 = round2[presentation.round2Index];
          setPresentation((prev) =>
            nextPresentationStep(prev, currentR2?.answers.length ?? 0)
          );
          return;
        }
      }

      if (view === 'round3') {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handleSelectRound3Index(presentation.round3Index - 1);
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleSelectRound3Index(presentation.round3Index + 1);
          return;
        }
        if (e.key === ' ') {
          e.preventDefault();
          setPresentation((prev) => nextPresentationStep(prev, 0));
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    view,
    presentation.round2Index,
    presentation.round3Index,
    round2,
    handleNavigate,
    handleSelectRound2Index,
    handleSelectRound3Index,
  ]);

  const handleImportBackup = (data: { round2: Round2Item[]; round3: Round3Question[] }) => {
    setRound2(sortRound2Items(data.round2));
    setRound3(data.round3);
    setPresentation(DEFAULT_PRESENTATION_STATE);
  };

  const handleResetDefaults = () => {
    setRound2(sortRound2Items(DEFAULT_ROUND2_ITEMS));
    setRound3(DEFAULT_ROUND3_QUESTIONS);
    setPresentation(DEFAULT_PRESENTATION_STATE);
  };

  const handleExportJson = () => {
    downloadBackupJson({ version: 1, round2, round3 });
    setHeaderNotice('Đã xuất tệp sao lưu JSON.');
    window.setTimeout(() => setHeaderNotice(null), 3000);
  };

  const handleImportJsonFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const result = validateAndNormalizeBackup(parsed);
      if (result.error || !result.data) {
        setHeaderNotice(result.error ?? 'Tệp JSON không hợp lệ.');
      } else {
        handleImportBackup({ round2: result.data.round2, round3: result.data.round3 });
        setHeaderNotice('Đã nhập dữ liệu từ tệp JSON thành công.');
      }
    } catch {
      setHeaderNotice('Không thể đọc tệp JSON.');
    }
    window.setTimeout(() => setHeaderNotice(null), 3500);
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <CartoonBackdrop />

      <OperatorHeader
        currentView={view}
        onNavigate={handleNavigate}
        playerConnected={playerConnected}
        onOpenPlayerWindow={handleOpenPlayerWindow}
        onExportJson={handleExportJson}
        onImportJsonFile={handleImportJsonFile}
        inIframe={inIframe}
      />

      {headerNotice && (
        <div
          role="status"
          className="mx-auto mb-2 rounded-xl border-2 border-emerald-600 bg-emerald-50 px-4 py-1.5 text-sm font-extrabold text-emerald-900"
        >
          {headerNotice}
        </div>
      )}

      {(view === 'menu' || view === 'round1') && (
        <HomeMenu
          onSelectView={handleNavigate}
          round2Count={round2.length}
          round3Count={round3.length}
          presentation={presentation}
          round2={round2}
          round3={round3}
          playerConnected={playerConnected}
        />
      )}

      {view === 'round2' && (
        <OperatorRound2
          round2={round2}
          round3={round3}
          presentation={presentation}
          playerConnected={playerConnected}
          onSelectIndex={handleSelectRound2Index}
          onToggleAnswer={handleToggleRound2Answer}
          onToggleAllAnswers={handleToggleAllRound2Answers}
        />
      )}

      {view === 'round3' && (
        <OperatorRound3
          round2={round2}
          round3={round3}
          presentation={presentation}
          playerConnected={playerConnected}
          onSelectIndex={handleSelectRound3Index}
          onSetRevealStep={handleSetRound3RevealStep}
        />
      )}

      {view === 'editor' && (
        <EditorPanel
          round2={round2}
          round3={round3}
          onChangeRound2={setRound2}
          onChangeRound3={setRound3}
          onImportBackup={handleImportBackup}
          onResetDefaults={handleResetDefaults}
        />
      )}
    </div>
  );
}

export default function App() {
  if (isPlayerModeUrl()) {
    return <PlayerViewport />;
  }
  return <OperatorApp />;
}
