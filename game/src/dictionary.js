// The lexicon: which strings are spells. A word is a spell when the embedded list knows it or it
// is one of the two-rune wards listed below; each spell may be cast only once per run, so the
// dictionary also tracks what has been spent. All data is local — nothing reaches the network.
import WORDS from './wordlist.min.js';

/** Extra two-rune wards beyond the common-word list, hand-picked for playability. */
const WARD_RUNES = new Set([
  'ah', 'ai', 'al', 'aw', 'ax', 'ay', 'eh', 'el', 'em', 'en', 'er', 'ex', 'ha', 'ho',
  'id', 'li', 'lo', 'ma', 'mm', 'mo', 'mu', 'na', 'ne', 'nu', 'od', 'oe', 'oi', 'om',
  'op', 'os', 'ow', 'ox', 'pa', 'pe', 'pi', 'po', 're', 'sh', 'si', 'ta', 'te', 'th',
  'ti', 'uh', 'um', 'un', 'ur', 'ut', 'wo', 'xi', 'xu', 'ya', 'ye', 'yo', 'za',
]);

const KNOWN = new Set(WORDS.split(','));

/** Sorted longest-first so the screenshot autopilot can find a strong spellable word quickly. */
export const WORDS_BY_LENGTH = [...KNOWN].sort((a, b) => b.length - a.length || (a < b ? -1 : 1));

export function createDictionary() {
  const spent = new Set();
  return {
    /** True when `word` (lowercase) is a spell the lexicon knows. */
    has(word) {
      return KNOWN.has(word) || WARD_RUNES.has(word);
    },
    /** True once this run's cast of `word` has landed; repeats are refused. */
    isSpent(word) {
      return spent.has(word);
    },
    markSpent(word) {
      spent.add(word);
    },
    reset() {
      spent.clear();
    },
  };
}
