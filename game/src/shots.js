// Staged screenshot scenes (?shot=cover|plant|harvest|autumn).
// Each one sets the garden to a fixed, readable state so the screenshots show
// the game at its best: beds with crops at several stages, the watering can in
// hand, the seed and harvest inventory, and the season calendar on screen.
import { CROPS } from './crops.js';
import { makeRand, seasonOf } from './seasons.js';
import { plotIndex } from './garden.js';

function setPlot(state, bed, i, cropId, growth, moisture) {
  const plot = state.plots[plotIndex(bed, i)];
  plot.crop = cropId ? CROPS[cropId] : null;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.weed = false;
}

export function stageShot(state, name) {
  const rand = makeRand(20261201);
  state.tool = 'water';
  if (name === 'plant') {
    state.absDay = 1;
    state.weather = 'sunny';
    state.coins = 34;
    state.score = 12;
    state.earned = 12;
    setPlot(state, 0, 0, 'radish', 1, 70);
    setPlot(state, 0, 1, 'radish', 1, 70);
    setPlot(state, 0, 2, 'lettuce', 0, 80);
    setPlot(state, 0, 3, 'lettuce', 0, 80);
    setPlot(state, 1, 0, 'carrot', 0, 60);
    setPlot(state, 1, 1, 'carrot', 0, 60);
    state.plots[plotIndex(1, 4)].weed = true;
    state.seeds = { radish: 5, lettuce: 4, carrot: 3, tomato: 2, sunflower: 1, pumpkin: 1 };
    state.tool = 'seed';
    state.selectedCrop = 'lettuce';
    state.cursorPin = { x: 310, y: 240 };
  } else if (name === 'harvest') {
    state.absDay = 19;
    state.weather = 'sunny';
    state.coins = 186;
    state.score = 214;
    state.earned = 214;
    setPlot(state, 0, 0, 'pumpkin', 8, 55);
    setPlot(state, 0, 1, 'pumpkin', 8, 55);
    setPlot(state, 0, 2, 'pumpkin', 7, 40);
    setPlot(state, 0, 3, 'tomato', 5, 30);
    setPlot(state, 0, 4, 'tomato', 5, 30);
    setPlot(state, 0, 5, 'tomato', 4, 65);
    setPlot(state, 1, 0, 'carrot', 4, 50);
    setPlot(state, 1, 1, 'carrot', 4, 50);
    setPlot(state, 1, 2, 'sunflower', 6, 45);
    setPlot(state, 1, 3, 'sunflower', 5, 60);
    setPlot(state, 2, 0, 'lettuce', 3, 70);
    setPlot(state, 2, 1, 'lettuce', 2, 70);
    state.basket = { radish: 6, lettuce: 4, carrot: 5, tomato: 3, sunflower: 2, pumpkin: 1 };
    state.seeds = { radish: 2, lettuce: 2, carrot: 1, tomato: 3, sunflower: 1, pumpkin: 0 };
    state.tool = 'harvest';
    state.order = { crop: 'pumpkin', qty: 2, bonus: 20, got: 1 };
    state.goal.done = true;
    state.cursorPin = { x: 200, y: 200 };
  } else if (name === 'autumn') {
    state.absDay = 22;
    state.weather = 'rainy';
    state.coins = 142;
    state.score = 168;
    state.earned = 168;
    setPlot(state, 0, 0, 'pumpkin', 5, 95);
    setPlot(state, 0, 1, 'pumpkin', 3, 95);
    setPlot(state, 0, 2, 'pumpkin', 6, 90);
    setPlot(state, 0, 3, 'carrot', 4, 85);
    setPlot(state, 0, 4, 'carrot', 2, 85);
    setPlot(state, 1, 0, 'tomato', 5, 80);
    setPlot(state, 1, 1, 'tomato', 3, 80);
    setPlot(state, 1, 2, 'lettuce', 3, 90);
    setPlot(state, 1, 3, 'lettuce', 1, 90);
    setPlot(state, 2, 0, 'radish', 2, 85);
    setPlot(state, 2, 1, 'radish', 1, 85);
    state.plots[plotIndex(2, 4)].weed = true;
    state.basket = { radish: 8, lettuce: 5, carrot: 6, tomato: 4, sunflower: 3, pumpkin: 0 };
    state.seeds = { radish: 3, lettuce: 2, carrot: 2, tomato: 1, sunflower: 0, pumpkin: 2 };
    state.order = { crop: 'carrot', qty: 3, bonus: 25, got: 2 };
    state.cursorPin = { x: 420, y: 380 };
  } else {
    // cover: a full summer garden, crops at every stage, can in hand.
    state.absDay = 10;
    state.weather = 'sunny';
    state.coins = 128;
    state.score = 96;
    state.earned = 96;
    setPlot(state, 0, 0, 'radish', 2, 75);
    setPlot(state, 0, 1, 'radish', 1, 70);
    setPlot(state, 0, 2, 'lettuce', 3, 65);
    setPlot(state, 0, 3, 'lettuce', 1, 80);
    setPlot(state, 0, 4, 'carrot', 2, 45);
    setPlot(state, 0, 5, 'carrot', 0, 85);
    setPlot(state, 1, 0, 'tomato', 5, 60);
    setPlot(state, 1, 1, 'tomato', 3, 55);
    setPlot(state, 1, 2, 'tomato', 4, 30);
    setPlot(state, 1, 3, 'sunflower', 6, 50);
    setPlot(state, 1, 4, 'sunflower', 2, 70);
    setPlot(state, 1, 5, 'sunflower', 4, 65);
    setPlot(state, 2, 0, 'pumpkin', 6, 40);
    setPlot(state, 2, 1, 'pumpkin', 2, 75);
    setPlot(state, 2, 2, 'carrot', 4, 35);
    setPlot(state, 2, 3, 'carrot', 1, 80);
    setPlot(state, 2, 4, 'lettuce', 2, 60);
    setPlot(state, 2, 5, 'radish', 0, 90);
    setPlot(state, 3, 0, 'tomato', 1, 70);
    setPlot(state, 3, 1, 'sunflower', 1, 70);
    state.plots[plotIndex(3, 4)].weed = true;
    state.basket = { radish: 4, lettuce: 3, carrot: 2, tomato: 1, sunflower: 0, pumpkin: 0 };
    state.seeds = { radish: 3, lettuce: 2, carrot: 4, tomato: 2, sunflower: 2, pumpkin: 1 };
    state.order = { crop: 'tomato', qty: 3, bonus: 25, got: 1 };
    state.cursorPin = { x: 640, y: 500 };
  }
  state.season = seasonOf(state.absDay);
  return rand;
}
