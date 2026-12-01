# Verdant Acres

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/shiyichen413-ops/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/shiyichen413-ops/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A small four-season gardening game that plays offline in a desktop
browser. Till the soil, plant seeds, keep them watered from the well,
and pick each crop while its outline glows gold. Every crop — carrot,
strawberry, tomato, sunflower, pumpkin — grows through seed, sprout and
growing stages into a mature plant, has a favourite season and one it
hates, and spoils if it waits too long after ripening. Sell the harvest,
buy better seeds, work withered crops back into the soil as compost,
and face the Harvest Festival scoring at the end of the 28-day year.

## Play

```sh
node serve.ts            # then open http://localhost:8080
```

Or open `game/index.html` in a desktop browser. Keyboard and mouse:
click a plot to use the held tool on it; keys 1–5 switch between hoe,
seeds, watering can, harvest and compost; Q/E cycle the selected seed;
WASD or the arrow keys stroll the gardener; R starts a new garden.

## Screenshots

1. `screenshots/1-spring.jpg` — spring planting: carrot rows up, a weed in bed four.
2. `screenshots/2-summer.jpg` — summer watering: ripe tomatoes and a sunflower, dry soil to tend.
3. `screenshots/3-autumn.jpg` — autumn harvest: pumpkins ready, one tomato left too long.
4. `screenshots/4-winter.jpg` — winter rest: snow falling, two hardy carrot beds pushing on.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library in
`vendor/makefun-game.ts` (copied unchanged from the competition kit).
The screenshots are real renders of the game's own staged scenes
(`game/?shot=spring`, `?shot=summer`, `?shot=autumn`, `?shot=winter`).

Entered on [make.fun](https://make.fun/?ref=ybz8x0d2&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards
