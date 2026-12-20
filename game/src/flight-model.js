// flight-model.js — the jet itself: throttle, bank, pitch, stall, wind,
// afterburner, collisions with gates/cells/drones/towers/deck, and the
// autopilot that flies the demo (and proves the course is beatable).
import { buildCourse, droneX, landingGrade } from './course.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function newRun(missionIndex = 0) {
  const course = buildCourse(missionIndex);
  return {
    course, missionIndex, phase: 'fly', time: 0, message: '', messageT: 0,
    plane: {
      x: 0, y: 56, z: 0, vx: 0, vy: 0, bank: 0, pitch: 0,
      speed: 238, throttle: 0.62, heading: 42, boosting: false, braking: false,
    },
    hull: 100, fuel: course.mission.fuel, combo: 0, bestCombo: 0,
    gatesHit: 0, cells: 0, nearMiss: 0, gatePoints: 0, comboPoints: 0,
    landingPoints: 0, landing: null, shake: 0, events: [],
  };
}

export function nextGate(run) {
  return run.course.gates.find((g) => g.state === 'open') || null;
}

export function altitudeFt(run) { return Math.round(run.plane.y * 38); }

// One physics step. input: {bank:-1..1, pitch:-1..1, throttleDelta, boost, brake}
export function stepRun(run, input, dt) {
  if (run.phase !== 'fly' && run.phase !== 'rollout') return run;
  const p = run.plane, m = run.course.mission;
  run.time += dt;
  run.messageT = Math.max(0, run.messageT - dt);
  run.shake = Math.max(0, run.shake - dt * 2.2);

  p.throttle = clamp(p.throttle + (input.throttleDelta || 0) * dt, 0, 1);
  p.boosting = Boolean(input.boost) && run.fuel > 1 && run.phase === 'fly';
  p.braking = Boolean(input.brake);
  const targetBank = clamp(input.bank || 0, -1, 1);
  p.bank += (targetBank - p.bank) * Math.min(1, dt * 5.5);
  p.pitch += (clamp(input.pitch || 0, -1, 1) - p.pitch) * Math.min(1, dt * 5);

  const wind = m.wind ? Math.sin(run.time * 0.55) * m.wind : 0;
  const stall = p.speed < 148 && p.pitch > 0.25;
  p.vx = p.bank * 40 + wind;
  p.vy = p.pitch * 31 - (stall ? 17 : 0) - Math.max(0, 150 - p.speed) * 0.05;

  const cruise = 128 + p.throttle * 178 + (p.boosting ? 74 : 0) - (p.braking ? 62 : 0);
  const climbDrag = p.pitch > 0 ? p.pitch * 26 : p.pitch * 12;
  p.speed += (cruise - climbDrag - p.speed) * Math.min(1, dt * 0.85);
  p.speed = clamp(p.speed, 92, 392);
  p.heading = (p.heading + p.bank * dt * 21 + 360) % 360;

  const prevZ = p.z;
  p.x = clamp(p.x + p.vx * dt, -72, 72);
  p.y = clamp(p.y + p.vy * dt, 0, 104);
  p.z += p.speed * 0.30 * dt;

  run.fuel = clamp(run.fuel - dt * (0.55 + p.throttle * 1.15 + (p.boosting ? 3.4 : 0)), 0, 100);
  if (run.fuel <= 0) { p.throttle = Math.min(p.throttle, 0.25); warn(run, 'FUEL EMPTY — GLIDE TO THE DECK'); }
  if (stall) warn(run, 'STALL — NOSE DOWN, ADD POWER');
  if (p.y < 12 && run.phase === 'fly' && p.z < run.course.deck.z0 - 160) warn(run, 'LOW — PULL UP');

  crossGates(run, prevZ);
  crossCells(run, prevZ);
  crossDrones(run, prevZ);
  crossTowers(run, prevZ);
  touchGround(run);
  return run;
}

function warn(run, text) {
  if (run.message !== text || run.messageT <= 0) { run.message = text; run.messageT = 1.6; }
}
function say(run, text) { run.message = text; run.messageT = 2.2; run.events.push(text); }

function crossGates(run, prevZ) {
  const p = run.plane;
  for (const g of run.course.gates) {
    if (g.state !== 'open' || prevZ >= g.z || p.z < g.z) continue;
    const dist = Math.hypot(p.x - g.x, (p.y - g.y) * 1.12);
    if (dist <= g.r) {
      g.state = 'hit'; run.gatesHit++; run.combo++;
      run.bestCombo = Math.max(run.bestCombo, run.combo);
      run.gatePoints += 620;
      const centre = dist <= g.r * 0.38;
      const bonus = (centre ? 340 : 0) + (run.combo - 1) * 90;
      run.comboPoints += bonus;
      say(run, centre ? `GATE ${g.n} CENTRED +${620 + bonus}` : `GATE ${g.n} CLEAR +${620 + bonus}`);
      run.events.push(`gate:${g.n}:${centre ? 'centre' : 'clear'}`);
    } else {
      g.state = 'missed'; run.combo = 0;
      say(run, `GATE ${g.n} MISSED — COMBO LOST`);
      run.events.push(`gate:${g.n}:missed`);
    }
  }
}

