import React, { useEffect, useRef, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { ORB_PALETTES } from '../data/defaultQuizData';
import { PresentationState, Round2Item, Round3Question } from '../types/quiz';
import { triggerConfettiBurst } from '../utils/confetti';
import { CartoonBackdrop } from './CartoonBackdrop';

interface PlayerStageProps {
  presentation: PresentationState;
  round2: Round2Item[];
  round3: Round3Question[];
  isPreview?: boolean;
}

export const PlayerStage: React.FC<PlayerStageProps> = ({
  presentation,
  round2,
  round3,
  isPreview = false,
}) => {
  const [brokenImageIds, setBrokenImageIds] = useState<Record<string, boolean>>({});
  const prevRevealedCountRef = useRef(0);
  const prevR3StepRef = useRef(0);
  const prevR2IndexRef = useRef(presentation.round2Index);
  const prevR3IndexRef = useRef(presentation.round3Index);

  // Fire light confetti only on the real Player screen when answers are revealed
  useEffect(() => {
    if (isPreview) return;

    if (presentation.activeRound === 'round2') {
      const sameSlide = prevR2IndexRef.current === presentation.round2Index;
      const nextCount = presentation.round2RevealedIndices.length;
      if (sameSlide && nextCount > prevRevealedCountRef.current) {
        triggerConfettiBurst('soft');
      }
      prevR2IndexRef.current = presentation.round2Index;
      prevRevealedCountRef.current = nextCount;
    } else {
      prevRevealedCountRef.current = 0;
    }
  }, [
    isPreview,
    presentation.activeRound,
    presentation.round2Index,
    presentation.round2RevealedIndices,
  ]);

  useEffect(() => {
    if (isPreview) return;

    if (presentation.activeRound === 'round3') {
      const sameQuestion = prevR3IndexRef.current === presentation.round3Index;
      if (sameQuestion && presentation.round3RevealStep > prevR3StepRef.current) {
        triggerConfettiBurst(presentation.round3RevealStep === 2 ? 'celebration' : 'soft');
      }
      prevR3IndexRef.current = presentation.round3Index;
      prevR3StepRef.current = presentation.round3RevealStep;
    } else {
      prevR3StepRef.current = 0;
    }
  }, [
    isPreview,
    presentation.activeRound,
    presentation.round3Index,
    presentation.round3RevealStep,
  ]);

  return (
    <div
      className={`relative flex h-full w-full flex-col overflow-hidden select-none ${
        isPreview ? 'pointer-events-none' : ''
      }`}
    >
      {/* Background: scoped inside stage when previewing, fixed when full player */}
      {isPreview ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-b from-sky-200 via-sky-50 to-amber-50"
        />
      ) : (
        <CartoonBackdrop />
      )}

      {/* IDLE / WAITING SCREEN */}
      {presentation.activeRound === 'idle' && (
        <div className="animate-pop-zoom relative z-10 flex flex-1 flex-col items-center justify-center px-10 text-center">
          <div className="mb-7 flex h-28 w-28 items-center justify-center rounded-[2rem] border-4 border-slate-900 bg-amber-300 text-slate-900 shadow-[0_8px_0_#1e293b]">
            <BookOpen className="h-14 w-14 stroke-[2.4]" />
          </div>
          <div className="mb-4 rounded-2xl border-3 border-slate-900 bg-white px-6 py-2 font-display text-2xl font-extrabold text-sky-700 shadow-sm">
            Ban Thiếu Niên Tin Lành
          </div>
          <h1 className="font-display text-7xl font-extrabold tracking-tight text-slate-900 drop-shadow-[0_5px_0_rgba(255,255,255,0.95)] xl:text-8xl">
            ĐỐ VUI KINH THÁNH
          </h1>
        </div>
      )}

      {/* ROUND 1 SCREEN */}
      {presentation.activeRound === 'round1' && (
        <div className="animate-pop-zoom relative z-10 flex flex-1 flex-col items-center justify-center px-12 text-center">
          <div className="cartoon-card max-w-4xl rounded-[2.5rem] bg-white/95 px-12 py-12">
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl border-4 border-slate-900 bg-amber-300 text-slate-900">
              <BookOpen className="h-12 w-12" />
            </div>
            <h1 className="font-display text-5xl font-extrabold text-sky-700 xl:text-6xl">
              VÒNG 1: KHỞI ĐỘNG
            </h1>
            <p className="mt-5 font-display text-4xl font-extrabold leading-snug text-slate-900 xl:text-5xl">
              Đố về mục lục Kinh Thánh
            </p>
          </div>
        </div>
      )}

      {/* ROUND 2: EACH SLIDE ONE NUMBER */}
      {presentation.activeRound === 'round2' && (() => {
        const safeIdx = Math.max(0, Math.min(round2.length - 1, presentation.round2Index));
        const item = round2[safeIdx];
        if (!item) {
          return (
            <div className="relative z-10 flex flex-1 items-center justify-center">
              <p className="font-display text-4xl font-extrabold text-slate-700">
                Chưa có dữ liệu Vòng 2
              </p>
            </div>
          );
        }

        const palette = ORB_PALETTES[safeIdx % ORB_PALETTES.length];
        const revealedSorted = [...presentation.round2RevealedIndices]
          .filter((idx) => idx >= 0 && idx < item.answers.length)
          .sort((a, b) => a - b);

        const totalAnswers = item.answers.length;
        const isDense = totalAnswers > 3 || revealedSorted.length > 3;
        const isVeryDense = revealedSorted.length >= 7 || (totalAnswers >= 7 && revealedSorted.length > 4);
        const hasRevealed = revealedSorted.length > 0;

        return (
          <div
            key={item.id}
            className={`animate-pop-zoom relative z-10 flex flex-1 flex-col justify-between px-10 ${
              isVeryDense ? 'py-5' : 'py-7'
            }`}
          >
            {/* Header Zone: Single Giant Number + Prompt */}
            <div
              className={`flex items-center justify-center gap-6 transition-all duration-300 ${
                hasRevealed
                  ? isVeryDense
                    ? 'pt-0 pb-2.5'
                    : 'pt-1 pb-4'
                  : 'my-auto flex-col text-center gap-6'
              }`}
            >
              <div
                className={`relative flex shrink-0 items-center justify-center rounded-full border-4 border-slate-900 bg-gradient-to-br shadow-[0_10px_0_#1e293b] ${
                  palette.bg
                } ${
                  hasRevealed ? (isVeryDense ? 'h-24 w-24' : 'h-28 w-28') : 'h-60 w-60'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-7 h-6 w-14 -rotate-12 rounded-full bg-white/45"
                />
                <span
                  className={`font-display font-extrabold drop-shadow-sm ${palette.text} ${
                    hasRevealed ? (isVeryDense ? 'text-5xl' : 'text-6xl') : 'text-[118px]'
                  }`}
                >
                  {item.number}
                </span>
              </div>

              <div className={hasRevealed ? 'text-left' : 'text-center'}>
                <div className="mb-0.5 text-lg font-black uppercase tracking-wide text-sky-700">
                  Vòng 2 · Con Số Bí Ẩn
                </div>
                <h1
                  className={`font-display font-extrabold leading-tight text-slate-900 ${
                    hasRevealed ? (isVeryDense ? 'text-4xl' : 'text-5xl') : 'text-6xl'
                  }`}
                >
                  Con số này trong Kinh Thánh là gì?
                </h1>
              </div>
            </div>

            {/* Revealed Answers Zone (Only visible answers, zero scrolling) */}
            {hasRevealed && (
              <div
                className={`my-auto w-full ${
                  isDense
                    ? isVeryDense
                      ? 'grid grid-cols-2 gap-2.5'
                      : 'grid grid-cols-2 gap-3.5'
                    : 'mx-auto flex max-w-5xl flex-col gap-4'
                }`}
              >
                {revealedSorted.map((ansIdx, orderIdx) => (
                  <div
                    key={`${item.id}-rev-${ansIdx}`}
                    className={`cartoon-card animate-slide-up-fade flex items-center gap-3.5 rounded-2xl bg-white ${
                      isVeryDense ? 'px-4 py-2.5' : 'px-6 py-4 rounded-3xl'
                    }`}
                  >
                    <span
                      className={`flex shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 bg-amber-300 font-display font-extrabold text-slate-900 ${
                        isVeryDense ? 'h-9 w-9 text-lg' : 'h-12 w-12 rounded-2xl text-2xl'
                      }`}
                    >
                      {orderIdx + 1}
                    </span>
                    <p
                      className={`font-extrabold leading-snug text-slate-900 ${
                        isVeryDense
                          ? 'text-[20px]'
                          : isDense
                          ? 'text-[25px]'
                          : 'text-4xl'
                      }`}
                    >
                      {item.answers[ansIdx]}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* ROUND 3: PICTURE QUIZ */}
      {presentation.activeRound === 'round3' && (() => {
        const safeIdx = Math.max(0, Math.min(round3.length - 1, presentation.round3Index));
        const q = round3[safeIdx];
        if (!q) {
          return (
            <div className="relative z-10 flex flex-1 items-center justify-center">
              <p className="font-display text-4xl font-extrabold text-slate-700">
                Chưa có dữ liệu Vòng 3
              </p>
            </div>
          );
        }

        const hasImage = Boolean(q.image?.trim()) && !brokenImageIds[q.id];
        const hasHint = Boolean(q.hint?.trim());
        const showEvent = presentation.round3RevealStep >= 1;
        const showTestament = presentation.round3RevealStep >= 2;
        const isOld = q.testament === 'Cựu Ước';

        return (
          <div
            key={q.id}
            className="animate-pop-zoom relative z-10 flex flex-1 flex-col justify-between px-10 py-6"
          >
            {/* Top Counter */}
            <div className="flex items-center justify-between">
              <span className="cartoon-card rounded-2xl bg-amber-300 px-6 py-2 font-display text-3xl font-extrabold text-slate-900">
                Câu {safeIdx + 1}/{round3.length}
              </span>
              <span className="font-display text-2xl font-extrabold text-sky-800">
                Nhìn Hình Đoán Sự Kiện
              </span>
            </div>

            {/* Center Visual & 2-Step Reveal */}
            <div className="my-auto flex flex-col items-center justify-center gap-4">
              <div
                className={`grid w-full items-center gap-7 ${
                  showEvent ? 'grid-cols-12' : 'grid-cols-1'
                }`}
              >
                <div className={showEvent ? 'col-span-6 flex justify-center' : 'flex justify-center'}>
                  <div className="cartoon-card overflow-hidden rounded-[2rem] bg-amber-100 p-3">
                    <div
                      className={`flex items-center justify-center overflow-hidden rounded-2xl border-2 border-slate-900 bg-white ${
                        showEvent ? 'h-[410px]' : hasHint ? 'h-[430px]' : 'h-[490px]'
                      }`}
                    >
                      {hasImage ? (
                        <img
                          src={q.image}
                          alt={`Hình minh họa câu ${safeIdx + 1}`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImageIds((prev) => ({ ...prev, [q.id]: true }))
                          }
                          className="h-full w-auto max-w-full object-contain"
                        />
                      ) : (
                        <div className="flex h-full w-[560px] flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-amber-50 to-emerald-50 p-8 text-center">
                          <div className="mb-3 text-7xl" aria-hidden="true">
                            🖼️
                          </div>
                          <p className="font-display text-3xl font-extrabold text-slate-700">
                            Chưa có hình – vào chế độ chỉnh sửa để thêm
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {showEvent && (
                  <div className="col-span-6">
                    <div className="cartoon-card animate-card-flip-in flex flex-col items-center justify-center rounded-[2.25rem] bg-white p-8 text-center">
                      {showTestament && (
                        <div
                          className={`animate-pop-zoom mb-5 inline-flex items-center gap-2 rounded-2xl border-3 border-slate-900 px-7 py-2.5 font-display text-3xl font-extrabold shadow-sm ${
                            isOld
                              ? 'bg-gradient-to-b from-amber-200 to-amber-400 text-amber-950'
                              : 'bg-gradient-to-b from-sky-400 to-blue-600 text-white'
                          }`}
                        >
                          <span>{isOld ? '📜 CỰU ƯỚC' : '✝️ TÂN ƯỚC'}</span>
                        </div>
                      )}

                      <h2 className="font-display text-5xl font-extrabold leading-tight text-slate-900 text-balance">
                        {q.answer}
                      </h2>

                      {q.reference && (
                        <p className="mt-5 rounded-2xl border-2 border-slate-900 bg-slate-100 px-6 py-2.5 text-2xl font-black text-sky-800 whitespace-nowrap">
                          Kinh Thánh: {q.reference}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Big Text Hint */}
              {hasHint && (
                <div className="cartoon-card w-full max-w-6xl rounded-3xl bg-yellow-100 px-7 py-3.5 text-center">
                  <p className="text-3xl font-extrabold leading-snug text-slate-900">
                    💡 {q.hint}
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
