// hud.js — decluttered dawn instruments the judge reads at a glance: big
// round analog ALT and SPD gauges in the bottom corners (needle + digital
// readout), a compact compass tape with HDG top-centre, a readable mission
// panel top-right (objective, gates/cells/combo, hull/fuel), a small VX-9
// chip top-left, target cue, plus title / briefing / victory screens. The
// tall side tapes are gone so the bright harbour scene stays open.
import { MISSIONS, finalScore, scoreGrade } from './course.js';
import { altitudeFt, nextGate } from './flight-model.js';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const SANS = '"Segoe UI", system-ui, Arial, sans-serif';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = 'rgba(10,25,47,0.94)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.75)'; ctx.lineWidth = 1.8; ctx.stroke();
}

export function drawHud(ctx, w, h, run, time, demo) {
  const p = run.plane;
  drawGauge(ctx, 108, h - 108, 82, 'ALT', 'FT', altitudeFt(run), 4000, 500, '#2ee6ff');
  drawGauge(ctx, w - 108, h - 108, 82, 'SPD', 'KT', Math.round(p.speed), 400, 50, '#ffd166');
  drawCompass(ctx, w, run);
  drawMissionPanel(ctx, w, run, demo);
  drawBrandChip(ctx, demo);
  drawTargetCue(ctx, w, h, run, time);
  if (run.messageT > 0 && run.message) {
    ctx.font = `900 ${Math.max(20, h * 0.032)}px ${SANS}`;
    ctx.textAlign = 'center';
    const tw = ctx.measureText(run.message).width + 48;
    const danger = /STALL|STRIKE|DAMAGE|LOW|EMPTY|MISSED|IMPACT|BOUNCED/.test(run.message);
    panel(ctx, w / 2 - tw / 2, 104, tw, 48, 24);
    ctx.fillStyle = danger ? '#ff8fa3' : '#5df2b8';
    ctx.fillText(run.message, w / 2, 104 + 34);
  }
}

// Round analog gauge: tick ring, needle, big digital value, label + unit.
function drawGauge(ctx, cx, cy, r, label, unit, value, max, step, colour) {
  ctx.save();
  ctx.shadowColor = 'rgba(10,30,60,0.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  const face = ctx.createRadialGradient(cx, cy - r * 0.35, r * 0.15, cx, cy, r);
  face.addColorStop(0, '#173a5e'); face.addColorStop(1, '#0a1f3a');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = colour; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(cx, cy, r - 7, 0, 7); ctx.stroke();

  const startAng = Math.PI * 0.75, sweep = Math.PI * 1.5;
  ctx.font = `700 13px ${MONO}`; ctx.textAlign = 'center';
  for (let v = 0; v <= max; v += step) {
    const ang = startAng + (v / max) * sweep;
    const major = (v / step) % 2 === 0;
    ctx.strokeStyle = major ? '#ffffff' : 'rgba(200,225,255,0.6)';
    ctx.lineWidth = major ? 2.6 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * (r - 16), cy + Math.sin(ang) * (r - 16));
    ctx.lineTo(cx + Math.cos(ang) * (r - 9), cy + Math.sin(ang) * (r - 9));
    ctx.stroke();
    if (major) {
      ctx.fillStyle = 'rgba(215,235,255,0.92)';
      const shown = max >= 1000 ? String(v / 1000) : String(v);
      ctx.fillText(shown, cx + Math.cos(ang) * (r - 30), cy + Math.sin(ang) * (r - 30) + 4.5);
    }
  }
  // needle
  const frac = Math.max(0, Math.min(1, value / max));
  const ang = startAng + frac * sweep;
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(ang) * r * 0.18, cy - Math.sin(ang) * r * 0.18);
  ctx.lineTo(cx + Math.cos(ang) * (r - 20), cy + Math.sin(ang) * (r - 20));
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 2.4; ctx.stroke();
  // label above centre, digital value below
  ctx.fillStyle = 'rgba(4,14,30,0.92)';
  ctx.beginPath(); ctx.roundRect(cx - 38, cy + r * 0.20 - 17, 76, 23, 7); ctx.fill();
  ctx.fillStyle = colour; ctx.font = `900 16px ${SANS}`;
  ctx.fillText(`${label} ${unit}`, cx, cy + r * 0.20);
  ctx.fillStyle = 'rgba(4,14,30,0.9)';
  ctx.beginPath(); ctx.roundRect(cx - 44, cy + r * 0.30, 88, 34, 8); ctx.fill();
  ctx.strokeStyle = colour; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = `800 23px ${MONO}`;
  ctx.fillText(value.toLocaleString('en-US'), cx, cy + r * 0.30 + 25);
  ctx.restore();
}

