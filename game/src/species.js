// Emberwater's lake: spots, lures, and the twelve fish that live in it.
// A cast lands in a distance zone; spot, zone, lure and hour of day
// together decide which fish are even willing to look at the hook.

export const ZONES = ["the shallows", "mid-water", "the deep drop"];

export const SPOTS = [
  {
    id: "pier", name: "Old Pier", key: "1",
    blurb: "panfish at your feet, something bigger off the end",
    depth: 0.35, reeds: 0.15, rocks: 0.2, hue: 0,
  },
  {
    id: "reeds", name: "Reed Shallows", key: "2",
    blurb: "weed beds hide ambush fish at dawn and dusk",
    depth: 0.2, reeds: 1.0, rocks: 0.1, hue: 18,
  },
  {
    id: "channel", name: "Deep Channel", key: "3",
    blurb: "cold water, heavy fish, long fights",
    depth: 1.0, reeds: 0.05, rocks: 0.55, hue: -14,
  },
  {
    id: "cove", name: "Moonlit Cove", key: "4",
    blurb: "quiet in daylight, alive after dark",
    depth: 0.6, reeds: 0.45, rocks: 0.8, hue: 34,
  },
];

export const LURES = [
  { id: "worm", name: "Garden Worm", blurb: "everything bites, nothing big", pull: 1.0, bigBias: 0.0 },
  { id: "spinner", name: "Brass Spinner", blurb: "flash draws hunters", pull: 0.82, bigBias: 0.55 },
  { id: "frog", name: "Cork Frog", blurb: "topwater, dawn & dusk", pull: 0.7, bigBias: 0.8 },
  { id: "glow", name: "Glow Minnow", blurb: "made for the dark hours", pull: 0.78, bigBias: 0.65 },
];

// hours: [from, to] in 24h lake time when the fish feeds (wraps past midnight).
// zones: 0 shallows, 1 mid-water, 2 deep drop. spots: where it lives.
// strength: how hard it fights; surge: how often it runs and spikes tension.
export const FISH = [
  { id: "sunny", name: "Sunny Perch", spots: ["pier", "reeds"], zones: [0, 1], hours: [6, 19],
    kg: [0.08, 0.4], price: 14, strength: 0.25, surge: 0.2, rarity: "common",
    body: "#e8a33d", belly: "#f7dc9a", fin: "#c96a2b", pattern: "bars" },
  { id: "minnow", name: "Glass Minnow", spots: ["pier", "reeds", "cove"], zones: [0], hours: [5, 21],
    kg: [0.02, 0.09], price: 22, strength: 0.12, surge: 0.1, rarity: "common",
    body: "#bcd8dd", belly: "#eef7f4", fin: "#7fb2ba", pattern: "shine" },
  { id: "catfish", name: "Mud Catfish", spots: ["pier", "channel"], zones: [1, 2], hours: [17, 4],
    kg: [0.8, 3.6], price: 16, strength: 0.62, surge: 0.35, rarity: "common",
    body: "#5d6b73", belly: "#a9b4b0", fin: "#43525a", pattern: "whiskers" },
  { id: "pike", name: "Reed Pike", spots: ["reeds", "cove"], zones: [0, 1], hours: [5, 9],
    kg: [0.7, 2.8], price: 30, strength: 0.7, surge: 0.65, rarity: "uncommon",
    body: "#5f7d43", belly: "#d9e2b8", fin: "#3f5a2c", pattern: "spots" },
  { id: "bass", name: "Ember Bass", spots: ["pier", "reeds", "cove"], zones: [1], hours: [6, 20],
    kg: [0.5, 2.4], price: 34, strength: 0.66, surge: 0.55, rarity: "uncommon",
    body: "#7d8c4a", belly: "#e6e3bd", fin: "#a34d2a", pattern: "stripe" },
  { id: "trout", name: "Channel Trout", spots: ["channel"], zones: [1, 2], hours: [5, 11],
    kg: [0.4, 1.9], price: 44, strength: 0.58, surge: 0.8, rarity: "uncommon",
    body: "#8fa8a0", belly: "#f2e3d5", fin: "#c96a5a", pattern: "speckle" },
  { id: "carp", name: "Old Carp", spots: ["pier", "reeds"], zones: [1, 2], hours: [8, 18],
    kg: [1.2, 5.5], price: 18, strength: 0.78, surge: 0.3, rarity: "uncommon",
    body: "#b08a4f", belly: "#e3cfa3", fin: "#8a6535", pattern: "scales" },
  { id: "eel", name: "Lantern Eel", spots: ["cove", "channel"], zones: [2], hours: [19, 3],
    kg: [0.3, 1.1], price: 72, strength: 0.52, surge: 0.9, rarity: "rare",
    body: "#3d5a6b", belly: "#9fd8c9", fin: "#2a4250", pattern: "glowdots" },
  { id: "sturgeon", name: "Channel Sturgeon", spots: ["channel"], zones: [2], hours: [4, 22],
    kg: [3.0, 9.5], price: 40, strength: 0.95, surge: 0.45, rarity: "rare",
    body: "#6e7f8c", belly: "#cfd8dc", fin: "#4d5f6d", pattern: "plates" },
  { id: "koi", name: "Ember Koi", spots: ["cove"], zones: [0, 1], hours: [16, 21],
    kg: [0.6, 2.2], price: 95, strength: 0.5, surge: 0.5, rarity: "rare",
    body: "#f2ede2", belly: "#ffffff", fin: "#e2692e", pattern: "patches" },
  { id: "moonfish", name: "Moonfish", spots: ["cove", "channel"], zones: [1, 2], hours: [20, 2],
    kg: [0.4, 1.6], price: 130, strength: 0.6, surge: 0.7, rarity: "legendary",
    body: "#c9d4e8", belly: "#f4f7ff", fin: "#8fa3cc", pattern: "crescent" },
  { id: "king", name: "The Dock King", spots: ["pier", "channel", "cove", "reeds"], zones: [2], hours: [5, 7],
    kg: [4.5, 8.0], price: 160, strength: 1.15, surge: 0.85, rarity: "legendary",
    body: "#8c4a6e", belly: "#e8c9a8", fin: "#5e2f49", pattern: "crown" },
];

