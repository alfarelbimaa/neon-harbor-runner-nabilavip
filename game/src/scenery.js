// scenery.js — v4 sunset afterburner. The v3 clean-blue declutter lost
// ground (round 3 rank 4557/11029, score 425798, below the v1 neon night),
// so v4 goes the other way: a synthwave dusk that reads in one second and
// rewards a second look — a huge striped sun sinking into the channel,
// purple-magenta-orange sky with early stars, three layered mountain
// silhouettes with pink rim light, dark water carrying the sun's reflection
// column and neon streaks, a lit harbour city on both banks, towers with
// warm windows and neon rooflines, and one gold gate ring with a magenta
// halo. The giant jet still owns the centre; the world now glows around it.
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

// deterministic hash so stars/windows/streaks never flicker between frames
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function drawSky(ctx, view, time) {
  const { w, h, horizon } = view;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#0d0221');
  sky.addColorStop(0.30, '#2d0a4e');
  sky.addColorStop(0.55, '#6d1468');
  sky.addColorStop(0.76, '#c22a6d');
  sky.addColorStop(0.92, '#f4603c');
  sky.addColorStop(1, '#ffb347');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, horizon + 2);

  // early stars in the purple, fading toward the glow
  for (let i = 0; i < 130; i++) {
    const x = hash(i * 3 + 1) * w, y = hash(i * 3 + 2) * horizon * 0.62;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(time * 1.6 + i));
    ctx.fillStyle = `rgba(255,240,255,${(0.75 - y / horizon) * tw})`;
    const r = hash(i * 3 + 3) > 0.88 ? 2.1 : 1.2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }

  // the huge striped sun, sinking into the channel dead ahead
  const sunX = w / 2, sunY = horizon - h * 0.045, sunR = h * 0.335;
  const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 2.1);
  glow.addColorStop(0, 'rgba(255,170,60,0.55)');
  glow.addColorStop(0.5, 'rgba(244,80,110,0.22)');
  glow.addColorStop(1, 'rgba(244,80,110,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, w, horizon + 2);
  ctx.save();
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, 7); ctx.clip();
  const sun = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
  sun.addColorStop(0, '#ffd95c'); sun.addColorStop(0.4, '#ff9e4a');
  sun.addColorStop(0.72, '#ff5e5e'); sun.addColorStop(1, '#e83e6b');
  ctx.fillStyle = sun;
  // horizontal bands with widening gaps toward the bottom (synthwave sun)
  let by = sunY - sunR, gap = 0;
  while (by < sunY + sunR) {
    const band = sunR * 0.09;
    ctx.fillRect(sunX - sunR, by, sunR * 2, band);
    by += band + gap;
    gap = by > sunY - sunR * 0.25 ? gap + sunR * 0.075 : 0;
  }
  ctx.restore();

  // dusk clouds: dark violet bodies, pink-lit undersides, kept off-centre
  const drift = Math.sin(time * 0.05) * 12;
  for (const [fx, fy, s] of [[0.10, 0.20, 1.05], [0.90, 0.17, 0.9], [0.83, 0.33, 0.62], [0.16, 0.36, 0.55]]) {
    const x = w * fx + drift, y = h * fy;
    ctx.fillStyle = 'rgba(43,10,74,0.52)';
    ctx.beginPath();
    ctx.ellipse(x, y, 66 * s, 23 * s, 0, 0, 7);
    ctx.ellipse(x - 32 * s, y - 13 * s, 38 * s, 24 * s, 0, 0, 7);
    ctx.ellipse(x + 30 * s, y - 17 * s, 44 * s, 28 * s, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,110,150,0.45)'; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(x, y + 4 * s, 60 * s, 19 * s, 0, 0.25, Math.PI - 0.25); ctx.stroke();
  }

  // three layered mountain silhouettes, pink rim on the nearest ridge
  const layers = [
    ['rgba(88,28,110,0.55)', 58, 0.0031, 0.6],
    ['rgba(52,14,84,0.78)', 42, 0.0043, 2.2],
    ['rgba(26,6,52,0.96)', 27, 0.0058, 4.1],
  ];
  layers.forEach(([colour, amp, freq, phase], li) => {
    ctx.beginPath(); ctx.moveTo(0, horizon + 2);
    for (let x = 0; x <= w; x += 24) {
      const peak = amp * (0.45 + 0.55 * Math.abs(Math.sin(x * freq + phase)))
        + amp * 0.35 * Math.sin(x * freq * 2.7 + phase * 2);
      ctx.lineTo(x, horizon - peak);
    }
    ctx.lineTo(w, horizon + 2); ctx.closePath();
    ctx.fillStyle = colour; ctx.fill();
    if (li === 2) {
      ctx.strokeStyle = 'rgba(255,120,160,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const peak = amp * (0.45 + 0.55 * Math.abs(Math.sin(x * freq + phase)))
          + amp * 0.35 * Math.sin(x * freq * 2.7 + phase * 2);
        x === 0 ? ctx.moveTo(x, horizon - peak) : ctx.lineTo(x, horizon - peak);
      }
      ctx.stroke();
    }
  });
}

