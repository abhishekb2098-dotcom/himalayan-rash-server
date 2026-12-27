// Biome and map data. A map is a list of zones; the generator turns any list into a race.
export const BIOMES = {
  himalaya: { name: 'Himalayan pass', half: 5, lanes: 1, grade: 0.075, headLim: 1.32, straight: [40, 170], radius: [34, 130], turn: [0.5, 2.3], hairpin: 0.42,
    ground: ['#6f6350', '#8b7f68'], rock: '#6d6660', snow: 0.47, cover: 1, dust: 0.25, grip: 0.95, traffic: 0.75, mix: ['truck', 'truck', 'suv', 'hatch', 'bus', 'moto', 'moto', 'tempo', 'cross', 'sedan', 'van', 'auto'], cows: 0.5, fog: 1.0, mist: 0.35 },
  khardung: { like: 'himalaya', cold: true, name: 'Khardung La', half: 4.6, lanes: 1, grade: 0.085, headLim: 1.34, straight: [30, 120], radius: [30, 100], turn: [0.7, 2.4], hairpin: 0.55,
    ground: ['#645c52', '#817869'], rock: '#5f5a58', snow: 0.66, cover: 1, dust: 0.1, grip: 0.9, traffic: 0.7, mix: ['truck', 'truck', 'suv', 'suv', 'moto', 'moto', 'tempo', 'cross', 'bus', 'hatch'], cows: 0.15, fog: 1.25, mist: 0.55 },
  nubra: { like: 'desert', cold: true, name: 'Nubra Valley', half: 5.2, lanes: 1, grade: 0.02, headLim: 1.0, straight: [150, 520], radius: [110, 380], turn: [0.3, 1.1], hairpin: 0.04,
    ground: ['#a89478', '#c3b096'], rock: '#7d6f62', snow: 0, cover: 0.5, dust: 0.8, grip: 0.9, traffic: 0.6, mix: ['suv', 'suv', 'truck', 'moto', 'tempo', 'cross', 'van', 'bus'], cows: 0.7, fog: 0.7 },
  pangong: { like: 'himalaya', cold: true, lake: true, name: 'Pangong Lake', half: 5, lanes: 1, grade: 0, headLim: 0.8, straight: [120, 420], radius: [130, 420], turn: [0.25, 0.9], hairpin: 0,
    ground: ['#8d7c66', '#a5957c'], rock: '#7a6c60', snow: 0.34, cover: 0.6, dust: 0.3, grip: 0.95, traffic: 0.5, mix: ['suv', 'suv', 'moto', 'moto', 'tempo', 'cross', 'van', 'hatch'], cows: 0.1, fog: 0.55 },
  // cold: high desert, dressed by ladakh.js. tunnels, bridges: how many per kilometre. rise: how much the road climbs. calm: no jump crests. river: water runs beside the road
  leh: { like: 'himalaya', cold: true, calm: true, tunnels: 0, bridges: 0.2, name: 'Leh', half: 4.8, lanes: 1, grade: 0.03, headLim: 0.9, straight: [110, 330], radius: [90, 280], turn: [0.25, 0.9], hairpin: 0,
    ground: ['#94836b', '#ab9a80'], rock: '#7c6c5e', snow: 0.05, cover: 0.6, dust: 0.45, grip: 0.95, traffic: 1.1, mix: ['suv', 'hatch', 'van', 'moto', 'moto', 'tempo', 'cross', 'truck', 'auto', 'sedan', 'bus'], cows: 0.6, fog: 0.75 },
  zanskar: { like: 'himalaya', cold: true, calm: true, river: true, tunnels: 0.2, bridges: 0.4, rise: -0.013, name: 'Zanskar gorge', half: 3.9, lanes: 1, grade: 0.026, headLim: 1.05, straight: [40, 170], radius: [70, 190], turn: [0.4, 1.4], hairpin: 0,
    ground: ['#6f5f55', '#857267'], rock: '#6b5750', snow: 0.04, cover: 1, dust: 2, grip: 0.84, traffic: 0.3, mix: ['suv', 'moto', 'truck', 'tempo', 'moto', 'cross'], cows: 0.2, fog: 0.9 },
  kargil: { like: 'himalaya', cold: true, tunnels: 0.7, bridges: 0.7, name: 'Kargil highway', half: 5.7, lanes: 1, grade: 0.05, headLim: 1.1, straight: [70, 240], radius: [60, 220], turn: [0.4, 1.4], hairpin: 0.08,
    ground: ['#75694f', '#8b7c5e'], rock: '#665c53', snow: 0.2, cover: 0.9, dust: 0.2, grip: 0.95, traffic: 1.0, mix: ['truck', 'truck', 'suv', 'truck', 'tempo', 'moto', 'bus', 'cross', 'hatch'], cows: 0.3, fog: 0.85 },
  drass: { like: 'himalaya', cold: true, tunnels: 0.5, bridges: 0.4, name: 'Drass', half: 5.4, lanes: 1, grade: 0.03, headLim: 0.95, straight: [110, 340], radius: [90, 300], turn: [0.3, 1.1], hairpin: 0,
    ground: ['#7a7364', '#918a78'], rock: '#676360', snow: 0.8, cover: 1, dust: 0.05, grip: 0.88, traffic: 0.85, mix: ['truck', 'truck', 'truck', 'suv', 'tempo', 'moto', 'cross', 'bus'], cows: 0.1, fog: 1.1, mist: 0.4 },
  ghats: { name: 'Western Ghats', half: 4.8, lanes: 1, grade: 0.065, headLim: 1.3, straight: [50, 190], radius: [38, 150], turn: [0.5, 2.1], hairpin: 0.3,
    ground: ['#35431c', '#4b5a28'], rock: '#4a4238', snow: 0, cover: 0.6, dust: 0.05, grip: 0.92, traffic: 0.8, mix: ['bus', 'suv', 'hatch', 'moto', 'tempo', 'auto', 'truck', 'cross', 'van', 'tractor'], cows: 0.6, fog: 0.95, mist: 1 },
  highway: { name: 'Expressway', half: 8.5, lanes: 2, grade: 0.022, headLim: 0.9, straight: [220, 620], radius: [320, 800], turn: [0.15, 0.55], hairpin: 0,
    ground: ['#8a7550', '#6f6b3e'], rock: '#7b6547', snow: 0, dust: 0.12, grip: 1, traffic: 1.9, mix: ['truck', 'truck', 'bus', 'ebus', 'sedan', 'sedan', 'cross', 'cross', 'hatch', 'suv', 'van', 'boxer', 'auto', 'moto', 'tempo', 'tractor'], cows: 0.5, fog: 0.9 },
  desert: { name: 'Desert highway', half: 6, lanes: 1, grade: 0.03, headLim: 0.9, straight: [300, 800], radius: [180, 600], turn: [0.2, 0.7], hairpin: 0,
    ground: ['#b3946a', '#c4a57c'], rock: '#94704f', snow: 0, cover: 0, dust: 0.95, grip: 0.95, traffic: 0.8, mix: ['truck', 'truck', 'suv', 'hatch', 'moto', 'tempo', 'tractor', 'sedan', 'cross', 'boxer'], cows: 0.9, fog: 1.2 },
  forest: { name: 'Forest road', half: 5, lanes: 1, grade: 0.06, headLim: 1.2, straight: [50, 190], radius: [55, 190], turn: [0.4, 1.5], hairpin: 0.12,
    ground: ['#323d1d', '#434f27'], rock: '#4b4335', snow: 0, cover: 0.85, dust: 0.1, grip: 0.9, traffic: 0.75, mix: ['suv', 'hatch', 'truck', 'moto', 'tempo', 'van', 'cross', 'tractor'], cows: 0.5, fog: 1.7, mist: 0.75 },
  city: { name: 'City streets', half: 8, lanes: 2, grade: 0, headLim: 1.25, straight: [120, 330], radius: [70, 220], turn: [0.3, 1.2], hairpin: 0,
    ground: ['#46464a', '#525257'], rock: '#555555', snow: 0, dust: 0, grip: 1, traffic: 2.1, mix: ['ebus', 'ebus', 'ebus', 'sedan', 'sedan', 'sedan', 'cross', 'cross', 'hatch', 'hatch', 'auto', 'auto', 'van', 'boxer', 'moto', 'moto', 'suv', 'amby'], cows: 0.25, fog: 1.0 },
};

