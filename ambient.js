/* ============================================================
   NOVACORE AMBIENT CANVAS — Animated bubbles per scene
   ============================================================ */
(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  const palettes = {
    a: { colors: ["#9EDDE8", "#3FB6C9", "#FFE9A8", "#FFE8D2", "#E4DBF5"], bg: "rgba(240,250,251,0)" },
    b: { colors: ["#FFB4A2", "#FFE9A8", "#9EDDE8", "#7BC4A0", "#E4DBF5"], bg: "rgba(255,244,233,0)" },
    c: { colors: ["#7BC4A0", "#3FB6C9", "#E4DBF5", "#FFE9A8", "#FFE8D2"], bg: "rgba(240,250,251,0)" },
  };

  class Bubble {
    constructor(canvas, palette) {
      this.canvas = canvas;
      this.palette = palette;
      this.reset();
    }
    reset(initial) {
      const w = this.canvas.width;
      const h = this.canvas.height;
      this.x = Math.random() * w;
      this.y = initial ? Math.random() * h : h + Math.random() * 60;
      this.r = 8 + Math.random() * 42;
      this.speed = 0.35 + Math.random() * 0.9;
      this.driftX = (Math.random() - 0.5) * 0.35;
      this.wobble = Math.random() * Math.PI * 2;
      this.wobbleSpeed = 0.005 + Math.random() * 0.015;
      this.opacity = 0.35 + Math.random() * 0.45;
      this.color = this.palette.colors[Math.floor(Math.random() * this.palette.colors.length)];
    }
    update(dt) {
      this.y -= this.speed * dt * 0.06;
      this.wobble += this.wobbleSpeed * dt * 0.06;
      this.x += this.driftX * dt * 0.06 + Math.sin(this.wobble) * 0.35;
      if (this.y + this.r < 0) this.reset();
      if (this.x < -this.r) this.x = this.canvas.width + this.r;
      if (this.x > this.canvas.width + this.r) this.x = -this.r;
    }
    draw(ctx) {
      const grad = ctx.createRadialGradient(
        this.x - this.r * 0.3, this.y - this.r * 0.3, this.r * 0.1,
        this.x, this.y, this.r
      );
      grad.addColorStop(0, "rgba(255,255,255,0.95)");
      grad.addColorStop(0.4, this.color);
      grad.addColorStop(1, "rgba(255,255,255,0.05)");
      ctx.globalAlpha = this.opacity;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  function setupCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, rect.width * dpr);
    canvas.height = Math.max(1, rect.height * dpr);
  }

  const canvases = document.querySelectorAll(".scene-canvas");
  const systems = [];

  canvases.forEach((canvas) => {
    const scene = canvas.dataset.scene || "a";
    const palette = palettes[scene] || palettes.a;
    const ctx = canvas.getContext("2d");

    const bubbles = Array.from({ length: 22 }, () => new Bubble(canvas, palette));
    systems.push({ canvas, ctx, bubbles, palette });
  });

  function resizeAll() {
    systems.forEach(({ canvas, bubbles }) => {
      setupCanvas(canvas);
      bubbles.forEach((b) => b.reset(true));
    });
  }

  if (canvases.length) {
    // Wait for layout
    requestAnimationFrame(() => {
      setupCanvas(document.querySelector(".scene-canvas"));
      systems.forEach(({ canvas, bubbles }) => {
        setupCanvas(canvas);
        bubbles.forEach((b) => b.reset(true));
      });
    });
    window.addEventListener("resize", resizeAll);
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(48, now - last);
    last = now;
    systems.forEach(({ canvas, ctx, bubbles }) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      bubbles.forEach((b) => { b.update(dt); b.draw(ctx); });
    });
    requestAnimationFrame(loop);
  }
  if (systems.length) requestAnimationFrame(loop);
})();
