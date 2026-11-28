import React from 'react';
import { EyeOff, Sparkles } from 'lucide-react';
import { PresentationState, Round2Item, Round3Question } from '../types/quiz';
import { PlayerMiniPreview } from './PlayerMiniPreview';

interface OperatorRound3Props {
  round2: Round2Item[];
  round3: Round3Question[];
  presentation: PresentationState;
  playerConnected: boolean;
  onSelectIndex: (index: number) => void;
  onSetRevealStep: (step: 0 | 1 | 2) => void;
}

export const OperatorRound3: React.FC<OperatorRound3Props> = ({
  round2,
  round3,
  presentation,
  playerConnected,
  onSelectIndex,
  onSetRevealStep,
}) => {
  const safeIndex = Math.max(0, Math.min(round3.length - 1, presentation.round3Index));
  const currentQ = round3[safeIndex] ?? null;

  if (!currentQ) {
    return (
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-center justify-center p-6">
        <div className="cartoon-card rounded-3xl bg-white p-8 text-center">
          <p className="text-xl font-extrabold text-slate-700">
            Chưa có câu hỏi nào trong Vòng 3. Vào menu ⚙️ &rarr; Chỉnh sửa câu hỏi để thêm.
          </p>
        </div>
      </main>
    );
  }

  const step = presentation.round3RevealStep;
  const isOld = currentQ.testament === 'Cựu Ước';

  return (
    <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-3 sm:px-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left/Center: Operator Question Card & Controls */}
        <section className="flex flex-col justify-between gap-4 lg:col-span-8">
          <div className="cartoon-card rounded-3xl bg-white/95 p-5">
            {/* Header + Compact Quick Jump */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <span className="rounded-2xl border-2 border-slate-900 bg-amber-300 px-4 py-1 font-display text-xl font-extrabold text-slate-900">
                  Câu {safeIndex + 1}/{round3.length}
                </span>
                <h1 className="font-display text-2xl font-extrabold text-slate-900">
                  Vòng 3: Nhìn Hình Đoán Sự Kiện
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-1.5" aria-label="Chọn nhanh câu hỏi">
                {round3.map((q, idx) => {
                  const active = idx === safeIndex;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => onSelectIndex(idx)}
                      aria-label={`Chuyển đến câu ${idx + 1}`}
                      aria-current={active ? 'step' : undefined}
                      className={`h-8 w-8 cursor-pointer rounded-full border-2 text-xs font-black transition-all ${
                        active
                          ? 'border-slate-900 bg-sky-600 text-white'
                          : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-slate-900 hover:bg-amber-100'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Thumbnail + Operator Cheat Sheet (Always visible to Operator) */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-slate-900 bg-slate-50">
                  {currentQ.image ? (
                    <img
                      src={currentQ.image}
                      alt={`Thu nhỏ câu ${safeIndex + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="p-4 text-center text-sm font-bold text-slate-500">
                      🖼️ Chưa có hình
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3 sm:col-span-7">
                <div className="space-y-3">
                  <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-3.5">
                    <div className="mb-1 text-xs font-black uppercase tracking-wide text-amber-800">
                      Đáp án dành cho Quản trò (chỉ bạn thấy trước)
                    </div>
                    <div className="font-display text-2xl font-extrabold text-slate-900">
                      {currentQ.answer}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm font-extrabold">
                      {currentQ.reference && (
                        <span className="rounded-lg bg-white px-2.5 py-1 text-sky-800 border border-slate-200">
                          📖 {currentQ.reference}
                        </span>
                      )}
                      <span
                        className={`rounded-lg px-2.5 py-1 border ${
                          isOld
                            ? 'border-amber-400 bg-amber-200 text-amber-950'
                            : 'border-sky-600 bg-sky-600 text-white'
                        }`}
                      >
                        {isOld ? '📜 Cựu Ước' : '✝️ Tân Ước'}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="mb-1 text-xs font-black uppercase tracking-wide text-slate-500">
                      Gợi ý chữ (hiện trên TV)
                    </div>
                    <p className="text-sm font-bold text-slate-800">
                      {currentQ.hint ? currentQ.hint : 'Không có gợi ý chữ'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Operator Controls: Prev / 2-Step Reveal / Hide / Next */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onSelectIndex(safeIndex - 1)}
                disabled={safeIndex === 0}
                className="cartoon-btn cursor-pointer rounded-2xl bg-white px-5 py-3 text-base font-extrabold text-slate-900 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
              >
                ◀ Câu trước
              </button>

              <button
                type="button"
                onClick={() => onSelectIndex(safeIndex + 1)}
                disabled={safeIndex >= round3.length - 1}
                className="cartoon-btn cursor-pointer rounded-2xl bg-white px-5 py-3 text-base font-extrabold text-slate-900 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
              >
                Câu sau ▶
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onSetRevealStep(1)}
                disabled={step >= 1}
                className={`cartoon-btn cursor-pointer rounded-2xl px-5 py-3 text-base font-black whitespace-nowrap ${
                  step >= 1
                    ? 'bg-emerald-200 text-emerald-950 opacity-75 cursor-default'
                    : 'bg-emerald-500 text-white hover:bg-emerald-600'
                }`}
              >
                {step >= 1 ? '✓ Đã hiện sự kiện' : '1. Hiện sự kiện'}
              </button>

              <button
                type="button"
                onClick={() => onSetRevealStep(2)}
                disabled={step >= 2}
                className={`cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-2xl px-5 py-3 text-base font-black whitespace-nowrap ${
                  step >= 2
                    ? 'bg-amber-200 text-amber-950 opacity-75 cursor-default'
                    : 'bg-sky-600 text-white hover:bg-sky-700'
                }`}
              >
                <Sparkles className="h-4 w-4" />
                <span>{step >= 2 ? '✓ Đã hiện Cựu/Tân Ước' : '2. Hiện Cựu Ước/Tân Ước'}</span>
              </button>

              {step > 0 && (
                <button
                  type="button"
                  onClick={() => onSetRevealStep(0)}
                  className="cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-2xl bg-amber-300 px-4 py-3 text-base font-extrabold text-slate-900 whitespace-nowrap"
                >
                  <EyeOff className="h-4 w-4" />
                  <span>Ẩn đáp án</span>
                </button>
              )}
            </div>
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
