import confetti from 'canvas-confetti';

export function triggerConfettiBurst(intensity: 'soft' | 'celebration' = 'soft'): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  try {
    confetti({
      particleCount: intensity === 'soft' ? 40 : 70,
      spread: intensity === 'soft' ? 65 : 85,
      origin: { y: 0.62 },
      colors: ['#FACC15', '#38BDF8', '#FB7185', '#4ADE80', '#A78BFA', '#FB923C'],
    });
  } catch {
    // Ignore confetti failures in headless environments
  }
}
