// Procedural card art: every card face, suit shape and icon is drawn with canvas paths,
// so suits read by colour AND shape at thumbnail size and no image files are needed.

import { SUITS } from './cards.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSuitShape(ctx, suitId, cx, cy, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  const shape = SUITS[suitId].shape;
  if (shape === 'triangle') {
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.92, cy + r * 0.8); ctx.lineTo(cx - r * 0.92, cy + r * 0.8);
  } else if (shape === 'circle') {
    ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
  } else if (shape === 'diamond') {
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.78, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r * 0.78, cy);
  } else {
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = cx + Math.cos(angle) * rad;
      const py = cy + Math.sin(angle) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fill();
}

function bolt(ctx, cx, cy, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.25, cy - r);
  ctx.lineTo(cx - r * 0.55, cy + r * 0.15);
  ctx.lineTo(cx - r * 0.02, cy + r * 0.15);
  ctx.lineTo(cx - r * 0.25, cy + r);
  ctx.lineTo(cx + r * 0.55, cy - r * 0.15);
  ctx.lineTo(cx + r * 0.02, cy - r * 0.15);
  ctx.closePath();
  ctx.fill();
}

// One bold silhouette per card, drawn inside the art window.
export function drawCardIcon(ctx, icon, cx, cy, r, colour, pale) {
  ctx.save();
  ctx.fillStyle = colour;
  ctx.strokeStyle = colour;
  ctx.lineWidth = r * 0.16;
  ctx.lineCap = 'round';
  const circle = (x, y, rad, fill = true) => {
    ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2);
    if (fill) ctx.fill(); else ctx.stroke();
  };
  const wing = (dir) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + dir * r * 1.15, cy - r * 0.95, cx + dir * r * 1.05, cy + r * 0.1);
    ctx.quadraticCurveTo(cx + dir * r * 0.45, cy + r * 0.35, cx, cy + r * 0.3);
    ctx.closePath(); ctx.fill();
  };
  switch (icon) {
    case 'moth': case 'mirror':
      wing(-1); wing(1);
      ctx.fillStyle = pale; circle(cx, cy + r * 0.05, r * 0.3);
      ctx.strokeStyle = pale;
      ctx.beginPath(); ctx.moveTo(cx - r * 0.1, cy - r * 0.2); ctx.quadraticCurveTo(cx - r * 0.5, cy - r * 0.8, cx - r * 0.75, cy - r * 0.85); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + r * 0.1, cy - r * 0.2); ctx.quadraticCurveTo(cx + r * 0.5, cy - r * 0.8, cx + r * 0.75, cy - r * 0.85); ctx.stroke();
      if (icon === 'mirror') { ctx.fillStyle = colour; circle(cx, cy + r * 0.05, r * 0.16); }
      break;
    case 'kite':
      ctx.beginPath();
      ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.8, cy - r * 0.1); ctx.lineTo(cx, cy + r * 0.75); ctx.lineTo(cx - r * 0.8, cy - r * 0.1);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = pale; ctx.lineWidth = r * 0.1;
      ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r * 0.75); ctx.moveTo(cx - r * 0.8, cy - r * 0.1); ctx.lineTo(cx + r * 0.8, cy - r * 0.1); ctx.stroke();
      ctx.strokeStyle = colour;
      ctx.beginPath(); ctx.moveTo(cx, cy + r * 0.75); ctx.quadraticCurveTo(cx - r * 0.5, cy + r * 1.0, cx + r * 0.15, cy + r * 1.05); ctx.stroke();
      break;
    case 'bell':
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.75, cy + r * 0.55);
      ctx.quadraticCurveTo(cx - r * 0.7, cy - r * 0.75, cx, cy - r * 0.85);
      ctx.quadraticCurveTo(cx + r * 0.7, cy - r * 0.75, cx + r * 0.75, cy + r * 0.55);
      ctx.closePath(); ctx.fill();
      circle(cx, cy + r * 0.82, r * 0.22);
      ctx.fillStyle = pale; circle(cx, cy - r * 0.95, r * 0.16);
      break;
    case 'phoenix': case 'crown':
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.95, cy + r * 0.65);
      ctx.lineTo(cx - r * 0.95, cy - r * 0.45); ctx.lineTo(cx - r * 0.45, cy + r * 0.05);
      ctx.lineTo(cx, cy - r * 0.9); ctx.lineTo(cx + r * 0.45, cy + r * 0.05);
      ctx.lineTo(cx + r * 0.95, cy - r * 0.45); ctx.lineTo(cx + r * 0.95, cy + r * 0.65);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = pale;
      circle(cx - r * 0.5, cy + r * 0.38, r * 0.14); circle(cx, cy + r * 0.38, r * 0.17); circle(cx + r * 0.5, cy + r * 0.38, r * 0.14);
      if (icon === 'phoenix') { ctx.fillStyle = colour; circle(cx, cy - r * 1.05, r * 0.2); }
      break;
    case 'droplet':
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 1.05);
      ctx.quadraticCurveTo(cx + r * 0.85, cy + r * 0.15, cx + r * 0.62, cy + r * 0.62);
      ctx.quadraticCurveTo(cx + r * 0.35, cy + r * 1.0, cx, cy + r * 1.0);
      ctx.quadraticCurveTo(cx - r * 0.35, cy + r * 1.0, cx - r * 0.62, cy + r * 0.62);
      ctx.quadraticCurveTo(cx - r * 0.85, cy + r * 0.15, cx, cy - r * 1.05);
      ctx.fill();
      ctx.fillStyle = pale; circle(cx - r * 0.28, cy + r * 0.42, r * 0.17);
      break;
    case 'pearl':
      ctx.beginPath(); ctx.arc(cx, cy + r * 0.15, r * 0.95, Math.PI * 0.95, Math.PI * 2.05); ctx.closePath(); ctx.fill();
      ctx.fillStyle = pale; circle(cx, cy - r * 0.1, r * 0.52);
      ctx.fillStyle = colour; circle(cx - r * 0.18, cy - r * 0.28, r * 0.15);
      break;
    case 'drum':
      roundRect(ctx, cx - r * 0.9, cy - r * 0.55, r * 1.8, r * 1.25, r * 0.22); ctx.fill();
      ctx.fillStyle = pale;
      ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.55, r * 0.9, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = pale; ctx.lineWidth = r * 0.12;
      ctx.beginPath(); ctx.moveTo(cx - r * 0.6, cy - r * 0.2); ctx.lineTo(cx, cy + r * 0.45); ctx.lineTo(cx + r * 0.6, cy - r * 0.2); ctx.stroke();
      break;
    case 'whale':
      ctx.beginPath();
      ctx.moveTo(cx - r * 1.05, cy + r * 0.3);
      ctx.quadraticCurveTo(cx - r * 0.5, cy - r * 0.75, cx + r * 0.45, cy - r * 0.55);
      ctx.quadraticCurveTo(cx + r * 1.0, cy - r * 0.95, cx + r * 1.05, cy - r * 0.35);
      ctx.quadraticCurveTo(cx + r * 0.75, cy + r * 0.55, cx, cy + r * 0.7);
      ctx.quadraticCurveTo(cx - r * 0.8, cy + r * 0.8, cx - r * 1.05, cy + r * 0.3);
      ctx.fill();
      ctx.fillStyle = pale; circle(cx - r * 0.55, cy + r * 0.05, r * 0.13);
      circle(cx + r * 0.55, cy - r * 0.95, r * 0.2);
      break;
    case 'acorn':
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.62, cy - r * 0.1);
      ctx.quadraticCurveTo(cx - r * 0.6, cy + r * 0.85, cx, cy + r * 1.0);
      ctx.quadraticCurveTo(cx + r * 0.6, cy + r * 0.85, cx + r * 0.62, cy - r * 0.1);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = pale;
      ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.22, r * 0.82, r * 0.34, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = pale;
      ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.5); ctx.quadraticCurveTo(cx + r * 0.3, cy - r * 0.9, cx + r * 0.6, cy - r * 0.95); ctx.stroke();
      break;
    case 'thorn':
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 1.05);
      ctx.quadraticCurveTo(cx + r * 0.55, cy - r * 0.1, cx + r * 0.3, cy + r * 0.9);
      ctx.lineTo(cx - r * 0.3, cy + r * 0.9);
      ctx.quadraticCurveTo(cx - r * 0.55, cy - r * 0.1, cx, cy - r * 1.05);
      ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - r * 0.28, cy + r * 0.1); ctx.lineTo(cx - r * 0.95, cy - r * 0.25); ctx.lineTo(cx - r * 0.3, cy + r * 0.45); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + r * 0.28, cy - r * 0.35); ctx.lineTo(cx + r * 0.95, cy - r * 0.7); ctx.lineTo(cx + r * 0.3, cy); ctx.closePath(); ctx.fill();
      break;
    case 'stag':
      ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.35, r * 0.52, r * 0.68, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = colour;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + dir * r * 0.25, cy - r * 0.15);
        ctx.quadraticCurveTo(cx + dir * r * 0.85, cy - r * 0.55, cx + dir * r * 0.8, cy - r * 1.05);
        ctx.moveTo(cx + dir * r * 0.62, cy - r * 0.5);
        ctx.lineTo(cx + dir * r * 1.05, cy - r * 0.62);
        ctx.stroke();
      }
      ctx.fillStyle = pale; circle(cx - r * 0.2, cy + r * 0.2, r * 0.11); circle(cx + r * 0.2, cy + r * 0.2, r * 0.11);
      break;
    case 'willow':
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.16, cy + r * 1.0); ctx.lineTo(cx - r * 0.08, cy); ctx.lineTo(cx + r * 0.08, cy); ctx.lineTo(cx + r * 0.16, cy + r * 1.0);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = colour;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.55);
        ctx.quadraticCurveTo(cx + i * r * 0.34, cy - r * 0.75, cx + i * r * 0.36, cy + r * 0.45);
        ctx.stroke();
      }
      circle(cx, cy - r * 0.62, r * 0.3);
      break;
    case 'comet':
      circle(cx + r * 0.42, cy - r * 0.42, r * 0.42);
      ctx.strokeStyle = colour;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + r * (0.15 - i * 0.22), cy - r * (0.15 + i * 0.05));
        ctx.lineTo(cx - r * (0.85 - i * 0.12), cy + r * (0.75 - i * 0.3));
        ctx.stroke();
      }
      break;
    case 'key':
      circle(cx - r * 0.42, cy - r * 0.42, r * 0.5, false);
      ctx.beginPath(); ctx.moveTo(cx - r * 0.08, cy - r * 0.08); ctx.lineTo(cx + r * 0.85, cy + r * 0.85); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + r * 0.48, cy + r * 0.48); ctx.lineTo(cx + r * 0.88, cy + r * 0.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + r * 0.78, cy + r * 0.78); ctx.lineTo(cx + r * 1.02, cy + r * 0.52); ctx.stroke();
      break;
    default:
      drawSuitShape(ctx, 'star', cx, cy, r, colour);
  }
  ctx.restore();
}

