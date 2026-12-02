// Verdant Acres — game loop, HUD and the day cycle.
// Plant with seeds, water to keep soil moist, harvest when ripe, mind the seasons.
import { CROPS, CROP_LIST, growthDays, sellValue } from './crops.js';
import { SEASONS, SEASON_INFO, SEASON_DAYS, WEATHER_INFO, dayInSeason, makeRand, seasonOf } from './seasons.js';
import { newState, startDay, season } from './state.js';
import { endDay, harvestPlot, plantSeed, shovelPlot, waterPlot } from './garden.js';
import { buySeed, goalText, orderText } from './shop.js';
import { drawGarden } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { sounds } from './audio.js';

const $ = (id) => document.getElementById(id);
const state = newState();
const rand = makeRand((Date.now() % 2147483647) || 1);
startDay(state, rand);

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
let staged = false;
if (shotName) {
  stageShot(state, shotName);
  staged = true;
}

const canvas = $('garden');
const ui = attachInput(canvas, {
  usePlot: onUsePlot,
  selectTool: selectTool,
  endDay: onEndDay,
});
if (staged && state.cursorPin) ui.cursor = state.cursorPin;

const TOOLS = [
  { id: 'seed', name: 'Seeds', glyph: '🌱', hint: 'Click a plot to plant the selected seed.' },
  { id: 'water', name: 'Watering can', glyph: '💧', hint: 'Click a plot to water it. Moist soil grows crops.' },
  { id: 'harvest', name: 'Harvest basket', glyph: '🧺', hint: 'Click a glowing ripe crop to harvest and sell it.' },
  { id: 'shovel', name: 'Shovel', glyph: '⛏️', hint: 'Click weeds to clear them, or a crop to dig it up.' },
];

let toastTimer = 0;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  $('status').textContent = msg;
}

function viewState() {
  return {
    ...state,
    seasonName: season(state),
    dayInSeason: dayInSeason(state.absDay),
    year: 1 + Math.floor(state.absDay / (SEASON_DAYS * SEASONS.length)),
  };
}

function render() {
  const view = viewState();
  const cursor = staged && state.cursorPin ? state.cursorPin : (ui.mouseIn ? ui.cursor : null);
  drawGarden(canvas, view, { hover: ui.hover, cursor });
  requestAnimationFrame(render);
}

