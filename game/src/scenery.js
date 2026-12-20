// scenery.js — Dawn Harbor at golden hour: orange-pink-blue sky, a big low
// sun, lit clouds, warm mountain layers, reflective teal water between green
// islands, sunlit harbour towers, sailboats, a lighthouse, huge gold gates,
// energy cells, patrol drones and the bright landing deck. One projection
// for all; the camera tracks the jet closely so the next gate sits centred
// in front of the aircraft when the pilot lines up on it.
import { droneX } from './course.js';

export function makeView(w, h, run) {
  const p = run.plane;
  return {
    w, h, cx: w / 2, horizon: h * 0.50, focal: h * 1.55,
    camX: p.x * 0.92, camY: p.y + 6, camZ: p.z - 26,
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
  const sky = ctx.createLinearGradient(0, 0, 0, horizon * 1.15);
  sky.addColorStop(0, '#2f62a8'); sky.addColorStop(0.34, '#79aede');
  sky.addColorStop(0.58, '#f7c08a'); sky.addColorStop(0.82, '#ff9e64');
  sky.addColorStop(1, '#ffd9a0');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, horizon + 2);

  // big low sun, right of centre, with a warm halo
  const mx = w * 0.72, my = horizon - h * 0.17, mr = h * 0.105;
  const halo = ctx.createRadialGradient(mx, my, mr * 0.3, mx, my, mr * 4.2);
  halo.addColorStop(0, 'rgba(255,214,140,0.85)'); halo.addColorStop(0.4, 'rgba(255,170,90,0.35)');
  halo.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, mr * 4.2, 0, 7); ctx.fill();
  const sun = ctx.createRadialGradient(mx, my - mr * 0.3, mr * 0.1, mx, my, mr);
  sun.addColorStop(0, '#fff7dd'); sun.addColorStop(0.7, '#ffd166'); sun.addColorStop(1, '#ff9e4f');
  ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();

  // dawn-lit clouds: cream tops, pink bellies, slow parallax drift
  const drift = (view.camZ * 0.06 + time * 2.2) % (w + 420);
  for (let i = 0; i < 9; i++) {
    const baseX = ((rand(i + 40) * (w + 420) - drift) % (w + 420) + w + 420) % (w + 420) - 210;
    const baseY = h * (0.05 + rand(i + 80) * 0.24);
    const scale = 0.55 + rand(i + 120) * 0.85;
    drawCloud(ctx, baseX, baseY, scale, i);
  }
  // distant birds
  ctx.strokeStyle = 'rgba(40,55,90,0.75)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const bx = w * (0.12 + rand(i + 300) * 0.5) + Math.sin(time * 0.7 + i) * 8;
    const by = h * (0.10 + rand(i + 340) * 0.16) + Math.sin(time * 2 + i * 1.7) * 3;
    const flap = 4 + Math.sin(time * 6 + i * 2.1) * 2.4;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by - flap); ctx.quadraticCurveTo(bx - 3, by + 2, bx, by);
    ctx.quadraticCurveTo(bx + 3, by + 2, bx + 9, by - flap); ctx.stroke();
  }
  drawMountains(ctx, view);
}

function drawCloud(ctx, x, y, scale, seed) {
  const puffs = [[0, 0, 46], [-42, 8, 34], [44, 9, 36], [-16, -14, 32], [20, -12, 30]];
  ctx.fillStyle = 'rgba(255,183,165,0.85)';
  for (const [dx, dy, r] of puffs) {
    ctx.beginPath(); ctx.ellipse(x + dx * scale, y + (dy + 7) * scale, r * scale, r * 0.52 * scale, 0, 0, 7); ctx.fill();
  }
  ctx.fillStyle = seed % 2 ? 'rgba(255,244,224,0.95)' : 'rgba(255,232,214,0.95)';
  for (const [dx, dy, r] of puffs) {
    ctx.beginPath(); ctx.ellipse(x + dx * scale, y + dy * scale, r * scale, r * 0.52 * scale, 0, 0, 7); ctx.fill();
  }
}