export function drawRelicIcon(ctx, icon, cx, cy, r, colour) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = r * 0.18;
  ctx.lineCap = 'round';
  if (icon === 'compass' || icon === 'lens' || icon === 'charm') {
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2); ctx.stroke();
    if (icon === 'compass') {
      ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.62); ctx.lineTo(cx + r * 0.22, cy); ctx.lineTo(cx, cy + r * 0.62); ctx.lineTo(cx - r * 0.22, cy); ctx.closePath(); ctx.fill();
    } else if (icon === 'lens') {
      drawSuitShape(ctx, 'star', cx, cy, r * 0.45, colour);
    } else {
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2); ctx.fill();
    }
  } else if (icon === 'teacup') {
    ctx.beginPath(); ctx.arc(cx - r * 0.1, cy - r * 0.15, r * 0.72, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + r * 0.72, cy - r * 0.05, r * 0.34, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - r * 0.85, cy + r * 0.72); ctx.lineTo(cx + r * 0.7, cy + r * 0.72); ctx.stroke();
  } else if (icon === 'string') {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.9, cy + r * 0.6);
    ctx.bezierCurveTo(cx - r * 0.2, cy - r * 0.9, cx + r * 0.2, cy + r * 0.9, cx + r * 0.9, cy - r * 0.6);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cx - r * 0.9, cy + r * 0.6, r * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + r * 0.9, cy - r * 0.6, r * 0.18, 0, Math.PI * 2); ctx.fill();
  } else { // wick: a candle flame
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx + r * 0.62, cy - r * 0.1, cx + r * 0.4, cy + r * 0.35);
    ctx.quadraticCurveTo(cx + r * 0.18, cy + r * 0.68, cx, cy + r * 0.68);
    ctx.quadraticCurveTo(cx - r * 0.18, cy + r * 0.68, cx - r * 0.4, cy + r * 0.35);
    ctx.quadraticCurveTo(cx - r * 0.62, cy - r * 0.1, cx, cy - r);
    ctx.fill();
    ctx.fillRect(cx - r * 0.5, cy + r * 0.78, r, r * 0.18);
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (let i = 0; i < words.length; i++) {
    const trial = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines += 1;
      if (lines >= maxLines) {
        // Truncated: mark it, so flavour never runs under the POW numeral.
        ctx.fillText(`${line}…`, x, y + (lines - 1) * lineHeight);
        return;
      }
      ctx.fillText(line, x, y + (lines - 1) * lineHeight);
      line = words[i];
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, y + lines * lineHeight);
}

