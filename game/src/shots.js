// The screenshot scenes behind ?shot=title|play|spell|result. Each replays the real rules from a
// fresh run — seeded, so the same URL re-frames the same moment — steered by an autopilot that
// spells the longest word its rack can make, wards when the next blow looks lethal and fords when
// stuck. Nothing here bypasses validation: every frame is what real play genuinely looks like.

import { WORDS_BY_LENGTH } from './dictionary.js';
import { COLORS, RARE_RUNES } from './config.js';
import { rackCanSpell } from './runebag.js';

/** The best spellable unspent word on the rack, longest first; `accept` narrows the search. */
function bestWord(game, accept) {
  for (const word of WORDS_BY_LENGTH) {
    if (!accept(word)) continue;
    if (!game.dictionary.isSpent(word) && rackCanSpell(game.rack, word)) return word;
  }
  return null;
}

function hasRare(word) {
  return [...word.toUpperCase()].some((ch) => RARE_RUNES.includes(ch));
}

/** One autopilot turn: ward only when the blow would nearly kill, else the hardest hit, else ford. */
function autopilotTurn(game) {
  const threatened = game.boss !== null && game.boss.blow >= game.hp * 0.75;
  if (threatened) {
    const ward = bestWord(game, (w) => w.length === 2);
    if (ward !== null) {
      game.typed = ward;
      game.cast();
      return;
    }
  }
  let word = bestWord(game, (w) => w.length >= 3 && hasRare(w));
  if (word === null) word = bestWord(game, (w) => w.length >= 3);
  if (word !== null) {
    game.typed = word;
    game.cast();
    return;
  }
  game.ford();
}

export function stageShot(name, game) {
  if (name === 'title') return;

  game.begin();

  if (name === 'play') {
    autopilotTurn(game);
    const showing = bestWord(game, (w) => w.length >= 4);
    if (showing !== null) game.typed = showing;
    // Frame the shot as a calm mid-turn moment: no floor banner, one clear instruction.
    game.banner = null;
    game.message = { text: 'Your turn - spell a word from your seven runes.', color: COLORS.goldDim, timer: 30 };
    return;
  }

  if (name === 'spell') {
    game.rack = ['Q', 'U', 'I', 'Z', 'E', 'R', 'S'];
    game.typed = 'QUIZ';
    game.cast();
    // Age the effects a touch so particles hang mid-air and the beam is caught in flight.
    game.effects.update(0.18);
    game.banner = null;
    return;
  }

  if (name === 'result') {
    for (let turn = 0; turn < 400 && game.screen === 'play'; turn += 1) autopilotTurn(game);
    // Keep the confetti, drop stale damage numbers so they do not sit over the title.
    game.effects.floats.length = 0;
    game.effects.beams.length = 0;
    return;
  }
}
