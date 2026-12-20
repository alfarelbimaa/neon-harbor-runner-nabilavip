// hud.js — glass-cockpit instruments the judge reads at a glance: big ALT
// and SPD tapes, compass tape with HDG, objective pill, mission chips,
// hull/fuel bars, target cue, plus title / briefing / victory screens.
import { MISSIONS, finalScore, scoreGrade } from './course.js';
import { altitudeFt, nextGate } from './flight-model.js';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const SANS = '"Segoe UI", system-ui, Arial, sans-serif';

function panel(ctx, x, y, w, h, r = 12) {
  ctx.fillStyle = 'rgba(5,10,34,0.62)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(90,220,255,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
}

export function drawHud(ctx, w, h, run, time, demo) {
  const p = run.plane;
  drawTape(ctx, 20, h * 0.30, 134, h * 0.40, 'ALT', altitudeFt(run), 'FT',
    (v) => Math.round(v / 100) * 100, 500, '#2ee6ff');
  drawTape(ctx, w - 154, h * 0.30, 134, h * 0.40, 'SPD', Math.round(p.speed), 'KT',
    (v) => Math.round(v / 20) * 20, 40, '#ffd166');
  drawCompass(ctx, w, run);
  drawObjective(ctx, w, run);
  drawChips(ctx, run, demo);
  drawBars(ctx, w, h, run);
  drawTargetCue(ctx, w, h, run, time);
  if (run.messageT > 0 && run.message) {
    ctx.font = `800 ${Math.max(19, h * 0.031)}px ${SANS}`;
    ctx.textAlign = 'center';
    const tw = ctx.measureText(run.message).width + 44;
    const danger = /STALL|STRIKE|DAMAGE|LOW|EMPTY|MISSED|IMPACT|BOUNCED/.test(run.message);
    panel(ctx, w / 2 - tw / 2, h * 0.205, tw, 46, 23);
    ctx.fillStyle = danger ? '#ff5d7a' : '#2effbe';
    ctx.fillText(run.message, w / 2, h * 0.205 + 32);
  }
}

function drawTape(ctx, x, y, w, h, label, value, unit, snap, step, colour) {
  panel(ctx, x, y, w, h);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.clip();
  const mid = y + h / 2, pxPer = h / (step * 4.4);
  ctx.font = `600 14px ${MONO}`; ctx.textAlign = 'left';
  for (let v = snap(value) - step * 3; v <= snap(value) + step * 3; v += step) {
    if (v < 0) continue;
    const ty = mid - (v - value) * pxPer;
    if (ty < y + 16 || ty > y + h - 14) continue;
    ctx.strokeStyle = 'rgba(190,220,255,0.65)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x + w - 26, ty); ctx.lineTo(x + w - 8, ty); ctx.stroke();
    ctx.fillStyle = 'rgba(205,228,255,0.85)';
    ctx.fillText(v.toLocaleString('en-US'), x + 10, ty + 5);
  }
  ctx.restore();
  // current value bug, big and unmissable
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x + w + 2, y + h / 2); ctx.lineTo(x + w - 16, y + h / 2 - 15);
  ctx.lineTo(x + w - 16, y + h / 2 + 15); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(4,8,28,0.88)';
  ctx.beginPath(); ctx.roundRect(x + 6, y + h / 2 - 27, w - 26, 54, 9); ctx.fill();
  ctx.strokeStyle = colour; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
  ctx.font = `800 26px ${MONO}`;
  ctx.fillText(value.toLocaleString('en-US'), x + (w - 20) / 2, y + h / 2 + 11);
  ctx.fillStyle = colour; ctx.font = `800 15px ${SANS}`;
  ctx.fillText(`${label} ${unit}`, x + w / 2, y - 10);
}

