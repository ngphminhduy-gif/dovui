import React, { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_PRESENTATION_STATE,
  DEFAULT_ROUND2_ITEMS,
  DEFAULT_ROUND3_QUESTIONS,
} from '../data/defaultQuizData';
import { PresentationState, Round2Item, Round3Question } from '../types/quiz';
import { loadQuizData } from '../utils/storage';
import {
  clearPlayerHeartbeat,
  createSyncChannel,
  readLivePayloadFromStorage,
  SYNC_STORAGE_STATE_KEY,
  SyncMessage,
  writePlayerHeartbeat,
} from '../utils/syncBridge';
import { PlayerStage } from './PlayerStage';

export const PlayerViewport: React.FC = () => {
  const [presentation, setPresentation] = useState<PresentationState>(() => {
    const cached = readLivePayloadFromStorage();
    return cached?.presentation ?? DEFAULT_PRESENTATION_STATE;
  });
  const [round2, setRound2] = useState<Round2Item[]>(() => {
    const cached = readLivePayloadFromStorage();
    return cached?.round2 ?? loadQuizData().round2 ?? DEFAULT_ROUND2_ITEMS;
  });
  const [round3, setRound3] = useState<Round3Question[]>(() => {
    const cached = readLivePayloadFromStorage();
    return cached?.round3 ?? loadQuizData().round3 ?? DEFAULT_ROUND3_QUESTIONS;
  });
  const [cursorHidden, setCursorHidden] = useState(false);
  const idleTimerRef = useRef<number | null>(null);

  // Sync via BroadcastChannel + localStorage fallback
  useEffect(() => {
    const channel = createSyncChannel();

    const applyPayload = (payload: {
      presentation: PresentationState;
      round2: Round2Item[];
      round3: Round3Question[];
    }) => {
      setPresentation(payload.presentation);
      setRound2(payload.round2);
      setRound3(payload.round3);
    };

    const sendHello = () => {
      const now = Date.now();
      writePlayerHeartbeat(now);
      channel?.postMessage({ type: 'PLAYER_HELLO', timestamp: now } satisfies SyncMessage);
    };

    const sendPing = () => {
      const now = Date.now();
      writePlayerHeartbeat(now);
      channel?.postMessage({ type: 'PLAYER_PING', timestamp: now } satisfies SyncMessage);
    };

    if (channel) {
      channel.onmessage = (event: MessageEvent<SyncMessage>) => {
        const msg = event.data;
        if (!msg) return;
        if (msg.type === 'STATE_UPDATE') {
          applyPayload(msg.payload);
        } else if (msg.type === 'OPERATOR_PING') {
          sendPing();
        }
      };
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === SYNC_STORAGE_STATE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed?.presentation && Array.isArray(parsed.round2) && Array.isArray(parsed.round3)) {
            applyPayload(parsed);
          }
        } catch {
          // Ignore malformed JSON
        }
      }
    };
    window.addEventListener('storage', onStorage);

    // Announce presence & request current state on open/reload
    sendHello();
    channel?.postMessage({ type: 'REQUEST_STATE' } satisfies SyncMessage);

    const heartbeatInterval = window.setInterval(sendPing, 2000);

    const onUnload = () => {
      clearPlayerHeartbeat();
      channel?.postMessage({ type: 'PLAYER_BYE' } satisfies SyncMessage);
    };
    window.addEventListener('beforeunload', onUnload);

    return () => {
      window.clearInterval(heartbeatInterval);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('beforeunload', onUnload);
      clearPlayerHeartbeat();
      channel?.postMessage({ type: 'PLAYER_BYE' } satisfies SyncMessage);
      channel?.close();
    };
  }, []);

  // Auto-hide cursor when mouse stops moving
  useEffect(() => {
    const resetIdleTimer = () => {
      setCursorHidden(false);
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      idleTimerRef.current = window.setTimeout(() => {
        setCursorHidden(true);
      }, 2000);
    };

    resetIdleTimer();
    window.addEventListener('mousemove', resetIdleTimer);
    window.addEventListener('mousedown', resetIdleTimer);
    return () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      window.removeEventListener('mousemove', resetIdleTimer);
      window.removeEventListener('mousedown', resetIdleTimer);
    };
  }, []);

  const handleRequestFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  };

  return (
    <div
      onClick={handleRequestFullscreen}
      data-player-screen="true"
      className={`h-screen w-screen overflow-hidden ${cursorHidden ? 'cursor-none' : 'cursor-default'}`}
    >
      <PlayerStage
        presentation={presentation}
        round2={round2}
        round3={round3}
        isPreview={false}
      />
    </div>
  );
};
