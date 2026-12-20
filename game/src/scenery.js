// scenery.js — Neon Harbor at night: aurora sky, moon, mountain silhouette,
// synthwave harbour grid with a reflective channel, lit towers, neon gates,
// energy cells, patrol drones and the landing deck. One projection for all.
import { droneX } from './course.js';

export function makeView(w, h, run) {
  const p = run.plane;
  return {
    w, h, cx: w / 2, horizon: h * 0.46, focal: h * 1.55,
    camX: p.x * 0.52, camY: p.y + 7, camZ: p.z - 26,
  };
}

export function project(view, x, y, z) {
  const dz = z - view.camZ;
  if (dz < 2) return null;
  const s = view.focal / dz;
  return { x: view.cx + (x - view.camX) * s, y: view.horizon - (y - view.camY) * s, s, dz };
}

const rand = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

export function drawSky(ctx, view, time) {
  const { w, h, horizon } = view;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon * 1.25);
  sky.addColorStop(0, '#04061e'); sky.addColorStop(0.45, '#14104a');
  sky.addColorStop(0.78, '#4b1160'); sky.addColorStop(1, '#b81e63');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, horizon + 2);
  // stars
  ctx.fillStyle = '#dfe9ff';
  for (let i = 0; i < 150; i++) {
    const sx = rand(i) * w, sy = rand(i + 500) * horizon * 0.82;
    ctx.globalAlpha = 0.25 + rand(i + 900) * 0.75;
    ctx.fillRect(sx, sy, rand(i + 7) > 0.85 ? 2.4 : 1.4, 1.4);
  }
  ctx.globalAlpha = 1;
  // aurora ribbons
  for (let band = 0; band < 3; band++) {
    ctx.beginPath();
    for (let x = -40; x <= w + 40; x += 32) {
      const y = h * (0.10 + band * 0.055) + Math.sin(x * 0.004 + time * 0.25 + band * 1.7) * 26
        + Math.sin(x * 0.011 - time * 0.13) * 9;
      x === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = ['rgba(45,255,190,0.30)', 'rgba(45,200,255,0.22)', 'rgba(190,90,255,0.18)'][band];
    ctx.lineWidth = 17 - band * 4; ctx.lineCap = 'round'; ctx.stroke();
  }
  // moon with halo, upper right
  const mx = w * 0.815, my = h * 0.155, mr = h * 0.062;
  const halo = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3.4);
  halo.addColorStop(0, 'rgba(210,230,255,0.5)'); halo.addColorStop(1, 'rgba(210,230,255,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, mr * 3.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#eef4ff'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(160,180,220,0.55)';
  for (const [dx, dy, r] of [[-0.3, -0.15, 0.16], [0.25, 0.3, 0.12], [0.4, -0.35, 0.09]]) {
    ctx.beginPath(); ctx.arc(mx + dx * mr, my + dy * mr, r * mr, 0, 7); ctx.fill();
  }
  drawMountains(ctx, view);
}

function drawMountains(ctx, view) {
  const { w, horizon } = view;
  for (const [lift, colour, seed] of [[64, '#1b1445', 3], [38, '#120d33', 11]]) {
    ctx.beginPath(); ctx.moveTo(0, horizon + 2);
    for (let x = 0; x <= w; x += 26) {
      const peak = lift * (0.35 + rand(seed + Math.floor(x / 26)) * 0.85)
        + Math.sin(x * 0.006 + seed) * 12;
      ctx.lineTo(x, horizon - peak);
    }
    ctx.lineTo(w, horizon + 2); ctx.closePath();
    ctx.fillStyle = colour; ctx.fill();
  }
}