function drawMountains(ctx, view) {
  const { w, horizon } = view;
  for (const [lift, colour, seed] of [[86, 'rgba(140,110,175,0.80)', 3], [52, '#5d6b9e', 11]]) {
    ctx.beginPath(); ctx.moveTo(0, horizon + 2);
    for (let x = 0; x <= w; x += 26) {
      const peak = lift * (0.35 + rand(seed + Math.floor(x / 26)) * 0.85)
        + Math.sin(x * 0.006 + seed) * 12;
      ctx.lineTo(x, horizon - peak);
    }
    ctx.lineTo(w, horizon + 2); ctx.closePath();
    ctx.fillStyle = colour; ctx.fill();
  }
  const haze = ctx.createLinearGradient(0, horizon - 26, 0, horizon + 4);
  haze.addColorStop(0, 'rgba(255,205,150,0)'); haze.addColorStop(1, 'rgba(255,205,150,0.55)');
  ctx.fillStyle = haze; ctx.fillRect(0, horizon - 26, w, 30);
}

export function drawHarbor(ctx, view, run, time) {
  const { w, h, horizon } = view;
  const water = ctx.createLinearGradient(0, horizon, 0, h);
  water.addColorStop(0, '#f2a56b'); water.addColorStop(0.18, '#5fa8b8');
  water.addColorStop(0.55, '#2e7d99'); water.addColorStop(1, '#175a78');
  ctx.fillStyle = water; ctx.fillRect(0, horizon, w, h - horizon);

  drawIslands(ctx, view);

  ctx.lineWidth = 1.6;
  const start = Math.floor((view.camZ + 30) / 46) * 46;
  for (let gz = start; gz < view.camZ + 950; gz += 46) {
    const a = project(view, -50, 0, gz), b = project(view, 50, 0, gz);
    if (!a || !b) continue;
    const fade = Math.max(0, 1 - (gz - view.camZ) / 950);
    ctx.strokeStyle = `rgba(255,240,215,${0.08 + fade * 0.30})`;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  // channel edge buoys, orange with white tops
  for (let gz = Math.floor((view.camZ + 60) / 120) * 120; gz < view.camZ + 900; gz += 120) {
    for (const side of [-1, 1]) {
      const pt = project(view, side * 34, 0, gz);
      if (!pt) continue;
      const r = Math.max(1.8, pt.s * 0.55);
      ctx.fillStyle = '#ff7a3d';
      ctx.beginPath(); ctx.moveTo(pt.x - r, pt.y); ctx.lineTo(pt.x, pt.y - r * 2.1);
      ctx.lineTo(pt.x + r, pt.y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff4e0'; ctx.fillRect(pt.x - r * 0.4, pt.y - r * 1.5, r * 0.8, r * 0.45);
    }
  }
  // sun glitter path on the water under the sun
  const sunX = w * 0.72;
  for (let i = 0; i < 46; i++) {
    const t = i / 46;
    const gy = horizon + 4 + t * t * (h - horizon - 10);
    const spread = 14 + t * 150;
    const gx = sunX + (rand(i + Math.floor(time * 2.4) * 57) - 0.5) * 2 * spread;
    const len = 8 + t * 46 * (0.5 + rand(i + 700));
    ctx.fillStyle = `rgba(255,${205 + Math.floor(rand(i) * 40)},130,${0.35 + t * 0.4})`;
    ctx.fillRect(gx - len / 2, gy, len, 2 + t * 2.4);
  }
  drawBoats(ctx, view, time);
  drawLighthouse(ctx, view, time);
}

// Green island shores either side of the channel, sandy waterline, trees.
function drawIslands(ctx, view) {
  for (const side of [-1, 1]) {
    const inner = side * 50, outer = side * 190;
    const near = project(view, inner, 0, view.camZ + 22);
    const far = project(view, inner, 0, view.camZ + 980);
    const nearOut = project(view, outer, 0, view.camZ + 22);
    const farOut = project(view, outer, 0, view.camZ + 980);
    if (!near || !far || !nearOut || !farOut) continue;
    const land = ctx.createLinearGradient(0, view.horizon, 0, view.h);
    land.addColorStop(0, '#7fae6d'); land.addColorStop(0.5, '#4e8a5c'); land.addColorStop(1, '#2f6b4a');
    ctx.beginPath();
    ctx.moveTo(far.x, far.y); ctx.lineTo(farOut.x, farOut.y);
    ctx.lineTo(nearOut.x, nearOut.y); ctx.lineTo(near.x, near.y);
    ctx.closePath(); ctx.fillStyle = land; ctx.fill();
    ctx.strokeStyle = '#f2d49b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(far.x, far.y); ctx.lineTo(near.x, near.y); ctx.stroke();
    const z0 = Math.floor((view.camZ + 30) / 38) * 38;
    for (let gz = z0; gz < view.camZ + 920; gz += 38) {
      for (let k = 0; k < 3; k++) {
        const tx = side * (58 + rand(gz * 0.7 + k * 13 + side) * 78);
        const pt = project(view, tx, 0, gz + rand(gz + k) * 26);
        if (!pt || pt.x < -30 || pt.x > view.w + 30) continue;
        const r = Math.max(1.6, pt.s * (1.5 + rand(gz + k * 7) * 1.3));
        ctx.fillStyle = 'rgba(24,80,52,0.55)';
        ctx.beginPath(); ctx.ellipse(pt.x, pt.y, r, r * 0.4, 0, 0, 7); ctx.fill();
        ctx.fillStyle = k % 2 ? '#2e7d4f' : '#3d995f';
        ctx.beginPath(); ctx.arc(pt.x, pt.y - r * 0.85, r * 0.82, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,220,160,0.8)';
        ctx.beginPath(); ctx.arc(pt.x + r * 0.3, pt.y - r * 1.15, r * 0.34, 0, 7); ctx.fill();
      }
    }
  }
}

function drawBoats(ctx, view, time) {
  const z0 = Math.floor((view.camZ + 80) / 340) * 340;
  for (let gz = z0; gz < view.camZ + 900; gz += 340) {
    const side = (gz / 340) % 2 === 0 ? -1 : 1;
    const bx = side * (26 + rand(gz) * 12);
    const pt = project(view, bx, 0, gz + 90);
    if (!pt) continue;
    const s = pt.s;
    const bob = Math.sin(time * 1.8 + gz) * s * 0.22;
    ctx.fillStyle = '#8a4b2d';
    ctx.beginPath();
    ctx.moveTo(pt.x - 4.6 * s, pt.y + bob); ctx.lineTo(pt.x + 4.6 * s, pt.y + bob);
    ctx.lineTo(pt.x + 3.2 * s, pt.y + 1.7 * s + bob); ctx.lineTo(pt.x - 3.2 * s, pt.y + 1.7 * s + bob);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d3a22'; ctx.lineWidth = Math.max(1.2, s * 0.28);
    ctx.beginPath(); ctx.moveTo(pt.x, pt.y + bob); ctx.lineTo(pt.x, pt.y - 11 * s + bob); ctx.stroke();
    ctx.fillStyle = '#fff7e8';
    ctx.beginPath();
    ctx.moveTo(pt.x + 0.4 * s, pt.y - 10.6 * s + bob);
    ctx.lineTo(pt.x + 0.4 * s, pt.y - 0.8 * s + bob);
    ctx.lineTo(pt.x + 4.4 * s, pt.y - 0.8 * s + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd9a8';
    ctx.beginPath();
    ctx.moveTo(pt.x - 0.4 * s, pt.y - 9.4 * s + bob);
    ctx.lineTo(pt.x - 0.4 * s, pt.y - 0.8 * s + bob);
    ctx.lineTo(pt.x - 3.6 * s, pt.y - 0.8 * s + bob);
    ctx.closePath(); ctx.fill();
  }
}

function drawLighthouse(ctx, view, time) {
  const cycle = 980;
  const gz = Math.floor((view.camZ + 160) / cycle) * cycle + 640;
  const base = project(view, 62, 0, gz);
  const top = project(view, 62, 34, gz);
  if (!base || !top || base.dz > 980) return;
  const wHalf = Math.max(2, base.s * 3.4);
  for (let i = 0; i < 5; i++) {
    const y0 = base.y - (base.y - top.y) * (i / 5);
    const y1 = base.y - (base.y - top.y) * ((i + 1) / 5);
    const shrink = 1 - i * 0.09;
    ctx.fillStyle = i % 2 ? '#e8452c' : '#fff6ea';
    ctx.beginPath();
    ctx.moveTo(base.x - wHalf * shrink, y0); ctx.lineTo(base.x + wHalf * shrink, y0);
    ctx.lineTo(base.x + wHalf * (shrink - 0.09), y1); ctx.lineTo(base.x - wHalf * (shrink - 0.09), y1);
    ctx.closePath(); ctx.fill();
  }
  const lampR = Math.max(2.2, top.s * 1.7);
  ctx.fillStyle = '#33415e';
  ctx.beginPath(); ctx.moveTo(top.x - lampR * 1.5, top.y); ctx.lineTo(top.x, top.y - lampR * 2.2);
  ctx.lineTo(top.x + lampR * 1.5, top.y); ctx.closePath(); ctx.fill();
  const glow = 0.55 + Math.sin(time * 2.6) * 0.45;
  ctx.fillStyle = `rgba(255,214,120,${glow})`;
  ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 18 * glow;
  ctx.beginPath(); ctx.arc(top.x, top.y - lampR * 0.4, lampR, 0, 7); ctx.fill();
  ctx.shadowBlur = 0;
}

const TOWER_FACES = ['#f2e3c9', '#dfeaf2', '#f7d9b8'];
const TOWER_ROOFS = ['#c65d3b', '#2e7d8a', '#b84a5e'];

export function drawTowers(ctx, view, run) {
  const towers = [...run.course.towers]
    .filter((t) => t.z > view.camZ + 8 && t.z < view.camZ + 980)
    .sort((a, b) => b.z - a.z);
  for (const t of towers) {
    const bl = project(view, t.x - t.w / 2, 0, t.z), tr = project(view, t.x + t.w / 2, t.h, t.z);
    if (!bl || !tr) continue;
    const wpx = Math.max(2, tr.x - bl.x), hpx = Math.max(2, bl.y - tr.y);
    ctx.fillStyle = TOWER_FACES[t.hue];
    ctx.fillRect(bl.x, tr.y, wpx, hpx);
    ctx.fillStyle = 'rgba(80,100,140,0.38)';
    ctx.fillRect(bl.x + wpx * 0.70, tr.y, wpx * 0.30, hpx);
    ctx.fillStyle = 'rgba(255,190,120,0.35)';
    ctx.fillRect(bl.x, tr.y, wpx * 0.16, hpx);
    ctx.fillStyle = TOWER_ROOFS[t.hue];
    ctx.fillRect(bl.x - 1.5, tr.y - Math.max(2.5, hpx * 0.035), wpx + 3, Math.max(3, hpx * 0.045));
    ctx.strokeStyle = 'rgba(70,85,120,0.55)'; ctx.lineWidth = 1.4;
    ctx.strokeRect(bl.x, tr.y, wpx, hpx);
    const cols = Math.max(1, Math.floor(wpx / 14)), rows = Math.max(1, Math.floor(hpx / 18));
    for (let cx = 0; cx < cols; cx++) for (let cy = 0; cy < rows; cy++) {
      const roll = rand(t.z * 3 + cx * 31 + cy * 57);
      if (roll < 0.16) continue;
      ctx.fillStyle = roll > 0.86 ? 'rgba(255,190,90,0.95)' : 'rgba(70,130,180,0.85)';
      ctx.fillRect(bl.x + 4 + cx * 14, tr.y + 6 + cy * 18, 6, 8);
    }
    ctx.fillStyle = '#e83a4a';
    ctx.beginPath(); ctx.arc(bl.x + wpx / 2, tr.y - Math.max(4, hpx * 0.05), Math.max(1.6, bl.s * 0.22), 0, 7); ctx.fill();
  }
}

export function drawGate(ctx, view, gate, isNext, time, showLabel = true) {
  const c = project(view, gate.x, gate.y, gate.z);
  if (!c || c.dz > 1050) return;
  const rx = gate.r * c.s, ry = rx * 0.88;
  if (rx < 3) return;
  const colour = gate.state === 'hit' ? '#22c55e' : gate.state === 'missed' ? '#8b93a7'
    : isNext ? '#ffb703' : (gate.n % 2 ? '#ff6b4a' : '#14b8c4');
  const pulse = isNext ? 1 + Math.sin(time * 5) * 0.03 : 1;
  ctx.save();
  ctx.strokeStyle = colour; ctx.globalAlpha = 0.28;
  ctx.lineWidth = Math.max(6, rx * 0.20);
  ctx.beginPath(); ctx.ellipse(c.x, c.y, rx * pulse, ry * pulse, 0, 0, 7); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.shadowColor = colour; ctx.shadowBlur = isNext ? 24 : 12;
  ctx.strokeStyle = colour; ctx.lineWidth = Math.max(3, rx * 0.105);
  ctx.beginPath(); ctx.ellipse(c.x, c.y, rx * pulse, ry * pulse, 0, 0, 7); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.2, rx * 0.030);
  ctx.beginPath(); ctx.ellipse(c.x, c.y, rx * pulse, ry * pulse, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = colour; ctx.lineWidth = Math.max(2, rx * 0.045); ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 + (isNext ? time * 0.35 : 0);
    const x0 = c.x + Math.cos(ang) * rx * 1.10 * pulse, y0 = c.y + Math.sin(ang) * ry * 1.10 * pulse;
    const x1 = c.x + Math.cos(ang) * rx * 1.22 * pulse, y1 = c.y + Math.sin(ang) * ry * 1.22 * pulse;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  ctx.fillStyle = colour;
  for (const dir of [-1, 1]) {
    const cxp = c.x + dir * rx * 1.38;
    ctx.beginPath();
    ctx.moveTo(cxp, c.y - ry * 0.22); ctx.lineTo(cxp - dir * rx * 0.17, c.y); ctx.lineTo(cxp, c.y + ry * 0.22);
    ctx.closePath(); ctx.fill();
  }
  if (rx > 30 && isNext && showLabel) {
    const label = `GATE ${gate.n}`;
    ctx.font = `900 ${Math.min(30, Math.max(16, rx * 0.30))}px "Segoe UI", system-ui, Arial, sans-serif`;
    const tw = ctx.measureText(label).width + 26;
    const ly = c.y - ry * pulse - 44;
    ctx.fillStyle = 'rgba(10,25,47,0.85)';
    ctx.beginPath(); ctx.roundRect(c.x - tw / 2, ly, tw, 34, 17); ctx.fill();
    ctx.strokeStyle = colour; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
    ctx.fillText(label, c.x, ly + 24);
  }
  ctx.restore();
}

export function drawCell(ctx, view, cell, time) {
  if (cell.taken) return;
  const c = project(view, cell.x, cell.y + Math.sin(time * 3 + cell.z) * 1.6, cell.z);
  if (!c || c.dz > 900) return;
  const r = Math.max(3, 5.2 * c.s);
  const halo = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, r * 3);
  halo.addColorStop(0, 'rgba(45,220,160,0.70)'); halo.addColorStop(1, 'rgba(45,220,160,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(c.x, c.y, r * 3, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(time * 2.4);
  ctx.fillStyle = '#12c98a';
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.2, r * 0.14);
  ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.62, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.62, 0);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.30, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawDrone(ctx, view, drone, run, time) {
  if (drone.hit) return;
  const x = droneX(drone, run.time, run.course.mission);
  const c = project(view, x, drone.y + Math.sin(time * 4 + drone.phase) * 1.2, drone.z);
  if (!c || c.dz > 900) return;
  const r = Math.max(3.5, 5.8 * c.s);
  ctx.strokeStyle = '#44506e'; ctx.lineWidth = Math.max(1.6, r * 0.16);
  for (const [dx, dy] of [[-1, -0.55], [1, -0.55], [-1, 0.55], [1, 0.55]]) {
    ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + dx * r, c.y + dy * r); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,75,105,0.85)';
    ctx.beginPath(); ctx.ellipse(c.x + dx * r, c.y + dy * r, r * 0.44, r * 0.14, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#44506e';
  }
  const bodyGrad = ctx.createLinearGradient(c.x, c.y - r * 0.4, c.x, c.y + r * 0.4);
  bodyGrad.addColorStop(0, '#f4f6fa'); bodyGrad.addColorStop(1, '#9fb0c8');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath(); ctx.ellipse(c.x, c.y, r * 0.56, r * 0.38, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#e86a2c'; ctx.lineWidth = Math.max(1.4, r * 0.12);
  ctx.beginPath(); ctx.ellipse(c.x, c.y, r * 0.56, r * 0.38, 0, 0, 7); ctx.stroke();
  const blink = Math.sin(time * 7 + drone.phase) > 0;
  ctx.fillStyle = blink ? '#e81f3a' : '#8a1226';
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
    corners.forEach((c, i) => i === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y));
    ctx.closePath();
  };
  const pad = quad(deck.halfWidth + 13, deck.z0 - 34, deck.z1 + 26);
  if (pad.some((c) => !c)) return;
  trace(pad); ctx.fillStyle = '#e8cf9e'; ctx.fill();
  const padInner = quad(deck.halfWidth + 8, deck.z0 - 22, deck.z1 + 16);
  if (!padInner.some((c) => !c)) { trace(padInner); ctx.fillStyle = '#6da864'; ctx.fill(); }
  const corners = quad(deck.halfWidth, deck.z0, deck.z1);
  if (corners.some((c) => !c)) return;
  trace(corners);
  const deckGrad = ctx.createLinearGradient(0, corners[2].y, 0, corners[0].y);
  deckGrad.addColorStop(0, '#4a5568'); deckGrad.addColorStop(1, '#2e3748');
  ctx.fillStyle = deckGrad; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.stroke();
  for (let z = deck.z0 + 14; z < deck.z1 - 8; z += 34) {
    const a = project(view, 0, 0, z), b = project(view, 0, 0, z + 17);
    if (a && b) {
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = Math.max(1.6, a.s * 0.6);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  for (let i = -2; i <= 2; i++) {
    const a = project(view, i * 5.4, 0, deck.z0 + 8), b = project(view, i * 5.4, 0, deck.z0 + 44);
    if (a && b) {
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(1.8, a.s * 0.85);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  for (const side of [-1, 1]) {
    const a = project(view, side * 7.5, 0, deck.touchdownZ - 26);
    const b = project(view, side * 7.5, 0, deck.touchdownZ + 26);
    if (a && b) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, a.s * 1.1);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  for (let z = deck.z0; z <= deck.z1; z += 40) {
    for (const side of [-1, 1]) {
      const pt = project(view, side * deck.halfWidth, 0.6, z);
      if (!pt) continue;
      ctx.fillStyle = Math.sin(time * 4 + z * 0.2) > 0 ? '#ffb703' : '#c47f02';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(1.8, pt.s * 0.45), 0, 7); ctx.fill();
    }
  }
  for (const side of [-1, 1]) {
    const base = project(view, side * (deck.halfWidth + 7), 0, deck.z0 - 26);
    const top = project(view, side * (deck.halfWidth + 7), 17, deck.z0 - 26);
    if (!base || !top) continue;
    ctx.strokeStyle = '#e8edf5'; ctx.lineWidth = Math.max(2, base.s * 0.36);
    ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(top.x, top.y); ctx.stroke();
    ctx.fillStyle = '#ff8a3d'; ctx.shadowColor = '#ffb703'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(top.x, top.y, Math.max(2.4, top.s * 0.65), 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
  }
}
