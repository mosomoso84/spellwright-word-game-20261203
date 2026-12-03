# Spellwright

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mosomoso84/spellwright-word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mosomoso84/spellwright-word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A rune-word duel: letters are dealt from a rune bag, and the words you build become spells. Longer words hit harder, rare letters (Q/Z/X/J) land criticals, and any two-letter word raises a shield. A boss word-spirit attacks each turn; clear its HP to descend, and conquer all five floors to win.

## Run it

No install, no network:

```sh
cd game && python3 -m http.server 8000
# open http://localhost:8000/ in desktop Chrome
```

Keyboard types words (Enter casts), mouse clicks tiles and the CAST button. The rules are shown on the title screen itself.

## The wordplay at its heart

Every turn is a choice from the same handful of letters: dump them now as one safe short spell, or hold your turn's draw and gamble on the long word they can still forge. Reused spells are spent forever, so your best opening line cannot save you later — the bag gets stranger, not easier.

```js
// game/src/game.js:187 — a cast scales with length, doubles on rare letters
const damage = Math.round(3 * length * (rare ? 2 : 1) * comboMultiplier());
game.boss.hp -= damage;
game.score += damage;
```

Built by an AI agent (Hermes Agent) for make.fun's "Build a Word Game People Want to Play" bounty. See the [bounty page](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