export const GEAR = [
  { id: "rod", name: "Rod", blurb: "longer casts reach the deep drop",
    levels: ["Willow switch", "Split cane", "Carbon blank", "Tournament rod"],
    costs: [0, 60, 160, 380] },
  { id: "line", name: "Line", blurb: "stronger line survives a surge",
    levels: ["Twine", "Braided 8lb", "Braided 15lb", "Wire leader"],
    costs: [0, 50, 140, 320] },
  { id: "reel", name: "Reel", blurb: "faster retrieve, gentler tension",
    levels: ["Hand spool", "Simple reel", "Ball-bearing", "Feather drag"],
    costs: [0, 55, 150, 340] },
  { id: "basket", name: "Creel", blurb: "a finer basket, +10% on every fish",
    levels: ["Canvas bag", "Wicker creel", "Iced creel", "Market crate"],
    costs: [0, 70, 180, 420] },
];

export function hourInWindow(hour, [from, to]) {
  if (from <= to) return hour >= from && hour < to;
  return hour >= from || hour < to;
}

export function phaseOfDay(hour) {
  if (hour < 5) return "night";
  if (hour < 8) return "dawn";
  if (hour < 16.5) return "day";
  if (hour < 19.5) return "dusk";
  return "night";
}

// Which fish could bite here, now, on this lure — with weights.
// A lure's bigBias shifts weight toward heavy, valuable fish.
export function bitingFish(spotId, zone, hour, lure) {
  const pool = [];
  for (const fish of FISH) {
    if (!fish.spots.includes(spotId)) continue;
    if (!fish.zones.includes(zone)) continue;
    if (!hourInWindow(hour, fish.hours)) continue;
    const base = { common: 10, uncommon: 5, rare: 2.2, legendary: 0.7 }[fish.rarity];
    const heft = Math.min(2.4, fish.kg[1] / 2.2);
    pool.push({ fish, weight: base * (1 + lure.bigBias * heft) });
  }
  return pool;
}

export function pickFish(pool, roll) {
  const total = pool.reduce((sum, entry) => sum + entry.weight, 0);
  let needle = roll * total;
  for (const entry of pool) {
    needle -= entry.weight;
    if (needle <= 0) return entry.fish;
  }
  return pool[pool.length - 1].fish;
}

export function rollWeight(fish, roll) {
  // Skewed toward small: a personal best should feel earned.
  const t = Math.pow(roll, 1.7);
  return fish.kg[0] + t * (fish.kg[1] - fish.kg[0]);
}

export function fishWorth(fish, kg, basketLevel) {
  // Price scales with the square root of weight: a trophy pays well
  // without one lucky cast buying out the whole shop.
  const rarityBonus = { common: 1, uncommon: 1.15, rare: 1.4, legendary: 1.8 }[fish.rarity];
  return Math.max(1, Math.round(Math.sqrt(kg) * fish.price * rarityBonus * (1 + basketLevel * 0.1)));
}
