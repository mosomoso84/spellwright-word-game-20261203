// The rules engine of Spellwright: floors, bosses, rack turns, combat resolution and score. It
// owns all game state and answers to the input layer's actions (appendLetter, backspace, ford,
// cast). Feedback goes out through audio and the effects list; it never touches the canvas or DOM.

import {
  BLOOD_TITHE, BOSS_POS, COLORS, COMBO_CAP, COMBO_STEP, FLOORS, FLOOR_BONUS, FLOOR_HEAL,
  FORDES_AT_START, MESSAGE_Y, RACK_SIZE, RARE_RUNES, SPELL_Y, VIEW, WARD_CHIP,
} from './config.js';
import { createRandom, rollInt } from './rng.js';
import { consumeFromRack, rackCanSpell, createRunebag } from './runebag.js';
import { createDictionary } from './dictionary.js';
import { Effects } from './effects.js';
import { audio } from './audio.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

function emptyStats() {
  return { damage: 0, crits: 0, wards: 0, longest: 0, floorsCleared: 0 };
}

export function createGame(seed) {
  const random = createRandom(seed);
  const runebag = createRunebag(random);
  const dictionary = createDictionary();
  const effects = new Effects();

  const game = {
    screen: SCREEN_TITLE,
    time: 0,
    floor: 0,
    hp: 100,
    score: 0,
    combo: 0,
    fordsLeft: FORDES_AT_START,
    rack: [],
    typed: '',
    boss: null,
    message: null,
    banner: null,
    hover: null,
    stats: emptyStats(),
    effects, dictionary, random,
    begin, appendLetter, backspace, clearTyped, ford, cast, update,
  };

  function say(text, color = COLORS.parchment) {
    game.message = { text, color, timer: 2.6 };
  }

  function showBanner(text) {
    game.banner = { text, timer: 2.8 };
  }

  function startFloor(index, quiet = false) {
    const spec = FLOORS[index];
    game.floor = index;
    game.boss = {
      name: spec.name,
      glyph: spec.glyph,
      hp: spec.hp,
      maxHp: spec.hp,
      blow: rollInt(random, spec.blow[0], spec.blow[1]),
    };
    game.rack = runebag.deal(index + 1);
    game.typed = '';
    if (!quiet) showBanner(`Floor ${index + 1} - ${spec.name}`);
  }

  function begin() {
    dictionary.reset();
    effects.reset();
    game.hp = 100;
    game.score = 0;
    game.combo = 0;
    game.fordsLeft = FORDES_AT_START;
    game.stats = emptyStats();
    startFloor(0);
    game.screen = SCREEN_PLAY;
    say('Form a word from your runes, then press ENTER.', COLORS.goldDim);
  }

  /** How many copies of `letter` the rack holds that are not already in the typed spell. */
  function available(letter) {
    let inRack = 0;
    let inTyped = 0;
    for (const tile of game.rack) if (tile === letter) inRack += 1;
    for (const ch of game.typed) if (ch === letter) inTyped += 1;
    return inRack - inTyped;
  }

  function appendLetter(letter) {
    if (game.screen !== SCREEN_PLAY || !/^[A-Z]$/.test(letter)) return;
    if (available(letter) <= 0) {
      say('That rune is already inside the spell.', COLORS.goldDim);
      return;
    }
    game.typed += letter;
    audio.type();
  }

  function backspace() {
    if (game.screen === SCREEN_PLAY && game.typed.length > 0) game.typed = game.typed.slice(0, -1);
  }

  function clearTyped() {
    if (game.screen === SCREEN_PLAY) game.typed = '';
  }

  /** Shake the sack: a fresh deal. Free while fords remain; after that, a blood tithe. */
  function ford() {
    if (game.screen !== SCREEN_PLAY) return;
    if (game.fordsLeft > 0) {
      game.fordsLeft -= 1;
      say('The sack is shaken afresh.', COLORS.rune);
    } else {
      game.hp -= BLOOD_TITHE;
      effects.float(VIEW.width / 2, MESSAGE_Y, `-${BLOOD_TITHE} vitality`, COLORS.blood, 26);
      say(`A blood tithe pays the ford: -${BLOOD_TITHE} vitality.`, COLORS.blood);
      if (game.hp <= 0) {
        game.screen = SCREEN_LOSE;
        audio.defeat();
        return;
      }
    }
    game.rack = runebag.reroll(game.rack, game.floor + 1);
    game.typed = '';
    audio.ford();
  }

  function refuse(text) {
    audio.refuse();
    effects.kick(5);
    say(text, COLORS.blood);
    return false;
  }

  function comboMultiplier() {
    return 1 + COMBO_STEP * game.combo;
  }

  /** Resolve a finished floor: bonus score, then the next boss or the victory screen. */
  function clearFloor() {
    game.stats.floorsCleared += 1;
    const bonus = FLOOR_BONUS * (game.floor + 1);
    game.score += bonus;
    audio.floorClear();
    if (game.floor === FLOORS.length - 1) {
      game.screen = SCREEN_WIN;
      audio.victory();
      return;
    }
    game.hp = Math.min(100, game.hp + FLOOR_HEAL);
    showBanner(`Floor cleared! +${bonus} score, +${FLOOR_HEAL} vitality`);
    startFloor(game.floor + 1, true);
  }

  /** Validate `typed` as a spell; if it passes, resolve the whole turn (strike or ward, blow). */
  function cast() {
    if (game.screen !== SCREEN_PLAY) return false;
    const word = game.typed.toLowerCase();
    if (word.length < 2) return refuse('A spell needs at least two runes.');
    if (!dictionary.has(word)) return refuse(`The lexicon does not know "${word}".`);
    if (dictionary.isSpent(word)) return refuse('That spell is already spent.');
    if (!rackCanSpell(game.rack, word)) return refuse('Your rack does not hold those runes.');

    dictionary.markSpent(word);
    const length = word.length;
    const rare = [...word.toUpperCase()].some((ch) => RARE_RUNES.includes(ch));
    game.stats.longest = Math.max(game.stats.longest, length);
    effects.beam(VIEW.width / 2, SPELL_Y - 30, BOSS_POS.x, BOSS_POS.y + 40, rare ? COLORS.gold : COLORS.rune, rare ? 10 : 6);

    if (length === 2) {
      game.combo = Math.min(COMBO_CAP, game.combo + 1);
      game.stats.wards += 1;
      const chip = WARD_CHIP;
      game.boss.hp -= chip;
      game.score += chip;
      game.stats.damage += chip;
      audio.ward();
      effects.flush('95, 227, 177', 0.22);
      effects.float(VIEW.width / 2, MESSAGE_Y - 30, 'WARDED', COLORS.ward, 36);
      say(`Your ward (${word}) swallows the next blow.`, COLORS.ward);
    } else {
      const damage = Math.round(3 * length * (rare ? 2 : 1) * comboMultiplier());
      game.boss.hp -= damage;
      game.score += damage;
      game.stats.damage += damage;
      if (rare) {
        game.stats.crits += 1;
        audio.cast(length);
        audio.crit();
        effects.kick(20);
        effects.flush('242, 193, 78', 0.3);
        effects.float(BOSS_POS.x, BOSS_POS.y - 60, 'CRITICAL!', COLORS.gold, 40);
      } else {
        audio.cast(length);
        effects.kick(8);
      }
      effects.burst(BOSS_POS.x, BOSS_POS.y + 30, rare ? COLORS.gold : COLORS.rune, rare ? 60 : 30);
      effects.float(BOSS_POS.x, BOSS_POS.y, `-${damage}`, COLORS.gold, 42);
      say(`${word} sears the ghost for ${damage}.`, COLORS.gold);
    }

    if (game.boss.hp <= 0) {
      game.rack = consumeFromRack(game.rack, word);
      game.rack = runebag.topUp(game.rack, game.floor + 1);
      game.typed = '';
      clearFloor();
      return true;
    }

    if (length > 2) {
      const armor = length - 2;
      const blow = game.boss.blow;
      const taken = Math.max(0, blow - armor);
      if (taken > 0) {
        game.hp -= taken;
        game.combo = 0;
        audio.hurt();
        effects.flush('227, 79, 79', 0.3);
        effects.kick(12);
        effects.float(150, 96, `-${taken}`, COLORS.blood, 34);
        say(`${game.boss.name} strikes back for ${taken}.`, COLORS.blood);
      } else {
        say(`The blow lands for nothing - your armour of ${armor} held.`, COLORS.ward);
      }
    }

    const spec = FLOORS[game.floor];
    game.boss.blow = rollInt(random, spec.blow[0], spec.blow[1]);
    game.rack = consumeFromRack(game.rack, word);
    game.rack = runebag.topUp(game.rack, game.floor + 1);
    game.typed = '';

    if (game.hp <= 0) {
      game.screen = SCREEN_LOSE;
      audio.defeat();
    }
    return true;
  }

  function update(dt) {
    game.time += dt;
    if (game.message !== null) {
      game.message.timer -= dt;
      if (game.message.timer <= 0) game.message = null;
    }
    if (game.banner !== null) {
      game.banner.timer -= dt;
      if (game.banner.timer <= 0) game.banner = null;
    }
  }

  return game;
}
