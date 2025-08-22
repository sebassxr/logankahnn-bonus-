/*
  scripts/starfield.js
  why: lightweight starfield for a calm background. Keeps density and speed low.
*/
(function () {
  const canvas = document.getElementById('stars');
  if (!canvas || !canvas.getContext) return; // why: fail silently if not present

  const ctx = canvas.getContext('2d');
  let stars = [];
  let width = 0,
    height = 0,
    dpr = 1,
    running = true,
    last = performance.now();

  // why: respect user motion preferences
  const prefersReduce =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduce) running = false; // no animation

  const CFG = {
    density: 0.00008, // stars per pixel (low on purpose)
    radiusMin: 0.4,
    radiusMax: 1.1,
    alphaMin: 0.45,
    alphaMax: 0.9,
    speedMin: 0.015, // px/ms (very calm)
    speedMax: 0.05,
    twinkleMin: 0.5, // frequency multiplier
    twinkleMax: 1.7,
  };

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function resize() {
    dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    spawn();
  }

  function spawn() {
    const target = Math.max(60, Math.floor(width * height * CFG.density)); // floor density
    stars = new Array(target).fill(0).map(() => ({
      x: rand(0, width),
      y: rand(0, height),
      r: rand(CFG.radiusMin, CFG.radiusMax),
      a: rand(CFG.alphaMin, CFG.alphaMax),
      v: rand(CFG.speedMin, CFG.speedMax),
      tw: rand(CFG.twinkleMin, CFG.twinkleMax),
      ph: rand(0, Math.PI * 2), // phase so twinkles are desynced
    }));
    draw(performance.now());
  }

  function draw(ts) {
    const dt = Math.min(32, ts - last); // cap delta for stability
    last = ts;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#ffffff';

    for (const s of stars) {
      if (running) {
        s.y += s.v * dt; // calm downward drift
        if (s.y > height + 2) {
          s.y = -2;
          s.x = rand(0, width);
        }
      }

      // subtle twinkle (kept small to avoid being distracting)
      const twinkle = prefersReduce ? 1 : 0.65 + Math.sin(ts * 0.001 * s.tw + s.ph) * 0.35;
      ctx.globalAlpha = s.a * twinkle;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (running) requestAnimationFrame(draw);
  }

  // pause/resume when tab visibility changes (why: save battery)
  document.addEventListener('visibilitychange', () => {
    if (prefersReduce) return;
    if (document.hidden) {
      running = false;
    } else {
      running = true;
      last = performance.now();
      requestAnimationFrame(draw);
    }
  });

  window.addEventListener('resize', resize, { passive: true });
  resize();
  if (running) requestAnimationFrame(draw);
})();
