// The juice: particles, floating numbers and text, screen shake and colour flashes. Everything is
// a plain array the render pass draws after the board; update(dt) decays them. Effects never touch
// game state — combat writes here, the renderer only reads.

import { VIEW } from './config.js';

export class Effects {
  constructor() {
    this.particles = [];
    this.floats = [];
    this.shake = 0;
    this.flashColor = '255, 255, 255';
    this.flash = 0;
    this.beams = [];
  }

  reset() {
    this.particles.length = 0;
    this.floats.length = 0;
    this.beams.length = 0;
    this.shake = 0;
    this.flash = 0;
  }

  burst(x, y, color, count, speed = 260) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.25 + Math.random() * 0.75);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 60,
        life: 0.5 + Math.random() * 0.6,
        age: 0,
        size: 2 + Math.random() * 4,
        color,
      });
    }
  }

  /** A rune glyph or word drifting upward while fading (damage numbers, "WARDED", combos). */
  float(x, y, text, color, size = 30) {
    this.floats.push({ x, y, text, color, size, age: 0, life: 1.2 });
  }

  /** A glowing line from (x0,y0) to (x1,y1) that fades — the spell beam. */
  beam(x0, y0, x1, y1, color, width = 6) {
    this.beams.push({ x0, y0, x1, y1, color, width, age: 0, life: 0.35 });
  }

  kick(amount) {
    this.shake = Math.min(24, this.shake + amount);
  }

  flush(color, alpha = 0.35) {
    this.flashColor = color;
    this.flash = alpha;
  }

  update(dt) {
    for (const p of this.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 420 * dt;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
    for (const f of this.floats) {
      f.age += dt;
      f.y -= 46 * dt;
    }
    this.floats = this.floats.filter((f) => f.age < f.life);
    for (const b of this.beams) b.age += dt;
    this.beams = this.beams.filter((b) => b.age < b.life);
    this.shake = Math.max(0, this.shake - 42 * dt);
    this.flash = Math.max(0, this.flash - 1.6 * dt);
  }

  draw(ctx) {
    for (const b of this.beams) {
      const k = 1 - b.age / b.life;
      ctx.save();
      ctx.globalAlpha = k;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.width * k + 1;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(b.x0, b.y0);
      ctx.lineTo(b.x1, b.y1);
      ctx.stroke();
      ctx.restore();
    }
    for (const p of this.particles) {
      const k = 1 - p.age / p.life;
      ctx.save();
      ctx.globalAlpha = k;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }
    for (const f of this.floats) {
      const k = 1 - f.age / f.life;
      ctx.save();
      ctx.globalAlpha = Math.min(1, k * 2);
      ctx.font = `bold ${f.size}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = f.color;
      ctx.shadowColor = '#000';
      ctx.shadowBlur = 6;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
    if (this.flash > 0.001) {
      ctx.save();
      ctx.globalAlpha = this.flash;
      ctx.fillStyle = `rgb(${this.flashColor})`;
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      ctx.restore();
    }
  }

  /** The translate the whole board should sit under while the shake decays. */
  shakeOffset() {
    if (this.shake <= 0) return [0, 0];
    return [
      (Math.random() * 2 - 1) * this.shake,
      (Math.random() * 2 - 1) * this.shake,
    ];
  }
}
