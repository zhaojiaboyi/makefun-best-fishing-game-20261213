# makefun-best-fishing-game-20261213

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/zhaojiaboyi/makefun-best-fishing-game-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/zhaojiaboyi/makefun-best-fishing-game-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Emberwater — a day on the dock.** A complete fishing game in the browser:
four spots (old pier, reed shallows, deep channel, moonlit cove), a lake
that changes by the hour, four lures, and twelve species from Glass Minnow
to the Dock King. Charge a cast into the shallows, mid-water or the deep
drop; read the bobber and hook on the dip; then work the line tension —
reel hard in the green, feather the red, ease off when the fish runs.
Every catch lands in the log with its weight and worth, and the dock shop
turns winnings into longer rods, stronger line, smoother reels and a finer
creel. Original art, names and synthesized sound; no libraries, no network.

## Run it

```sh
# play: serve the static game and open it
python3 -m http.server 8080 --directory game
# then visit http://localhost:8080

# hand in: copy game + screenshots to out/ and write the dossier
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: mouse aims, hold + release mouse or SPACE casts, click on the
**!** to hook, hold to reel. Keys 1–4 change spot, Q/E swap lure, M mutes.

---

<sub>Entered on [make.fun](https://make.fun/?ref=d5g22vsp&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
