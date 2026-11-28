import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  Home,
  Pencil,
  Upload,
} from 'lucide-react';
import { OperatorView } from '../types/quiz';

interface OperatorHeaderProps {
  currentView: OperatorView;
  onNavigate: (view: OperatorView) => void;
  playerConnected: boolean;
  onOpenPlayerWindow: () => void;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => void;
  inIframe: boolean;
}

export const OperatorHeader: React.FC<OperatorHeaderProps> = ({
  currentView,
  onNavigate,
  playerConnected,
  onOpenPlayerWindow,
  onExportJson,
  onImportJsonFile,
  inIframe,
}) => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!settingsOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [settingsOpen]);

  const currentTabUrl = typeof window !== 'undefined' ? window.location.href : '/';

  return (
    <header className="relative z-30 w-full">
      {/* Subtle iframe warning if embedded */}
      {inIframe && (
        <div className="flex flex-wrap items-center justify-center gap-3 border-b-2 border-amber-400 bg-amber-100 px-4 py-1.5 text-xs font-extrabold text-amber-950 sm:text-sm">
          <span>
            Lưu ý: Đang mở trong khung xem trước — để 2 cửa sổ đồng bộ, hãy mở app trong tab riêng.
          </span>
          <a
            href={currentTabUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-amber-700 bg-white px-2.5 py-0.5 text-xs font-black text-amber-900 hover:bg-amber-50 whitespace-nowrap"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Mở app trong tab mới</span>
          </a>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Brand + Connection status */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="cursor-pointer rounded-2xl border-2 border-slate-900 bg-white px-4 py-1.5 font-display text-lg font-extrabold text-sky-700 shadow-sm hover:bg-sky-50 whitespace-nowrap"
          >
            ĐỐ VUI KINH THÁNH
          </button>

          <span
            role="status"
            className={`rounded-xl border-2 px-3 py-1 text-xs font-extrabold sm:text-sm whitespace-nowrap ${
              playerConnected
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                : 'border-rose-300 bg-rose-50 text-rose-700'
            }`}
          >
            {playerConnected ? '🟢 Đã kết nối màn hình người chơi' : '🔴 Chưa kết nối'}
          </span>
        </div>

        {/* Right: Open Player Window + Short Instruction + Gear Menu */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenPlayerWindow}
              className="cartoon-btn flex cursor-pointer items-center gap-2 rounded-2xl bg-sky-600 px-4 py-2 text-sm font-extrabold text-white hover:bg-sky-700 sm:text-base whitespace-nowrap"
            >
              <span>📺 Mở màn hình người chơi</span>
            </button>
            <span className="hidden max-w-xs text-xs font-bold leading-tight text-slate-600 md:inline">
              Kéo sang TV/máy chiếu rồi bấm F11 hoặc bấm vào màn hình để toàn màn hình
            </span>
          </div>

          {/* Compact Gear Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              aria-expanded={settingsOpen}
              aria-label="Mở menu cài đặt"
              className="cartoon-btn flex cursor-pointer items-center justify-center rounded-2xl bg-white px-3.5 py-2 text-lg leading-none font-extrabold text-slate-900"
            >
              <span aria-hidden="true">⚙️</span>
            </button>

            {settingsOpen && (
              <div className="cartoon-card animate-pop-zoom absolute right-0 mt-2 w-60 rounded-2xl bg-white p-2">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('menu');
                    setSettingsOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-extrabold transition-colors ${
                    currentView === 'menu'
                      ? 'bg-sky-100 text-sky-900'
                      : 'text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <Home className="h-4 w-4 text-sky-600" />
                  <span>Về trang chủ</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onNavigate('editor');
                    setSettingsOpen(false);
                  }}
                  className={`mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-extrabold transition-colors ${
                    currentView === 'editor'
                      ? 'bg-amber-100 text-amber-950'
                      : 'text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <Pencil className="h-4 w-4 text-orange-600" />
                  <span>Chỉnh sửa câu hỏi</span>
                </button>

                <div className="my-1.5 border-t border-slate-200" />

                <button
                  type="button"
                  onClick={() => {
                    onExportJson();
                    setSettingsOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-extrabold text-slate-800 hover:bg-slate-100"
                >
                  <Download className="h-4 w-4 text-sky-600" />
                  <span>Xuất file JSON</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-extrabold text-slate-800 hover:bg-slate-100"
                >
                  <Upload className="h-4 w-4 text-emerald-600" />
                  <span>Nhập file JSON</span>
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) {
                  onImportJsonFile(file);
                  setSettingsOpen(false);
                }
              }}
              className="hidden"
              aria-label="Chọn tệp JSON để nhập từ menu"
            />
          </div>
        </div>
      </div>
    </header>
  );
};
