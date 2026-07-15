// ===================================================================
// PARTICLES.JS — Hero particle system (canvas)
// ===================================================================

class ParticleSystem {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx    = this.canvas.getContext('2d');
    this.particles = [];
    this.mouse  = { x: -9999, y: -9999 };
    this.raf    = null;
    this.W      = 0;
    this.H      = 0;
    this.MAX    = 80;

    this.init();
  }

  resize() {
    this.W = this.canvas.width  = window.innerWidth;
    this.H = this.canvas.height = window.innerHeight;
  }

  createParticle() {
    return {
      x:    Math.random() * this.W,
      y:    Math.random() * this.H,
      vx:   (Math.random() - 0.5) * 0.35,
      vy:   (Math.random() - 0.5) * 0.35,
      r:    Math.random() * 1.5 + 0.4,
      alpha: Math.random() * 0.4 + 0.08,
      gold: Math.random() > 0.75,  // 25% are gold tinted
    };
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());

    this.canvas.addEventListener('mousemove', e => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.mouse.x = -9999;
      this.mouse.y = -9999;
    });

    for (let i = 0; i < this.MAX; i++) {
      this.particles.push(this.createParticle());
    }

    this.animate();
  }

  drawConnections() {
    const ctx = this.ctx;
    const pts = this.particles;

    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x;
        const dy = pts[i].y - pts[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const alpha = (1 - dist / 120) * 0.12;
          ctx.strokeStyle = `rgba(200, 150, 62, ${alpha})`;
          ctx.lineWidth   = 0.5;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
    }
  }

  animate() {
    this.raf = requestAnimationFrame(() => this.animate());

    this.ctx.clearRect(0, 0, this.W, this.H);

    this.drawConnections();

    for (const p of this.particles) {
      // Mouse repulsion
      const dx = p.x - this.mouse.x;
      const dy = p.y - this.mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 80) {
        const force = (80 - dist) / 80 * 0.5;
        p.vx += (dx / dist) * force;
        p.vy += (dy / dist) * force;
      }

      // Speed cap
      const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      if (speed > 1.5) { p.vx *= 1.5 / speed; p.vy *= 1.5 / speed; }

      // Friction
      p.vx *= 0.99;
      p.vy *= 0.99;

      p.x += p.vx;
      p.y += p.vy;

      // Wrap edges
      if (p.x < 0) p.x = this.W;
      if (p.x > this.W) p.x = 0;
      if (p.y < 0) p.y = this.H;
      if (p.y > this.H) p.y = 0;

      // Draw
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      const color = p.gold
        ? `rgba(200, 150, 62, ${p.alpha})`
        : `rgba(200, 210, 230, ${p.alpha})`;
      this.ctx.fillStyle = color;
      this.ctx.fill();
    }
  }

  destroy() {
    cancelAnimationFrame(this.raf);
  }
}

// Export
window.ParticleSystem = ParticleSystem;