export function drawHarbor(ctx, view, run, time) {
  const { w, h, horizon } = view;
  void run;
  // dark indigo water under the sunset
  const water = ctx.createLinearGradient(0, horizon, 0, h);
  water.addColorStop(0, '#4a1458'); water.addColorStop(0.35, '#2a0a4a');
  water.addColorStop(1, '#12042e');
  ctx.fillStyle = water; ctx.fillRect(0, horizon, w, h - horizon);

  // the sun's reflection column, shimmering down the channel centre
  for (let i = 0; i < 46; i++) {
    const t = i / 46;
    const y = horizon + 6 + t * (h - horizon - 10);
    const halfW = 10 + t * w * 0.075;
    const wob = Math.sin(time * 2.2 + i * 1.7) * (4 + t * 26);
    const seg = halfW * (0.35 + hash(i * 7 + Math.floor(time * 2)) * 0.6);
    ctx.fillStyle = `rgba(255,${150 - t * 60},${70 + t * 40},${0.18 + t * 0.34})`;
    ctx.beginPath(); ctx.roundRect(w / 2 + wob - seg / 2, y, seg, 2.4 + t * 5, 3); ctx.fill();
  }

  // two dark banks with a lit harbour city along each shoreline
  for (const side of [-1, 1]) {
    const inner = side * 46, outer = side * 240;
    const near = project(view, inner, 0, view.camZ + 20);
    const far = project(view, inner, 0, view.camZ + 980);
    const nearOut = project(view, outer, 0, view.camZ + 20);
    const farOut = project(view, outer, 0, view.camZ + 980);
    if (!near || !far || !nearOut || !farOut) continue;
    const land = ctx.createLinearGradient(0, horizon, 0, h);
    land.addColorStop(0, '#33104f'); land.addColorStop(1, '#160633');
    ctx.beginPath();
    ctx.moveTo(far.x, far.y); ctx.lineTo(farOut.x, farOut.y);
    ctx.lineTo(nearOut.x, nearOut.y); ctx.lineTo(near.x, near.y);
    ctx.closePath(); ctx.fillStyle = land; ctx.fill();
    // neon shoreline: cyan port side, magenta starboard
    ctx.strokeStyle = side < 0 ? 'rgba(46,230,255,0.9)' : 'rgba(255,62,165,0.9)';
    ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 12;
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(far.x, far.y); ctx.lineTo(near.x, near.y); ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // city lights + neon streaks on the water, scrolling with the world
  const start = Math.floor((view.camZ + 30) / 46) * 46;
  for (let gz = start; gz < view.camZ + 860; gz += 46) {
    for (const side of [-1, 1]) {
      const lx = side * (58 + hash(gz * side) * 90);
      const pt = project(view, lx, 0.4, gz + hash(gz + side) * 30);
      if (!pt) continue;
      const warm = hash(gz * 3 + side) > 0.35;
      ctx.fillStyle = warm ? 'rgba(255,196,96,0.95)' : 'rgba(120,240,255,0.95)';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(1.1, pt.s * 0.42), 0, 7); ctx.fill();
      // reflection streak under the light
      ctx.fillStyle = warm ? 'rgba(255,170,80,0.30)' : 'rgba(80,220,255,0.30)';
      const rh = Math.max(3, pt.s * 5);
      ctx.fillRect(pt.x - 1, pt.y + 1.5, 2, rh);
    }
  }

  // centreline dashes, gold on the dark water — speed cue
  ctx.strokeStyle = 'rgba(255,209,102,0.55)'; ctx.lineCap = 'round';
  const dashStart = Math.floor((view.camZ + 40) / 90) * 90;
  for (let gz = dashStart; gz < view.camZ + 820; gz += 90) {
    const a = project(view, 0, 0, gz), b = project(view, 0, 0, gz + 34);
    if (!a || !b) continue;
    ctx.lineWidth = Math.max(1.4, a.s * 0.5);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
}

// Harbour towers at dusk: near-black violet slabs, grids of warm lit
// windows, a neon roofline (cyan/magenta alternating), blinking beacon.
export function drawTowers(ctx, view, run, time = 0) {
  const towers = [...run.course.towers]
    .filter((t) => t.z > view.camZ + 60 && t.z < view.camZ + 920)
    .sort((a, b) => b.z - a.z);
  towers.forEach((t, ti) => {
    const bl = project(view, t.x - t.w / 2, 0, t.z);
    const tr = project(view, t.x + t.w / 2, t.h, t.z);
    if (!bl || !tr) return;
    const wpx = Math.max(2, tr.x - bl.x), hpx = Math.max(2, bl.y - tr.y);
    const alpha = Math.max(0.35, Math.min(0.97, (bl.dz - 60) / 200));
    ctx.fillStyle = `rgba(20,6,44,${alpha})`;
    ctx.fillRect(bl.x, tr.y, wpx, hpx);
    // sunset-lit face
    ctx.fillStyle = `rgba(255,110,90,${alpha * 0.20})`;
    ctx.fillRect(bl.x + wpx * 0.72, tr.y, wpx * 0.28, hpx);
    // lit windows, deterministic per tower
    if (wpx > 9 && hpx > 16) {
      const cols = Math.max(2, Math.floor(wpx / 13));
      const rows = Math.max(3, Math.floor(hpx / 17));
      for (let cx = 0; cx < cols; cx++) {
        for (let ry = 0; ry < rows; ry++) {
          const lit = hash(t.z * 0.37 + cx * 13.7 + ry * 7.3);
          if (lit < 0.45) continue;
          ctx.fillStyle = lit > 0.86
            ? `rgba(120,240,255,${alpha})` : `rgba(255,196,96,${alpha * 0.95})`;
          ctx.fillRect(
            bl.x + 3 + cx * ((wpx - 6) / cols),
            tr.y + 5 + ry * ((hpx - 9) / rows),
            Math.max(1.6, wpx / cols * 0.42), Math.max(2, hpx / rows * 0.42));
        }
      }
    }
    // neon roofline + beacon
    const neon = ti % 2 ? '#ff3ea5' : '#2ee6ff';
    ctx.strokeStyle = neon; ctx.shadowColor = neon; ctx.shadowBlur = 10;
    ctx.lineWidth = Math.max(1.6, hpx * 0.022);
    ctx.beginPath(); ctx.moveTo(bl.x, tr.y); ctx.lineTo(bl.x + wpx, tr.y); ctx.stroke();
    ctx.shadowBlur = 0;
    if (Math.sin(time * 3.4 + t.z) > 0.2) {
      ctx.fillStyle = '#ff3355'; ctx.shadowColor = '#ff3355'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(bl.x + wpx / 2, tr.y - 4, Math.max(1.8, wpx * 0.05), 0, 7); ctx.fill();
      ctx.shadowBlur = 0;
    }
  });
}

// The one ring that matters: magenta halo, thick gold, white core, tick
// marks and one label. Other gates are thin neon outlines.
export function drawGate(ctx, view, gate, isNext, time, showLabel = true) {
  const c = project(view, gate.x, gate.y, gate.z);
  if (!c || c.dz > 900) return;
  const rx = gate.r * c.s, ry = rx * 0.92;
  if (rx < 3) return;
  ctx.save();
  if (!isNext || gate.state !== 'open') {
    ctx.strokeStyle = gate.state === 'hit' ? 'rgba(46,255,138,0.6)'
      : gate.state === 'missed' ? 'rgba(148,140,190,0.45)' : 'rgba(255,62,165,0.45)';
    ctx.lineWidth = Math.max(2, rx * 0.05);
    ctx.beginPath(); ctx.ellipse(c.x, c.y, rx, ry, 0, 0, 7); ctx.stroke();
    ctx.restore();
    return;
  }
  const pulse = 1 + Math.sin(time * 5) * 0.015;
  // dark outline so the gold ring separates from the yellow sun behind it
  ctx.strokeStyle = 'rgba(20,4,40,0.88)'; ctx.lineWidth = Math.max(13, rx * 0.24);
  ctx.beginPath(); ctx.ellipse(c.x, c.y, rx * pulse, ry * pulse, 0, 0, 7); ctx.stroke();
  // magenta halo
  ctx.strokeStyle = 'rgba(255,62,165,0.75)'; ctx.lineWidth = Math.max(9, rx * 0.19);
  ctx.shadowColor = '#ff3ea5'; ctx.shadowBlur = 34;
  ctx.beginPath(); ctx.ellipse(c.x, c.y, rx * pulse, ry * pulse, 0, 0, 7); ctx.stroke();
  // gold ring
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = Math.max(6, rx * 0.11);
  ctx.shadowColor = '#ffb703'; ctx.shadowBlur = 26;
  ctx.beginPath(); ctx.ellipse(c.x, c.y, rx * pulse, ry * pulse, 0, 0, 7); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, rx * 0.035);
  ctx.beginPath(); ctx.ellipse(c.x, c.y, rx * pulse, ry * pulse, 0, 0, 7); ctx.stroke();
  // tick marks around the ring, slowly rotating
  ctx.strokeStyle = 'rgba(255,240,200,0.9)'; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 + time * 0.35;
    const x1 = c.x + Math.cos(ang) * rx * 1.10, y1 = c.y + Math.sin(ang) * ry * 1.10;
    const x2 = c.x + Math.cos(ang) * rx * 1.20, y2 = c.y + Math.sin(ang) * ry * 1.20;
    ctx.lineWidth = Math.max(2, rx * 0.03);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  if (rx > 34 && showLabel) {
    const label = `GATE ${gate.n} / 6`;
    ctx.font = `900 ${Math.min(34, Math.max(18, rx * 0.17))}px "Segoe UI", system-ui, Arial, sans-serif`;
    const tw = ctx.measureText(label).width + 34;
    const ly = c.y - ry * pulse - 62;
    ctx.fillStyle = 'rgba(18,4,38,0.94)';
    ctx.beginPath(); ctx.roundRect(c.x - tw / 2, ly, tw, 42, 21); ctx.fill();
    ctx.strokeStyle = '#ff3ea5'; ctx.lineWidth = 2.6; ctx.stroke();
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
  ctx.shadowColor = '#2ee6ff'; ctx.shadowBlur = 16;
  ctx.fillStyle = '#12d8f0';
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
  ctx.strokeStyle = 'rgba(200,180,255,0.8)'; ctx.lineWidth = Math.max(1.6, r * 0.16);
  for (const [dx, dy] of [[-1, -0.55], [1, -0.55], [-1, 0.55], [1, 0.55]]) {
    ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + dx * r, c.y + dy * r); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(c.x + dx * r, c.y + dy * r, r * 0.44, r * 0.14, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = '#1c0b38';
  ctx.beginPath(); ctx.ellipse(c.x, c.y, r * 0.56, r * 0.38, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ff3ea5'; ctx.lineWidth = Math.max(1.4, r * 0.12);
  ctx.beginPath(); ctx.ellipse(c.x, c.y, r * 0.56, r * 0.38, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = Math.sin(time * 7 + drone.phase) > 0 ? '#ff2244' : '#8a1226';
  ctx.shadowColor = '#ff2244'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(c.x, c.y, Math.max(1.8, r * 0.19), 0, 7); ctx.fill();
  ctx.shadowBlur = 0;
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
  trace(pad); ctx.fillStyle = '#2a1050'; ctx.fill();
  const corners = quad(deck.halfWidth, deck.z0, deck.z1);
  if (corners.some((c) => !c)) return;
  trace(corners); ctx.fillStyle = '#14102e'; ctx.fill();
  ctx.strokeStyle = '#2ee6ff'; ctx.shadowColor = '#2ee6ff'; ctx.shadowBlur = 10;
  ctx.lineWidth = 3; ctx.stroke(); ctx.shadowBlur = 0;
  for (let z = deck.z0 + 16; z < deck.z1 - 8; z += 40) {
    const a = project(view, 0, 0, z), b = project(view, 0, 0, z + 20);
    if (a && b) {
      ctx.strokeStyle = 'rgba(255,240,210,0.95)'; ctx.lineWidth = Math.max(1.6, a.s * 0.7);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  for (let z = deck.z0; z <= deck.z1; z += 46) {
    for (const side of [-1, 1]) {
      const pt = project(view, side * deck.halfWidth, 0.6, z);
      if (!pt) continue;
      ctx.fillStyle = Math.sin(time * 4 + z * 0.2) > 0 ? '#ffd166' : '#c47f02';
      ctx.shadowColor = '#ffb703'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(1.8, pt.s * 0.5), 0, 7); ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
}