// A full card face: cost badge, name band, art window, huge power, effect text.
export function drawCardFace(ctx, card, x, y, w, h, opts = {}) {
  const def = card.def ?? card;
  const suit = SUITS[def.suit];
  ctx.save();
  if (opts.shadow !== false) {
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    roundRect(ctx, x + 4, y + 7, w, h, w * 0.09); ctx.fill();
  }
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#fffdf4');
  grad.addColorStop(1, suit.pale);
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, w * 0.09); ctx.fill();
  ctx.lineWidth = Math.max(3, w * 0.028);
  ctx.strokeStyle = opts.glow ? '#ffffff' : suit.deep;
  roundRect(ctx, x, y, w, h, w * 0.09); ctx.stroke();

  // Name band in the suit colour, suit shape at its right end.
  const bandH = h * 0.155;
  ctx.fillStyle = suit.colour;
  ctx.beginPath();
  ctx.moveTo(x + 3, y + bandH);
  ctx.lineTo(x + 3, y + w * 0.09);
  ctx.quadraticCurveTo(x + 3, y + 3, x + w * 0.09, y + 3);
  ctx.lineTo(x + w - w * 0.09, y + 3);
  ctx.quadraticCurveTo(x + w - 3, y + 3, x + w - 3, y + w * 0.09);
  ctx.lineTo(x + w - 3, y + bandH);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  // Shrink the name to fit between the cost badge and the suit shape. (A maxWidth
  // argument would condense the glyphs and slide the first letter under the badge.)
  let nameSize = Math.max(10.5, w * 0.1);
  ctx.font = `800 ${nameSize}px system-ui, sans-serif`;
  while (nameSize > 8 && ctx.measureText(def.name).width > w * 0.52) {
    nameSize -= 0.5;
    ctx.font = `800 ${nameSize}px system-ui, sans-serif`;
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(def.name, x + w * 0.315, y + bandH / 2 + 1);
  drawSuitShape(ctx, def.suit, x + w * 0.905, y + bandH / 2, w * 0.062, '#ffffff');

  // Cost badge: a gold coin with a bolt and the number, overlapping the band's left end.
  const badgeR = w * 0.135;
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath(); ctx.arc(x + badgeR * 0.95, y + bandH / 2, badgeR, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#7a5200'; ctx.stroke();
  bolt(ctx, x + badgeR * 0.62, y + bandH / 2, badgeR * 0.52, '#7a5200');
  ctx.fillStyle = '#3a2800';
  ctx.font = `900 ${badgeR * 1.15}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(String(def.cost), x + badgeR * 1.32, y + bandH / 2 + 1);

  // Art window: deep night panel, glowing icon, drifting spark dots.
  const artX = x + w * 0.07; const artY = y + bandH + h * 0.035;
  const artW = w * 0.86; const artH = h * 0.46;
  const artGrad = ctx.createLinearGradient(artX, artY, artX, artY + artH);
  artGrad.addColorStop(0, '#2a2148');
  artGrad.addColorStop(1, suit.deep);
  ctx.fillStyle = artGrad;
  roundRect(ctx, artX, artY, artW, artH, w * 0.05); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 7; i++) {
    const sx = artX + artW * (0.12 + ((i * 37) % 76) / 100);
    const sy = artY + artH * (0.14 + ((i * 53) % 72) / 100);
    ctx.beginPath(); ctx.arc(sx, sy, Math.max(1.2, w * 0.011), 0, Math.PI * 2); ctx.fill();
  }
  drawCardIcon(ctx, def.icon, x + w / 2, artY + artH / 2, Math.min(artW, artH) * 0.34, suit.colour, '#fff6e0');

  // Power, huge, bottom-left; effect text beside it.
  const baseY = y + h * 0.985;
  ctx.fillStyle = suit.deep;
  ctx.font = `900 ${h * 0.21}px system-ui, sans-serif`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(String(def.power), x + w * 0.07, baseY);
  ctx.font = `800 ${Math.max(8, w * 0.062)}px system-ui, sans-serif`;
  ctx.fillStyle = suit.colour;
  ctx.fillText('POW', x + w * 0.09, y + h * 0.775);
  ctx.fillStyle = '#33304a';
  ctx.font = `600 ${Math.max(9.5, w * 0.082)}px system-ui, sans-serif`;
  // Two lines beside the POW numeral, starting above it — never underneath.
  wrapText(ctx, def.text, x + w * 0.4, y + h * 0.815, w * 0.55, h * 0.085, 2);

  if (opts.dim) {
    ctx.fillStyle = 'rgba(20,16,40,0.52)';
    roundRect(ctx, x, y, w, h, w * 0.09); ctx.fill();
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  roundRect(ctx, x + 3, y + 5, w, h, w * 0.09); ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#4a2a6e');
  grad.addColorStop(1, '#241243');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, w * 0.09); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#c9a2ff';
  roundRect(ctx, x, y, w, h, w * 0.09); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,201,60,0.85)';
  ctx.lineWidth = 2;
  roundRect(ctx, x + w * 0.09, y + h * 0.06, w * 0.82, h * 0.88, w * 0.06); ctx.stroke();
  // A paper lantern on the back: ribbed oval with a tassel.
  const cx = x + w / 2; const cy = y + h * 0.44;
  ctx.fillStyle = '#ffc93c';
  ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.27, h * 0.24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b97e10'; ctx.lineWidth = 2;
  for (const f of [-0.16, 0, 0.16]) {
    ctx.beginPath(); ctx.ellipse(cx + f * w, cy, w * 0.1, h * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#ff7a3c';
  ctx.fillRect(cx - w * 0.14, cy - h * 0.29, w * 0.28, h * 0.05);
  ctx.fillRect(cx - w * 0.14, cy + h * 0.24, w * 0.28, h * 0.05);
  ctx.strokeStyle = '#ff7a3c';
  ctx.beginPath(); ctx.moveTo(cx, cy + h * 0.29); ctx.lineTo(cx, cy + h * 0.42); ctx.stroke();
  ctx.restore();
}
