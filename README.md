# neon-harbor-runner-nabilavip

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/alfarelbimaa/neon-harbor-runner-nabilavip/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/alfarelbimaa/neon-harbor-runner-nabilavip/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**Neon Harbor Runner — VX-9 Night Jet over the Neon Harbor** is an original browser flight game. You fly the VX-9, a twin-tail night jet with lit canopy and twin afterburners, in chase view (or cockpit view with C, twin multifunction displays and all) over a neon harbour at night: aurora ribbons, a full moon, lit towers and a reflective channel grid. Thread **6 numbered neon gates** centred to build your combo, sip **energy cells** to refill fuel and patch hull, dodge **patrol drones** (near misses pay), mind the stall below 148 kt, then land slow, centred and gentle on the **lit deck** for an S grade. Three missions — Harbor Run, Storm Courier (crosswind gusts), Night Intercept (tight gates, fast drones, thin fuel). The glass HUD is built to be read at a glance: ALT and SPD tapes, compass tape with HDG, objective pill, gate/cell/combo chips, hull and fuel bars, and a target cue. A/D or mouse banks, W/S climbs and dives, SHIFT/CTRL works the throttle, SPACE lights the afterburner, F is the air brake, T hands the jet to the autopilot demo, H is the pilot briefing, P pauses, R restarts, M mutes. Synthesized WebAudio turbine, chimes and warnings; no assets, no network requests, plays offline from static files.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

No build step: `game/index.html` plus its CSS and ES modules are the whole game. `node main.ts` (with `MAKEFUN_OUTPUT_DIR=out`) writes the hand-in: game, screenshots and `dossier.json`. Screenshot states live at `?shot=cover|cockpit|title|victory`, and `?demo` starts the autopilot.

Source is split by job: `game/src/course.js` (missions, gate line, cells, drones, towers, deck, scoring), `flight-model.js` (throttle/bank/pitch physics, stall, wind, collisions, autopilot), `scenery.js` (aurora sky, moon, harbour grid, towers, gates, deck), `aircraft.js` (VX-9 chase view and cockpit frame), `hud.js` (glass instruments, title, briefing, verdict), `audio.js` (synthesized sound), `main.js` (input, loop, cameras, particles, screenshot staging).

---

<sub>Entered on [make.fun](https://make.fun/?ref=3pzfwdbc&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>
