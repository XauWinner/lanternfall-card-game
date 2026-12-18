// Table feel: flying card ghosts, damage numbers, lantern sparks and win confetti.
// Everything is a short-lived particle or tween stepped by the main loop.

export function makeEffects() {
  return { ghosts: [], numbers: [], sparks: [], shake: 0, flash: 0 };
}

// A card image that slides and flips from one rect to another, then snaps away.
export function flyCard(fx, card, from, to, faceUp = true) {
  fx.ghosts.push({ card, from, to, faceUp, t: 0, dur: 0.42 });
}

export function popNumber(fx, x, y, text, colour, big = false) {
  fx.numbers.push({ x, y, text, colour, big, t: 0, dur: 1.15 });
}

export function burstSparks(fx, x, y, colour, count = 22, spread = 260) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * spread;
    fx.sparks.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 70,
      life: 0, ttl: 0.55 + Math.random() * 0.6, colour, size: 2 + Math.random() * 4,
    });
  }
}

// Festival confetti for the win screen: slow paper lanterns drifting down.
export function rainConfetti(fx, width, count = 90) {
  const colours = ['#ff7a3c', '#35b6e8', '#57c96b', '#ffc93c', '#ff6fa5'];
  for (let i = 0; i < count; i++) {
    fx.sparks.push({
      x: Math.random() * width, y: -20 - Math.random() * 420,
      vx: -26 + Math.random() * 52, vy: 46 + Math.random() * 80,
      life: 0, ttl: 5 + Math.random() * 3, colour: colours[i % colours.length],
      size: 4 + Math.random() * 6, confetti: true,
    });
  }
}

export function stepEffects(fx, dt) {
  for (const ghost of fx.ghosts) ghost.t += dt;
  fx.ghosts = fx.ghosts.filter((ghost) => ghost.t < ghost.dur);
  for (const num of fx.numbers) num.t += dt;
  fx.numbers = fx.numbers.filter((num) => num.t < num.dur);
  for (const spark of fx.sparks) {
    spark.life += dt;
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.vy += (spark.confetti ? 6 : 320) * dt;
  }
  fx.sparks = fx.sparks.filter((spark) => spark.life < spark.ttl);
  fx.shake = Math.max(0, fx.shake - dt * 26);
  fx.flash = Math.max(0, fx.flash - dt * 2.4);
}

export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
