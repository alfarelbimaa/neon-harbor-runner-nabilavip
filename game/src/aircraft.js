// aircraft.js — v4 sunset afterburner: the VX-9 in chase view, drawn LARGE
// in gunmetal with magenta leading edges and cyan cheatlines, twin dark
// tails marked VX-9 in neon, a canopy reflecting the sunset, twin engines
// with long afterburner flames and shock diamonds, blinking nav lights and
// pink/cyan wingtip vortex trails. Q/E barrel-rolls the jet (run.rollAngle).
// Plus the dusk cockpit: dark nose, slim pillars, near-black dashboard with
// two lit multifunction displays and round standby gauges.

export function drawJetChase(ctx, w, h, run, time) {
  const p = run.plane;
  const cx = w / 2 + p.bank * w * 0.03;
  const cy = h * 0.66 - p.pitch * h * 0.016;
  const u = (Math.min(w, h) / 800) * 1.58; // v3: one giant subject fills the frame
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(p.bank * 0.32 + (run.rollAngle || 0));
  ctx.scale(u, u);

  // soft shadow glow under the jet so it separates from the bright water
  ctx.fillStyle = 'rgba(10,2,30,0.45)';
  ctx.beginPath(); ctx.ellipse(0, 118, 215, 30, 0, 0, 7); ctx.fill();

  // contrails streaming from the wingtips
  for (const side of [-1, 1]) {
    const grad = ctx.createLinearGradient(side * 238, 30, side * 268, 205);
    const tint = side < 0 ? '255,62,165' : '46,230,255';
    grad.addColorStop(0, `rgba(${tint},0.80)`); grad.addColorStop(1, `rgba(${tint},0)`);
    ctx.strokeStyle = grad; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(side * 238, 30);
    ctx.quadraticCurveTo(side * 256, 112, side * 272 + Math.sin(time * 6 + side) * 6, 208);
    ctx.stroke();
  }

  // wide swept main wings, cream with orange leading edge and teal tips
  for (const side of [-1, 1]) {
    const wing = ctx.createLinearGradient(0, -36, side * 248, 66);
    wing.addColorStop(0, '#3d3a5e'); wing.addColorStop(0.55, '#26224a'); wing.addColorStop(1, '#171233');
    ctx.fillStyle = wing;
    ctx.beginPath();
    ctx.moveTo(side * 28, -40); ctx.lineTo(side * 244, 24); ctx.lineTo(side * 252, 46);
    ctx.lineTo(side * 168, 54); ctx.lineTo(side * 44, 40); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,150,180,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    // magenta neon leading-edge stripe
    ctx.strokeStyle = '#ff3ea5'; ctx.shadowColor = '#ff3ea5'; ctx.shadowBlur = 12;
    ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(side * 34, -36); ctx.lineTo(side * 242, 27); ctx.stroke(); ctx.shadowBlur = 0;
    // teal wingtip cap
    ctx.fillStyle = '#0e7d99';
    ctx.beginPath();
    ctx.moveTo(side * 218, 16); ctx.lineTo(side * 244, 24); ctx.lineTo(side * 252, 46);
    ctx.lineTo(side * 222, 50); ctx.closePath(); ctx.fill();
    // nav light: red port, green starboard, blinking
    const on = Math.sin(time * 5.2 + (side < 0 ? 0 : 2.4)) > -0.2;
    ctx.fillStyle = side < 0 ? (on ? '#ff3355' : '#8a1a30') : (on ? '#17c964' : '#0d6e3a');
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = on ? 18 : 0;
    ctx.beginPath(); ctx.arc(side * 248, 38, 6.5, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  }

  // twin canted tails, orange with white VX-9 markings
  for (const side of [-1, 1]) {
    const tail = ctx.createLinearGradient(0, -112, 0, 14);
    tail.addColorStop(0, '#4a1e6e'); tail.addColorStop(1, '#1d0f42');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(side * 52, 22); ctx.lineTo(side * 98, -112); ctx.lineTo(side * 128, -104);
    ctx.lineTo(side * 108, 24); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,110,170,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#2ee6ff'; ctx.shadowColor = '#2ee6ff'; ctx.shadowBlur = 10;
    ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(side * 98, -112); ctx.lineTo(side * 108, 18); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 19px "Segoe UI", system-ui, Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.save(); ctx.translate(side * 106, -34); ctx.rotate(side * 0.13);
    ctx.fillText('VX-9', 0, 0); ctx.restore();
  }

  // fuselage, seen from behind-above, sunlit cream with shaded flanks
  const body = ctx.createLinearGradient(-64, 0, 64, 0);
  body.addColorStop(0, '#191238'); body.addColorStop(0.34, '#4c4478');
  body.addColorStop(0.55, '#8d7fc0'); body.addColorStop(0.72, '#3d3468'); body.addColorStop(1, '#14102e');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -164);
  ctx.bezierCurveTo(34, -130, 54, -68, 58, 8);
  ctx.bezierCurveTo(60, 50, 45, 74, 24, 80);
  ctx.lineTo(-24, 80);
  ctx.bezierCurveTo(-45, 74, -60, 50, -58, 8);
  ctx.bezierCurveTo(-54, -68, -34, -130, 0, -164);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,160,190,0.65)'; ctx.lineWidth = 2.2; ctx.stroke();

  // teal cheatlines along the flanks
  for (const side of [-1, 1]) {
    ctx.strokeStyle = '#2ee6ff'; ctx.shadowColor = '#2ee6ff'; ctx.shadowBlur = 10; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(side * 30, -96);
    ctx.bezierCurveTo(side * 50, -40, side * 52, 22, side * 38, 62);
    ctx.stroke(); ctx.shadowBlur = 0;
  }

  // big canopy reflecting the sky
  const glass = ctx.createLinearGradient(0, -150, 0, -50);
  glass.addColorStop(0, '#ffe95c'); glass.addColorStop(0.35, '#ff8a5c');
  glass.addColorStop(0.7, '#e83e6b'); glass.addColorStop(1, '#4a1468');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(0, -150);
  ctx.bezierCurveTo(22, -124, 29, -86, 24, -54);
  ctx.bezierCurveTo(14, -40, -14, -40, -24, -54);
  ctx.bezierCurveTo(-29, -86, -22, -124, 0, -150);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,190,210,0.8)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.ellipse(-8, -118, 6.5, 20, 0.22, 0, 7); ctx.fill();
  // magenta neon spine stripe
  ctx.strokeStyle = '#ff3ea5'; ctx.shadowColor = '#ff3ea5'; ctx.shadowBlur = 12;
  ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, 56); ctx.stroke(); ctx.shadowBlur = 0;

  // twin engine nozzles + afterburner flames
  for (const side of [-1, 1]) {
    const ex = side * 30;
    if (p.boosting || p.throttle > 0.82) {
      const flame = 96 + Math.sin(time * 41 + side * 2) * 16 + p.throttle * 58;
      const fg = ctx.createLinearGradient(0, 72, 0, 72 + flame);
      fg.addColorStop(0, 'rgba(255,255,255,0.98)'); fg.addColorStop(0.25, 'rgba(255,209,102,0.95)');
      fg.addColorStop(0.6, 'rgba(255,122,40,0.85)'); fg.addColorStop(1, 'rgba(255,60,20,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(ex - 15, 70); ctx.quadraticCurveTo(ex, 72 + flame, ex + 15, 70);
      ctx.quadraticCurveTo(ex, 90, ex - 15, 70); ctx.closePath(); ctx.fill();
      // shock diamonds down the flame
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let d = 1; d <= 3; d++) {
        const dy = 84 + d * flame * 0.20, dw = 9 - d * 1.8;
        ctx.beginPath();
        ctx.moveTo(ex, dy - 9); ctx.lineTo(ex + dw, dy); ctx.lineTo(ex, dy + 9); ctx.lineTo(ex - dw, dy);
        ctx.closePath(); ctx.fill();
      }
    }
    ctx.fillStyle = '#2b3448';
    ctx.beginPath(); ctx.ellipse(ex, 69, 18, 12.5, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a97ad'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.ellipse(ex, 69, 18, 12.5, 0, 0, 7); ctx.stroke();
    const glow = ctx.createRadialGradient(ex, 69, 0, ex, 69, 13);
    glow.addColorStop(0, '#ffffff'); glow.addColorStop(0.4, '#ffd166'); glow.addColorStop(1, 'rgba(255,110,30,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.ellipse(ex, 69, 13.5, 9, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}

export function drawCockpit(ctx, w, h, run, time) {
  const p = run.plane;
  // orange-and-cream nose cone centre-bottom
  const nose = ctx.createLinearGradient(w / 2 - 100, 0, w / 2 + 100, 0);
  nose.addColorStop(0, '#171233'); nose.addColorStop(0.5, '#4c4478'); nose.addColorStop(1, '#171233');
  ctx.fillStyle = nose;
  ctx.beginPath();
  ctx.moveTo(w / 2, h * 0.63);
  ctx.quadraticCurveTo(w / 2 + 78, h * 0.80, w / 2 + 108, h);
  ctx.lineTo(w / 2 - 108, h);
  ctx.quadraticCurveTo(w / 2 - 78, h * 0.80, w / 2, h * 0.63);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ff3ea5'; ctx.shadowColor = '#ff3ea5'; ctx.shadowBlur = 12; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(w / 2, h * 0.65); ctx.lineTo(w / 2, h * 0.88); ctx.stroke(); ctx.shadowBlur = 0;

  // slim canopy pillars, light slate — the bright scene stays visible
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? 0 : w;
    ctx.fillStyle = 'rgba(16,6,40,0.96)';
    ctx.beginPath();
    ctx.moveTo(x0, 0); ctx.lineTo(x0 - side * w * 0.038, 0);
    ctx.lineTo(w / 2 + side * w * 0.315, h * 0.82); ctx.lineTo(w / 2 + side * w * 0.40, h);
    ctx.lineTo(x0, h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,110,170,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0 - side * w * 0.038, 0); ctx.lineTo(w / 2 + side * w * 0.315, h * 0.82);
    ctx.stroke();
  }

  // light dashboard with two lit MFDs and round standby gauges
  const dashY = h * 0.80;
  const dash = ctx.createLinearGradient(0, dashY, 0, h);
  dash.addColorStop(0, '#241448'); dash.addColorStop(1, '#0d0524');
  ctx.fillStyle = dash;
  ctx.beginPath();
  ctx.moveTo(w * 0.14, h); ctx.quadraticCurveTo(w * 0.20, dashY, w * 0.37, dashY + 6);
  ctx.lineTo(w * 0.63, dashY + 6); ctx.quadraticCurveTo(w * 0.80, dashY, w * 0.86, h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,62,165,0.85)'; ctx.lineWidth = 2.4; ctx.stroke();

  drawMfd(ctx, w * 0.275, dashY + h * 0.04, w * 0.145, h * 0.135, 'course', run, time);
  drawMfd(ctx, w * 0.58, dashY + h * 0.04, w * 0.145, h * 0.135, 'engine', run, time);
  // centre attitude ball flanked by lit ALT / SPD round gauges
  drawRoundGauge(ctx, w / 2 - h * 0.085, dashY + h * 0.105, h * 0.040, 'ALT',
    Math.min(1, (run.plane.y * 38) / 4000), '#2ee6ff');
  drawRoundGauge(ctx, w / 2 + h * 0.085, dashY + h * 0.105, h * 0.040, 'SPD',
    Math.min(1, run.plane.speed / 400), '#ffd166');
  ctx.fillStyle = '#0e2a4a';
  ctx.beginPath(); ctx.arc(w / 2, dashY + h * 0.105, h * 0.046, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.save(); ctx.translate(w / 2, dashY + h * 0.105);
  ctx.beginPath(); ctx.arc(0, 0, h * 0.044, 0, 7); ctx.clip();
  ctx.rotate(-p.bank * 0.7);
  ctx.fillStyle = '#c22a6d'; ctx.fillRect(-h * 0.044, -h * 0.044, h * 0.088, h * 0.044);
  ctx.fillStyle = '#1c0b38'; ctx.fillRect(-h * 0.044, 0, h * 0.088, h * 0.044);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-h * 0.044, 0); ctx.lineTo(h * 0.044, 0); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 14, dashY + h * 0.105); ctx.lineTo(w / 2 - 4, dashY + h * 0.105);
  ctx.lineTo(w / 2, dashY + h * 0.105 + 7); ctx.lineTo(w / 2 + 4, dashY + h * 0.105);
  ctx.lineTo(w / 2 + 14, dashY + h * 0.105);
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd166'; ctx.stroke();
}

function drawRoundGauge(ctx, cx, cy, r, label, frac, colour) {
  ctx.fillStyle = '#0e2a4a';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = colour; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.6;
  for (let i = 0; i <= 8; i++) {
    const ang = Math.PI * 0.75 + (i / 8) * Math.PI * 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r * 0.78, cy + Math.sin(ang) * r * 0.78);
    ctx.lineTo(cx + Math.cos(ang) * r * 0.92, cy + Math.sin(ang) * r * 0.92);
    ctx.stroke();
  }
  const ang = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ang) * r * 0.80, cy + Math.sin(ang) * r * 0.80); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(cx, cy, 3.2, 0, 7); ctx.fill();
  ctx.font = '800 11px "Segoe UI", system-ui, Arial, sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = colour; ctx.fillText(label, cx, cy + r * 0.62);
}

