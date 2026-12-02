// Game state: one object holds the whole garden, the purse and the calendar.
// Plots keep their crop, growth and soil moisture between days — water carries over.
import { CROP_LIST } from './crops.js';
import { seasonOf, rollWeather } from './seasons.js';

export const BEDS = 4;
export const PLOTS_PER_BED = 6;

export function newPlot() {
  return { crop: null, growth: 0, moisture: 55, weed: false };
}

export function newState() {
  const plots = [];
  for (let bed = 0; bed < BEDS; bed++) {
    for (let i = 0; i < PLOTS_PER_BED; i++) plots.push(newPlot());
  }
  const seeds = {};
  for (const c of CROP_LIST) seeds[c.id] = 0;
  seeds.radish = 4;
  seeds.lettuce = 3;
  seeds.carrot = 2;
  const basket = {};
  for (const c of CROP_LIST) basket[c.id] = 0;
  return {
    absDay: 0,
    weather: 'sunny',
    coins: 40,
    score: 0,
    earned: 0,
    plots,
    seeds,
    basket,
    tool: 'seed',
    selectedCrop: 'radish',
    order: null,
    orderDone: false,
    goal: { target: 150, season: 'summer', done: false },
    messages: [],
    dayEvents: [],
    over: false,
  };
}

/** A fresh daily order: harvest a few of one crop for a coin bonus. */
export function newOrder(rand) {
  const pool = CROP_LIST.filter((c) => c.id !== 'pumpkin');
  const crop = pool[Math.floor(rand() * pool.length)];
  const qty = 2 + Math.floor(rand() * 2);
  return { crop: crop.id, qty, bonus: 10 + qty * 5, got: 0 };
}

export function season(state) {
  return seasonOf(state.absDay);
}

export function startDay(state, rand) {
  state.weather = rollWeather(rand);
  state.order = newOrder(rand);
  state.orderDone = false;
  state.dayEvents = [];
}

export function seasonGoalMet(state) {
  return state.goal.done;
}

/** Coins earned count toward the season goal only while its season runs. */
export function bankCoins(state, amount) {
  state.coins += amount;
  state.earned += amount;
  state.score += amount;
  if (season(state) === state.goal.season && state.earned >= state.goal.target) {
    state.goal.done = true;
  }
}