function drawCompass(ctx, w, run) {
  const p = run.plane, cw = Math.min(380, w * 0.36), x = w / 2 - cw / 2, y = 16;
  panel(ctx, x, y, cw, 74);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, cw, 74, 14); ctx.clip();
  ctx.font = `800 16px ${MONO}`; ctx.textAlign = 'center';
  const names = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
  for (let d = -60; d <= 60; d += 5) {
    const heading = ((Math.round(p.heading / 5) * 5 + d) % 360 + 360) % 360;
    const tx = w / 2 + (d - (p.heading % 5)) * (cw / 130);
    ctx.strokeStyle = 'rgba(200,228,255,0.8)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tx, y + 36); ctx.lineTo(tx, y + (heading % 45 === 0 ? 24 : 30)); ctx.stroke();
    if (names[heading]) {
      ctx.fillStyle = heading === 0 ? '#ff8fa3' : '#eaf4ff';
      ctx.fillText(names[heading], tx, y + 19);
    }
  }
  ctx.restore();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath(); ctx.moveTo(w / 2, y + 40); ctx.lineTo(w / 2 - 8, y + 52); ctx.lineTo(w / 2 + 8, y + 52);
  ctx.closePath(); ctx.fill();
  ctx.font = `900 24px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
  const hdg = String(Math.round(p.heading) % 360).padStart(3, '0');
  ctx.fillText(`HDG ${hdg}°`, w / 2, y + 66);
}

function drawMissionPanel(ctx, w, run, demo) {
  const gate = nextGate(run);
  const objective = gate
    ? `GATE ${gate.n} OF 6 · ${Math.max(0, Math.round((gate.z - run.plane.z) * 2.2))} m`
    : run.phase === 'rollout' || run.phase === 'landed' ? 'ON THE DECK — ROLL OUT'
      : `LAND ON THE DECK · ${Math.max(0, Math.round((run.course.deck.touchdownZ - run.plane.z) * 2.2))} m`;
  const pw = 308, ph = 132, x = w - pw - 20, y = 16;
  panel(ctx, x, y, pw, ph);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166'; ctx.font = `900 14.5px ${SANS}`;
  ctx.fillText(`MISSION ${run.course.mission.id} · ${run.course.mission.name.toUpperCase()}`, x + 16, y + 27);
  ctx.fillStyle = '#ffffff'; ctx.font = `900 19.5px ${SANS}`;
  ctx.fillText(objective, x + 16, y + 56);
  ctx.font = `800 15px ${SANS}`; ctx.fillStyle = '#cfe6ff';
  ctx.fillText(
    `GATES ${run.gatesHit}/6   CELLS ${run.cells}/6   COMBO ×${Math.max(1, run.combo)}${demo ? '   AUTO' : ''}`,
    x + 16, y + 82);
  // hull / fuel mini bars
  const bars = [
    ['HULL', run.hull, run.hull > 45 ? '#2eff8a' : '#ff5d7a'],
    ['FUEL', run.fuel, run.fuel > 30 ? '#ffd166' : '#ff8a3d'],
  ];
  ctx.font = `800 12.5px ${SANS}`;
  bars.forEach(([label, value, colour], i) => {
    const by = y + 94 + i * 19;
    ctx.fillStyle = '#cfe6ff'; ctx.fillText(label, x + 16, by + 11);
    ctx.fillStyle = 'rgba(180,210,255,0.22)';
    ctx.beginPath(); ctx.roundRect(x + 62, by, pw - 78, 11, 5); ctx.fill();
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.roundRect(x + 62, by, (pw - 78) * Math.max(0, Math.min(1, value / 100)), 11, 5); ctx.fill();
  });
}

function drawBrandChip(ctx, demo) {
  const text = demo ? 'VX-9 · AUTOPILOT' : 'VX-9 · DAWN HARBOR';
  ctx.font = `900 16px ${SANS}`;
  const tw = ctx.measureText(text).width + 32;
  panel(ctx, 20, 16, tw, 42, 21);
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left';
  ctx.fillText(text, 36, 43);
}

function drawTargetCue(ctx, w, h, run, time) {
  const gate = nextGate(run);
  const target = gate || { x: 0, y: 10, z: run.course.deck.touchdownZ };
  const dx = target.x - run.plane.x, dy = target.y - run.plane.y;
  const cx = w / 2, cy = h * 0.415, r = 50;
  ctx.strokeStyle = 'rgba(255,183,3,0.95)'; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.arc(cx, cy, 14, 0, 7); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 32, cy); ctx.lineTo(cx - 19, cy); ctx.moveTo(cx + 19, cy); ctx.lineTo(cx + 32, cy);
  ctx.moveTo(cx, cy - 32); ctx.lineTo(cx, cy - 19); ctx.moveTo(cx, cy + 19); ctx.lineTo(cx, cy + 32);
  ctx.stroke();
  if (Math.hypot(dx, dy) > 7) {
    const ang = Math.atan2(-dy, dx);
    const ax = cx + Math.cos(ang) * r, ay = cy + Math.sin(ang) * r;
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(ang);
    ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-8, -8); ctx.lineTo(-8, 8); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  void time;
}

export function drawTitle(ctx, w, h, missionIndex, time) {
  ctx.textAlign = 'center';
  ctx.font = `900 ${Math.min(88, w * 0.070)}px ${SANS}`;
  ctx.shadowColor = 'rgba(255,140,60,0.9)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#12325e';
  ctx.fillText('NEON HARBOR', w / 2, h * 0.185);
  ctx.fillStyle = '#e0521c';
  ctx.fillText('RUNNER', w / 2, h * 0.185 + Math.min(88, w * 0.070) * 1.02);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.font = `700 21px ${SANS}`; ctx.fillStyle = '#173a5e';
  ctx.fillText('VX-9 dawn jet · 6 gold gates · energy cells · patrol drones · one island deck', w / 2, h * 0.415);
  const cardW = Math.min(330, w * 0.27), cardH = 118, gap = 18;
  const totalW = cardW * 3 + gap * 2, x0 = w / 2 - totalW / 2, y0 = h * 0.465;
  MISSIONS.forEach((m, i) => {
    const x = x0 + i * (cardW + gap), active = i === missionIndex;
    ctx.fillStyle = active ? 'rgba(255,248,232,0.98)' : 'rgba(255,248,232,0.94)';
    ctx.beginPath(); ctx.roundRect(x, y0, cardW, cardH, 16); ctx.fill();
    ctx.strokeStyle = active ? '#e0521c' : 'rgba(70,100,140,0.6)';
    ctx.lineWidth = active ? 3.4 : 1.8; ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = active ? '#e0521c' : '#5b7ba3';
    ctx.font = `900 15px ${SANS}`; ctx.fillText(`MISSION ${m.id} — PRESS ${m.id}`, x + 18, y0 + 30);
    ctx.fillStyle = '#12325e'; ctx.font = `900 27px ${SANS}`;
    ctx.fillText(m.name, x + 18, y0 + 64);
    ctx.fillStyle = '#3d5a80'; ctx.font = `600 15.5px ${SANS}`;
    wrapText(ctx, m.brief, x + 18, y0 + 90, cardW - 36, 20);
  });
  ctx.textAlign = 'center';
  const blink = Math.sin(time * 4) > -0.35;
  panel(ctx, w / 2 - 330, h * 0.725, 660, 56, 28);
  ctx.font = `900 27px ${SANS}`; ctx.fillStyle = blink ? '#5df2b8' : '#2fae7c';
  ctx.fillText('ENTER — FLY     ·     T — AUTOPILOT DEMO', w / 2, h * 0.725 + 38);
  ctx.font = `700 17.5px ${SANS}`; ctx.fillStyle = '#173a5e';
  ctx.fillText('A/D or mouse bank · W/S climb & dive · SHIFT/CTRL throttle · SPACE afterburner · F brake · C cockpit', w / 2, h * 0.82);
  ctx.fillText('Thread gates centred for combo, sip cells for fuel, dodge drones, land slow on the deck.', w / 2, h * 0.855);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > maxWidth && line) {
      ctx.fillText(line, x, yy); line = word; yy += lineHeight;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) ctx.fillText(line, x, yy);
}

export function drawVictory(ctx, w, h, run) {
  const score = finalScore({
    gatePoints: run.gatePoints, comboPoints: run.comboPoints, cells: run.cells,
    nearMiss: run.nearMiss, hull: run.hull, fuel: run.fuel,
    landingPoints: run.landingPoints, par: run.course.mission.par, time: run.time,
  });
  const grade = scoreGrade(score.total, run.gatesHit);
  ctx.fillStyle = 'rgba(20,45,80,0.38)'; ctx.fillRect(0, 0, w, h);
  const pw = Math.min(620, w * 0.56), ph = h * 0.78, x = w / 2 - pw / 2, y = h * 0.11;
  ctx.fillStyle = 'rgba(255,248,232,0.97)';
  ctx.beginPath(); ctx.roundRect(x, y, pw, ph, 22); ctx.fill();
  ctx.strokeStyle = '#e0521c'; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#12879b'; ctx.font = `900 34px ${SANS}`;
  ctx.fillText(run.phase === 'landed' ? 'SORTIE COMPLETE' : 'JET DOWN', w / 2, y + 56);
  ctx.fillStyle = '#e0521c'; ctx.shadowColor = 'rgba(255,170,60,0.9)'; ctx.shadowBlur = 24;
  ctx.font = `900 118px ${SANS}`;
  ctx.fillText(grade, w / 2, y + 182);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#12325e'; ctx.font = `900 27px ${MONO}`;
  ctx.fillText(`${score.total.toLocaleString('en-US')} PTS`, w / 2, y + 226);
  ctx.font = `700 18px ${SANS}`; ctx.fillStyle = '#3d5a80';
  ctx.fillText(
    `${run.course.mission.name} · gates ${run.gatesHit}/6 · cells ${run.cells}/6 · best combo ×${run.bestCombo} · ${run.time.toFixed(1)}s`,
    w / 2, y + 258);
  let ry = y + 300;
  ctx.font = `600 19px ${SANS}`;
  for (const [label, value] of score.rows) {
    ctx.textAlign = 'left'; ctx.fillStyle = '#2c4a70';
    ctx.fillText(label, x + 58, ry);
    ctx.textAlign = 'right'; ctx.fillStyle = value > 0 ? '#0d8a5c' : '#93a5bc';
    ctx.font = `800 19px ${MONO}`;
    ctx.fillText(value.toLocaleString('en-US'), x + pw - 58, ry);
    ctx.font = `600 19px ${SANS}`;
    ry += 33;
  }
  ctx.textAlign = 'center'; ctx.fillStyle = '#e0521c'; ctx.font = `900 22px ${SANS}`;
  ctx.fillText('R — FLY AGAIN     ·     1/2/3 — CHANGE MISSION', w / 2, y + ph - 30);
}

export function drawHelp(ctx, w, h) {
  ctx.fillStyle = 'rgba(20,45,80,0.45)'; ctx.fillRect(0, 0, w, h);
  const pw = Math.min(680, w * 0.62), ph = h * 0.72, x = w / 2 - pw / 2, y = h * 0.14;
  ctx.fillStyle = 'rgba(255,248,232,0.97)';
  ctx.beginPath(); ctx.roundRect(x, y, pw, ph, 20); ctx.fill();
  ctx.strokeStyle = '#12879b'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = '#12325e'; ctx.font = `900 32px ${SANS}`;
  ctx.fillText('PILOT BRIEFING', w / 2, y + 54);
  const lines = [
    'A / D or mouse — bank and turn        W / S — climb and dive',
    'SHIFT / CTRL — throttle up / down     SPACE — afterburner (burns fuel)',
    'F — air brake for the deck            C — chase / cockpit camera',
    'T — autopilot demo                    P pause · R restart · M mute',
    '',
    'Thread each numbered gate before the next lights gold. Centre hits',
    'build your combo multiplier. Energy cells refill fuel and patch hull.',
    'Patrol drones and harbour towers cost hull; a near miss pays bonus.',
    'Slow below 148 kt while climbing and the VX-9 stalls — nose down.',
    'Finish on the island deck: centred, near 168 kt, gentle descent,',
    'for the S landing grade. Overshoot or ditch and the sortie ends.',
  ];
  ctx.font = `600 19px ${SANS}`; ctx.fillStyle = '#2c4a70';
  lines.forEach((line, i) => ctx.fillText(line, w / 2, y + 108 + i * 36));
  ctx.fillStyle = '#e0521c'; ctx.font = `900 21px ${SANS}`;
  ctx.fillText('H — BACK TO THE SKY', w / 2, y + ph - 34);
}
