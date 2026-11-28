import React from 'react';
import { Check, Eye, EyeOff } from 'lucide-react';
import { ORB_PALETTES } from '../data/defaultQuizData';
import { PresentationState, Round2Item, Round3Question } from '../types/quiz';
import { PlayerMiniPreview } from './PlayerMiniPreview';

interface OperatorRound2Props {
  round2: Round2Item[];
  round3: Round3Question[];
  presentation: PresentationState;
  playerConnected: boolean;
  onSelectIndex: (index: number) => void;
  onToggleAnswer: (answerIndex: number) => void;
  onToggleAllAnswers: () => void;
}

export const OperatorRound2: React.FC<OperatorRound2Props> = ({
  round2,
  round3,
  presentation,
  playerConnected,
  onSelectIndex,
  onToggleAnswer,
  onToggleAllAnswers,
}) => {
  const safeIndex = Math.max(0, Math.min(round2.length - 1, presentation.round2Index));
  const currentItem = round2[safeIndex] ?? null;

  if (!currentItem) {
    return (
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-center justify-center p-6">
        <div className="cartoon-card rounded-3xl bg-white p-8 text-center">
          <p className="text-xl font-extrabold text-slate-700">
            Chưa có số nào trong Vòng 2. Vào menu ⚙️ &rarr; Chỉnh sửa câu hỏi để thêm.
          </p>
        </div>
      </main>
    );
  }

  const totalAnswers = currentItem.answers.length;
  const allRevealed =
    totalAnswers > 0 &&
    currentItem.answers.every((_, idx) => presentation.round2RevealedIndices.includes(idx));
  const palette = ORB_PALETTES[safeIndex % ORB_PALETTES.length];

  return (
    <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-3 sm:px-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Sidebar: Numbers List */}
        <aside
          aria-label="Danh sách các số Vòng 2"
          className="cartoon-card rounded-3xl bg-white/95 p-3 lg:col-span-2"
        >
          <div className="mb-2.5 text-center font-display text-base font-extrabold text-slate-800">
            Chọn nhanh số
          </div>
          <div className="grid grid-cols-5 gap-2 lg:grid-cols-2">
            {round2.map((item, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  aria-current={active ? 'step' : undefined}
                  aria-label={`Chuyển sang số ${item.number}`}
                  className={`cursor-pointer rounded-2xl border-2 px-2 py-2.5 font-display text-xl font-extrabold transition-all ${
                    active
                      ? 'border-slate-900 bg-sky-600 text-white shadow-[0_3px_0_#1e293b]'
                      : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-slate-900 hover:bg-amber-100'
                  }`}
                >
                  {item.number}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Center: Current Number & Toggleable Answer Rows */}
        <section className="flex flex-col justify-between gap-3.5 lg:col-span-6">
          <div className="cartoon-card flex flex-col rounded-3xl bg-white/95 p-4">
            <div className="mb-3 flex items-center justify-between gap-3 border-b-2 border-slate-100 pb-2.5">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl border-3 border-slate-900 bg-gradient-to-br font-display text-2xl font-extrabold ${palette.bg} ${palette.text}`}
                >
                  {currentItem.number}
                </span>
                <div>
                  <h1 className="font-display text-2xl font-extrabold text-slate-900">
                    Slide Số {currentItem.number}
                  </h1>
                  <p className="text-xs font-bold text-slate-600 sm:text-sm">
                    Bấm vào từng dòng để chiếu hoặc ẩn trên màn hình TV
                  </p>
                </div>
              </div>

              <span className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-black text-slate-700 whitespace-nowrap">
                Đã chiếu {presentation.round2RevealedIndices.length}/{totalAnswers}
              </span>
            </div>

            {/* Answers List */}
            <div className="max-h-[calc(100vh-280px)] min-h-[240px] space-y-2 overflow-y-auto pr-1">
              {totalAnswers === 0 ? (
                <p className="py-8 text-center text-base font-bold text-slate-500">
                  Số này chưa có đáp án nào.
                </p>
              ) : (
                currentItem.answers.map((ans, idx) => {
                  const isShown = presentation.round2RevealedIndices.includes(idx);
                  return (
                    <button
                      key={`${currentItem.id}-op-${idx}`}
                      type="button"
                      onClick={() => onToggleAnswer(idx)}
                      aria-pressed={isShown}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-left transition-all ${
                        isShown
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-950 shadow-sm'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border-2 text-xs font-black ${
                            isShown
                              ? 'border-emerald-700 bg-emerald-500 text-white'
                              : 'border-slate-300 bg-slate-100 text-slate-700'
                          }`}
                        >
                          {isShown ? <Check className="h-4 w-4 stroke-[3]" /> : idx + 1}
                        </span>
                        <span className="text-sm font-bold leading-snug sm:text-[15px]">{ans}</span>
                      </div>

                      <span
                        className={`shrink-0 rounded-xl border px-2.5 py-1 text-xs font-extrabold whitespace-nowrap ${
                          isShown
                            ? 'border-emerald-600 bg-emerald-500 text-white'
                            : 'border-slate-300 bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isShown ? '✓ Đang chiếu' : 'Chiếu'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* 3 Large Navigation & Reveal-All Controls */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => onSelectIndex(safeIndex - 1)}
              disabled={safeIndex === 0}
              className="cartoon-btn cursor-pointer rounded-2xl bg-white px-4 py-3.5 text-lg font-extrabold text-slate-900 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
            >
              ◀ Số trước
            </button>

            <button
              type="button"
              onClick={onToggleAllAnswers}
              disabled={totalAnswers === 0}
              className={`cartoon-btn flex cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-lg font-black whitespace-nowrap ${
                allRevealed
                  ? 'bg-amber-300 text-slate-900'
                  : 'bg-emerald-500 text-white hover:bg-emerald-600'
              }`}
            >
              {allRevealed ? (
                <>
                  <EyeOff className="h-5 w-5" />
                  <span>Ẩn tất cả</span>
                </>
              ) : (
                <>
                  <Eye className="h-5 w-5" />
                  <span>Hiện tất cả đáp án</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onSelectIndex(safeIndex + 1)}
              disabled={safeIndex >= round2.length - 1}
              className="cartoon-btn cursor-pointer rounded-2xl bg-white px-4 py-3.5 text-lg font-extrabold text-slate-900 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
            >
              Số sau ▶
            </button>
          </div>
        </section>

        {/* Right: Mini Player Preview */}
        <div className="lg:col-span-4">
          <PlayerMiniPreview
            presentation={presentation}
            round2={round2}
            round3={round3}
            connected={playerConnected}
          />
        </div>
      </div>
    </main>
  );
};
