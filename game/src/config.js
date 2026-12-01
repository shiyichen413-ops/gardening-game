// Verdant Acres — data tables.
// Every crop, season and price in the game lives here so the world logic
// and the renderer read the same numbers.

// Growth is measured in game hours; one in-game day lasts 24 hours and a
// season lasts 7 days. A crop planted in its favourite season grows half
// again as fast; in its hated season it crawls.
export const CROPS = {
  carrot: {
    label: 'Carrot',
    seedPrice: 3,
    sellPrice: 8,
    growHours: 30,
    bestSeason: 'spring',
    worstSeason: 'winter',
    blurb: 'Fast and forgiving. Loves spring.',
  },
  strawberry: {
    label: 'Strawberry',
    seedPrice: 6,
    sellPrice: 16,
    growHours: 52,
    bestSeason: 'spring',
    worstSeason: 'autumn',
    blurb: 'Sweet spring berries, good money.',
  },
  tomato: {
    label: 'Tomato',
    seedPrice: 8,
    sellPrice: 21,
    growHours: 68,
    bestSeason: 'summer',
    worstSeason: 'winter',
    blurb: 'Needs summer sun and steady water.',
  },
  sunflower: {
    label: 'Sunflower',
    seedPrice: 10,
    sellPrice: 27,
    growHours: 84,
    bestSeason: 'summer',
    worstSeason: 'winter',
    blurb: 'Tall, proud, and worth a bundle.',
  },
  pumpkin: {
    label: 'Pumpkin',
    seedPrice: 14,
    sellPrice: 38,
    growHours: 110,
    bestSeason: 'autumn',
    worstSeason: 'spring',
    blurb: 'Slow autumn giant. Patience pays.',
  },
};

export const CROP_ORDER = ['carrot', 'strawberry', 'tomato', 'sunflower', 'pumpkin'];

// Seasons cycle spring -> summer -> autumn -> winter, 7 days each, so a
// year is 28 days. Each season dries the soil at its own rate and tints
// the whole scene its own colour.
export const SEASONS = {
  spring: { label: 'Spring', dryRate: 3.2, grass: '#79b657', tint: 'rgba(255,183,213,0.10)', particle: 'petal' },
  summer: { label: 'Summer', dryRate: 5.4, grass: '#5da244', tint: 'rgba(255,214,90,0.10)', particle: 'sparkle' },
  autumn: { label: 'Autumn', dryRate: 3.8, grass: '#a98a4a', tint: 'rgba(255,140,40,0.12)', particle: 'leaf' },
  winter: { label: 'Winter', dryRate: 1.6, grass: '#c8d4d2', tint: 'rgba(170,200,255,0.14)', particle: 'snow' },
};

export const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];
export const DAYS_PER_SEASON = 7;
export const HOURS_PER_DAY = 24;
export const YEAR_DAYS = DAYS_PER_SEASON * SEASON_ORDER.length;

// Tools the player can hold. The number keys 1-5 select them, and the
// bottom toolbar shows the same list for the mouse.
export const TOOLS = [
  { id: 'hoe', label: 'Hoe', key: '1', hint: 'Till soil, clear weeds' },
  { id: 'seed', label: 'Seeds', key: '2', hint: 'Plant the selected seed' },
  { id: 'water', label: 'Watering can', key: '3', hint: 'Water a plot, refill at the well' },
  { id: 'harvest', label: 'Harvest', key: '4', hint: 'Pick a mature crop' },
  { id: 'fertilizer', label: 'Compost', key: '5', hint: 'Feed a plot: +60% growth' },
];

export const START_COINS = 40;
export const CAN_CAPACITY = 12;
