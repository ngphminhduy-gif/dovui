import React, { useEffect, useRef, useState } from 'react';
import { Monitor } from 'lucide-react';
import { PresentationState, Round2Item, Round3Question } from '../types/quiz';
import { PlayerStage } from './PlayerStage';

interface PlayerMiniPreviewProps {
  presentation: PresentationState;
  round2: Round2Item[];
  round3: Round3Question[];
  connected: boolean;
}

export const PlayerMiniPreview: React.FC<PlayerMiniPreviewProps> = ({
  presentation,
  round2,
  round3,
  connected,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(width / 1280);
      }
    };
    updateScale();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateScale);
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, []);

  return (
    <aside
      aria-label="Xem trước màn hình người chơi"
      className="cartoon-card rounded-3xl bg-white/95 p-3"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
          <Monitor className="h-4 w-4 text-sky-600" />
          <span>Xem trước màn hình TV</span>
        </div>
        <span className="text-[11px] font-bold text-slate-500">
          {connected ? '🟢 Đang chiếu' : '⚪ Chế độ chờ'}
        </span>
      </div>

      <div
        ref={containerRef}
        className="relative aspect-video w-full overflow-hidden rounded-2xl border-2 border-slate-900 bg-sky-100"
      >
        <div
          style={{
            width: '1280px',
            height: '720px',
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
          className="pointer-events-none absolute top-0 left-0"
        >
          <PlayerStage
            presentation={presentation}
            round2={round2}
            round3={round3}
            isPreview={true}
          />
        </div>
      </div>
    </aside>
  );
};
