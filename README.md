# neon-harbor-runner-nabilavip

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/alfarelbimaa/neon-harbor-runner-nabilavip/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/alfarelbimaa/neon-harbor-runner-nabilavip/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**Neon Harbor Runner — Sunset Afterburner** is an original browser flight game flown into a synthwave dusk: one giant gunmetal VX-9 jet with magenta leading edges and cyan cheatlines, banked inside one huge gold gate ring with a magenta halo, a striped sun sinking into the channel behind it, early stars over purple mountains, and a lit harbour city — warm tower windows, neon rooflines, cyan and magenta shorelines — reflecting in dark water. Thread **6 gold gates** centred to build your combo, sip **energy cells** to refill fuel and patch hull, dodge **patrol drones** (near misses pay), mind the stall below 148 kt, then land slow, centred and gentle on the **island deck** for an S grade. Three missions — Harbor Run, Storm Courier (crosswind gusts), Golden Intercept (tight gates, fast drones, thin fuel). Chase view, or cockpit view with C (twin multifunction displays, attitude ball, standby gauges). The HUD is huge and readable over the dusk: **ALT** bottom-left, **SPD** bottom-right, **HDG** top-centre, one gate-distance line, two slim hull/fuel bars. A/D or mouse banks, W/S climbs and dives, SHIFT/CTRL works the throttle, SPACE lights the afterburner (speed lines and shock diamonds), Q/E barrel-rolls the jet, F is the air brake, T hands the jet to the autopilot demo, H is the pilot briefing, P pauses, R restarts, M mutes. Synthesized WebAudio turbine, chimes and warnings; no assets, no network requests, plays offline from static files.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

No build step: `game/index.html` plus its CSS and ES modules are the whole game. `node main.ts` (with `MAKEFUN_OUTPUT_DIR=out`) writes the hand-in: game, screenshots and `dossier.json`. Screenshot states live at `?shot=cover|cockpit|title|victory`, and `?demo` starts the autopilot.

Source is split by job: `game/src/course.js` (missions, gate line, cells, drones, towers, deck, scoring), `flight-model.js` (throttle/bank/pitch physics, stall, wind, collisions, autopilot), `scenery.js` (striped sunset, stars, layered mountains, sun-reflection channel, lit harbour city, neon-roofed towers, haloed gold ring, deck), `aircraft.js` (gunmetal VX-9 chase view with barrel roll and dusk cockpit frame), `hud.js` (huge ALT/SPD/HDG readouts, sunset-gradient title, briefing, verdict), `audio.js` (synthesized sound), `main.js` (input incl. Q/E barrel roll, loop, cameras, particles, afterburner speed lines, screenshot staging).

---

<sub>Entered on [make.fun](https://make.fun/?ref=3pzfwdbc&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>
