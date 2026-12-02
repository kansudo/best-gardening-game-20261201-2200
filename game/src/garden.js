// Garden logic: planting, watering, growing overnight, harvesting, weeds.
// A crop grows only on a day its soil stays moist; moisture carries between days.
import { CROPS, growthDays, sellValue } from './crops.js';
import { seasonOf, WEATHER_INFO } from './seasons.js';
import { bankCoins } from './state.js';

export function plotIndex(bed, i) {
  return bed * 6 + i;
}

export function isRipeAt(plot, season) {
  if (!plot.crop) return false;
  return plot.growth >= growthDays(plot.crop, season);
}

/** Growth stage 0..stages-1 for drawing, from growth vs the days the crop needs. */
export function growthStage(plot, season) {
  if (!plot.crop) return 0;
  const need = growthDays(plot.crop, season);
  const frac = Math.min(1, plot.growth / need);
  return Math.min(plot.crop.stages - 1, Math.floor(frac * plot.crop.stages));
}

export function plantSeed(state, idx) {
  const plot = state.plots[idx];
  const crop = CROPS[state.selectedCrop];
  if (plot.crop) return 'That plot is already planted.';
  if (plot.weed) return 'Clear the weeds first — use the shovel.';
  if (state.seeds[crop.id] <= 0) return `No ${crop.name} seeds left. Buy some in the seed shop.`;
  state.seeds[crop.id]--;
  plot.crop = crop;
  plot.growth = 0;
  plot.moisture = Math.max(plot.moisture, 45);
  return `${crop.name} planted. Keep it watered!`;
}

export function waterPlot(state, idx) {
  const plot = state.plots[idx];
  plot.moisture = Math.min(100, plot.moisture + 60);
  if (plot.crop) return `Watered the ${plot.crop.name}. Soil is moist.`;
  return 'Soil watered. Ready for seeds.';
}

export function shovelPlot(state, idx) {
  const plot = state.plots[idx];
  if (plot.weed) {
    plot.weed = false;
    return 'Weeds cleared.';
  }
  if (plot.crop) {
    const name = plot.crop.name;
    plot.crop = null;
    plot.growth = 0;
    return `${name} dug up. The plot is empty again.`;
  }
  return 'Nothing to dig here.';
}

export function harvestPlot(state, idx) {
  const plot = state.plots[idx];
  if (!plot.crop) return 'Nothing to harvest here.';
  const season = seasonOf(state.absDay);
  if (!isRipeAt(plot, season)) return `The ${plot.crop.name} is not ripe yet — ${growthDays(plot.crop, season) - plot.growth} day(s) to go.`;
  const crop = plot.crop;
  const value = sellValue(crop, season);
  bankCoins(state, value);
  state.basket[crop.id]++;
  plot.crop = null;
  plot.growth = 0;
  let msg = `Harvested ${crop.name} for ${value} coins.`;
  if (state.order && !state.orderDone && state.order.crop === crop.id) {
    state.order.got++;
    if (state.order.got >= state.order.qty) {
      state.orderDone = true;
      bankCoins(state, state.order.bonus);
      msg += ` Order complete! Bonus +${state.order.bonus} coins.`;
    } else {
      msg += ` Order: ${state.order.got}/${state.order.qty}.`;
    }
  }
  return msg;
}

/** Advance one day: weather dries or waters soil, moist crops grow, weeds sprout. */
export function endDay(state, rand) {
  const season = seasonOf(state.absDay);
  const weather = WEATHER_INFO[state.weather];
  const events = [];
  let grown = 0;
  let withered = 0;
  for (const plot of state.plots) {
    if (state.weather === 'rainy') {
      plot.moisture = Math.min(100, plot.moisture + 45);
    } else {
      plot.moisture = Math.max(0, plot.moisture - weather.dry);
    }
    if (plot.crop) {
      if (season === 'winter') {
        // Winter stops growth; unharvested crops wither away.
        plot.crop = null;
        plot.growth = 0;
        withered++;
      } else if (plot.moisture > 25) {
        plot.growth++;
        grown++;
      }
    }
    if (!plot.crop && !plot.weed && rand() < 0.08) {
      plot.weed = true;
    }
  }
  if (grown > 0) events.push(`${grown} crop(s) grew overnight.`);
  if (withered > 0) events.push(`${withered} crop(s) withered in the winter cold.`);
  if (state.weather === 'rainy') events.push('Rain watered every plot.');
  else if (state.weather === 'sunny') events.push('A sunny day dried the soil a little.');
  state.absDay++;
  return events;
}
