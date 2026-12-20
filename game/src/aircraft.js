// aircraft.js — the VX-9 "Harbor Runner" jet in chase view, drawn LARGE and
// sunlit: cream-and-orange livery, wide swept wings with roundels, twin
// orange tails marked VX-9, sky-reflective canopy, twin engines with
// afterburner flames, blinking nav lights and white contrails. Plus the
// bright cockpit: orange nose, slim pillars, light dashboard with two lit
// multifunction displays and round standby gauges.

export function drawJetChase(ctx, w, h, run, time) {
  const p = run.plane;
  const cx = w / 2 + p.bank * w * 0.03;
  const cy = h * 0.675 - p.pitch * h * 0.016;
  const u = (Math.min(w, h) / 800) * 1.30; // design unit — the jet fills the frame
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(p.bank * 0.32);
  ctx.scale(u, u);

  // soft shadow glow under the jet so it separates from the bright water
  ctx.fillStyle = 'rgba(20,50,80,0.20)';
  ctx.beginPath(); ctx.ellipse(0, 118, 215, 30, 0, 0, 7); ctx.fill();

  // contrails streaming from the wingtips
  for (const side of [-1, 1]) {
    const grad = ctx.createLinearGradient(side * 238, 30, side * 268, 205);
    grad.addColorStop(0, 'rgba(255,255,255,0.85)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = grad; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(side * 238, 30);
    ctx.quadraticCurveTo(side * 256, 112, side * 272 + Math.sin(time * 6 + side) * 6, 208);
    ctx.stroke();
  }

  // wide swept main wings, cream with orange leading edge and teal tips
  for (const side of [-1, 1]) {
    const wing = ctx.createLinearGradient(0, -36, side * 248, 66);
    wing.addColorStop(0, '#fdf6e9'); wing.addColorStop(0.55, '#f0dfc2'); wing.addColorStop(1, '#d9c39c');
    ctx.fillStyle = wing;
    ctx.beginPath();
    ctx.moveTo(side * 28, -40); ctx.lineTo(side * 244, 24); ctx.lineTo(side * 252, 46);
    ctx.lineTo(side * 168, 54); ctx.lineTo(side * 44, 40); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,60,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    // orange leading-edge stripe
    ctx.strokeStyle = '#f06423'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(side * 34, -36); ctx.lineTo(side * 242, 27); ctx.stroke();
    // teal wingtip cap
    ctx.fillStyle = '#12879b';
    ctx.beginPath();
    ctx.moveTo(side * 218, 16); ctx.lineTo(side * 244, 24); ctx.lineTo(side * 252, 46);
    ctx.lineTo(side * 222, 50); ctx.closePath(); ctx.fill();
    // flap / aileron panel lines
    ctx.strokeStyle = 'rgba(120,90,60,0.6)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(side * 96, 2); ctx.lineTo(side * 118, 50); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(side * 162, 20); ctx.lineTo(side * 178, 52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(side * 60, 30); ctx.lineTo(side * 210, 44); ctx.stroke();
    // roundel on each wing
    ctx.fillStyle = '#12879b';
    ctx.beginPath(); ctx.ellipse(side * 140, 30, 17, 8.5, side * 0.16, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(side * 140, 30, 10.5, 5.2, side * 0.16, 0, 7); ctx.fill();
    ctx.fillStyle = '#f06423';
    ctx.beginPath(); ctx.ellipse(side * 140, 30, 5, 2.6, side * 0.16, 0, 7); ctx.fill();
    // underwing pod
    ctx.fillStyle = '#e8dcc4';
    ctx.beginPath(); ctx.ellipse(side * 188, 52, 30, 7, side * 0.08, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,60,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
    // nav light: red port, green starboard, blinking
    const on = Math.sin(time * 5.2 + (side < 0 ? 0 : 2.4)) > -0.2;
    ctx.fillStyle = side < 0 ? (on ? '#ff3355' : '#8a1a30') : (on ? '#17c964' : '#0d6e3a');
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = on ? 18 : 0;
    ctx.beginPath(); ctx.arc(side * 248, 38, 6.5, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  }

  // twin canted tails, orange with white VX-9 markings
  for (const side of [-1, 1]) {
    const tail = ctx.createLinearGradient(0, -112, 0, 14);
    tail.addColorStop(0, '#ff8a3d'); tail.addColorStop(1, '#e0521c');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(side * 52, 22); ctx.lineTo(side * 98, -112); ctx.lineTo(side * 128, -104);
    ctx.lineTo(side * 108, 24); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(140,60,20,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(side * 98, -112); ctx.lineTo(side * 108, 18); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 19px "Segoe UI", system-ui, Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.save(); ctx.translate(side * 106, -34); ctx.rotate(side * 0.13);
    ctx.fillText('VX-9', 0, 0); ctx.restore();
  }

  // fuselage, seen from behind-above, sunlit cream with shaded flanks
  const body = ctx.createLinearGradient(-64, 0, 64, 0);
  body.addColorStop(0, '#c9b18c'); body.addColorStop(0.34, '#fdf6e9');
  body.addColorStop(0.55, '#ffffff'); body.addColorStop(1, '#c9b18c');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -164);
  ctx.bezierCurveTo(34, -130, 54, -68, 58, 8);
  ctx.bezierCurveTo(60, 50, 45, 74, 24, 80);
  ctx.lineTo(-24, 80);
  ctx.bezierCurveTo(-45, 74, -60, 50, -58, 8);
  ctx.bezierCurveTo(-54, -68, -34, -130, 0, -164);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,60,0.65)'; ctx.lineWidth = 2.2; ctx.stroke();

  // teal cheatlines along the flanks
  for (const side of [-1, 1]) {
    ctx.strokeStyle = '#12879b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(side * 30, -96);
    ctx.bezierCurveTo(side * 50, -40, side * 52, 22, side * 38, 62);
    ctx.stroke();
  }

  // big canopy reflecting the dawn sky, pilot helmet inside
  const glass = ctx.createLinearGradient(0, -150, 0, -50);
  glass.addColorStop(0, '#cdeffd'); glass.addColorStop(0.4, '#5db9e8');
  glass.addColorStop(0.75, '#2e7fc4'); glass.addColorStop(1, '#ff9e64');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(0, -150);
  ctx.bezierCurveTo(22, -124, 29, -86, 24, -54);
  ctx.bezierCurveTo(14, -40, -14, -40, -24, -54);
  ctx.bezierCurveTo(-29, -86, -22, -124, 0, -150);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,70,110,0.7)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.ellipse(-8, -118, 6.5, 20, 0.22, 0, 7); ctx.fill();
  // helmet + visor
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, -70, 11.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#f06423';
  ctx.beginPath(); ctx.arc(0, -74, 11.5, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#16324f'; ctx.fillRect(-11, -74, 22, 6);

  // orange spine stripe + formation lights
  ctx.strokeStyle = '#f06423'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, 56); ctx.stroke();
  ctx.fillStyle = '#12879b';
  for (const y of [-18, 10, 38]) { ctx.beginPath(); ctx.arc(0, y, 4, 0, 7); ctx.fill(); }

  // twin engine nozzles + afterburner flames
  for (const side of [-1, 1]) {
    const ex = side * 30;
    if (p.boosting || p.throttle > 0.82) {
      const flame = 74 + Math.sin(time * 41 + side * 2) * 15 + p.throttle * 46;
      const fg = ctx.createLinearGradient(0, 72, 0, 72 + flame);
      fg.addColorStop(0, 'rgba(255,255,255,0.98)'); fg.addColorStop(0.25, 'rgba(255,209,102,0.95)');
      fg.addColorStop(0.6, 'rgba(255,122,40,0.85)'); fg.addColorStop(1, 'rgba(255,60,20,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(ex - 15, 70); ctx.quadraticCurveTo(ex, 72 + flame, ex + 15, 70);
      ctx.quadraticCurveTo(ex, 90, ex - 15, 70); ctx.closePath(); ctx.fill();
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
  nose.addColorStop(0, '#d9c39c'); nose.addColorStop(0.5, '#fdf6e9'); nose.addColorStop(1, '#d9c39c');
  ctx.fillStyle = nose;
  ctx.beginPath();
  ctx.moveTo(w / 2, h * 0.63);
  ctx.quadraticCurveTo(w / 2 + 78, h * 0.80, w / 2 + 108, h);
  ctx.lineTo(w / 2 - 108, h);
  ctx.quadraticCurveTo(w / 2 - 78, h * 0.80, w / 2, h * 0.63);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f06423'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(w / 2, h * 0.65); ctx.lineTo(w / 2, h * 0.88); ctx.stroke();

  // slim canopy pillars, light slate — the bright scene stays visible
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? 0 : w;
    ctx.fillStyle = 'rgba(71,85,110,0.95)';
    ctx.beginPath();
    ctx.moveTo(x0, 0); ctx.lineTo(x0 - side * w * 0.038, 0);
    ctx.lineTo(w / 2 + side * w * 0.315, h * 0.82); ctx.lineTo(w / 2 + side * w * 0.40, h);
    ctx.lineTo(x0, h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,190,120,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0 - side * w * 0.038, 0); ctx.lineTo(w / 2 + side * w * 0.315, h * 0.82);
    ctx.stroke();
  }

  // light dashboard with two lit MFDs and round standby gauges
  const dashY = h * 0.80;
  const dash = ctx.createLinearGradient(0, dashY, 0, h);
  dash.addColorStop(0, '#5b6b8c'); dash.addColorStop(1, '#33415e');
  ctx.fillStyle = dash;
  ctx.beginPath();
  ctx.moveTo(w * 0.14, h); ctx.quadraticCurveTo(w * 0.20, dashY, w * 0.37, dashY + 6);
  ctx.lineTo(w * 0.63, dashY + 6); ctx.quadraticCurveTo(w * 0.80, dashY, w * 0.86, h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.85)'; ctx.lineWidth = 2.4; ctx.stroke();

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
  ctx.save(); ctx.translate(w / 2, dashY + h * 0.105); ctx.rotate(-p.bank * 0.7);
  ctx.fillStyle = '#5db9e8'; ctx.fillRect(-h * 0.044, -h * 0.044, h * 0.088, h * 0.044);
  ctx.fillStyle = '#c98a4b'; ctx.fillRect(-h * 0.044, 0, h * 0.088, h * 0.044);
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
