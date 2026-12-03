// Every clickable button's rectangle, one place for the drawer and the click-handler to agree on.
// buttonsFor(game) returns {id, label, x, y, w, h} rows for the screen currently showing;
// tileRects(game) gives each rack tile's rectangle so a click can add its letter to the spell.
import { SPELL_Y, TILE, VIEW } from './config.js';

export function buttonsFor(game) {
  if (game.screen === 'play') {
    return [
      { id: 'back', label: '< BACK', x: 70, y: SPELL_Y - 30, w: 150, h: 60 },
      { id: 'cast', label: 'CAST', x: VIEW.width - 220, y: SPELL_Y - 30, w: 150, h: 60 },
      { id: 'ford', label: game.fordsLeft > 0 ? `FORD (${game.fordsLeft})` : `FORD (-${5} HP)`, x: VIEW.width / 2 - 95, y: 548, w: 190, h: 36 },
    ];
  }
  return [{ id: 'begin', label: game.screen === 'title' ? 'BEGIN THE RITE' : 'CAST AGAIN', x: VIEW.width / 2 - 130, y: 518, w: 260, h: 64 }];
}

export function tileRects(game) {
  return game.rack.map((letter, index) => ({
    letter,
    index,
    x: TILE.x0 + index * (TILE.size + TILE.gap),
    y: TILE.y,
    w: TILE.size,
    h: TILE.size,
  }));
}

export function hit(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** Shared button look: rounded panel, gold frame when hovered. */
export function drawButton(ctx, rect, hovered, enabled = true) {
  ctx.save();
  ctx.globalAlpha = enabled ? 1 : 0.45;
  ctx.fillStyle = hovered ? 'rgba(60, 70, 110, 0.95)' : 'rgba(24, 30, 55, 0.9)';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.strokeStyle = hovered ? '#f2c14e' : '#8a6d2f';
  ctx.lineWidth = 2;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.stroke();
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(rect.label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