export function drawHarbor(ctx, view, run, time) {
  const { w, h, horizon } = view;
  const ground = ctx.createLinearGradient(0, horizon, 0, h);
  ground.addColorStop(0, '#2a0f4d'); ground.addColorStop(0.35, '#120a38'); ground.addColorStop(1, '#05051c');
  ctx.fillStyle = ground; ctx.fillRect(0, horizon, w, h - horizon);
  // reflective channel down the middle
  const c1 = project(view, -30, 0, view.camZ + 900), c2 = project(view, 30, 0, view.camZ + 900);
  const c3 = project(view, 30, 0, view.camZ + 24), c4 = project(view, -30, 0, view.camZ + 24);
  if (c1 && c3) {
    const water = ctx.createLinearGradient(0, horizon, 0, h);
    water.addColorStop(0, 'rgba(255,45,150,0.34)'); water.addColorStop(0.4, 'rgba(30,90,200,0.30)');
    water.addColorStop(1, 'rgba(10,30,90,0.42)');
    ctx.beginPath(); ctx.moveTo(c1.x, c1.y); ctx.lineTo(c2.x, c2.y); ctx.lineTo(c3.x, c3.y); ctx.lineTo(c4.x, c4.y);
    ctx.closePath(); ctx.fillStyle = water; ctx.fill();
  }
  // grid: longitudinal rails + transverse lines rushing past
  ctx.lineWidth = 1.4;
  for (let gx = -96; gx <= 96; gx += 16) {
    const a = project(view, gx, 0, view.camZ + 26), b = project(view, gx, 0, view.camZ + 950);
    if (!a || !b) continue;
    ctx.strokeStyle = gx === -32 || gx === 32 ? 'rgba(45,230,255,0.55)' : 'rgba(255,45,170,0.30)';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  const start = Math.floor((view.camZ + 30) / 42) * 42;
  for (let gz = start; gz < view.camZ + 950; gz += 42) {
    const a = project(view, -96, 0, gz), b = project(view, 96, 0, gz);
    if (!a || !b) continue;
    const fade = Math.max(0, 1 - (gz - view.camZ) / 950);
    ctx.strokeStyle = `rgba(70,190,255,${0.10 + fade * 0.34})`;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  // moon glitter on the water
  ctx.fillStyle = 'rgba(220,240,255,0.5)';
  for (let i = 0; i < 26; i++) {
    const gz = view.camZ + 40 + ((i * 67 + Math.floor(time * 30)) % 620);
    const pt = project(view, 14 + rand(i + Math.floor(gz / 42)) * 16, 0, gz);
    if (pt) ctx.fillRect(pt.x, pt.y, Math.max(2, pt.s * 0.5), 1.6);
  }
}

const TOWER_COLOURS = ['#0d1233', '#141038', '#0a1a38'];
const NEON = ['#ff2ea6', '#2ee6ff', '#ffd166'];

export function drawTowers(ctx, view, run) {
  const towers = [...run.course.towers]
    .filter((t) => t.z > view.camZ + 8 && t.z < view.camZ + 980)
    .sort((a, b) => b.z - a.z);
  for (const t of towers) {
    const bl = project(view, t.x - t.w / 2, 0, t.z), tr = project(view, t.x + t.w / 2, t.h, t.z);
    if (!bl || !tr) continue;
    const wpx = Math.max(2, tr.x - bl.x), hpx = Math.max(2, bl.y - tr.y);
    ctx.fillStyle = TOWER_COLOURS[t.hue];
    ctx.fillRect(bl.x, tr.y, wpx, hpx);
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fillRect(bl.x + wpx * 0.68, tr.y, wpx * 0.32, hpx);
    ctx.fillStyle = 'rgba(160,200,255,0.20)';
    ctx.fillRect(bl.x, tr.y, wpx, Math.max(2, hpx * 0.03));
    ctx.strokeStyle = NEON[t.hue]; ctx.globalAlpha = 0.75; ctx.lineWidth = 1.6;
    ctx.strokeRect(bl.x, tr.y, wpx, hpx); ctx.globalAlpha = 1;
    // lit windows, deterministic per tower
    const cols = Math.max(1, Math.floor(wpx / 13)), rows = Math.max(1, Math.floor(hpx / 17));
    for (let cx = 0; cx < cols; cx++) for (let cy = 0; cy < rows; cy++) {
      if (rand(t.z * 3 + cx * 31 + cy * 57) < 0.42) continue;
      ctx.fillStyle = rand(t.z + cx + cy * 9) > 0.3 ? 'rgba(255,209,102,0.9)' : 'rgba(140,230,255,0.9)';
      ctx.fillRect(bl.x + 4 + cx * 13, tr.y + 5 + cy * 17, 5, 7);
    }
    // rooftop beacon
    ctx.fillStyle = '#ff3355';
    ctx.beginPath(); ctx.arc(bl.x + wpx / 2, tr.y - 3, Math.max(1.6, bl.s * 0.22), 0, 7); ctx.fill();
  }
}

export function drawGate(ctx, view, gate, isNext, time) {
  const c = project(view, gate.x, gate.y, gate.z);
  if (!c || c.dz > 1050) return;
  const rx = gate.r * c.s, ry = rx * 0.84;
  if (rx < 3) return;
  const colour = gate.state === 'hit' ? '#2effa8' : gate.state === 'missed' ? '#5a6285'
    : isNext ? '#ffd166' : (gate.n % 2 ? '#ff2ea6' : '#2ee6ff');
  const pulse = isNext ? 1 + Math.sin(time * 5) * 0.035 : 1;
  ctx.save();
  ctx.shadowColor = colour; ctx.shadowBlur = isNext ? 26 : 15;
  ctx.strokeStyle = colour; ctx.lineWidth = Math.max(2.5, rx * 0.075);
  ctx.beginPath(); ctx.ellipse(c.x, c.y, rx * pulse, ry * pulse, 0, 0, 7); ctx.stroke();
  ctx.shadowBlur = 0; ctx.globalAlpha = 0.85; ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1, rx * 0.022);
  ctx.beginPath(); ctx.ellipse(c.x, c.y, rx * pulse, ry * pulse, 0, 0, 7); ctx.stroke();
  ctx.globalAlpha = 1;
  // chevrons pointing through the ring
  ctx.fillStyle = colour;
  for (const dir of [-1, 1]) {
    const cxp = c.x + dir * rx * 1.22;
    ctx.beginPath();
    ctx.moveTo(cxp, c.y - ry * 0.20); ctx.lineTo(cxp - dir * rx * 0.15, c.y); ctx.lineTo(cxp, c.y + ry * 0.20);
    ctx.closePath(); ctx.fill();
  }
  if (rx > 26) {
    ctx.font = `700 ${Math.min(30, rx * 0.34)}px ui-monospace, monospace`;
    ctx.textAlign = 'center'; ctx.fillStyle = colour;
    ctx.fillText(String(gate.n), c.x, c.y - ry - 10);
  }
  ctx.restore();
}

export function drawCell(ctx, view, cell, time) {
  if (cell.taken) return;
  const c = project(view, cell.x, cell.y + Math.sin(time * 3 + cell.z) * 1.6, cell.z);
  if (!c || c.dz > 900) return;
  const r = Math.max(2.5, 4.6 * c.s);
  const halo = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, r * 3);
  halo.addColorStop(0, 'rgba(46,255,190,0.65)'); halo.addColorStop(1, 'rgba(46,255,190,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(c.x, c.y, r * 3, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(time * 2.4);
  ctx.fillStyle = '#2effbe';
  ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.62, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.62, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#eafff6'; ctx.beginPath(); ctx.arc(0, 0, r * 0.30, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawDrone(ctx, view, drone, run, time) {
  if (drone.hit) return;
  const x = droneX(drone, run.time, run.course.mission);
  const c = project(view, x, drone.y + Math.sin(time * 4 + drone.phase) * 1.2, drone.z);
  if (!c || c.dz > 900) return;
  const r = Math.max(3, 5.2 * c.s);
  ctx.strokeStyle = '#39406e'; ctx.lineWidth = Math.max(1.5, r * 0.16);
  for (const [dx, dy] of [[-1, -0.55], [1, -0.55], [-1, 0.55], [1, 0.55]]) {
    ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + dx * r, c.y + dy * r); ctx.stroke();
    ctx.strokeStyle = 'rgba(190,210,255,0.75)';
    ctx.beginPath(); ctx.ellipse(c.x + dx * r, c.y + dy * r, r * 0.42, r * 0.13, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#39406e';
  }
  ctx.fillStyle = '#161c42';
  ctx.beginPath(); ctx.ellipse(c.x, c.y, r * 0.52, r * 0.36, 0, 0, 7); ctx.fill();
  const blink = Math.sin(time * 7 + drone.phase) > 0;
  ctx.fillStyle = blink ? '#ff2244' : '#7a1026';
  ctx.beginPath(); ctx.arc(c.x, c.y, Math.max(1.6, r * 0.17), 0, 7); ctx.fill();
}

export function drawDeck(ctx, view, run, time) {
  const deck = run.course.deck;
  const corners = [
    project(view, -deck.halfWidth, 0, deck.z0), project(view, deck.halfWidth, 0, deck.z0),
    project(view, deck.halfWidth, 0, deck.z1), project(view, -deck.halfWidth, 0, deck.z1),
  ];
  if (corners.some((c) => !c)) return;
  ctx.beginPath();
  corners.forEach((c, i) => i === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y));
  ctx.closePath();
  const deckGrad = ctx.createLinearGradient(0, corners[2].y, 0, corners[0].y);
  deckGrad.addColorStop(0, '#1a2150'); deckGrad.addColorStop(1, '#0b1030');
  ctx.fillStyle = deckGrad; ctx.fill();
  ctx.strokeStyle = '#2ee6ff'; ctx.lineWidth = 2.4; ctx.stroke();
  // centreline dashes + threshold bars + edge lights
  for (let z = deck.z0 + 14; z < deck.z1 - 8; z += 34) {
    const a = project(view, 0, 0, z), b = project(view, 0, 0, z + 17);
    if (a && b) {
      ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = Math.max(1.4, a.s * 0.55);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  for (let i = -2; i <= 2; i++) {
    const a = project(view, i * 5.4, 0, deck.z0 + 8), b = project(view, i * 5.4, 0, deck.z0 + 44);
    if (a && b) {
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(1.6, a.s * 0.8);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  for (let z = deck.z0; z <= deck.z1; z += 40) {
    for (const side of [-1, 1]) {
      const pt = project(view, side * deck.halfWidth, 0.6, z);
      if (!pt) continue;
      ctx.fillStyle = Math.sin(time * 4 + z * 0.2) > 0 ? '#2ee6ff' : '#14607a';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(1.5, pt.s * 0.42), 0, 7); ctx.fill();
    }
  }
  // approach light masts either side of the threshold
  for (const side of [-1, 1]) {
    const base = project(view, side * (deck.halfWidth + 7), 0, deck.z0 - 26);
    const top = project(view, side * (deck.halfWidth + 7), 17, deck.z0 - 26);
    if (!base || !top) continue;
    ctx.strokeStyle = '#39406e'; ctx.lineWidth = Math.max(1.5, base.s * 0.3);
    ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(top.x, top.y); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(top.x, top.y, Math.max(2, top.s * 0.6), 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
  }
}
