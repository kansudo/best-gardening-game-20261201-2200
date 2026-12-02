// Canvas rendering: the beds are the hero — soil, plants at every stage,
// ripe glow, thirsty soil, weeds, weather, and the tool in the gardener's hand.
import { CROPS, growthDays } from './crops.js';
import { SEASON_INFO, WEATHER_INFO } from './seasons.js';
import { BEDS, PLOTS_PER_BED } from './state.js';
import { growthStage, isRipeAt, plotIndex } from './garden.js';

export const BED_X = 36;
export const BED_W = 688;
export const BED_H = 104;
export const BED_GAP = 26;
export const BED_TOP = 58;
export const PLOT_W = 104;
export const PLOT_H = 84;

export function plotRect(bed, i) {
  const bedY = BED_TOP + bed * (BED_H + BED_GAP);
  return {
    x: BED_X + 8 + i * (PLOT_W + 6),
    y: bedY + 12,
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAt(px, py) {
  for (let bed = 0; bed < BEDS; bed++) {
    for (let i = 0; i < PLOTS_PER_BED; i++) {
      const r = plotRect(bed, i);
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
        return plotIndex(bed, i);
      }
    }
  }
  return -1;
}

function soilColor(moisture) {
  // Wet soil is dark, dry soil is pale and dusty.
  const t = moisture / 100;
  const r = Math.round(122 - 52 * t);
  const g = Math.round(84 - 30 * t);
  const b = Math.round(52 - 16 * t);
  return `rgb(${r},${g},${b})`;
}

function drawLeaf(ctx, x, y, s, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -s, s * 0.55, s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, cx, baseY, crop, stage, ripe) {
  const s = 10 + stage * 4;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 3;
  if (stage === 0) {
    drawLeaf(ctx, cx - 5, baseY - 6, 7, crop.leaf, -0.5);
    drawLeaf(ctx, cx + 5, baseY - 6, 7, crop.leaf, 0.5);
    return;
  }
  // Stem
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - s * 1.6);
  ctx.stroke();
  drawLeaf(ctx, cx - 8, baseY - s * 0.8, s * 0.7, crop.leaf, -0.7);
  drawLeaf(ctx, cx + 8, baseY - s * 0.8, s * 0.7, crop.leaf, 0.7);
  if (stage === 1) return;
  drawLeaf(ctx, cx - 6, baseY - s * 1.3, s * 0.6, crop.leaf, -0.4);
  drawLeaf(ctx, cx + 6, baseY - s * 1.3, s * 0.6, crop.leaf, 0.4);
  if (stage === 2) {
    // Buds: small pale dots.
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.arc(cx - 6, baseY - s * 1.7, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 6, baseY - s * 1.7, 3, 0, Math.PI * 2); ctx.fill();
    return;
  }
  // Fruiting stage: the crop itself, recognisable at a glance.
  const top = baseY - s * 1.7;
  ctx.fillStyle = crop.color;
  if (crop.id === 'sunflower') {
    ctx.beginPath(); ctx.arc(cx, top - 8, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4a12';
    ctx.beginPath(); ctx.arc(cx, top - 8, 6, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'pumpkin') {
    ctx.beginPath(); ctx.ellipse(cx, top + 2, 20, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b85a1e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 8, top - 8); ctx.quadraticCurveTo(cx - 8, top + 12, cx - 8, top + 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 8, top - 8); ctx.quadraticCurveTo(cx + 8, top + 12, cx + 8, top + 12); ctx.stroke();
  } else if (crop.id === 'tomato') {
    for (const [dx, dy] of [[-9, -2], [8, -6], [0, 4]]) {
      ctx.beginPath(); ctx.arc(cx + dx, top + dy, 7, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.id === 'carrot') {
    ctx.beginPath(); ctx.arc(cx - 7, top, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 7, top - 3, 5, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'radish') {
    ctx.beginPath(); ctx.arc(cx, top + 2, 8, 0, Math.PI * 2); ctx.fill();
  } else {
    // Lettuce: a full green head.
    ctx.fillStyle = '#8fd07f';
    ctx.beginPath(); ctx.arc(cx, top + 2, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6db35e';
    ctx.beginPath(); ctx.arc(cx - 4, top, 7, 0, Math.PI * 2); ctx.fill();
  }
  if (ripe) {
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, top, 22, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawWeed(ctx, cx, baseY) {
  ctx.strokeStyle = '#7d8f6a';
  ctx.lineWidth = 2;
  for (const dx of [-10, -3, 4, 11]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, baseY);
    ctx.quadraticCurveTo(cx + dx + 3, baseY - 14, cx + dx - 2, baseY - 22);
    ctx.stroke();
  }
}

function drawWateringCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.5, 1.5);
  // Body
  ctx.fillStyle = '#4fa3d8';
  ctx.beginPath();
  ctx.roundRect(-16, -8, 34, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#3b82b8';
  ctx.fillRect(-16, 10, 34, 4);
  // Spout
  ctx.strokeStyle = '#3b82b8';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(16, 2); ctx.lineTo(30, -8); ctx.stroke();
  // Handle
  ctx.strokeStyle = '#2f6a94';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-16, -4); ctx.quadraticCurveTo(-26, -14, -12, -16); ctx.stroke();
  // Water drops
  ctx.fillStyle = '#7cc4ee';
  for (const [dx, dy] of [[32, -2], [38, 6], [34, 14]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawSeedPacket(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.5, 1.5);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(-11, -14, 22, 28, 3); ctx.fill();
  ctx.fillStyle = '#fff6d8';
  ctx.fillRect(-7, -8, 14, 8);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, 6, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawShovel(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.5);
  ctx.strokeStyle = '#8a6a45';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 8); ctx.stroke();
  ctx.fillStyle = '#b9b3a8';
  ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(8, 8); ctx.lineTo(5, 22); ctx.lineTo(-5, 22); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawBasket(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c98f4a';
  ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(14, -2); ctx.lineTo(10, 14); ctx.lineTo(-10, 14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a5a28';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-14, -2); ctx.quadraticCurveTo(0, -16, 14, -2); ctx.stroke();
  ctx.fillStyle = '#d9392b';
  ctx.beginPath(); ctx.arc(-5, -6, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7dc383';
  ctx.beginPath(); ctx.arc(5, -7, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawToolCursor(ctx, x, y, tool, crop) {
  if (tool === 'water') drawWateringCan(ctx, x, y);
  else if (tool === 'seed') drawSeedPacket(ctx, x, y, crop ? crop.color : '#7dc383');
  else if (tool === 'shovel') drawShovel(ctx, x, y);
  else drawBasket(ctx, x, y);
}

export function drawGarden(canvas, state, ui) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const season = state.seasonName;
  ctx.clearRect(0, 0, W, H);

  // Sky strip with weather.
  const sky = ctx.createLinearGradient(0, 0, 0, 40);
  sky.addColorStop(0, '#bfe3f0');
  sky.addColorStop(1, '#d8efc9');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 40);
  const w = WEATHER_INFO[state.weather];
  ctx.font = '15px Verdana, sans-serif';
  ctx.fillStyle = '#2e2118';
  ctx.fillText(`${w.mark} ${w.label} — ${SEASON_INFO[season].mark} ${SEASON_INFO[season].name}, day ${state.dayInSeason} of 8`, 14, 26);
  ctx.textAlign = 'right';
  ctx.fillText(`Year ${state.year} · ${state.plots.filter((p) => p.crop).length} crops growing`, W - 14, 26);
  ctx.textAlign = 'left';

  // Grass.
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(0, 40, W, H - 40);

  for (let bed = 0; bed < BEDS; bed++) {
    const bedY = BED_TOP + bed * (BED_H + BED_GAP);
    // Bed frame (wood).
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath(); ctx.roundRect(BED_X, bedY, BED_W, BED_H, 10); ctx.fill();
    ctx.fillStyle = '#a9743f';
    ctx.beginPath(); ctx.roundRect(BED_X + 4, bedY + 4, BED_W - 8, BED_H - 8, 8); ctx.fill();
    ctx.fillStyle = '#2e2118';
    ctx.font = 'bold 12px Verdana, sans-serif';
    ctx.fillText(`Bed ${'ABCD'[bed]}`, BED_X + 12, bedY - 8);
    for (let i = 0; i < PLOTS_PER_BED; i++) {
      const idx = plotIndex(bed, i);
      const plot = state.plots[idx];
      const r = plotRect(bed, i);
      const ripe = plot.crop ? isRipeAt(plot, season) : false;
      // Soil.
      ctx.fillStyle = soilColor(plot.moisture);
      ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 7); ctx.fill();
      // Hover highlight.
      if (ui.hover === idx) {
        ctx.strokeStyle = '#fff6d8';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 7); ctx.stroke();
      }
      if (ripe) {
        ctx.strokeStyle = '#ffd94d';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 6); ctx.stroke();
      }
      // Thirsty marker.
      if (plot.crop && plot.moisture <= 25) {
        ctx.fillStyle = '#4fa3d8';
        ctx.font = '16px Verdana, sans-serif';
        ctx.fillText('💧', r.x + r.w - 24, r.y + 20);
      }
      if (plot.weed) {
        drawWeed(ctx, r.x + r.w / 2, r.y + r.h - 8);
      } else if (plot.crop) {
        const stage = growthStage(plot, season);
        drawPlant(ctx, r.x + r.w / 2, r.y + r.h - 10, plot.crop, stage, ripe);
        if (ripe) {
          ctx.fillStyle = '#ffd94d';
          ctx.font = 'bold 11px Verdana, sans-serif';
          ctx.fillText('RIPE!', r.x + 6, r.y + 16);
        } else {
          ctx.fillStyle = 'rgba(255,246,216,.9)';
          ctx.font = '10px Verdana, sans-serif';
          const need = growthDays(plot.crop, season);
          ctx.fillText(`${plot.growth}/${need}d`, r.x + 6, r.y + 15);
        }
      } else {
        // Empty plot: faint furrows.
        ctx.strokeStyle = 'rgba(0,0,0,.18)';
        ctx.lineWidth = 2;
        for (const fy of [r.y + 26, r.y + 48, r.y + 70]) {
          ctx.beginPath(); ctx.moveTo(r.x + 10, fy); ctx.lineTo(r.x + r.w - 10, fy); ctx.stroke();
        }
      }
    }
  }

  // Tool in hand follows the mouse; staged shots pin it with ui.cursor.
  const cur = ui.cursor;
  if (cur) {
    drawToolCursor(ctx, cur.x, cur.y, state.tool, CROPS[state.selectedCrop]);
  }
}
