// aircraft.js — the VX-9 "Harbor Runner" jet in chase view (swept wings,
// twin tails, lit canopy, twin afterburners, blinking nav lights, contrails)
// and the cockpit frame with its two multifunction displays.

export function drawJetChase(ctx, w, h, run, time) {
  const p = run.plane;
  const cx = w / 2 + p.bank * w * 0.035;
  const cy = h * 0.685 - p.pitch * h * 0.018;
  const u = Math.min(w, h) / 800; // design unit
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(p.bank * 0.34);
  ctx.scale(u, u);

  // contrails streaming from the wingtips
  for (const side of [-1, 1]) {
    const grad = ctx.createLinearGradient(side * 205, 26, side * 235, 190);
    grad.addColorStop(0, 'rgba(200,230,255,0.55)'); grad.addColorStop(1, 'rgba(200,230,255,0)');
    ctx.strokeStyle = grad; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(side * 205, 26);
    ctx.quadraticCurveTo(side * 222, 105, side * 238 + Math.sin(time * 6 + side) * 6, 195);
    ctx.stroke();
  }

  // swept main wings with magenta leading-edge stripe
  for (const side of [-1, 1]) {
    const wing = ctx.createLinearGradient(0, -30, side * 215, 60);
    wing.addColorStop(0, '#3d4a86'); wing.addColorStop(0.6, '#232c5c'); wing.addColorStop(1, '#12183e');
    ctx.fillStyle = wing;
    ctx.beginPath();
    ctx.moveTo(side * 26, -34); ctx.lineTo(side * 212, 22); ctx.lineTo(side * 218, 40);
    ctx.lineTo(side * 150, 46); ctx.lineTo(side * 42, 34); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ff2ea6'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(side * 30, -30); ctx.lineTo(side * 210, 24); ctx.stroke();
    // wing fence + missile rail detail
    ctx.strokeStyle = 'rgba(150,180,255,0.5)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(side * 118, 2); ctx.lineTo(side * 132, 40); ctx.stroke();
    ctx.fillStyle = '#aebfff';
    ctx.beginPath(); ctx.ellipse(side * 168, 44, 26, 5.5, side * 0.1, 0, 7); ctx.fill();
    // nav light: red port, green starboard, blinking
    const on = Math.sin(time * 5.2 + (side < 0 ? 0 : 2.4)) > -0.2;
    ctx.fillStyle = side < 0 ? (on ? '#ff3355' : '#6e1428') : (on ? '#2eff8a' : '#0f5c33');
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = on ? 16 : 0;
    ctx.beginPath(); ctx.arc(side * 214, 33, 6, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  }

  // twin canted tails
  for (const side of [-1, 1]) {
    const tail = ctx.createLinearGradient(0, -95, 0, 10);
    tail.addColorStop(0, '#4a5aa8'); tail.addColorStop(1, '#1a2150');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(side * 40, 18); ctx.lineTo(side * 78, -102); ctx.lineTo(side * 102, -96);
    ctx.lineTo(side * 86, 20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2ee6ff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(side * 78, -102); ctx.lineTo(side * 86, 16); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 17px ui-monospace, monospace'; ctx.textAlign = 'center';
    ctx.save(); ctx.translate(side * 80, -46); ctx.rotate(side * 0.13);
    ctx.fillText('VX9', 0, 0); ctx.restore();
  }

  // fuselage spine, seen from behind-above
  const body = ctx.createLinearGradient(-58, 0, 58, 0);
  body.addColorStop(0, '#141a44'); body.addColorStop(0.38, '#5a6cb8');
  body.addColorStop(0.55, '#8fa3e8'); body.addColorStop(1, '#141a44');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -148);
  ctx.bezierCurveTo(30, -118, 48, -62, 52, 6);
  ctx.bezierCurveTo(54, 44, 40, 66, 22, 72);
  ctx.lineTo(-22, 72);
  ctx.bezierCurveTo(-40, 66, -54, 44, -52, 6);
  ctx.bezierCurveTo(-48, -62, -30, -118, 0, -148);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(190,215,255,0.65)'; ctx.lineWidth = 2; ctx.stroke();

  // canopy with cyan glass reflection + pilot helmet hint
  const glass = ctx.createLinearGradient(0, -132, 0, -48);
  glass.addColorStop(0, '#bdf3ff'); glass.addColorStop(0.45, '#2ea8d8'); glass.addColorStop(1, '#0d3d6e');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(0, -134);
  ctx.bezierCurveTo(19, -112, 25, -80, 21, -52);
  ctx.bezierCurveTo(12, -40, -12, -40, -21, -52);
  ctx.bezierCurveTo(-25, -80, -19, -112, 0, -134);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(-7, -104, 5.5, 17, 0.22, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(0, -66, 9.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#12204a'; ctx.fillRect(-9.5, -70, 19, 5);

  // spine stripe + formation lights
  ctx.strokeStyle = '#ff2ea6'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(0, 52); ctx.stroke();
  ctx.fillStyle = '#2effbe';
  for (const y of [-18, 8, 34]) { ctx.beginPath(); ctx.arc(0, y, 3.4, 0, 7); ctx.fill(); }

  // twin engine nozzles + afterburner flames
  for (const side of [-1, 1]) {
    const ex = side * 27;
    if (p.boosting || p.throttle > 0.82) {
      const flame = 66 + Math.sin(time * 41 + side * 2) * 14 + p.throttle * 42;
      const fg = ctx.createLinearGradient(0, 66, 0, 66 + flame);
      fg.addColorStop(0, 'rgba(255,255,255,0.95)'); fg.addColorStop(0.25, 'rgba(90,220,255,0.9)');
      fg.addColorStop(0.65, 'rgba(255,120,40,0.75)'); fg.addColorStop(1, 'rgba(255,60,20,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(ex - 13, 64); ctx.quadraticCurveTo(ex, 66 + flame, ex + 13, 64);
      ctx.quadraticCurveTo(ex, 82, ex - 13, 64); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#0a0e2c';
    ctx.beginPath(); ctx.ellipse(ex, 62, 16, 11, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8fa3e8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(ex, 62, 16, 11, 0, 0, 7); ctx.stroke();
    const glow = ctx.createRadialGradient(ex, 62, 0, ex, 62, 12);
    glow.addColorStop(0, '#ffffff'); glow.addColorStop(0.4, '#54d8ff'); glow.addColorStop(1, 'rgba(30,80,200,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.ellipse(ex, 62, 12, 8, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}

export function drawCockpit(ctx, w, h, run, time) {
  const p = run.plane;
  // nose cone centre-bottom
  const nose = ctx.createLinearGradient(w / 2 - 90, 0, w / 2 + 90, 0);
  nose.addColorStop(0, '#141a44'); nose.addColorStop(0.5, '#5a6cb8'); nose.addColorStop(1, '#141a44');
  ctx.fillStyle = nose;
  ctx.beginPath();
  ctx.moveTo(w / 2, h * 0.585);
  ctx.quadraticCurveTo(w / 2 + 86, h * 0.78, w / 2 + 118, h);
  ctx.lineTo(w / 2 - 118, h);
  ctx.quadraticCurveTo(w / 2 - 86, h * 0.78, w / 2, h * 0.585);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ff2ea6'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(w / 2, h * 0.60); ctx.lineTo(w / 2, h * 0.86); ctx.stroke();

  // canopy pillars
  ctx.fillStyle = '#0a0e2c';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    const x0 = side < 0 ? 0 : w;
    ctx.moveTo(x0, 0); ctx.lineTo(x0 + side * -1 * w * 0.055, 0);
    ctx.lineTo(w / 2 + side * w * 0.30, h * 0.80); ctx.lineTo(w / 2 + side * w * 0.40, h);
    ctx.lineTo(x0, h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,220,255,0.5)'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x0 + side * -1 * w * 0.055, 0); ctx.lineTo(w / 2 + side * w * 0.30, h * 0.80);
    ctx.stroke();
  }

  // dashboard with two multifunction displays
  const dashY = h * 0.815;
  const dash = ctx.createLinearGradient(0, dashY, 0, h);
  dash.addColorStop(0, '#1a2150'); dash.addColorStop(1, '#070a24');
  ctx.fillStyle = dash;
  ctx.beginPath();
  ctx.moveTo(w * 0.16, h); ctx.quadraticCurveTo(w * 0.22, dashY, w * 0.38, dashY + 6);
  ctx.lineTo(w * 0.62, dashY + 6); ctx.quadraticCurveTo(w * 0.78, dashY, w * 0.84, h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,220,255,0.55)'; ctx.lineWidth = 2; ctx.stroke();

  drawMfd(ctx, w * 0.295, dashY + h * 0.045, w * 0.135, h * 0.125, 'course', run, time);
  drawMfd(ctx, w * 0.57, dashY + h * 0.045, w * 0.135, h * 0.125, 'engine', run, time);
  // centre standby gauge
  ctx.strokeStyle = '#2ee6ff'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(w / 2, dashY + h * 0.085, h * 0.042, 0, 7); ctx.stroke();
  ctx.save(); ctx.translate(w / 2, dashY + h * 0.085); ctx.rotate(-p.bank * 0.7);
  ctx.fillStyle = 'rgba(46,230,255,0.28)'; ctx.fillRect(-h * 0.042, 0, h * 0.084, h * 0.042);
  ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-h * 0.042, 0); ctx.lineTo(h * 0.042, 0); ctx.stroke();
  ctx.restore();
}

function drawMfd(ctx, x, y, w, h, kind, run, time) {
  ctx.fillStyle = '#04140f';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = '#2effbe'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.clip();
  if (kind === 'course') {
    ctx.strokeStyle = 'rgba(46,255,190,0.35)'; ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(x + (w / 4) * i, y); ctx.lineTo(x + (w / 4) * i, y + h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y + (h / 4) * i); ctx.lineTo(x + w, y + (h / 4) * i); ctx.stroke();
    }
    // course line with gate dots and own-ship triangle
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4; ctx.beginPath();
    run.course.gates.forEach((g, i) => {
      const gx = x + w / 2 + g.x * 1.5, gy = y + h - 8 - (g.z / 2200) * (h - 18);
      i === 0 ? ctx.moveTo(gx, gy) : ctx.lineTo(gx, gy);
    });
    ctx.stroke();
    for (const g of run.course.gates) {
      ctx.fillStyle = g.state === 'hit' ? '#2eff8a' : g.state === 'missed' ? '#5a6285' : '#ff2ea6';
      ctx.beginPath();
      ctx.arc(x + w / 2 + g.x * 1.5, y + h - 8 - (g.z / 2200) * (h - 18), 3.6, 0, 7); ctx.fill();
    }
    const px = x + w / 2 + run.plane.x * 1.5;
    const py = y + h - 8 - (run.plane.z / 2200) * (h - 18);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(px, py - 7); ctx.lineTo(px - 5, py + 5); ctx.lineTo(px + 5, py + 5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2effbe'; ctx.font = '700 11px ui-monospace, monospace'; ctx.textAlign = 'left';
    ctx.fillText('COURSE', x + 7, y + 15);
  } else {
    const p = run.plane;
    const bars = [
      ['THR', p.throttle, '#2ee6ff'], ['FUEL', run.fuel / 100, '#ffd166'],
      ['HULL', run.hull / 100, run.hull > 45 ? '#2eff8a' : '#ff3355'],
    ];
    ctx.font = '700 11px ui-monospace, monospace'; ctx.textAlign = 'left';
    bars.forEach(([label, v, colour], i) => {
      const by = y + 20 + i * (h - 30) / 3;
      ctx.fillStyle = '#2effbe'; ctx.fillText(label, x + 8, by + 4);
      ctx.fillStyle = 'rgba(46,255,190,0.18)'; ctx.fillRect(x + 46, by - 6, w - 56, 9);
      ctx.fillStyle = colour; ctx.fillRect(x + 46, by - 6, (w - 56) * Math.max(0, Math.min(1, v)), 9);
    });
    if (p.boosting) {
      ctx.fillStyle = Math.sin(time * 9) > 0 ? '#ff8a3d' : '#7a3a10';
      ctx.fillText('BURNER', x + 8, y + h - 8);
    }
  }
  ctx.restore();
}
