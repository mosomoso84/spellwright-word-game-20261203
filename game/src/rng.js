// A deterministic pseudo-random source (mulberry32). The game takes one of these at startup,
// seeded from the URL's ?seed= when present, so a screenshot scene replays the same deal and blow
// rolls every time while normal play varies. random() returns floats in [0, 1).

export function createRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a += 0x6d2b79f5;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer in [min, max], both ends included. */
export function rollInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}
