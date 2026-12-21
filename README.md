# neon-harbor-runner-nabilavip

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/alfarelbimaa/neon-harbor-runner-nabilavip/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/alfarelbimaa/neon-harbor-runner-nabilavip/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**Neon Harbor Runner — One Jet, Six Gold Gates** is an original browser flight game built around a single readable image: one giant cream-and-orange VX-9 twin-tail jet, centred inside one huge gold gate ring, on a clean high-contrast blue sky. Nothing competes with it — three flat clouds at the edges, one low mountain silhouette, a plain teal channel between two green banks, and flat slate tower silhouettes at the sides. Thread **6 gold gates** centred to build your combo, sip **energy cells** to refill fuel and patch hull, dodge **patrol drones** (near misses pay), mind the stall below 148 kt, then land slow, centred and gentle on the **island deck** for an S grade. Three missions — Harbor Run, Storm Courier (crosswind gusts), Golden Intercept (tight gates, fast drones, thin fuel). Chase view, or cockpit view with C (twin multifunction displays, attitude ball, standby gauges). The HUD is minimal and huge: **ALT** bottom-left, **SPD** bottom-right, **HDG** top-centre, one gate-distance line, two slim hull/fuel bars. A/D or mouse banks, W/S climbs and dives, SHIFT/CTRL works the throttle, SPACE lights the afterburner, F is the air brake, T hands the jet to the autopilot demo, H is the pilot briefing, P pauses, R restarts, M mutes. Synthesized WebAudio turbine, chimes and warnings; no assets, no network requests, plays offline from static files.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

No build step: `game/index.html` plus its CSS and ES modules are the whole game. `node main.ts` (with `MAKEFUN_OUTPUT_DIR=out`) writes the hand-in: game, screenshots and `dossier.json`. Screenshot states live at `?shot=cover|cockpit|title|victory`, and `?demo` starts the autopilot.

Source is split by job: `game/src/course.js` (missions, gate line, cells, drones, towers, deck, scoring), `flight-model.js` (throttle/bank/pitch physics, stall, wind, collisions, autopilot), `scenery.js` (clean sky, channel, banks, tower silhouettes, gold ring, deck), `aircraft.js` (VX-9 chase view and cockpit frame), `hud.js` (minimal huge ALT/SPD/HDG readouts, title, briefing, verdict), `audio.js` (synthesized sound), `main.js` (input, loop, cameras, particles, screenshot staging).

---

<sub>Entered on [make.fun](https://make.fun/?ref=3pzfwdbc&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>
