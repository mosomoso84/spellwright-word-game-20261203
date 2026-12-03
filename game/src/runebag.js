// The rune sack: an infinite bag of weighted letters that deals the rack. Higher floors deal more
// rare runes (Q X Z J) and extra vowels, so big spells stay possible while crits get easier to
// land. Draws come from the run's seeded random, so a given seed always deals the same rack.
import { LETTER_WEIGHTS, RACK_SIZE, RARE_RUNES, VOWEL_BONUS_PER_FLOOR } from './config.js';

export function createRunebag(random) {
  let letters = [];

  /** Rebuild the bag for `floor` (1-based): base weights, rare runes and vowels boosted. */
  function refill(floor) {
    letters = [];
    for (const [letter, weight] of Object.entries(LETTER_WEIGHTS)) {
      const rare = RARE_RUNES.includes(letter);
      const copies = weight + (rare ? floor : 0);
      for (let i = 0; i < copies; i += 1) letters.push(letter);
    }
    for (const vowel of 'AEIOU') {
      for (let i = 0; i < VOWEL_BONUS_PER_FLOOR * floor; i += 1) letters.push(vowel);
    }
  }

  function drawOne() {
    if (letters.length === 0) refill(1);
    return letters[Math.floor(random() * letters.length)];
  }

  /** A fresh rack of RACK_SIZE letters for `floor`. */
  function deal(floor) {
    refill(floor);
    const rack = [];
    while (rack.length < RACK_SIZE) rack.push(drawOne());
    return rack;
  }

  return {
    deal,
    /** Replace `rack` with a brand-new deal at the same floor (the ford). */
    reroll(rack, floor) {
      for (const tile of rack) letters.push(tile);
      const fresh = [];
      while (fresh.length < RACK_SIZE) fresh.push(drawOne());
      return fresh;
    },
    /** Return a copy of `rack` topped back up to RACK_SIZE letters from the bag. */
    topUp(rack, floor) {
      if (letters.length === 0) refill(floor);
      const full = [...rack];
      while (full.length < RACK_SIZE) full.push(drawOne());
      return full;
    },
  };
}

/** Letter counts of a string, as a Map — used everywhere to check "can the rack spell this". */
export function letterCounts(text) {
  const counts = new Map();
  for (const ch of text) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  return counts;
}

/** True when `rack` (array of letters) holds every letter of `word` the right number of times. */
export function rackCanSpell(rack, word) {
  const pool = new Map();
  for (const tile of rack) pool.set(tile, (pool.get(tile) ?? 0) + 1);
  for (const [ch, need] of letterCounts(word.toUpperCase())) {
    if ((pool.get(ch) ?? 0) < need) return false;
  }
  return true;
}

/** Remove one copy of each letter of `word` from `rack`, returning the new rack. */
export function consumeFromRack(rack, word) {
  const left = [...rack];
  for (const ch of word.toUpperCase()) {
    const index = left.indexOf(ch);
    if (index !== -1) left.splice(index, 1);
  }
  return left;
}
