import React from 'react';
import { BookOpen, Hash, Image as ImageIcon, Pencil } from 'lucide-react';
import {
  OperatorView,
  PresentationState,
  Round2Item,
  Round3Question,
} from '../types/quiz';
import { PlayerMiniPreview } from './PlayerMiniPreview';

interface HomeMenuProps {
  onSelectView: (view: OperatorView) => void;
  round2Count: number;
  round3Count: number;
  presentation: PresentationState;
  round2: Round2Item[];
  round3: Round3Question[];
  playerConnected: boolean;
}

export const HomeMenu: React.FC<HomeMenuProps> = ({
  onSelectView,
  round2Count,
  round3Count,
  presentation,
  round2,
  round3,
  playerConnected,
}) => {
  const isRound1Active = presentation.activeRound === 'round1';

  return (
    <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-4 sm:px-6">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left/Center: Main Operator Navigation Cards */}
        <div className="space-y-5 lg:col-span-8">
          <div className="text-center lg:text-left">
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Màn Hình Điều Hành
            </h1>
            <p className="mt-1 text-base font-bold text-slate-600 sm:text-lg">
              Chọn vòng chơi để bắt đầu trình chiếu lên màn hình người chơi
            </p>
          </div>

          {/* Compact Round 1 Card */}
          <button
            type="button"
            onClick={() => onSelectView('round1')}
            className={`cartoon-btn flex w-full cursor-pointer items-center justify-between gap-4 rounded-3xl px-5 py-3.5 text-left transition-colors ${
              isRound1Active
                ? 'bg-amber-200'
                : 'bg-white/95 hover:bg-amber-50'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-slate-900 bg-amber-300 text-slate-900">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <div className="font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
                  Vòng 1: Khởi động
                </div>
                <p className="text-sm font-bold text-slate-600 sm:text-base">
                  Đố về mục lục Kinh Thánh – quản trò tự hỏi
                </p>
              </div>
            </div>
            <span className="rounded-xl border-2 border-slate-900 bg-white px-3 py-1 text-xs font-black text-slate-900 whitespace-nowrap">
              {isRound1Active ? '✓ Đang chiếu' : 'Chiếu lên TV'}
            </span>
          </button>

          {/* 3 Big Primary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <button
              type="button"
              data-start="true"
              onClick={() => onSelectView('round2')}
              className="cartoon-btn group flex cursor-pointer flex-col items-center justify-between gap-3 rounded-3xl bg-gradient-to-b from-sky-400 to-blue-600 p-6 text-center text-white"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-3 border-slate-900 bg-amber-300 text-slate-900 transition-transform group-hover:scale-110">
                <Hash className="h-9 w-9 stroke-[2.6]" />
              </div>
              <div>
                <div className="font-display text-2xl font-extrabold leading-tight">
                  Vòng 2: Con số bí ẩn
                </div>
                <p className="mt-1.5 text-sm font-bold text-sky-100">
                  {round2Count} con số
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onSelectView('round3')}
              className="cartoon-btn group flex cursor-pointer flex-col items-center justify-between gap-3 rounded-3xl bg-gradient-to-b from-emerald-400 to-green-600 p-6 text-center text-white"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-3 border-slate-900 bg-yellow-300 text-slate-900 transition-transform group-hover:scale-110">
                <ImageIcon className="h-9 w-9 stroke-[2.4]" />
              </div>
              <div>
                <div className="font-display text-2xl font-extrabold leading-tight">
                  Vòng 3: Nhìn hình đoán sự kiện
                </div>
                <p className="mt-1.5 text-sm font-bold text-emerald-50">
                  {round3Count} câu hỏi
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onSelectView('editor')}
              className="cartoon-btn group flex cursor-pointer flex-col items-center justify-between gap-3 rounded-3xl bg-gradient-to-b from-amber-300 to-orange-500 p-6 text-center text-slate-900"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-3 border-slate-900 bg-white text-orange-600 transition-transform group-hover:scale-110">
                <Pencil className="h-8 w-8 stroke-[2.4]" />
              </div>
              <div>
                <div className="font-display text-2xl font-extrabold leading-tight">
                  Chỉnh sửa câu hỏi
                </div>
                <p className="mt-1.5 text-sm font-extrabold text-slate-900/80">
                  Thêm hình & đáp án
                </p>
              </div>
            </button>
          </div>

          <p className="text-sm font-bold text-slate-600">
            Phím tắt: ← / → chuyển số hoặc câu · Space hiện bước tiếp theo · Esc về trang chủ
          </p>
        </div>

        {/* Right: Mini Live TV Preview */}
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
