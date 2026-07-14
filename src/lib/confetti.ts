import confetti from 'canvas-confetti';

// One particle per XP earned, capped so a huge session can't flood the canvas.
const MAX_PARTICLES = 200;

// Primary accent (--sc-primary), the three medal metals (gold/silver/bronze), and white.
const COLORS = ['#22c55e', '#ffc800', '#aac1d4', '#d7975d', '#ffffff'];

// Two cannons in the bottom corners, angled up toward the top center, splitting the particle budget.
export function celebrate(xp: number) {
  const particleCount = Math.min(Math.max(Math.round(xp), 1), MAX_PARTICLES);
  const perCannon = Math.ceil(particleCount / 2);

  const shared: confetti.Options = {
    particleCount: perCannon,
    spread: 60,
    startVelocity: 45,
    colors: COLORS,
    zIndex: 200,
    disableForReducedMotion: true,
  };

  // Cannons sit 320px either side of center, or in the corners on narrow screens.
  const width = window.innerWidth;
  const offset = width < 640 ? width / 2 : 320;
  const leftX = 0.5 - offset / width;

  confetti({ ...shared, angle: 60, origin: { x: leftX, y: 1 } });
  confetti({ ...shared, angle: 120, origin: { x: 1 - leftX, y: 1 } });
}
