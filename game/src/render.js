// Draws the play field: backdrop, HUD bars, the boss ghost, the message band, the spell line with
// its buttons and the rack tiles. drawFrame is the single entry point main.js calls each tick; it
// dispatches on game.screen and layers the effects over whatever screen is showing.
import { BOSS_POS, COLORS, MESSAGE_Y, RACK_SIZE, RARE_RUNES, SPELL_Y, TILE, VIEW } from './config.js';
import { buttonsFor, drawButton, tileRects } from './ui.js';
import { drawResult, drawTitle } from './screens.js';

export function drawFrame(ctx, game) {
  ctx.save();
  const [dx, dy] = game.effects.shakeOffset();
  ctx.translate(dx, dy);
  if (game.screen === 'title') drawTitle(ctx, game);
  else if (game.screen === 'play') drawPlay(ctx, game);
  else drawResult(ctx, game);
  game.effects.draw(ctx);
  ctx.restore();
}

function backdrop(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#131a30');
  sky.addColorStop(0.6, COLORS.ink);
  sky.addColorStop(1, '#070910');
  ctx.fillStyle = sky;
  ctx.fillRect(-30, -30, VIEW.width + 60, VIEW.height + 60);
  ctx.save();
  ctx.strokeStyle = 'rgba(127, 212, 255, 0.10)';
  ctx.lineWidth = 2;
  for (const [cx, cy] of [[46, 46], [VIEW.width - 46, 46], [46, VIEW.height - 46], [VIEW.width - 46, VIEW.height - 46]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.moveTo(cx - 9, cy);
    ctx.lineTo(cx + 9, cy);
    ctx.moveTo(cx, cy - 9);
    ctx.lineTo(cx, cy + 9);
    ctx.stroke();
  }
  ctx.restore();
}

function bar(ctx, x, y, w, h, fraction, color, label) {
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, fraction)) * w, h);
  ctx.strokeStyle = 'rgba(232, 220, 192, 0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
  if (label !== '') {
    ctx.fillStyle = COLORS.parchment;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(label, x, y - 5);
  }
  ctx.restore();
}

/** The word-ghost: a wobbling blob with glowing eyes and a chest sigil that varies per floor. */
function drawBoss(ctx, game) {
  const t = game.time;
  const cx = BOSS_POS.x + Math.sin(t * 0.9) * 14;
  const cy = BOSS_POS.y + Math.sin(t * 1.7) * 8;
  const hurt = game.boss.hp / game.boss.maxHp < 0.3;
  ctx.save();
  ctx.shadowColor = COLORS.ghost;
  ctx.shadowBlur = 34;
  ctx.beginPath();
  const spikes = 5 + game.boss.glyph * 2;
  for (let i = 0; i <= 60; i += 1) {
    const a = (i / 60) * Math.PI * 2;
    const r = 78 + Math.sin(a * spikes + t * 2.4) * 10 + Math.sin(t * 3 + a * 3) * 5;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r * 0.86;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 95);
  glow.addColorStop(0, hurt ? 'rgba(227, 79, 79, 0.85)' : 'rgba(154, 167, 255, 0.8)');
  glow.addColorStop(1, 'rgba(30, 34, 70, 0.25)');
  ctx.fillStyle = glow;
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = '#0b0e1c';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 26, cy - 14, 9, 13 + Math.sin(t * 5) * 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = COLORS.rune;
  ctx.shadowColor = COLORS.rune;
  ctx.shadowBlur = 12;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(cx + side * 26, cy - 14, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Chest sigil: a different straight-line glyph per floor.
  const glyphs = [
    [[0, -18], [0, 18], [-12, -6], [12, -6]],
    [[-12, 14], [0, -16], [12, 14], [0, 2]],
    [[-12, -12], [12, 12], [12, -12], [-12, 12]],
    [[0, -18], [12, 0], [0, 18], [-12, 0], [0, -18]],
    [[-14, -14], [14, 14], [14, -14], [-14, 14], [0, -18], [0, 18]],
  ];
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  const path = glyphs[game.boss.glyph % glyphs.length];
  ctx.beginPath();
  path.forEach(([gx, gy], i) => {
    if (i === 0) ctx.moveTo(cx + gx, cy + 34 + gy);
    else ctx.lineTo(cx + gx, cy + 34 + gy);
  });
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = COLORS.parchment;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(game.boss.name, cx, cy + 108);
  bar(ctx, VIEW.width / 2 - 150, cy + 118, 300, 14, game.boss.hp / game.boss.maxHp, COLORS.blood, '');
  ctx.fillStyle = COLORS.blood;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`next blow ${game.boss.blow}`, VIEW.width / 2 + 165, cy + 131);
}

