// Seed shop and daily orders: the economy that makes planting a real choice.
// Seeds cost coins; ripe crops sell at once; the daily order pays a bonus.
import { CROP_LIST } from './crops.js';
import { CROPS } from './crops.js';

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (!crop) return 'Unknown seed.';
  if (state.coins < crop.seedCost) return `Not enough coins for ${crop.name} seeds.`;
  state.coins -= crop.seedCost;
  state.seeds[cropId]++;
  return `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`;
}

/** Order progress text for the sidebar. */
export function orderText(state) {
  if (!state.order) return 'No order today.';
  const crop = CROPS[state.order.crop];
  if (state.orderDone) return `Order complete: ${state.order.qty}× ${crop.name} — bonus ${state.order.bonus} coins earned.`;
  return `Harvest ${state.order.qty}× ${crop.name} today for a ${state.order.bonus}-coin bonus. (${state.order.got}/${state.order.qty})`;
}

/** Season-goal text for the sidebar. */
export function goalText(state) {
  const g = state.goal;
  const seasonName = g.season[0].toUpperCase() + g.season.slice(1);
  if (g.done) return `Goal reached: earned ${g.target} coins by the end of ${seasonName}.`;
  return `Earn ${g.target} coins by the end of ${seasonName}. So far: ${state.earned}.`;
}
