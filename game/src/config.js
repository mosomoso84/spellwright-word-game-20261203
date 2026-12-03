// All tuning numbers and shared constants for Spellwright: the view, the rack, the five floors,
// the combat formulas' caps, the rare runes and the palette. Nothing here knows about state; the
// modules that do import these values so one edit retunes the whole game.

export const VIEW = { width: 960, height: 600 };

/** Tiles sit in a row near the bottom; TILE.x0 centres RACK_SIZE tiles of TILE.size with TILE.gap. */
export const RACK_SIZE = 7;
export const TILE = { size: 68, gap: 22, y: 466 };
TILE.x0 = (VIEW.width - (RACK_SIZE * TILE.size + (RACK_SIZE - 1) * TILE.gap)) / 2;

/** The word being spelled is drawn centred on this baseline. */
export const SPELL_Y = 388;
/** Feedback messages and floating numbers live in this band between the boss and the spell line. */
export const MESSAGE_Y = 330;
/** Where the boss ghost hovers (its idle sway is added to this). */
export const BOSS_POS = { x: 480, y: 168 };

/** Player life, restored a little with each floor cleared. */
export const MAX_HP = 100;
export const FLOOR_HEAL = 20;

/** Q X Z J: any one of them in a word doubles the strike (a critical). */
export const RARE_RUNES = 'QXZJ';

/** Ward chip damage, combo step and cap, points per floor cleared. */
export const WARD_CHIP = 4;
export const COMBO_STEP = 0.2;
export const COMBO_CAP = 5;
export const FLOOR_BONUS = 150;
export const FORDES_AT_START = 3;
/** Once the free fords are spent, each further rack-ford costs this much life (blood tithe). */
export const BLOOD_TITHE = 5;

/** The five floors: boss name, hit points, blow range [min, max] and which glyph face to draw. */
export const FLOORS = [
  { name: 'Murkling', hp: 55, blow: [3, 7], glyph: 0 },
  { name: 'Cinderquill', hp: 90, blow: [5, 10], glyph: 1 },
  { name: 'Hollow Ode', hp: 130, blow: [7, 13], glyph: 2 },
  { name: 'Graven Hex', hp: 175, blow: [9, 16], glyph: 3 },
  { name: 'The Unword', hp: 230, blow: [11, 20], glyph: 4 },
];

/** Bag weights: roughly English letter frequency; rare runes rise with the floor. */
export const LETTER_WEIGHTS = {
  A: 8, B: 2, C: 3, D: 4, E: 12, F: 2, G: 2, H: 3, I: 7, J: 1, K: 1, L: 4, M: 3,
  N: 6, O: 7, P: 3, Q: 1, R: 6, S: 6, T: 9, U: 5, V: 1, W: 2, X: 1, Y: 2, Z: 1,
};
/** Extra copies of vowels dealt per floor so long words stay spellable as the bag deepens. */
export const VOWEL_BONUS_PER_FLOOR = 2;

export const COLORS = {
  ink: '#0c0f1a',
  parchment: '#e8dcc0',
  gold: '#f2c14e',
  goldDim: '#8a6d2f',
  rune: '#7fd4ff',
  blood: '#e34f4f',
  ward: '#5fe3b1',
  ghost: '#9aa7ff',
  panel: 'rgba(16, 20, 38, 0.82)',
};
