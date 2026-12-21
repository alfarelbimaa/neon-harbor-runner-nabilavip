// hud.js — v4 sunset HUD, huge and readable over the dusk: dark violet
// glass panels with neon borders, ALT bottom-left, SPD bottom-right, HDG
// top-centre, one gate line under it, two slim hull/fuel bars along the
// bottom edge. Title in sunset-gradient letters over dark mission cards.
import { MISSIONS, finalScore, scoreGrade } from './course.js';
import { altitudeFt, nextGate } from './flight-model.js';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const SANS = '"Segoe UI", system-ui, Arial, sans-serif';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = 'rgba(18,4,38,0.92)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,62,165,0.85)'; ctx.lineWidth = 2; ctx.stroke();
}

export function drawHud(ctx, w, h, run, time, demo, cockpit = false) {
  void time;
  const p = run.plane;
  drawBigReadout(ctx, 22, h - 118, 'ALT', 'FT', altitudeFt(run).toLocaleString('en-US'), '#2ee6ff');
  drawBigReadout(ctx, w - 242, h - 118, 'SPD', 'KT', String(Math.round(p.speed)), '#ffd166');

  // HDG top-centre, gate objective one line under it
  const hdg = String(Math.round(p.heading) % 360).padStart(3, '0');
  panel(ctx, w / 2 - 118, 18, 236, 62, 16);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
  ctx.font = `900 36px ${MONO}`;
  ctx.fillText(`HDG ${hdg}°`, w / 2, 62);
  const gate = nextGate(run);
  const objective = gate
    ? `${Math.max(0, Math.round((gate.z - p.z) * 2.2))} m TO GATE · COMBO ×${Math.max(1, run.combo)}${demo ? ' · AUTO' : ''}`
    : `LAND ON THE DECK · ${Math.max(0, Math.round((run.course.deck.touchdownZ - p.z) * 2.2))} m`;
  ctx.font = `900 21px ${SANS}`;
  const tw = ctx.measureText(objective).width + 40;
  panel(ctx, w / 2 - tw / 2, 92, tw, 40, 20);
  ctx.fillStyle = '#ffd166';
  ctx.fillText(objective, w / 2, 120);

  // hull / fuel: two slim bars, bottom centre, labels inside the track
  const bw = 300, bx = w / 2 - bw / 2;
  if (!cockpit) {
  for (const [i, label, value, colour] of [
    [0, 'HULL', run.hull, run.hull > 45 ? '#2eff8a' : '#ff5d7a'],
    [1, 'FUEL', run.fuel, run.fuel > 30 ? '#ffd166' : '#ff8a3d'],
  ]) {
    const by = h - 44 + i * 20;
    ctx.fillStyle = 'rgba(18,4,38,0.88)';
    ctx.beginPath(); ctx.roundRect(bx, by, bw, 15, 7); ctx.fill();
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw * Math.max(0, Math.min(1, value / 100)), 15, 7); ctx.fill();
    ctx.fillStyle = '#12042e'; ctx.font = `900 11px ${SANS}`; ctx.textAlign = 'left';
    ctx.fillText(label, bx + 8, by + 12);
  }
  }

  if (run.messageT > 0 && run.message) {
    ctx.font = `900 30px ${SANS}`; ctx.textAlign = 'center';
    const danger = /STALL|STRIKE|DAMAGE|LOW|EMPTY|MISSED|IMPACT|BOUNCED/.test(run.message);
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(18,4,38,0.9)';
    ctx.strokeText(run.message, w / 2, 172);
    ctx.fillStyle = danger ? '#ff8fa3' : '#5df2b8';
    ctx.fillText(run.message, w / 2, 172);
  }
}

// One huge number with its label — readable across the room.
function drawBigReadout(ctx, x, y, label, unit, value, colour) {
  panel(ctx, x, y, 220, 96, 18);
  ctx.textAlign = 'left';
  ctx.fillStyle = colour; ctx.font = `900 22px ${SANS}`;
  ctx.fillText(`${label} ${unit}`, x + 20, y + 36);
  ctx.fillStyle = '#ffffff'; ctx.font = `900 52px ${MONO}`;
  ctx.fillText(value, x + 18, y + 84);
}

