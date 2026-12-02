// Crop catalogue: every crop's schedule, season affinity and payoff.
// Fast crops pay little and often; slow crops pay a lot but tie a plot up for days.
export const CROPS = {
  radish: {
    id: 'radish', name: 'Radish', days: 2, seedCost: 2, sellPrice: 5,
    season: 'spring', color: '#e2574c', leaf: '#4d9b47', stages: 3,
    blurb: 'Quick and peppery. Ready in 2 days.',
  },
  lettuce: {
    id: 'lettuce', name: 'Lettuce', days: 3, seedCost: 3, sellPrice: 8,
    season: 'spring', color: '#7dc383', leaf: '#5aa864', stages: 3,
    blurb: 'Crisp leaves, forgiving grower.',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', days: 4, seedCost: 4, sellPrice: 12,
    season: 'summer', color: '#ef8f3c', leaf: '#3f8f3a', stages: 4,
    blurb: 'Sweet roots, worth the wait.',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', days: 5, seedCost: 6, sellPrice: 18,
    season: 'summer', color: '#d9392b', leaf: '#2f7d33', stages: 4,
    blurb: 'Summer favourite. Heavy clusters.',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', days: 6, seedCost: 7, sellPrice: 22,
    season: 'summer', color: '#f2c230', leaf: '#4d9b47', stages: 4,
    blurb: 'Tall, golden, and cheerful.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', days: 8, seedCost: 10, sellPrice: 34,
    season: 'autumn', color: '#e8722a', leaf: '#3e7a3a', stages: 5,
    blurb: 'The autumn prize. Slow, huge, rich.',
  },
};

export const CROP_LIST = Object.values(CROPS);

/** Days a crop needs in the given season: in-season grows one day faster. */
export function growthDays(crop, season) {
  return Math.max(1, crop.days - (crop.season === season ? 1 : 0));
}

/** Coins a harvest is worth in the given season: in-season pays a 25% bonus. */
export function sellValue(crop, season) {
  return crop.season === season
    ? Math.round(crop.sellPrice * 1.25)
    : crop.sellPrice;
}
