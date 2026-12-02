// Seasons and weather: the calendar the whole game turns on.
// Each season lasts 8 days; weather is drawn each morning and rain waters every plot.
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
export const SEASON_DAYS = 8;
export const SEASON_INFO = {
  spring: { name: 'Spring', mark: '🌱', note: 'Radish and lettuce love spring: they grow a day faster and sell for 25% more.' },
  summer: { name: 'Summer', mark: '☀️', note: 'Carrots, tomatoes and sunflowers love summer: faster growth, better prices.' },
  autumn: { name: 'Autumn', mark: '🍂', note: 'Pumpkin season. Plant early — pumpkins need 8 days and winter stops all growth.' },
  winter: { name: 'Winter', mark: '❄️', note: 'Nothing grows in winter. Harvest what is ripe, sell, and plan next spring.' },
};
export const WEATHERS = ['sunny', 'cloudy', 'rainy'];
export const WEATHER_INFO = {
  sunny: { label: 'Sunny', mark: '☀️', dry: 18 },
  cloudy: { label: 'Cloudy', mark: '⛅', dry: 10 },
  rainy: { label: 'Rainy', mark: '🌧️', dry: 0 },
};

/** Season name for a 0-based absolute day (8 days per season, 4 seasons a year). */
export function seasonOf(absDay) {
  return SEASONS[Math.floor(absDay / SEASON_DAYS) % SEASONS.length];
}

/** Day number inside the current season, 1-based. */
export function dayInSeason(absDay) {
  return (absDay % SEASON_DAYS) + 1;
}

/** Pick tomorrow's weather. Rain is rarer; a rainy day waters every plot. */
export function rollWeather(rand) {
  const r = rand();
  if (r < 0.22) return 'rainy';
  if (r < 0.55) return 'cloudy';
  return 'sunny';
}

/** Small deterministic PRNG (mulberry32) so staged screenshots are repeatable. */
export function makeRand(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
