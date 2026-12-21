// scenery.js — v3 radical declutter. One subject reads in one second:
// a giant jet inside one huge gold ring, on a clean high-contrast sky.
// No sun disc, birds, boats, lighthouse, buoys, glitter, trees or window
// grids competing with it — just a smooth sky gradient, three flat clouds
// at the edges, one low mountain silhouette, a plain teal channel between
// two green banks, flat slate tower silhouettes at the sides (they are
// real obstacles, so they stay visible), the gold gate ring, and the deck.
import { droneX } from './course.js';

export function makeView(w, h, run) {
  const p = run.plane;
  return {
    w, h, cx: w / 2, horizon: h * 0.52, focal: h * 1.55,
    camX: p.x * 0.94, camY: p.y + 6, camZ: p.z - 26,
  };
}

export function project(view, x, y, z) {
  const dz = z - view.camZ;
  if (dz < 2) return null;
  const s = view.focal / dz;
  return { x: view.cx + (x - view.camX) * s, y: view.horizon - (y - view.camY) * s, s, dz };
}

export function drawSky(ctx, view, time) {
  const { w, h, horizon } = view;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#0a3572');
  sky.addColorStop(0.45, '#1773b8');
  sky.addColorStop(0.8, '#6fc3e8');
  sky.addColorStop(1, '#d8f2fb');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, horizon + 2);

  // three flat clouds, parked at the edges so the centre stays empty
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  const drift = Math.sin(time * 0.05) * 10;
  for (const [fx, fy, s] of [[0.09, 0.21, 1.0], [0.91, 0.19, 0.85], [0.84, 0.34, 0.6]]) {
    const x = w * fx + drift, y = h * fy;
    ctx.beginPath();
    ctx.ellipse(x, y, 62 * s, 24 * s, 0, 0, 7);
    ctx.ellipse(x - 30 * s, y - 12 * s, 36 * s, 24 * s, 0, 0, 7);
    ctx.ellipse(x + 28 * s, y - 16 * s, 42 * s, 28 * s, 0, 0, 7);
    ctx.fill();
  }

  // one smooth, low mountain silhouette on the horizon
  ctx.beginPath(); ctx.moveTo(0, horizon + 2);
  for (let x = 0; x <= w; x += 32) {
    const peak = 26 + 30 * (0.5 + 0.5 * Math.sin(x * 0.004 + 1.7))
      + 14 * Math.sin(x * 0.011 + 0.4);
    ctx.lineTo(x, horizon - peak);
  }
  ctx.lineTo(w, horizon + 2); ctx.closePath();
  ctx.fillStyle = 'rgba(38,84,130,0.55)'; ctx.fill();
}

export function drawHarbor(ctx, view, run, time) {
  const { w, h, horizon } = view;
  void run; void time;
  // plain teal channel
  const water = ctx.createLinearGradient(0, horizon, 0, h);
  water.addColorStop(0, '#3d9db8'); water.addColorStop(0.4, '#17708f');
  water.addColorStop(1, '#0b4a66');
  ctx.fillStyle = water; ctx.fillRect(0, horizon, w, h - horizon);

  // two flat green banks either side of the channel, sandy waterline
  for (const side of [-1, 1]) {
    const inner = side * 46, outer = side * 220;
    const near = project(view, inner, 0, view.camZ + 20);
    const far = project(view, inner, 0, view.camZ + 980);
    const nearOut = project(view, outer, 0, view.camZ + 20);
    const farOut = project(view, outer, 0, view.camZ + 980);
    if (!near || !far || !nearOut || !farOut) continue;
    const land = ctx.createLinearGradient(0, horizon, 0, h);
    land.addColorStop(0, '#5da268'); land.addColorStop(1, '#2c6e46');
    ctx.beginPath();
    ctx.moveTo(far.x, far.y); ctx.lineTo(farOut.x, farOut.y);
    ctx.lineTo(nearOut.x, nearOut.y); ctx.lineTo(near.x, near.y);
    ctx.closePath(); ctx.fillStyle = land; ctx.fill();
    ctx.strokeStyle = '#f0d9a0'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(far.x, far.y); ctx.lineTo(near.x, near.y); ctx.stroke();
  }

  // sparse centreline dashes on the water — speed cue, nothing more
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineCap = 'round';
  const start = Math.floor((view.camZ + 40) / 90) * 90;
  for (let gz = start; gz < view.camZ + 820; gz += 90) {
    const a = project(view, 0, 0, gz), b = project(view, 0, 0, gz + 34);
    if (!a || !b) continue;
    ctx.lineWidth = Math.max(1.4, a.s * 0.5);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
}

// Flat slate silhouettes, no windows: real obstacles, kept readable but quiet.
export function drawTowers(ctx, view, run) {
  const towers = [...run.course.towers]
    .filter((t) => t.z > view.camZ + 70 && t.z < view.camZ + 900)
    .sort((a, b) => b.z - a.z);
  for (const t of towers) {
    const bl = project(view, t.x - t.w / 2, 0, t.z);
    const tr = project(view, t.x + t.w / 2, t.h, t.z);
    if (!bl || !tr) continue;
    const wpx = Math.max(2, tr.x - bl.x), hpx = Math.max(2, bl.y - tr.y);
    const alpha = Math.max(0.18, Math.min(0.78, (bl.dz - 70) / 240));
    ctx.fillStyle = `rgba(30,58,92,${alpha})`;
    ctx.fillRect(bl.x, tr.y, wpx, hpx);
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    ctx.fillRect(bl.x, tr.y, wpx * 0.22, hpx);
    ctx.fillStyle = `rgba(240,100,35,${alpha})`;
    ctx.fillRect(bl.x, tr.y, wpx, Math.max(2.5, hpx * 0.03));
  }
}

// The one ring that matters: thick gold, white core, one label. Other gates
// are thin faint outlines so the eye never has to choose.
export function drawGate(ctx, view, gate, isNext, time, showLabel = true) {
  const c = project(view, gate.x, gate.y, gate.z);
  if (!c || c.dz > 900) return;
  const rx = gate.r * c.s, ry = rx * 0.92;
  if (rx < 3) return;
  ctx.save();
  if (!isNext || gate.state !== 'open') {
    ctx.strokeStyle = gate.state === 'hit' ? 'rgba(34,197,94,0.55)'
      : gate.state === 'missed' ? 'rgba(148,163,184,0.45)' : 'rgba(255,183,3,0.40)';
    ctx.lineWidth = Math.max(2, rx * 0.05);
    ctx.beginPath(); ctx.ellipse(c.x, c.y, rx, ry, 0, 0, 7); ctx.stroke();
    ctx.restore();
    return;
  }
  const pulse = 1 + Math.sin(time * 5) * 0.015;
  ctx.shadowColor = '#ffb703'; ctx.shadowBlur = 30;
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = Math.max(6, rx * 0.11);
  ctx.beginPath(); ctx.ellipse(c.x, c.y, rx * pulse, ry * pulse, 0, 0, 7); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, rx * 0.035);
  ctx.beginPath(); ctx.ellipse(c.x, c.y, rx * pulse, ry * pulse, 0, 0, 7); ctx.stroke();
  if (rx > 34 && showLabel) {
    const label = `GATE ${gate.n} / 6`;
    ctx.font = `900 ${Math.min(34, Math.max(18, rx * 0.17))}px "Segoe UI", system-ui, Arial, sans-serif`;
    const tw = ctx.measureText(label).width + 34;
    const ly = c.y - ry * pulse - 56;
    ctx.fillStyle = '#0a2547';
    ctx.beginPath(); ctx.roundRect(c.x - tw / 2, ly, tw, 42, 21); ctx.fill();
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
    ctx.fillText(label, c.x, ly + 30);
  }
  ctx.restore();
}