function drawPlay(ctx, game) {
  backdrop(ctx);

  bar(ctx, 24, 34, 280, 18, game.hp / 100, game.hp > 35 ? COLORS.ward : COLORS.blood, 'VITALITY');
  ctx.fillStyle = COLORS.parchment;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${Math.max(0, Math.ceil(game.hp))} / 100`, 24, 74);

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.goldDim;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(`FLOOR ${game.floor + 1} OF 5`, VIEW.width / 2, 34);

  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`${game.score}`, VIEW.width - 24, 44);
  ctx.fillStyle = COLORS.goldDim;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('SCORE', VIEW.width - 24, 60);
  if (game.combo > 0) {
    ctx.fillStyle = COLORS.rune;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(`COMBO x${(1 + 0.2 * game.combo).toFixed(1)}`, VIEW.width - 24, 86);
  }

  drawBoss(ctx, game);

  if (game.banner !== null) {
    const k = Math.min(1, game.banner.timer / 0.5);
    ctx.save();
    ctx.globalAlpha = k;
    ctx.fillStyle = COLORS.panel;
    ctx.fillRect(VIEW.width / 2 - 300, 246, 600, 58);
    ctx.strokeStyle = COLORS.gold;
    ctx.strokeRect(VIEW.width / 2 - 300, 246, 600, 58);
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 27px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(game.banner.text, VIEW.width / 2, 276);
    ctx.restore();
  }

  if (game.message !== null) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, game.message.timer / 0.4);
    ctx.fillStyle = game.message.color;
    ctx.font = '20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(game.message.text, VIEW.width / 2, MESSAGE_Y);
    ctx.restore();
  }

  // The spell line: what the player has spelled so far, with a blinking caret.
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 46px "Courier New", monospace';
  ctx.textAlign = 'center';
  const blink = Math.sin(game.time * 6) > -0.2 ? '_' : ' ';
  ctx.fillText(game.typed + blink, VIEW.width / 2, SPELL_Y);

  for (const button of buttonsFor(game)) {
    const enabled = button.id !== 'cast' || game.typed.length >= 2;
    drawButton(ctx, button, game.hover === button.id, enabled);
  }

  // The rack.
  ctx.fillStyle = COLORS.goldDim;
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE RUNE SACK', VIEW.width / 2, TILE.y - 12);
  const typedCounts = new Map();
  for (const ch of game.typed) typedCounts.set(ch, (typedCounts.get(ch) ?? 0) + 1);
  for (const tile of tileRects(game)) {
    const usedUp = (typedCounts.get(tile.letter) ?? 0) >= game.rack.filter((l) => l === tile.letter).length;
    const rare = RARE_RUNES.includes(tile.letter);
    ctx.save();
    ctx.globalAlpha = usedUp ? 0.35 : 1;
    ctx.fillStyle = 'rgba(28, 34, 60, 0.95)';
    roundRect(ctx, tile.x, tile.y, tile.w, tile.h, 12);
    ctx.fill();
    ctx.strokeStyle = game.hover === `tile${tile.index}` ? COLORS.gold : rare ? COLORS.rune : COLORS.goldDim;
    ctx.lineWidth = game.hover === `tile${tile.index}` ? 3 : 2;
    roundRect(ctx, tile.x, tile.y, tile.w, tile.h, 12);
    ctx.stroke();
    if (rare) {
      ctx.shadowColor = COLORS.rune;
      ctx.shadowBlur = 14;
    }
    ctx.fillStyle = rare ? COLORS.rune : COLORS.parchment;
    ctx.font = 'bold 36px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tile.letter, tile.x + tile.w / 2, tile.y + tile.h / 2 + 2);
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(232, 220, 192, 0.45)';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('type letters - ENTER casts - BACKSPACE erases - click runes too', VIEW.width / 2, VIEW.height - 8);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
