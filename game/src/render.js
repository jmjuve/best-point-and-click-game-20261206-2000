// Mira and the Last Lantern — the painted attic, drawn fresh every frame on canvas.
// No image assets: wall, floor, window, furniture, Mira and the fireflies are all
// gradients and layered shapes, so the game loads with no network request.
import { DIALOGUE_BAR, HOTSPOTS, INVENTORY, INVENTORY_BAR, VIEW } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function wrapLine(ctx, str, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 100, 0, 310);
  sky.addColorStop(0, '#2c3a63');
  sky.addColorStop(0.55, '#7a5a7d');
  sky.addColorStop(1, '#e8a06a');
  ctx.fillStyle = sky;
  ctx.fill();
  // Moon and a few steady stars.
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(1052, 152, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(247,234,208,0.85)';
  for (const [sx, sy, sr] of [[948, 140, 2], [990, 118, 1.6], [1085, 210, 1.8], [936, 205, 1.4], [1062, 250, 1.5]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant rooftops at dusk.
  ctx.fillStyle = '#3a2f4d';
  ctx.beginPath();
  ctx.moveTo(905, 310);
  ctx.lineTo(960, 252);
  ctx.lineTo(1015, 310);
  ctx.lineTo(1075, 258);
  ctx.lineTo(1120, 310);
  ctx.closePath();
  ctx.fill();
  void t;
}

function drawMoth(ctx, x, y, t) {
  const flap = Math.sin(t * 6) * 0.35;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e8ddc4';
  ctx.save();
  ctx.rotate(-0.5 - flap);
  ellipse(ctx, -7, -4, 9, 6);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.rotate(0.5 + flap);
  ellipse(ctx, 7, -4, 9, 6);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#6b5636';
  ellipse(ctx, 0, 0, 3, 7);
  ctx.fill();
  ctx.restore();
}

function drawLantern(ctx, lit, t) {
  const cx = 646;
  const glow = lit ? 0.55 + Math.sin(t * 3.2) * 0.1 : 0;
  if (lit) {
    const g = ctx.createRadialGradient(cx, 368, 8, cx, 368, 190);
    g.addColorStop(0, `rgba(255,196,90,${0.5 + glow * 0.4})`);
    g.addColorStop(1, 'rgba(255,196,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, 368, 190, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass body.
  ctx.fillStyle = '#8a6a2f';
  rr(ctx, cx - 34, 330, 68, 92, 10);
  ctx.fill();
  ctx.fillStyle = '#b08a3e';
  rr(ctx, cx - 28, 336, 56, 80, 8);
  ctx.fill();
  // Glass panes.
  ctx.fillStyle = lit ? '#ffe9a8' : '#5d5a52';
  rr(ctx, cx - 20, 344, 40, 62, 6);
  ctx.fill();
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, 344);
  ctx.lineTo(cx, 406);
  ctx.stroke();
  if (lit) {
    // Flame.
    ctx.fillStyle = '#ffcf5e';
    ctx.beginPath();
    ctx.ellipse(cx, 372, 7 + Math.sin(t * 5) * 1.5, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(cx, 376, 3.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cap, ring and handle.
  ctx.fillStyle = '#6e5324';
  rr(ctx, cx - 26, 318, 52, 14, 6);
  ctx.fill();
  ctx.strokeStyle = '#6e5324';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, 316, 12, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#3d2f1a';
  rr(ctx, cx - 40, 418, 80, 10, 4);
  ctx.fill();
}

function drawChest(ctx, open) {
  // Body.
  const wood = ctx.createLinearGradient(110, 470, 110, 590);
  wood.addColorStop(0, '#7a5230');
  wood.addColorStop(1, '#4e3018');
  ctx.fillStyle = wood;
  rr(ctx, 110, 500, 226, 92, 8);
  ctx.fill();
  ctx.strokeStyle = '#2e1c0d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(110, 540);
  ctx.lineTo(336, 540);
  ctx.stroke();
  ctx.strokeStyle = '#c9a35a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(150, 500);
  ctx.lineTo(150, 592);
  ctx.moveTo(296, 500);
  ctx.lineTo(296, 592);
  ctx.stroke();
  if (!open) {
    // Domed lid and padlock.
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.ellipse(223, 500, 113, 34, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#d9b45c';
    rr(ctx, 211, 478, 24, 22, 5);
    ctx.fill();
    ctx.strokeStyle = '#8a6a2f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(223, 478, 9, Math.PI, 0);
    ctx.stroke();
  } else {
    // Open lid, star-chart glowing faintly inside.
    ctx.fillStyle = '#5d3a1e';
    ctx.beginPath();
    ctx.moveTo(110, 500);
    ctx.lineTo(150, 428);
    ctx.lineTo(336, 428);
    ctx.lineTo(336, 500);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2e6c4';
    ctx.save();
    ctx.translate(223, 545);
    ctx.rotate(-0.06);
    ctx.fillRect(-52, -26, 104, 52);
    ctx.restore();
    ctx.strokeStyle = '#7a6248';
    ctx.lineWidth = 1.5;
    for (const [x, y] of [[195, 532], [223, 548], [250, 534], [210, 560], [240, 564]]) {
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(195, 532);
    ctx.lineTo(223, 548);
    ctx.lineTo(250, 534);
    ctx.stroke();
  }
}

function drawMira(ctx, t) {
  const sway = Math.sin(t * 0.9) * 2;
  const x = 844 + sway * 0.3;
  // Long skirt.
  const skirt = ctx.createLinearGradient(x, 470, x, 620);
  skirt.addColorStop(0, '#7d5a8a');
  skirt.addColorStop(1, '#4e3358');
  ctx.fillStyle = skirt;
  ctx.beginPath();
  ctx.moveTo(x - 18, 470);
  ctx.quadraticCurveTo(x - 52, 560, x - 46, 618);
  ctx.lineTo(x + 46, 618);
  ctx.quadraticCurveTo(x + 52, 560, x + 18, 470);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = '#efe3c8';
  ctx.beginPath();
  ctx.moveTo(x - 16, 478);
  ctx.lineTo(x + 16, 478);
  ctx.lineTo(x + 30, 600);
  ctx.lineTo(x - 30, 600);
  ctx.closePath();
  ctx.fill();
  // Bodice and shawl.
  ctx.fillStyle = '#8a4f5e';
  rr(ctx, x - 20, 408, 40, 68, 12);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(x - 22, 414);
  ctx.quadraticCurveTo(x, 438, x + 22, 414);
  ctx.lineTo(x + 14, 404);
  ctx.quadraticCurveTo(x, 420, x - 14, 404);
  ctx.closePath();
  ctx.fill();
  // Arms: one resting, one toward the lantern.
  ctx.strokeStyle = '#e8b98a';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 18, 424);
  ctx.quadraticCurveTo(x - 34, 470, x - 24, 500);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 18, 424);
  ctx.quadraticCurveTo(x + 44, 452, x + 30, 486);
  ctx.stroke();
  // Head, hair bun and face.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, 378, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.arc(x, 372, 22, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, 352, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2016';
  ctx.beginPath();
  ctx.arc(x - 7, 378, 1.8, 0, Math.PI * 2);
  ctx.arc(x + 7, 378, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a4f5e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, 386, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

function drawFireflies(ctx, state) {
  for (const f of state.fireflies) {
    const lit = state.lanternLit;
    const homeX = lit ? 646 : f.bx;
    const homeY = lit ? 360 : f.by;
    const x = homeX + Math.sin(state.time * f.speed + f.phase) * (lit ? 60 : f.r);
    const y = homeY + Math.cos(state.time * f.speed * 0.8 + f.phase) * (lit ? 42 : f.r * 0.6);
    const tw = 0.45 + Math.abs(Math.sin(state.time * 1.7 + f.phase)) * 0.55;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 12);
    g.addColorStop(0, `rgba(190,255,140,${0.75 * tw})`);
    g.addColorStop(1, 'rgba(190,255,140,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(230,255,180,${tw})`;
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawKeyIcon(ctx, x, y, selected) {
  ctx.save();
  ctx.translate(x + 43, y + 20);
  ctx.strokeStyle = selected ? '#ffe9a8' : '#d9b45c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-14, 0, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(22, 0);
  ctx.moveTo(14, 0);
  ctx.lineTo(14, 8);
  ctx.moveTo(22, 0);
  ctx.lineTo(22, 8);
  ctx.stroke();
  ctx.restore();
}

function drawJarIcon(ctx, x, y, selected, t) {
  ctx.save();
  ctx.translate(x + 43, y + 20);
  ctx.fillStyle = 'rgba(190,220,255,0.35)';
  rr(ctx, -13, -14, 26, 28, 7);
  ctx.fill();
  ctx.strokeStyle = selected ? '#ffe9a8' : '#8a97a8';
  ctx.lineWidth = 2.5;
  rr(ctx, -13, -14, 26, 28, 7);
  ctx.stroke();
  ctx.fillStyle = '#6e5324';
  ctx.fillRect(-10, -18, 20, 5);
  const tw = 0.6 + Math.abs(Math.sin(t * 2)) * 0.4;
  ctx.fillStyle = `rgba(190,255,140,${tw})`;
  ctx.beginPath();
  ctx.arc(-4, 2, 3, 0, Math.PI * 2);
  ctx.arc(5, -4, 2.4, 0, Math.PI * 2);
  ctx.arc(2, 8, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function draw(state) {
    const t = state.time;
    // Wall and floor.
    const wall = ctx.createLinearGradient(0, 0, 0, 520);
    wall.addColorStop(0, '#6b4a3a');
    wall.addColorStop(1, '#8a6a52');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, VIEW.width, 520);
    const floor = ctx.createLinearGradient(0, 520, 0, 720);
    floor.addColorStop(0, '#5d4126');
    floor.addColorStop(1, '#3c2a16');
    ctx.fillStyle = floor;
    ctx.fillRect(0, 520, VIEW.width, 200);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let y = 548; y < 720; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
      ctx.stroke();
    }
    // Roof beams.
    ctx.fillStyle = '#3f2a18';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(340, 0);
    ctx.lineTo(0, 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(0, 84, VIEW.width, 22);
    // Cobweb in the top-left corner.
    ctx.strokeStyle = 'rgba(240,235,220,0.35)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i += 1) {
      ctx.beginPath();
      ctx.arc(0, 0, i * 26, 0, Math.PI / 2);
      ctx.stroke();
    }
    // Rug.
    ctx.fillStyle = '#7d3b3b';
    ellipse(ctx, 640, 648, 400, 52);
    ctx.fill();
    ctx.fillStyle = '#a85a4a';
    ellipse(ctx, 640, 648, 340, 42);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ellipse(ctx, 640, 648, 200, 26);
    ctx.fill();

    // Round window.
    ctx.save();
    ctx.beginPath();
    ctx.arc(1010, 200, 109, 0, Math.PI * 2);
    ctx.clip();
    drawSky(ctx, t);
    ctx.restore();
    ctx.strokeStyle = '#2e1c0d';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(1010, 200, 109, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(1010, 91);
    ctx.lineTo(1010, 309);
    ctx.moveTo(901, 200);
    ctx.lineTo(1119, 200);
    ctx.stroke();
    drawMoth(ctx, state.moth.x, state.moth.y, t);

    // Books stacked by the window.
    ctx.fillStyle = '#5e2f38';
    rr(ctx, 1150, 560, 92, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#2f4a5e';
    rr(ctx, 1156, 540, 80, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#6b5e2f';
    rr(ctx, 1162, 520, 68, 20, 3);
    ctx.fill();

    // Table and lantern.
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(540, 470, 14, 150);
    ctx.fillRect(712, 470, 14, 150);
    const tableTop = ctx.createLinearGradient(0, 428, 0, 470);
    tableTop.addColorStop(0, '#8a6238');
    tableTop.addColorStop(1, '#5d4126');
    ctx.fillStyle = tableTop;
    rr(ctx, 520, 428, 240, 44, 8);
    ctx.fill();
    drawChest(ctx, state.chestOpen);
    drawLantern(ctx, state.lanternLit, t);
    drawMira(ctx, t);
    drawFireflies(ctx, state);

    // Hotspot hover / keyboard-focus glow.
    const active = state.hover ?? (state.focusIndex >= 0 ? ['lantern', 'chest', 'window'][state.focusIndex] : null);
    if (active && state.screen === 'play') {
      const h = HOTSPOTS[active];
      ctx.save();
      ctx.strokeStyle = 'rgba(255,233,168,0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      if (active === 'window') {
        ctx.beginPath();
        ctx.arc(1010, 200, 118, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        rr(ctx, h.x - 8, h.y - 8, h.w + 16, h.h + 16, 14);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(20,12,6,0.75)';
      const label = h.label;
      ctx.font = '600 15px Georgia, serif';
      const w = ctx.measureText(label).width + 20;
      rr(ctx, h.x + h.w / 2 - w / 2, h.y - 34, w, 26, 8);
      ctx.fill();
      text(ctx, label, h.x + h.w / 2, h.y - 16, '600 15px Georgia, serif', '#ffe9a8', 'center');
      ctx.restore();
    }

    // Dialogue bar.
    const bar = DIALOGUE_BAR;
    const parchment = ctx.createLinearGradient(0, bar.y, 0, bar.y + bar.h);
    parchment.addColorStop(0, '#f2e6c4');
    parchment.addColorStop(1, '#ddc491');
    ctx.fillStyle = parchment;
    rr(ctx, bar.x, bar.y, bar.w, bar.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#8a6a2f';
    ctx.lineWidth = 2;
    rr(ctx, bar.x, bar.y, bar.w, bar.h, 10);
    ctx.stroke();
    ctx.font = '700 15px Georgia, serif';
    ctx.fillStyle = '#6b4423';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`${state.speaker}:`, bar.x + 18, bar.y + 25);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#2e2114';
    const lines = wrapLine(ctx, state.dialogue, bar.w - 130);
    lines.forEach((line, i) => ctx.fillText(line, bar.x + 96, bar.y + 25 + i * 21));

    // Inventory strip: two objects, the selected one lifted and gold-rimmed.
    const inv = INVENTORY_BAR;
    ctx.fillStyle = 'rgba(30,18,8,0.88)';
    rr(ctx, inv.x, inv.y, inv.w, inv.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#8a6a2f';
    ctx.lineWidth = 2;
    rr(ctx, inv.x, inv.y, inv.w, inv.h, 10);
    ctx.stroke();
    text(ctx, 'Satchel — click an object, then a hotspot:', 64, inv.y + 30, '600 15px Georgia, serif', '#d9c9a0');
    INVENTORY.forEach((item, i) => {
      const sx = 548 + i * (86 + 12);
      const sy = 668;
      const selected = state.selected === item.id;
      ctx.fillStyle = selected ? '#6b5324' : '#2e2114';
      rr(ctx, sx, sy, 86, 40, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? '#ffe9a8' : '#8a6a2f';
      ctx.lineWidth = selected ? 3 : 2;
      rr(ctx, sx, sy, 86, 40, 8);
      ctx.stroke();
      if (item.id === 'key') drawKeyIcon(ctx, sx, sy, selected);
      else drawJarIcon(ctx, sx, sy, selected, t);
    });
    text(ctx, 'M — sound ' + (state.muted ? 'off' : 'on'), 1180, inv.y + 30, '13px Georgia, serif', '#a89368', 'right');

    // Title / ending overlays.
    if (state.screen === 'title') {
      ctx.fillStyle = 'rgba(16,8,4,0.55)';
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      ctx.fillStyle = 'rgba(242,230,196,0.95)';
      rr(ctx, 300, 96, 560, 168, 16);
      ctx.fill();
      ctx.strokeStyle = '#8a6a2f';
      ctx.lineWidth = 3;
      rr(ctx, 300, 96, 560, 168, 16);
      ctx.stroke();
      text(ctx, 'MIRA AND THE', 580, 150, '700 44px Georgia, serif', '#4e3358', 'center');
      text(ctx, 'LAST LANTERN', 580, 200, '700 44px Georgia, serif', '#4e3358', 'center');
      text(ctx, 'A point-and-click evening in one attic', 580, 232, 'italic 18px Georgia, serif', '#6b4423', 'center');
      text(ctx, 'Click to begin', 580, 258, '600 18px Georgia, serif', '#8a4f5e', 'center');
    }
    if (state.screen === 'end') {
      const g = ctx.createRadialGradient(646, 368, 10, 646, 368, 700);
      g.addColorStop(0, 'rgba(255,200,90,0.34)');
      g.addColorStop(1, 'rgba(255,200,90,0.06)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      ctx.fillStyle = 'rgba(20,12,4,0.72)';
      rr(ctx, 300, 110, 560, 130, 16);
      ctx.fill();
      ctx.strokeStyle = '#d9b45c';
      ctx.lineWidth = 2;
      rr(ctx, 300, 110, 560, 130, 16);
      ctx.stroke();
      text(ctx, 'The attic glows.', 580, 158, '700 34px Georgia, serif', '#ffe9a8', 'center');
      text(ctx, 'The moth found its star.', 580, 192, 'italic 19px Georgia, serif', '#f2e6c4', 'center');
      text(ctx, 'Click to play again', 580, 220, '600 15px Georgia, serif', '#d9b45c', 'center');
    }

    // Vignette for the painted feel.
    const v = ctx.createRadialGradient(640, 360, 300, 640, 360, 760);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(20,8,2,0.35)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }

  return { draw };
}
