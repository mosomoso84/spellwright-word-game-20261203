// Keyboard and mouse wiring. Keys: letters append to the spell, ENTER casts (and starts/restarts
// on the other screens), BACKSPACE erases, ESCAPE returns to the title. Clicks hit-test the shared
// button rectangles from ui.js and the rack tiles; hovering sets game.hover so the drawer can glow
// whatever the cursor is on and the CSS cursor follows suit.

import { VIEW } from './config.js';
import { buttonsFor, hit, tileRects } from './ui.js';
import { audio } from './audio.js';

export function attachInput(canvas, game) {
  const toLogical = (event) => {
    const rect = canvas.getBoundingClientRect();
    return [
      ((event.clientX - rect.left) * VIEW.width) / rect.width,
      ((event.clientY - rect.top) * VIEW.height) / rect.height,
    ];
  };

  window.addEventListener('keydown', (event) => {
    audio.unlock();
    if (game.screen !== 'play') {
      if (event.key === 'Enter') {
        event.preventDefault();
        audio.click();
        game.begin();
      }
      return;
    }
    if (event.key === 'Backspace') {
      event.preventDefault();
      game.backspace();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      game.cast();
    } else if (event.key === 'Escape') {
      game.screen = 'title';
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      game.appendLetter(event.key.toUpperCase());
    }
  });

  canvas.addEventListener('click', (event) => {
    audio.unlock();
    const [x, y] = toLogical(event);
    for (const button of buttonsFor(game)) {
      if (hit(button, x, y)) {
        audio.click();
        if (game.screen !== 'play') game.begin();
        else if (button.id === 'cast') game.cast();
        else if (button.id === 'back') game.backspace();
        else if (button.id === 'ford') game.ford();
        return;
      }
    }
    if (game.screen !== 'play') return;
    for (const tile of tileRects(game)) {
      if (hit(tile, x, y)) {
        game.appendLetter(tile.letter);
        return;
      }
    }
  });

  canvas.addEventListener('mousemove', (event) => {
    const [x, y] = toLogical(event);
    let hover = null;
    for (const button of buttonsFor(game)) {
      if (hit(button, x, y)) hover = button.id;
    }
    if (hover === null && game.screen === 'play') {
      for (const tile of tileRects(game)) {
        if (hit(tile, x, y)) hover = `tile${tile.index}`;
      }
    }
    game.hover = hover;
    canvas.style.cursor = hover === null ? 'default' : 'pointer';
  });
}
