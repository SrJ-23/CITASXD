/**
 * Motor ligero de confeti en canvas sin dependencias externas.
 * Respeta prefers-reduced-motion.
 */
(function (global) {
  'use strict';

  const COLORS = ['#FF5A5F', '#FFB703', '#2EC4B6', '#9B5DE5', '#FF85A1', '#00BBF9'];
  let canvas = null;
  let ctx = null;
  let particles = [];
  let rafId = null;

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function ensureCanvas() {
    if (!canvas) {
      canvas = document.getElementById('confetti-canvas');
      if (!canvas) return false;
      ctx = canvas.getContext('2d');
      resize();
      window.addEventListener('resize', resize);
    }
    return Boolean(ctx);
  }

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnBurst(originX, originY, count = 42) {
    if (prefersReducedMotion() || !ensureCanvas()) return;

    const x = originX ?? window.innerWidth / 2;
    const y = originY ?? window.innerHeight * 0.35;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 3.5 + Math.random() * 7.5;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (2 + Math.random() * 3.5),
        size: 6 + Math.random() * 6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        shape: Math.random() > 0.35 ? 'rect' : 'circle',
        alpha: 1,
        decay: 0.012 + Math.random() * 0.01
      });
    }

    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function celebrate() {
    if (prefersReducedMotion()) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    spawnBurst(w * 0.25, h * 0.3, 42);
    spawnBurst(w * 0.75, h * 0.3, 42);
    setTimeout(() => spawnBurst(w * 0.5, h * 0.22, 55), 180);
  }

  function tick() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22; // gravedad
      p.vx *= 0.985;
      p.rotation += p.vRot;
      p.alpha -= p.decay;

      if (p.alpha <= 0 || p.y > window.innerHeight + 40) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(p.alpha, 0);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
      }

      ctx.restore();
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  global.ConfettiFX = {
    burst: spawnBurst,
    celebrate
  };
})(window);
