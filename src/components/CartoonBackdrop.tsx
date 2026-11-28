import React from 'react';

export const CartoonBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-b from-sky-200 via-sky-50 to-amber-50"
    >
      {/* Subtle sun glow */}
      <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-yellow-300/45 blur-3xl" />
      <div className="absolute top-1/4 -left-24 h-72 w-72 rounded-full bg-sky-300/35 blur-3xl" />

      {/* Gentle Rainbow Arc */}
      <svg
        className="absolute -top-12 right-[6%] w-[360px] opacity-35 md:w-[460px]"
        viewBox="0 0 400 220"
        fill="none"
      >
        <path d="M20 200 A180 180 0 0 1 380 200" stroke="#FB7185" strokeWidth="14" strokeLinecap="round" />
        <path d="M36 200 A164 164 0 0 1 364 200" stroke="#FB923C" strokeWidth="14" strokeLinecap="round" />
        <path d="M52 200 A148 148 0 0 1 348 200" stroke="#FACC15" strokeWidth="14" strokeLinecap="round" />
        <path d="M68 200 A132 132 0 0 1 332 200" stroke="#4ADE80" strokeWidth="14" strokeLinecap="round" />
        <path d="M84 200 A116 116 0 0 1 316 200" stroke="#38BDF8" strokeWidth="14" strokeLinecap="round" />
      </svg>

      {/* Fluffy Clouds */}
      <svg
        className="animate-float-slow absolute top-14 left-[5%] w-36 text-white/85 md:w-44"
        viewBox="0 0 180 90"
        fill="currentColor"
      >
        <path d="M38 78h104a24 24 0 0 0 4-47.6A32 32 0 0 0 85 16a34 34 0 0 0-32 22.8A22 22 0 0 0 38 78Z" />
      </svg>

      <svg
        className="animate-float-slow absolute top-28 right-[26%] w-28 text-white/75"
        style={{ animationDelay: '1.2s' }}
        viewBox="0 0 180 90"
        fill="currentColor"
      >
        <path d="M38 78h104a24 24 0 0 0 4-47.6A32 32 0 0 0 85 16a34 34 0 0 0-32 22.8A22 22 0 0 0 38 78Z" />
      </svg>

      {/* Stars */}
      <svg className="absolute top-[22%] left-[18%] w-8 text-amber-400/55" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l2.6 6.2L21 9l-5 4.4L17.4 20 12 16.6 6.6 20 8 13.4 3 9l6.4-.8L12 2z" />
      </svg>
      <svg className="absolute top-[16%] right-[14%] w-7 text-amber-400/50" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l2.6 6.2L21 9l-5 4.4L17.4 20 12 16.6 6.6 20 8 13.4 3 9l6.4-.8L12 2z" />
      </svg>

      {/* Dove silhouette */}
      <svg
        className="animate-float-slow absolute top-[38%] right-[6%] w-16 text-sky-400/35"
        style={{ animationDelay: '0.7s' }}
        viewBox="0 0 64 64"
        fill="currentColor"
      >
        <path d="M52 16c-6 0-11 4-14 9-5-8-14-14-24-14 2 8 7 14 14 18-7 1-14 0-20-4 3 10 12 17 23 18-3 4-7 7-12 9 9 2 18-1 25-8 6-6 9-14 10-22 3-1 6-3 8-6-3 0-7 0-10 0Z" />
      </svg>

      {/* Bible Scroll icon motif */}
      <svg
        className="absolute bottom-20 left-[4%] w-16 text-amber-500/25"
        viewBox="0 0 64 64"
        fill="currentColor"
      >
        <path d="M14 12a8 8 0 0 0-8 8v28a6 6 0 0 0 6 6h36a8 8 0 0 0 8-8V18a6 6 0 0 0-6-6H14Zm4 10h24v4H18v-4Zm0 10h24v4H18v-4Zm0 10h16v4H18v-4Z" />
      </svg>

      {/* Noah's Ark silhouette */}
      <svg
        className="absolute bottom-14 right-[8%] w-24 text-amber-700/18"
        viewBox="0 0 120 70"
        fill="currentColor"
      >
        <path d="M10 38h100l-14 24H24L10 38Zm18-14h64v10H28V24Zm14-12h36v10H42V12Z" />
      </svg>

      {/* Soft rolling hills at bottom */}
      <svg
        className="absolute bottom-0 left-0 w-full text-emerald-200/55"
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        fill="currentColor"
      >
        <path d="M0 96 C260 28, 480 130, 760 74 C1040 18, 1240 112, 1440 60 L1440 140 L0 140 Z" />
      </svg>
    </div>
  );
};