function updateHud() {
  const s = season(state);
  $('coins').textContent = state.coins;
  $('dayLabel').textContent = `${SEASON_INFO[s].name} · Day ${dayInSeason(state.absDay)}`;
  const w = WEATHER_INFO[state.weather];
  $('weather').textContent = `${w.mark} ${w.label}`;
  $('score').textContent = state.score;

  // Tools.
  const toolsEl = $('tools');
  toolsEl.innerHTML = '';
  TOOLS.forEach((t, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tool-btn' + (state.tool === t.id ? ' active' : '');
    b.innerHTML = `<span class="glyph">${t.glyph}</span><span>${t.name}</span><span class="key">${i + 1}</span>`;
    b.addEventListener('click', () => selectTool(t.id));
    toolsEl.appendChild(b);
  });
  $('toolHint').textContent = TOOLS.find((t) => t.id === state.tool).hint;

  // Seed pouch: click a row to select that seed.
  const seedsEl = $('seeds');
  seedsEl.innerHTML = '';
  for (const c of CROP_LIST) {
    const li = document.createElement('li');
    li.className = 'seed-row' + (state.selectedCrop === c.id ? ' selected' : '');
    li.innerHTML = `<span class="dot" style="background:${c.color}"></span><span>${c.name} <small>· ${c.days}d · ${sellValue(c, s)}c</small></span><span class="count">×${state.seeds[c.id]}</span>`;
    li.title = c.blurb + (c.season === s ? ' In season now: grows faster, sells for more.' : ` Loves ${SEASON_INFO[c.season].name}.`);
    li.addEventListener('click', () => {
      state.selectedCrop = c.id;
      selectTool('seed');
      toast(`${c.name} selected. ${c.blurb}`);
    });
    seedsEl.appendChild(li);
  }

  // Seed shop.
  const shopEl = $('shop');
  shopEl.innerHTML = '';
  for (const c of CROP_LIST) {
    const li = document.createElement('li');
    li.innerHTML = `<span class="dot" style="background:${c.color}"></span><span>${c.name}</span>`;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'buy-btn';
    b.textContent = `${c.seedCost}c`;
    b.disabled = state.coins < c.seedCost;
    b.addEventListener('click', () => {
      const msg = buySeed(state, c.id);
      toast(msg);
      sounds.coin();
      updateHud();
    });
    li.appendChild(b);
    shopEl.appendChild(li);
  }

  // Harvest basket.
  const basketEl = $('basket');
  basketEl.innerHTML = '';
  let anyHarvest = false;
  for (const c of CROP_LIST) {
    if (state.basket[c.id] > 0) {
      anyHarvest = true;
      const li = document.createElement('li');
      li.innerHTML = `<span class="dot" style="background:${c.color}"></span><span>${c.name}</span><span class="count">×${state.basket[c.id]}</span>`;
      basketEl.appendChild(li);
    }
  }
  if (!anyHarvest) {
    const li = document.createElement('li');
    li.textContent = 'Empty so far — harvest a ripe crop.';
    basketEl.appendChild(li);
  }

  // Season calendar.
  const calEl = $('calendar');
  calEl.innerHTML = '';
  const cur = SEASONS.indexOf(s);
  SEASONS.forEach((name, i) => {
    const div = document.createElement('div');
    div.className = 'season-cell' + (i === cur ? ' current' : '') + (i < cur ? ' done' : '');
    div.innerHTML = `<span class="s-mark">${SEASON_INFO[name].mark}</span><span class="s-name">${SEASON_INFO[name].name}</span><span class="s-days">${i === cur ? `day ${dayInSeason(state.absDay)}/8` : '8 days'}</span>`;
    calEl.appendChild(div);
  });
  $('seasonNote').textContent = SEASON_INFO[s].note;

  $('order').innerHTML = state.orderDone
    ? `<span class="done">✓ ${orderText(state)}</span>`
    : orderText(state);
  const g = state.goal;
  const pct = Math.min(100, Math.round((state.earned / g.target) * 100));
  $('goal').innerHTML = `${goalText(state)}<div class="goal-bar"><div class="goal-fill" style="width:${pct}%"></div></div>`;
}

function selectTool(id) {
  state.tool = id;
  updateHud();
}

function onUsePlot(idx) {
  let msg;
  let sound = sounds.plant;
  if (state.tool === 'seed') { msg = plantSeed(state, idx); sound = sounds.plant; }
  else if (state.tool === 'water') { msg = waterPlot(state, idx); sound = sounds.water; }
  else if (state.tool === 'harvest') { msg = harvestPlot(state, idx); sound = sounds.harvest; }
  else { msg = shovelPlot(state, idx); sound = sounds.plant; }
  if (/Not enough|No .* seeds|already planted|not ripe|Nothing|Clear the/.test(msg)) sounds.error();
  else sound();
  toast(msg);
  updateHud();
}

function onEndDay() {
  if (state.over) return;
  const events = endDay(state, rand);
  sounds.day();
  const dayNo = dayInSeason(state.absDay);
  const s = season(state);
  const modal = $('dayModal');
  $('dayTitle').textContent = `${SEASON_INFO[s].name} · Day ${dayNo} begins`;
  const ul = $('daySummary');
  ul.innerHTML = '';
  const lines = events.length ? events : ['A quiet night. The garden waits.'];
  if (state.goal.done) lines.push('Season goal reached — nice growing!');
  for (const line of lines) {
    const li = document.createElement('li');
    li.textContent = line;
    ul.appendChild(li);
  }
  const yearDone = state.absDay >= SEASON_DAYS * SEASONS.length;
  if (yearDone) {
    state.over = true;
    $('dayTitle').textContent = 'A full year in the garden';
    $('nextDay').textContent = 'Play again';
    const li = document.createElement('li');
    li.textContent = `Final score: ${state.score} coins earned. Well grown!`;
    ul.appendChild(li);
  } else {
    $('nextDay').textContent = `Start day ${dayNo}`;
  }
  modal.classList.remove('hidden');
  startDay(state, rand);
  updateHud();
}

$('endDay').addEventListener('click', onEndDay);
$('nextDay').addEventListener('click', () => {
  $('dayModal').classList.add('hidden');
  if (state.over) {
    location.reload();
  }
});

updateHud();
render();