function drawMfd(ctx, x, y, w, h, kind, run, time) {
  ctx.fillStyle = '#0a2e3f';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = '#2effbe'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.clip();
  if (kind === 'course') {
    ctx.strokeStyle = 'rgba(46,255,190,0.35)'; ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(x + (w / 4) * i, y); ctx.lineTo(x + (w / 4) * i, y + h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y + (h / 4) * i); ctx.lineTo(x + w, y + (h / 4) * i); ctx.stroke();
    }
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.6; ctx.beginPath();
    run.course.gates.forEach((g, i) => {
      const gx = x + w / 2 + g.x * 1.6, gy = y + h - 9 - (g.z / 2200) * (h - 20);
      i === 0 ? ctx.moveTo(gx, gy) : ctx.lineTo(gx, gy);
    });
    ctx.stroke();
    for (const g of run.course.gates) {
      ctx.fillStyle = g.state === 'hit' ? '#2eff8a' : g.state === 'missed' ? '#8b93a7' : '#ff8a3d';
      ctx.beginPath();
      ctx.arc(x + w / 2 + g.x * 1.6, y + h - 9 - (g.z / 2200) * (h - 20), 4, 0, 7); ctx.fill();
    }
    const px = x + w / 2 + run.plane.x * 1.6;
    const py = y + h - 9 - (run.plane.z / 2200) * (h - 20);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(px, py - 8); ctx.lineTo(px - 5.5, py + 5.5); ctx.lineTo(px + 5.5, py + 5.5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2effbe'; ctx.font = '800 11.5px "Segoe UI", system-ui, Arial, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('COURSE', x + 8, y + 16);
  } else {
    const p = run.plane;
    const bars = [
      ['THR', p.throttle, '#2ee6ff'], ['FUEL', run.fuel / 100, '#ffd166'],
      ['HULL', run.hull / 100, run.hull > 45 ? '#2eff8a' : '#ff5d7a'],
    ];
    ctx.font = '800 11.5px "Segoe UI", system-ui, Arial, sans-serif'; ctx.textAlign = 'left';
    bars.forEach(([label, v, colour], i) => {
      const by = y + 22 + i * (h - 34) / 3;
      ctx.fillStyle = '#2effbe'; ctx.fillText(label, x + 9, by + 4);
      ctx.fillStyle = 'rgba(46,255,190,0.18)'; ctx.fillRect(x + 50, by - 6, w - 60, 10);
      ctx.fillStyle = colour; ctx.fillRect(x + 50, by - 6, (w - 60) * Math.max(0, Math.min(1, v)), 10);
    });
    if (p.boosting) {
      ctx.fillStyle = Math.sin(time * 9) > 0 ? '#ff8a3d' : '#c25e1e';
      ctx.fillText('BURNER', x + 9, y + h - 8);
    }
  }
  ctx.restore();
}
