/**
 * High-FPS HTML5 Canvas Confetti & Sparkle Physics Engine
 */
(function () {
  const COLORS = [
    "#f5a9c5",
    "#e579a6",
    "#c9a7eb",
    "#ffd085",
    "#a8e6cf",
    "#ffb3ba",
    "#fff1b8",
  ];
  const SHAPES = ["ribbon", "circle", "heart", "star"];

  class ConfettiEngine {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
      this.particles = [];
      this.rafId = null;
      this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (this.canvas && this.ctx) {
        this.resize();
        window.addEventListener("resize", () => this.resize());
      }
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = this.width * dpr;
      this.canvas.height = this.height * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    burst(options = {}) {
      if (!this.ctx) return;
      const {
        x = this.width * 0.5,
        y = this.height * 0.45,
        count = 75,
        spread = 1,
      } = options;

      const finalCount = this.reducedMotion ? Math.min(count, 16) : count;
      const room = Math.max(0, 240 - this.particles.length);
      const spawnCount = Math.min(finalCount, room);

      for (let i = 0; i < spawnCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (3 + Math.random() * 9.5) * spread;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (3 + Math.random() * 4),
          size: 5 + Math.random() * 7,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.24,
          tilt: Math.random() * Math.PI,
          vTilt: 0.08 + Math.random() * 0.1,
          alpha: 1,
          gravity: 0.16 + Math.random() * 0.08,
          drag: 0.985,
          life: 0,
          maxLife: 110 + Math.random() * 70,
        });
      }

      this.startLoop();
    }

    rain(count = 65) {
      if (!this.ctx) return;
      const finalCount = this.reducedMotion ? Math.min(count, 18) : count;
      const room = Math.max(0, 240 - this.particles.length);
      const spawnCount = Math.min(finalCount, room);

      for (let i = 0; i < spawnCount; i++) {
        this.particles.push({
          x: Math.random() * this.width,
          y: -15 - Math.random() * 140,
          vx: (Math.random() - 0.5) * 2.4,
          vy: 2 + Math.random() * 3.6,
          size: 5 + Math.random() * 7,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.16,
          tilt: Math.random() * Math.PI,
          vTilt: 0.06 + Math.random() * 0.08,
          alpha: 1,
          gravity: 0.045,
          drag: 0.994,
          life: 0,
          maxLife: 190 + Math.random() * 90,
        });
      }

      this.startLoop();
    }

    fireworks() {
      if (!this.ctx) return;
      const points = [
        { x: this.width * 0.28, y: this.height * 0.34, delay: 0 },
        { x: this.width * 0.72, y: this.height * 0.3, delay: 220 },
        { x: this.width * 0.5, y: this.height * 0.24, delay: 440 },
      ];
      points.forEach((pt) => {
        setTimeout(() => {
          this.burst({ x: pt.x, y: pt.y, count: 55, spread: 1.05 });
        }, pt.delay);
      });
    }

    startLoop() {
      if (this.rafId) return;
      const tick = () => {
        this.updateAndDraw();
        if (this.particles.length > 0) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.rafId = null;
          this.ctx.clearRect(0, 0, this.width, this.height);
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }

    drawHeart(ctx, size) {
      const s = size * 0.55;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.4);
      ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.4, s * 0.8, 0, s * 1.5);
      ctx.bezierCurveTo(s * 1.4, s * 0.8, s, -s * 0.4, 0, s * 0.4);
      ctx.fill();
    }

    drawStar(ctx, size) {
      const spikes = 4;
      const outer = size * 0.7;
      const inner = size * 0.28;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (i * Math.PI) / spikes;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }

    updateAndDraw() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx + Math.sin(p.tilt) * 0.5;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.tilt += p.vTilt;
        p.life++;

        if (p.life > p.maxLife * 0.72) {
          p.alpha = Math.max(0, 1 - (p.life - p.maxLife * 0.72) / (p.maxLife * 0.28));
        }

        if (p.life >= p.maxLife || p.y > this.height + 40) {
          this.particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.max(0.25, Math.abs(Math.cos(p.tilt))));
        ctx.fillStyle = p.color;

        if (p.shape === "ribbon") {
          ctx.fillRect(-p.size * 0.65, -p.size * 0.3, p.size * 1.3, p.size * 0.6);
        } else if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "heart") {
          this.drawHeart(ctx, p.size);
        } else {
          this.drawStar(ctx, p.size);
        }
        ctx.restore();
      }
    }
  }

  window.ConfettiEngine = ConfettiEngine;
})();