function crossCells(run, prevZ) {
  const p = run.plane;
  for (const c of run.course.cells) {
    if (c.taken || prevZ >= c.z || p.z < c.z) continue;
    if (Math.hypot(p.x - c.x, p.y - c.y) <= 12) {
      c.taken = true; run.cells++;
      run.fuel = clamp(run.fuel + 17, 0, 100);
      run.hull = clamp(run.hull + 4, 0, 100);
      say(run, 'ENERGY CELL +FUEL');
      run.events.push('cell');
    }
  }
}

function crossDrones(run, prevZ) {
  const p = run.plane;
  for (const d of run.course.drones) {
    if (d.hit || prevZ >= d.z || p.z < d.z) continue;
    const dist = Math.hypot(p.x - droneX(d, run.time, run.course.mission), p.y - d.y);
    if (dist <= 7.5) {
      d.hit = true; run.hull -= 19; run.shake = 1; run.combo = 0;
      say(run, 'DRONE STRIKE — HULL DAMAGE');
      run.events.push('drone-hit');
      if (run.hull <= 0) { run.phase = 'crashed'; run.events.push('crash'); }
    } else if (dist <= 15) {
      run.nearMiss++; say(run, 'NEAR MISS +160'); run.events.push('near-miss');
    }
  }
}

function crossTowers(run, prevZ) {
  const p = run.plane;
  for (const t of run.course.towers || []) {
    if (prevZ >= t.z || p.z < t.z) continue;
    if (Math.abs(p.x - t.x) < t.w / 2 + 3 && p.y < t.h) {
      run.hull -= 24; run.shake = 1; p.x += p.x < t.x ? -9 : 9;
      say(run, 'TOWER CLIP — HULL DAMAGE'); run.events.push('tower-hit');
      if (run.hull <= 0) { run.phase = 'crashed'; run.events.push('crash'); }
    }
  }
}

function touchGround(run) {
  const p = run.plane, deck = run.course.deck;
  if (run.phase === 'rollout') {
    p.y = 2.2; p.vy = 0; p.bank *= 0.9;
    p.speed = Math.max(0, p.speed - 46 * 0.016 * 4);
    if (p.z > deck.z1 - 30 || p.speed < 58) { run.phase = 'landed'; run.events.push('landed'); }
    return;
  }
  if (p.y > 2.6) return;
  const onDeck = p.z >= deck.z0 && p.z <= deck.z1 && Math.abs(p.x) <= deck.halfWidth + 2;
  if (onDeck) {
    if (p.speed > 228) {
      p.y = 9; p.vy = 8; run.hull -= 8; run.shake = 0.7;
      say(run, 'TOO FAST — BOUNCED, GO AROUND OR BRAKE (F)');
      run.events.push('bounce');
      return;
    }
    run.landing = landingGrade({ x: p.x, speed: p.speed, descent: p.vy });
    run.landingPoints = run.landing.points;
    run.phase = 'rollout';
    say(run, `TOUCHDOWN — LANDING GRADE ${run.landing.grade}`);
    run.events.push('touchdown');
  } else if (p.z > deck.z1) {
    run.phase = 'crashed'; say(run, 'OVERSHOT THE DECK'); run.events.push('crash');
  } else {
    run.hull -= p.speed > 210 ? 100 : 34; run.shake = 1;
    if (run.hull <= 0) { run.phase = 'crashed'; say(run, 'HARBOR IMPACT'); run.events.push('crash'); }
    else { p.y = 10; p.vy = 9; say(run, 'WATER SKIM — HULL DAMAGE'); run.events.push('skim'); }
  }
}

// The demo pilot: aims at the next gate, sips a cell when fuel is thin,
// then flies a stabilised approach and brakes onto the deck.
export function autopilotInput(run) {
  const p = run.plane;
  let tx = 0, ty = 46;
  const gate = nextGate(run);
  const cell = run.course.cells.find((c) => !c.taken && c.z > p.z + 20);
  if (gate) { tx = gate.x; ty = gate.y; }
  if (cell && run.fuel < 46 && (!gate || cell.z < gate.z)) { tx = cell.x; ty = cell.y; }
  if (!gate) {
    const deck = run.course.deck;
    if (p.z < deck.z0 - 260) { tx = 0; ty = 34; }
    else if (p.z < deck.touchdownZ - 90) { tx = 0; ty = 14; }
    else { tx = 0; ty = 2; }
  }
  const dz = Math.max(40, (gate ? gate.z : run.course.deck.touchdownZ) - p.z);
  const wantVx = clamp((tx - p.x) * 1.15, -38, 38);
  const wantVy = clamp((ty - p.y) * 1.05, -27, 27);
  const landing = !gate && p.z > run.course.deck.z0 - 420;
  return {
    bank: clamp((wantVx - (run.course.mission.wind ? Math.sin(run.time * 0.55) * run.course.mission.wind : 0)) / 40, -1, 1),
    pitch: clamp(wantVy / 31, -1, 1),
    throttleDelta: landing ? (p.speed > 176 ? -1.4 : 0.4) : (p.speed < 252 ? 0.9 : -0.2),
    boost: Boolean(gate) && dz > 300 && Math.abs(tx - p.x) < 9 && Math.abs(ty - p.y) < 9 && run.fuel > 55,
    brake: landing && p.speed > 188,
  };
}
