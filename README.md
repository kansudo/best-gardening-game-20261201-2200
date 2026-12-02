# Verdant Acres — a four-season garden game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/kansudo/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/kansudo/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Entry for [Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200) on make.fun.

## The game

Plant, water, harvest, and mind the seasons in **Verdant Acres**. Four beds, 24 plots,
six crops on different schedules — quick radishes, slow autumn pumpkins — with soil
moisture that carries between days, rain that waters everything, weeds that sprout
overnight, a daily order that pays a bonus, and a season goal to chase.

- **Plant** seeds from your pouch (click a seed to pick it), **water** with the can,
  **harvest** ripe crops glowing gold, **dig** weeds out with the shovel.
- **Seasons**: 8 days each. In-season crops grow a day faster and sell for 25% more.
  Winter stops all growth — harvest before the cold.
- **Weather**: sunny days dry the soil, rain waters every plot for free.
- **Economy**: seeds cost coins, harvests sell at once, the daily order pays a bonus,
  and the season goal (earn 150 coins by the end of summer) keeps every planting
  decision honest.

Keyboard: `1–4` tools, `Space` ends the day. Mouse: click a plot to use the tool.

## Play it

Open `game/index.html` in a desktop browser (served over HTTP, e.g. `node serve.ts`
or any static server). No network requests, no build step — plain HTML, CSS and
vanilla JS modules under `game/`, with WebAudio synth sounds and no assets.

## Layout

- `game/index.html` — page shell and HUD panels
- `game/styles.css` — the loam/leaf/cream visual direction
- `game/src/crops.js` — crop catalogue: schedules, seasons, prices
- `game/src/seasons.js` — calendar, weather, deterministic PRNG
- `game/src/state.js` — game state: plots, purse, orders, goals
- `game/src/garden.js` — planting, watering, overnight growth, harvest
- `game/src/shop.js` — seed shop, daily orders, season goal
- `game/src/audio.js` — WebAudio sounds
- `game/src/render.js` — canvas drawing: beds, plants, tools in hand
- `game/src/input.js` — mouse and keyboard
- `game/src/shots.js` — staged screenshot scenes (`?shot=cover|plant|harvest|autumn`)
- `game/src/main.js` — game loop, HUD, day cycle
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the kit library
- `screenshots/` — four real renders of the game's own code

## License

MIT — see `LICENSE`.