export function drawTitle(ctx, w, h, missionIndex, time) {
  ctx.textAlign = 'center';
  ctx.font = `900 ${Math.min(84, w * 0.066)}px ${SANS}`;
  ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(13,2,33,0.9)';
  ctx.strokeText('NEON HARBOR RUNNER', w / 2, h * 0.165);
  const titleGrad = ctx.createLinearGradient(0, h * 0.09, 0, h * 0.17);
  titleGrad.addColorStop(0, '#ffe95c'); titleGrad.addColorStop(0.55, '#ff8a5c');
  titleGrad.addColorStop(1, '#ff3ea5');
  ctx.fillStyle = titleGrad;
  ctx.shadowColor = 'rgba(255,62,165,0.65)'; ctx.shadowBlur = 26;
  ctx.fillText('NEON HARBOR RUNNER', w / 2, h * 0.165);
  ctx.shadowBlur = 0;
  ctx.font = `800 24px ${SANS}`;
  ctx.lineWidth = 6; ctx.strokeText('One jet. Six gold gates. One sunset deck.', w / 2, h * 0.235);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('One jet. Six gold gates. One sunset deck.', w / 2, h * 0.235);
  const cardW = Math.min(330, w * 0.27), cardH = 92, gap = 18;
  const totalW = cardW * 3 + gap * 2, x0 = w / 2 - totalW / 2, y0 = h * 0.70;
  MISSIONS.forEach((m, i) => {
    const x = x0 + i * (cardW + gap), active = i === missionIndex;
    ctx.fillStyle = active ? 'rgba(43,10,74,0.96)' : 'rgba(18,4,38,0.88)';
    ctx.beginPath(); ctx.roundRect(x, y0, cardW, cardH, 16); ctx.fill();
    ctx.strokeStyle = active ? '#ff3ea5' : 'rgba(140,100,220,0.6)';
    ctx.lineWidth = active ? 4 : 2; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff'; ctx.font = `900 26px ${SANS}`;
    ctx.fillText(`${m.id} · ${m.name}`, x + cardW / 2, y0 + 40);
    ctx.fillStyle = '#c9b8f0'; ctx.font = `700 16px ${SANS}`;
    ctx.fillText(m.brief, x + cardW / 2, y0 + 68);
  });
  const blink = Math.sin(time * 4) > -0.35;
  panel(ctx, w / 2 - 330, h * 0.855, 660, 58, 29);
  ctx.font = `900 28px ${SANS}`; ctx.fillStyle = blink ? '#5df2b8' : '#2fae7c';
  ctx.fillText('ENTER — FLY     ·     T — AUTOPILOT DEMO', w / 2, h * 0.855 + 39);
  ctx.font = `700 17px ${SANS}`; ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(13,2,33,0.85)';
  const keys = 'A/D bank · W/S climb & dive · SHIFT/CTRL throttle · SPACE burner · Q/E barrel roll · C cockpit · H briefing';
  ctx.strokeText(keys, w / 2, h * 0.955);
  ctx.fillText(keys, w / 2, h * 0.955);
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
  ctx.fillStyle = 'rgba(13,2,33,0.42)'; ctx.fillRect(0, 0, w, h);
  const pw = Math.min(620, w * 0.56), ph = h * 0.78, x = w / 2 - pw / 2, y = h * 0.11;
  ctx.fillStyle = 'rgba(24,6,48,0.97)';
  ctx.beginPath(); ctx.roundRect(x, y, pw, ph, 22); ctx.fill();
  ctx.strokeStyle = '#ff3ea5'; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2ee6ff'; ctx.font = `900 34px ${SANS}`;
  ctx.fillText(run.phase === 'landed' ? 'SORTIE COMPLETE' : 'JET DOWN', w / 2, y + 56);
  ctx.fillStyle = '#ffb347'; ctx.shadowColor = 'rgba(255,110,90,0.95)'; ctx.shadowBlur = 28;
  ctx.font = `900 118px ${SANS}`;
  ctx.fillText(grade, w / 2, y + 182);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff'; ctx.font = `900 27px ${MONO}`;
  ctx.fillText(`${score.total.toLocaleString('en-US')} PTS`, w / 2, y + 226);
  ctx.font = `700 18px ${SANS}`; ctx.fillStyle = '#c9b8f0';
  ctx.fillText(
    `${run.course.mission.name} · gates ${run.gatesHit}/6 · cells ${run.cells}/6 · best combo ×${run.bestCombo} · ${run.time.toFixed(1)}s`,
    w / 2, y + 258);
  let ry = y + 300;
  ctx.font = `600 19px ${SANS}`;
  for (const [label, value] of score.rows) {
    ctx.textAlign = 'left'; ctx.fillStyle = '#d9ccf5';
    ctx.fillText(label, x + 58, ry);
    ctx.textAlign = 'right'; ctx.fillStyle = value > 0 ? '#2eff8a' : '#8d7fc0';
    ctx.font = `800 19px ${MONO}`;
    ctx.fillText(value.toLocaleString('en-US'), x + pw - 58, ry);
    ctx.font = `600 19px ${SANS}`;
    ry += 33;
  }
  ctx.textAlign = 'center'; ctx.fillStyle = '#ff8a5c'; ctx.font = `900 22px ${SANS}`;
  ctx.fillText('R — FLY AGAIN     ·     1/2/3 — CHANGE MISSION', w / 2, y + ph - 30);
}

export function drawHelp(ctx, w, h) {
  ctx.fillStyle = 'rgba(13,2,33,0.5)'; ctx.fillRect(0, 0, w, h);
  const pw = Math.min(680, w * 0.62), ph = h * 0.72, x = w / 2 - pw / 2, y = h * 0.14;
  ctx.fillStyle = 'rgba(24,6,48,0.97)';
  ctx.beginPath(); ctx.roundRect(x, y, pw, ph, 20); ctx.fill();
  ctx.strokeStyle = '#2ee6ff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.font = `900 32px ${SANS}`;
  ctx.fillText('PILOT BRIEFING', w / 2, y + 54);
  const lines = [
    'A / D or mouse — bank and turn        W / S — climb and dive',
    'SHIFT / CTRL — throttle up / down     SPACE — afterburner (burns fuel)',
    'F — air brake for the deck            Q / E — barrel roll',
    'C — chase / cockpit camera            T — autopilot demo',
    '',
    'Thread each numbered gate before the next lights gold. Centre hits',
    'build your combo multiplier. Energy cells refill fuel and patch hull.',
    'Patrol drones and harbour towers cost hull; a near miss pays bonus.',
    'Slow below 148 kt while climbing and the VX-9 stalls — nose down.',
    'Finish on the island deck: centred, near 168 kt, gentle descent,',
    'for the S landing grade. Overshoot or ditch and the sortie ends.',
  ];
  ctx.font = `600 19px ${SANS}`; ctx.fillStyle = '#d9ccf5';
  lines.forEach((line, i) => ctx.fillText(line, w / 2, y + 108 + i * 36));
  ctx.fillStyle = '#ff8a5c'; ctx.font = `900 21px ${SANS}`;
  ctx.fillText('H — BACK TO THE SKY', w / 2, y + ph - 34);
}