export function drawCell(ctx, view, cell, time) {
  if (cell.taken) return;
  const c = project(view, cell.x, cell.y + Math.sin(time * 3 + cell.z) * 1.6, cell.z);
  if (!c || c.dz > 800) return;
  const r = Math.max(3, 4.6 * c.s);
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(time * 2.4);
  ctx.fillStyle = '#12c98a';
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.2, r * 0.14);
  ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.62, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.62, 0);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawDrone(ctx, view, drone, run, time) {
  if (drone.hit) return;
  const x = droneX(drone, run.time, run.course.mission);
  const c = project(view, x, drone.y + Math.sin(time * 4 + drone.phase) * 1.2, drone.z);
  if (!c || c.dz > 800) return;
  const r = Math.max(3.5, 5.2 * c.s);
  ctx.strokeStyle = '#33415e'; ctx.lineWidth = Math.max(1.6, r * 0.16);
  for (const [dx, dy] of [[-1, -0.55], [1, -0.55], [-1, 0.55], [1, 0.55]]) {
    ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + dx * r, c.y + dy * r); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(c.x + dx * r, c.y + dy * r, r * 0.44, r * 0.14, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = '#f4f6fa';
  ctx.beginPath(); ctx.ellipse(c.x, c.y, r * 0.56, r * 0.38, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#e86a2c'; ctx.lineWidth = Math.max(1.4, r * 0.12);
  ctx.beginPath(); ctx.ellipse(c.x, c.y, r * 0.56, r * 0.38, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = Math.sin(time * 7 + drone.phase) > 0 ? '#e81f3a' : '#8a1226';
  ctx.beginPath(); ctx.arc(c.x, c.y, Math.max(1.8, r * 0.19), 0, 7); ctx.fill();
}

export function drawDeck(ctx, view, run, time) {
  const deck = run.course.deck;
  const quad = (half, z0, z1) => [
    project(view, -half, 0, z0), project(view, half, 0, z0),
    project(view, half, 0, z1), project(view, -half, 0, z1),
  ];
  const trace = (corners) => {
    ctx.beginPath();
    corners.forEach((c, i) => (i === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
    ctx.closePath();
  };
  const pad = quad(deck.halfWidth + 12, deck.z0 - 30, deck.z1 + 24);
  if (pad.some((c) => !c)) return;
  trace(pad); ctx.fillStyle = '#e8cf9e'; ctx.fill();
  const corners = quad(deck.halfWidth, deck.z0, deck.z1);
  if (corners.some((c) => !c)) return;
  trace(corners); ctx.fillStyle = '#2e3748'; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  for (let z = deck.z0 + 16; z < deck.z1 - 8; z += 40) {
    const a = project(view, 0, 0, z), b = project(view, 0, 0, z + 20);
    if (a && b) {
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = Math.max(1.6, a.s * 0.7);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  for (let z = deck.z0; z <= deck.z1; z += 46) {
    for (const side of [-1, 1]) {
      const pt = project(view, side * deck.halfWidth, 0.6, z);
      if (!pt) continue;
      ctx.fillStyle = Math.sin(time * 4 + z * 0.2) > 0 ? '#ffb703' : '#c47f02';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(1.8, pt.s * 0.5), 0, 7); ctx.fill();
    }
  }
}
