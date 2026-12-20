// course.js — the three dawn sorties over Neon Harbor: gate line, energy
// cells, patrol drones, harbour towers and the landing deck. Pure data and
// scoring rules, so the autopilot simulation in Node flies the same course
// the browser renders.

export const DECK = { z0: 1920, z1: 2200, halfWidth: 15, touchdownZ: 2010 };

export const MISSIONS = [
  {
    id: 1, name: 'Harbor Run', brief: 'Thread 6 gold gates at dawn, sip the cells, grease the deck.',
    gateRadius: 17, wind: 0, droneSpeed: 0.7, fuel: 100, par: 42,
  },
  {
    id: 2, name: 'Storm Courier', brief: 'Crosswind gusts shove the jet between the harbour towers.',
    gateRadius: 15, wind: 9, droneSpeed: 1.0, fuel: 92, par: 40,
  },
  {
    id: 3, name: 'Golden Intercept', brief: 'Tight gates, fast drones, thin fuel. No wasted turns.',
    gateRadius: 13, wind: 5, droneSpeed: 1.45, fuel: 82, par: 38,
  },
];

const GATE_LINE = [
  { z: 280, x: -14, y: 52 }, { z: 540, x: 16, y: 66 }, { z: 800, x: -20, y: 44 },
  { z: 1060, x: 12, y: 72 }, { z: 1320, x: -10, y: 50 }, { z: 1580, x: 6, y: 60 },
];

const CELL_LINE = [
  { z: 410, x: 2, y: 60 }, { z: 670, x: -4, y: 54 }, { z: 930, x: -6, y: 60 },
  { z: 1190, x: 2, y: 62 }, { z: 1450, x: -2, y: 56 }, { z: 1720, x: 0, y: 40 },
];

const DRONE_LINE = [
  { z: 650, x: 24, y: 58, phase: 0.4 }, { z: 920, x: -26, y: 64, phase: 2.1 },
  { z: 1180, x: 26, y: 46, phase: 4.0 }, { z: 1440, x: -24, y: 68, phase: 1.2 },
  { z: 1700, x: 20, y: 52, phase: 5.3 },
];

// Harbour towers flank the channel; clipping one costs hull. Heights and
// offsets are fixed so every pilot flies the same skyline.
export const TOWERS = [];
for (let i = 0; i < 26; i++) {
  const side = i % 2 === 0 ? -1 : 1;
  TOWERS.push({
    z: 120 + i * 82, x: side * (56 + (i * 37) % 34),
    w: 15 + (i * 13) % 11, h: 30 + (i * 29) % 44, hue: i % 3,
  });
}

export function buildCourse(missionIndex = 0) {
  const mission = MISSIONS[missionIndex] || MISSIONS[0];
  return {
    mission,
    gates: GATE_LINE.map((g, i) => ({ ...g, n: i + 1, r: mission.gateRadius, state: 'open' })),
    cells: CELL_LINE.map((c) => ({ ...c, taken: false })),
    drones: DRONE_LINE.map((d) => ({ ...d, hit: false })),
    towers: TOWERS,
    deck: { ...DECK },
  };
}

export function droneX(drone, time, mission) {
  return drone.x + Math.sin(time * mission.droneSpeed + drone.phase) * 13;
}

// Landing grade from touchdown quality: centreline, speed and descent.
export function landingGrade({ x, speed, descent }) {
  const centre = Math.max(0, 1 - Math.abs(x) / DECK.halfWidth);
  const pace = Math.max(0, 1 - Math.abs(speed - 168) / 90);
  const soft = Math.max(0, 1 - Math.abs(descent) / 26);
  const quality = centre * 0.45 + pace * 0.3 + soft * 0.25;
  const grade = quality > 0.86 ? 'S' : quality > 0.72 ? 'A' : quality > 0.55 ? 'B' : 'C';
  return { quality, grade, points: Math.round(quality * 1800) };
}

export function finalScore(run) {
  const rows = [
    ['Gold gates', run.gatePoints],
    ['Centre bonuses + combo', run.comboPoints],
    ['Energy cells', run.cells * 220],
    ['Near-miss drones', run.nearMiss * 160],
    ['Hull remaining', Math.round(run.hull) * 9],
    ['Fuel remaining', Math.round(run.fuel) * 6],
    ['Landing', run.landingPoints],
    ['Time bonus', Math.max(0, Math.round((run.par - run.time) * 35))],
  ];
  return { rows, total: rows.reduce((sum, [, v]) => sum + v, 0) };
}

export function scoreGrade(total, gatesHit) {
  if (gatesHit >= 6 && total >= 7200) return 'S';
  if (total >= 5800) return 'A';
  if (total >= 4200) return 'B';
  return 'C';
}