/* Lighting looks. sun = [elevation, azimuth] in degrees, azimuth 0 is straight down the road. */
export const TIMES = {
  dawn: { sun: [19, -38], sunCol: '#ffc48f', sunI: 3.2, top: '#3f6fae', hor: '#d9c3b8', glow: '#ff9a55', glowI: 0.55, amb: 0.85, night: 0, exp: 1.0, stars: 0 },
  day: { sun: [46, 42], sunCol: '#fff1dc', sunI: 4.1, top: '#1f63b8', hor: '#b7cfe2', glow: '#ffe6bf', glowI: 0.25, amb: 1, night: 0, exp: 0.92, stars: 0 },
  sunset: { sun: [7, 20], sunCol: '#ffb27c', sunI: 3.5, top: '#4a6596', hor: '#d8b193', glow: '#ff9a55', glowI: 0.7, amb: 0.85, night: 0.3, exp: 1.02, stars: 0.15 },
  night: { sun: [34, -30], sunCol: '#a9bbe0', sunI: 0.6, top: '#070b15', hor: '#161c28', glow: '#3a4a68', glowI: 0.25, amb: 0.5, night: 1, exp: 1.25, stars: 1 },
};
/* wet, rain, snowfall, fog multiplier, dust in the air, sunlight kept */
export const WEATHER = {
  clear: { wet: 0, rain: 0, snow: 0, fog: 1, dust: 0, sun: 1, wind: 1, cloud: 0.35 },
  flurries: { wet: 0.25, rain: 0, snow: 0.7, fog: 2.1, dust: 0, sun: 0.65, wind: 1.6, cloud: 0.7, cover: 0.34 },
  rain: { wet: 0.95, rain: 1, snow: 0, fog: 2.0, dust: 0, sun: 0.4, wind: 2, cloud: 1 },
  mist: { wet: 0.5, rain: 0, snow: 0, fog: 4.2, dust: 0, sun: 0.55, wind: 0.6, cloud: 0.7 },
  dust: { wet: 0, rain: 0, snow: 0, fog: 3.6, dust: 1, sun: 0.7, wind: 3, cloud: 0.3 },
  storm: { wet: 1, rain: 2.2, snow: 0, fog: 2.7, dust: 0, sun: 0.22, wind: 3.4, cloud: 1, bolt: 1 }, // cloudburst with lightning
  heavy: { wet: 1, rain: 1.8, snow: 0, fog: 2.9, dust: 0, sun: 0.3, wind: 2.6, cloud: 1 },
  snow: { wet: 0.15, rain: 0, snow: 1.5, fog: 2.9, dust: 0, sun: 0.5, wind: 2.2, cloud: 0.9, cover: 1 }, // heavy snowfall that settles on the road
  damp: { wet: 0.8, rain: 0.25, snow: 0, fog: 1.2, dust: 0, sun: 0.8, wind: 1, cloud: 0.6 },
};

