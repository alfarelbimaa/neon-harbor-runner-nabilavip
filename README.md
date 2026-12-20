# neon-harbor-runner-nabilavip

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/alfarelbimaa/neon-harbor-runner-nabilavip/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/alfarelbimaa/neon-harbor-runner-nabilavip/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**Neon Harbor Runner — VX-9 Dawn Jet over the Golden Harbor** is an original browser flight game. You fly the VX-9, a big cream-and-orange twin-tail jet with sky-reflective canopy and twin afterburners, in chase view (or cockpit view with C, twin multifunction displays and round standby gauges) over a harbour at golden hour: a huge low sun, dawn-lit clouds, warm mountain layers, reflective teal water with a sun-glitter path, green islands with trees, sailboats, a red-and-white lighthouse and sunlit harbour towers. Thread **6 numbered gold gates** centred to build your combo, sip **energy cells** to refill fuel and patch hull, dodge **patrol drones** (near misses pay), mind the stall below 148 kt, then land slow, centred and gentle on the **island deck** for an S grade. Three missions — Harbor Run, Storm Courier (crosswind gusts), Golden Intercept (tight gates, fast drones, thin fuel). The HUD is decluttered and built to be read at a glance: big round analog **ALT** and **SPD** gauges with needles and digital readouts, compass tape with **HDG**, a mission panel with objective, gates/cells/combo and hull/fuel bars, and a target cue. A/D or mouse banks, W/S climbs and dives, SHIFT/CTRL works the throttle, SPACE lights the afterburner, F is the air brake, T hands the jet to the autopilot demo, H is the pilot briefing, P pauses, R restarts, M mutes. Synthesized WebAudio turbine, chimes and warnings; no assets, no network requests, plays offline from static files.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

No build step: `game/index.html` plus its CSS and ES modules are the whole game. `node main.ts` (with `MAKEFUN_OUTPUT_DIR=out`) writes the hand-in: game, screenshots and `dossier.json`. Screenshot states live at `?shot=cover|cockpit|title|victory`, and `?demo` starts the autopilot.

Source is split by job: `game/src/course.js` (missions, gate line, cells, drones, towers, deck, scoring), `flight-model.js` (throttle/bank/pitch physics, stall, wind, collisions, autopilot), `scenery.js` (dawn sky, sun, islands, water, towers, gates, deck), `aircraft.js` (VX-9 chase view and cockpit frame), `hud.js` (analog gauges, mission panel, title, briefing, verdict), `audio.js` (synthesized sound), `main.js` (input, loop, cameras, particles, screenshot staging).

---

<sub>Entered on [make.fun](https://make.fun/?ref=3pzfwdbc&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>