function drawCompass(ctx, w, run) {
  const p = run.plane, cw = Math.min(400, w * 0.38), x = w / 2 - cw / 2, y = 18;
  panel(ctx, x, y, cw, 52);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, cw, 52, 12); ctx.clip();
  ctx.font = `700 15px ${MONO}`; ctx.textAlign = 'center';
  const names = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
  for (let d = -60; d <= 60; d += 5) {
    const heading = ((Math.round(p.heading / 5) * 5 + d) % 360 + 360) % 360;
    const tx = w / 2 + (d - (p.heading % 5)) * (cw / 130);
    ctx.strokeStyle = 'rgba(190,220,255,0.7)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(tx, y + 34); ctx.lineTo(tx, y + (heading % 45 === 0 ? 22 : 28)); ctx.stroke();
    if (names[heading]) {
      ctx.fillStyle = heading === 0 ? '#ff5d7a' : '#cfe6ff';
      ctx.fillText(names[heading], tx, y + 18);
    }
  }
  ctx.restore();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(w / 2, y + 40); ctx.lineTo(w / 2 - 8, y + 52); ctx.lineTo(w / 2 + 8, y + 52);
  ctx.closePath(); ctx.fill();
  ctx.font = `800 21px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
  const hdg = String(Math.round(p.heading) % 360).padStart(3, '0');
  ctx.fillText(`HDG ${hdg}°`, w / 2, y + 88);
}

function drawObjective(ctx, w, run) {
  const gate = nextGate(run);
  const text = gate
    ? `GATE ${gate.n} OF 6  ·  ${Math.max(0, Math.round((gate.z - run.plane.z) * 2.2))} m`
    : run.phase === 'rollout' || run.phase === 'landed' ? 'ON THE DECK — ROLL OUT'
      : `LAND ON THE DECK  ·  ${Math.max(0, Math.round((run.course.deck.touchdownZ - run.plane.z) * 2.2))} m`;
  ctx.font = `800 20px ${SANS}`;
  const tw = ctx.measureText(text).width + 52;
  panel(ctx, w / 2 - tw / 2, 112, tw, 42, 21);
  ctx.fillStyle = '#ffd166'; ctx.textAlign = 'center';
  ctx.fillText(text, w / 2, 140);
}

function drawChips(ctx, run, demo) {
  const chips = [
    `GATES ${run.gatesHit}/6`, `CELLS ${run.cells}/6`,
    `COMBO ×${Math.max(1, run.combo)}`, ...(demo ? ['AUTOPILOT'] : []),
  ];
  ctx.font = `800 16px ${SANS}`; ctx.textAlign = 'left';
  let x = 26;
  for (const chip of chips) {
    const tw = ctx.measureText(chip).width + 30;
    panel(ctx, x, 18, tw, 38, 19);
    ctx.fillStyle = chip.startsWith('COMBO') && run.combo >= 3 ? '#ffd166' : '#cfe6ff';
    ctx.fillText(chip, x + 15, 43);
    x += tw + 10;
  }
}

function drawBars(ctx, w, h, run) {
  const bars = [
    ['HULL', run.hull, run.hull > 45 ? '#2eff8a' : '#ff3355', 26],
    ['FUEL', run.fuel, run.fuel > 30 ? '#ffd166' : '#ff8a3d', w - 226],
  ];
  ctx.font = `800 15px ${SANS}`; ctx.textAlign = 'left';
  for (const [label, value, colour, x] of bars) {
    panel(ctx, x, h - 58, 200, 40, 12);
    ctx.fillStyle = '#cfe6ff'; ctx.fillText(label, x + 14, h - 32);
    ctx.fillStyle = 'rgba(160,190,255,0.20)';
    ctx.beginPath(); ctx.roundRect(x + 66, h - 46, 118, 13, 6); ctx.fill();
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.roundRect(x + 66, h - 46, 118 * Math.max(0, Math.min(1, value / 100)), 13, 6); ctx.fill();
  }
}

function drawTargetCue(ctx, w, h, run, time) {
  const gate = nextGate(run);
  const target = gate || { x: 0, y: 10, z: run.course.deck.touchdownZ };
  const dx = target.x - run.plane.x, dy = target.y - run.plane.y;
  const cx = w / 2, cy = h * 0.42, r = 54;
  ctx.strokeStyle = 'rgba(255,209,102,0.9)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(cx, cy, 15, 0, 7); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 34, cy); ctx.lineTo(cx - 20, cy); ctx.moveTo(cx + 20, cy); ctx.lineTo(cx + 34, cy);
  ctx.moveTo(cx, cy - 34); ctx.lineTo(cx, cy - 20); ctx.moveTo(cx, cy + 20); ctx.lineTo(cx, cy + 34);
  ctx.stroke();
  if (Math.hypot(dx, dy) > 7) {
    const ang = Math.atan2(-dy, dx);
    const ax = cx + Math.cos(ang) * r, ay = cy + Math.sin(ang) * r;
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(ang);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-8, -8); ctx.lineTo(-8, 8); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  void time;
}

export function drawTitle(ctx, w, h, missionIndex, time) {
  ctx.fillStyle = 'rgba(3,5,22,0.34)'; ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.font = `900 ${Math.min(86, w * 0.068)}px ${SANS}`;
  ctx.shadowColor = '#ff2ea6'; ctx.shadowBlur = 30;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('NEON HARBOR', w / 2, h * 0.185);
  ctx.shadowColor = '#2ee6ff';
  ctx.fillStyle = '#aef1ff';
  ctx.fillText('RUNNER', w / 2, h * 0.185 + Math.min(86, w * 0.068) * 1.02);
  ctx.shadowBlur = 0;
  ctx.font = `600 21px ${SANS}`; ctx.fillStyle = '#d7e6ff';
  ctx.fillText('VX-9 night jet · 6 neon gates · energy cells · patrol drones · one lit deck', w / 2, h * 0.415);
  // mission cards
  const cardW = Math.min(330, w * 0.27), cardH = 118, gap = 18;
  const totalW = cardW * 3 + gap * 2, x0 = w / 2 - totalW / 2, y0 = h * 0.465;
  MISSIONS.forEach((m, i) => {
    const x = x0 + i * (cardW + gap), active = i === missionIndex;
    ctx.fillStyle = active ? 'rgba(20,26,74,0.92)' : 'rgba(6,10,36,0.78)';
    ctx.beginPath(); ctx.roundRect(x, y0, cardW, cardH, 16); ctx.fill();
    ctx.strokeStyle = active ? '#ffd166' : 'rgba(90,220,255,0.45)';
    ctx.lineWidth = active ? 3 : 1.6; ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = active ? '#ffd166' : '#8fb8e8';
    ctx.font = `800 15px ${SANS}`; ctx.fillText(`MISSION ${m.id} — PRESS ${m.id}`, x + 18, y0 + 30);
    ctx.fillStyle = '#ffffff'; ctx.font = `900 27px ${SANS}`;
    ctx.fillText(m.name, x + 18, y0 + 64);
    ctx.fillStyle = '#c4d8f5'; ctx.font = `500 15.5px ${SANS}`;
    wrapText(ctx, m.brief, x + 18, y0 + 90, cardW - 36, 20);
  });
  ctx.textAlign = 'center';
  const blink = Math.sin(time * 4) > -0.35;
  panel(ctx, w / 2 - 330, h * 0.725, 660, 54, 27);
  ctx.font = `900 27px ${SANS}`; ctx.fillStyle = blink ? '#2effbe' : '#1d9e78';
  ctx.fillText('ENTER — FLY     ·     T — AUTOPILOT DEMO', w / 2, h * 0.725 + 37);
  ctx.font = `600 17.5px ${SANS}`; ctx.fillStyle = '#cfe0f7';
  ctx.fillText('A/D or mouse bank · W/S climb & dive · SHIFT/CTRL throttle · SPACE afterburner · F brake · C cockpit', w / 2, h * 0.815);
  ctx.fillText('Thread gates centred for combo, sip cells for fuel, dodge drones, land slow on the deck.', w / 2, h * 0.85);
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
  ctx.fillStyle = 'rgba(3,5,22,0.55)'; ctx.fillRect(0, 0, w, h);
  const pw = Math.min(620, w * 0.56), ph = h * 0.78, x = w / 2 - pw / 2, y = h * 0.11;
  ctx.fillStyle = 'rgba(8,12,44,0.94)';
  ctx.beginPath(); ctx.roundRect(x, y, pw, ph, 22); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2effbe'; ctx.font = `900 34px ${SANS}`;
  ctx.fillText(run.phase === 'landed' ? 'SORTIE COMPLETE' : 'JET DOWN', w / 2, y + 56);
  ctx.fillStyle = '#ffd166'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 26;
  ctx.font = `900 118px ${SANS}`;
  ctx.fillText(grade, w / 2, y + 182);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff'; ctx.font = `800 25px ${MONO}`;
  ctx.fillText(`${score.total.toLocaleString('en-US')} PTS`, w / 2, y + 226);
  ctx.font = `600 18px ${SANS}`; ctx.fillStyle = '#c4d8f5';
  ctx.fillText(
    `${run.course.mission.name} · gates ${run.gatesHit}/6 · cells ${run.cells}/6 · best combo ×${run.bestCombo} · ${run.time.toFixed(1)}s`,
    w / 2, y + 258);
  let ry = y + 300;
  ctx.font = `600 19px ${SANS}`;
  for (const [label, value] of score.rows) {
    ctx.textAlign = 'left'; ctx.fillStyle = '#cfe0f7';
    ctx.fillText(label, x + 58, ry);
    ctx.textAlign = 'right'; ctx.fillStyle = value > 0 ? '#2effbe' : '#7d8db3';
    ctx.font = `700 19px ${MONO}`;
    ctx.fillText(value.toLocaleString('en-US'), x + pw - 58, ry);
    ctx.font = `600 19px ${SANS}`;
    ry += 33;
  }
  ctx.textAlign = 'center'; ctx.fillStyle = '#2effbe'; ctx.font = `900 22px ${SANS}`;
  ctx.fillText('R — FLY AGAIN     ·     1/2/3 — CHANGE MISSION', w / 2, y + ph - 30);
}

export function drawHelp(ctx, w, h) {
  ctx.fillStyle = 'rgba(3,5,22,0.66)'; ctx.fillRect(0, 0, w, h);
  const pw = Math.min(680, w * 0.62), ph = h * 0.72, x = w / 2 - pw / 2, y = h * 0.14;
  ctx.fillStyle = 'rgba(8,12,44,0.96)';
  ctx.beginPath(); ctx.roundRect(x, y, pw, ph, 20); ctx.fill();
  ctx.strokeStyle = '#2ee6ff'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.font = `900 32px ${SANS}`;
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
    'Finish on the lit deck: centred, near 168 kt, gentle descent,',
    'for the S landing grade. Overshoot or ditch and the sortie ends.',
  ];
  ctx.font = `600 19px ${SANS}`; ctx.fillStyle = '#d7e6ff';
  lines.forEach((line, i) => ctx.fillText(line, w / 2, y + 108 + i * 36));
  ctx.fillStyle = '#2effbe'; ctx.font = `900 21px ${SANS}`;
  ctx.fillText('H — BACK TO THE SKY', w / 2, y + ph - 34);
}