export const MAPS = [
  { id: 'himalaya', name: 'Himalayan Mountain Pass', blurb: 'Hairpins, cliff drops, tunnels and snow.', zones: [['himalaya', 1]], time: 'day', weather: 'clear', shifts: ['flurries', 'clear', 'snow', 'clear'], seed: 11, len: 4600, scale: 'phrygian', art: '#7fb7dc' },
  { id: 'ghats', name: 'Sahyadri Ghats', blurb: 'Green monsoon ridges with cloud lying in the valleys.', zones: [['ghats', 1]], time: 'day', weather: 'clear', shifts: ['mist', 'clear', 'heavy', 'damp'], seed: 77, len: 4800, scale: 'dorian', art: '#7fae4a' },
  { id: 'highway', name: 'Indian Highway', blurb: 'Truck convoys, toll plazas and police.', zones: [['highway', 1]], time: 'day', weather: 'clear', shifts: ['clear'], seed: 22, len: 6200, scale: 'mixolydian', art: '#e0b23c' },
  { id: 'desert', name: 'Desert Highway', blurb: 'Flat out into the sunset, through dust storms.', zones: [['desert', 1]], time: 'sunset', weather: 'clear', shifts: ['dust', 'clear'], seed: 33, len: 6200, scale: 'hijaz', art: '#ee8242' },
  { id: 'forest', name: 'Forest Road', blurb: 'Rain, mud and fallen trees under dense canopy.', zones: [['forest', 1]], time: 'dawn', weather: 'rain', shifts: ['mist', 'rain', 'storm'], seed: 44, len: 4800, scale: 'dorian', art: '#4d9a5b' },
  { id: 'city', name: 'Urban Night Race', blurb: 'Neon, flyovers and midnight traffic.', zones: [['city', 1]], time: 'night', weather: 'damp', shifts: ['damp', 'rain'], seed: 55, len: 5000, scale: 'minor', art: '#d64fa8' },
  { id: 'tour', name: 'Trans-Himalayan Tour', blurb: 'All five regions on one unbroken road, dawn to night.', zones: [['himalaya', 0.22, 'dawn', 'clear'], ['forest', 0.18, 'day', 'mist'], ['highway', 0.22, 'day', 'clear'], ['desert', 0.2, 'sunset', 'clear'], ['city', 0.18, 'night', 'damp']], time: 'dawn', weather: 'clear', shifts: [], seed: 66, len: 11500, scale: 'phrygian', art: '#c9d6e8' },
];
MAPS.push(
  { id: 'khardung', art_of: 'himalaya', regional: true, name: 'Khardung La', blurb: 'Snow walls, hairpins and thin air.', zones: [['khardung', 1]], time: 'day', weather: 'flurries', shifts: ['snow', 'flurries', 'clear'], seed: 501, len: 4400, scale: 'phrygian', art: '#dbe7f2' },
  { id: 'nubra', art_of: 'desert', regional: true, name: 'Nubra Valley', blurb: 'Cold dunes between high brown walls.', zones: [['nubra', 1]], time: 'day', weather: 'clear', shifts: ['clear', 'dust'], seed: 502, len: 5200, scale: 'hijaz', art: '#d8b98a' },
  { id: 'pangong', art_of: 'himalaya', regional: true, name: 'Pangong Lake', blurb: 'A turquoise shore under bare mountains.', zones: [['pangong', 1]], time: 'day', weather: 'clear', shifts: [], seed: 503, len: 4600, scale: 'dorian', art: '#35b4c4' },
  { id: 'leh', art_of: 'himalaya', regional: true, name: 'Leh', blurb: 'A market street below a hill monastery, then the open valley.', zones: [['leh', 1]], time: 'day', weather: 'clear', shifts: ['clear', 'dust'], seed: 504, len: 4800, scale: 'dorian', art: '#d9b48a' },
  { id: 'kargil', art_of: 'himalaya', regional: true, name: 'Kargil and Drass', blurb: 'One highway for both: tunnels and bridges past Kargil, then the snowfields of Drass.', zones: [['kargil', 0.52], ['drass', 0.48]], time: 'day', weather: 'clear', shifts: ['flurries', 'clear', 'snow'], seed: 505, len: 5400, scale: 'mixolydian', art: '#a9bccb' },
  { id: 'zanskar', art_of: 'himalaya', regional: true, name: 'Zanskar', blurb: 'A lonely gravel road cut above the river in a deep gorge.', zones: [['zanskar', 1]], time: 'day', weather: 'clear', shifts: ['clear', 'flurries'], seed: 506, len: 4800, scale: 'phrygian', art: '#8d6f63' });
/** The older biome whose rules (vegetation, hazards, sky, far hills) a newer one borrows. */
export const baseOf = id => BIOMES[id]?.like || id;
export const mapById = id => MAPS.find(m => m.id === id) || MAPS[0];
