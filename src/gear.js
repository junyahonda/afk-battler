export const GEAR_SLOTS = ["Weapon", "Armor", "Helm", "Boots"];
export const CURRENCIES = {
  gold: {
    name: "Gold",
    symbol: "◉",
    source: "Campaign, daily supplies, and AFK chest",
  },
  gems: {
    name: "Moonstones",
    symbol: "◆",
    source: "Campaign, daily supplies, and AFK chest",
  },
  essence: {
    name: "Hero Essence",
    symbol: "✦",
    source: "Campaign and AFK chest",
  },
  scrolls: {
    name: "Summon Scrolls",
    symbol: "▤",
    source: "Boss victories, daily supplies, and Shop",
  },
  emblems: {
    name: "Faction Emblems",
    symbol: "⚑",
    source: "Campaign victories and daily supplies",
  },
  arenaTokens: {
    name: "Arena Tokens",
    symbol: "♜",
    source: "Arena matches and rewards, and chapter boss victories",
  },
  forgeTokens: {
    name: "Forge Tokens",
    symbol: "⚒",
    source: "Campaign, AFK chest, and salvage",
  },
  dust: {
    name: "Relic Dust",
    symbol: "✧",
    source: "Campaign and duplicate relics (formerly Stardust)",
  },
  starStones: {
    name: "Star Stones",
    symbol: "✶",
    source: "Bounty Board and Wave 3 chapter bosses",
  },
  bountySeals: {
    name: "Bounty Seals",
    symbol: "✪",
    source: "Completed Bounty Board contracts",
  },
  guildCoins: {
    name: "Guild Coins",
    symbol: "⛨",
    source: "Guild Boss timed damage-race hunts",
  },
};
export const GEAR_SETS = {
  vanguard: { name: "Vanguard", two: { hp: 0.08 }, four: { atk: 0.1 } },
  riftwalker: { name: "Riftwalker", two: { atk: 0.1 }, four: { hp: 0.14 } },
  astral: { name: "Astral", two: { hp: 0.12 }, four: { atk: 0.18 } },
};
const tiers = [
  [
    "Common",
    1,
    10,
    ["Tin Training Blade", "Patchwork Vest", "Copper Cap", "Trail Sandals"],
  ],
  [
    "Rare",
    1.8,
    25,
    [
      "Riftsteel Saber",
      "Mossguard Mail",
      "Tideglass Helm",
      "Gale Runner Boots",
    ],
  ],
  [
    "Epic",
    3,
    60,
    [
      "Neon Starcannon",
      "Duskweave Carapace",
      "Oracle's Visor",
      "Thunderstep Greaves",
    ],
  ],
  [
    "Legendary",
    4.8,
    120,
    [
      "Worldsplitter",
      "Armor of Overtime",
      "Crown of Crossovers",
      "Boots of Infinite Haste",
    ],
  ],
  [
    "Mythic", 7, 180,
    ["Cometbrand", "Starmantle Plate", "Meteor Circlet", "Nebula Treads"],
    { starStones: 12 },
  ],
  [
    "Celestial", 10, 250,
    ["First-Light Edge", "Firmament Aegis", "Crown of Dawn", "Orbit Striders"],
    { starStones: 25, bountySeals: 8 },
  ],
];
export const GEAR_TIERS = tiers.map(([rarity]) => rarity);
export const GEAR = tiers.flatMap(([rarity, scale, cost, names, extraCost], tier) =>
  GEAR_SLOTS.map((slot, i) => ({
    id: `${rarity.toLowerCase()}-${slot.toLowerCase()}`,
    name: names[i],
    slot,
    rarity,
    cost,
    materials: { forgeTokens: cost, ...extraCost },
    set: ["vanguard", "riftwalker", "astral"][Math.floor(tier / 2)],
    atk: Math.round([18, 2, 8, 6][i] * scale),
    hp: Math.round([25, 160, 75, 100][i] * scale),
    tier,
  })),
);
export const gearById = (id) => GEAR.find((g) => g.id === id);
export function equippedSets(equipment, inventory) {
  const counts = {};
  for (const slot of GEAR_SLOTS) {
    const item = inventory.find((g) => g.uid === equipment?.[slot]);
    const base = gearById(item?.base);
    if (base?.slot === slot) counts[base.set] = (counts[base.set] || 0) + 1;
  }
  return Object.entries(counts).map(([id, pieces]) => ({ ...GEAR_SETS[id], pieces }));
}
export const starterGear = () =>
  GEAR.slice(0, 4).map((g, i) => ({
    uid: `starter-${i}`,
    base: g.id,
    level: 0,
  }));
export function gearStats(item) {
  const g = gearById(item?.base);
  return g
    ? {
        atk: Math.round(g.atk * (1 + item.level * 0.18)),
        hp: Math.round(g.hp * (1 + item.level * 0.18)),
      }
    : { atk: 0, hp: 0 };
}
export function canCraftGear(s, g) {
  return !!g && s.gear.length < 200 && Object.entries(g.materials).every(
    ([currency, amount]) => (s[currency] ?? 0) >= amount,
  );
}
export function addGear(s, base) {
  if (!gearById(base) || s.gear.length >= 200) return s;
  // Monotonic ids survive import, salvage and same-millisecond crafting.
  let serial = s.gearSerial;
  do {
    serial = serial < Number.MAX_SAFE_INTEGER ? serial + 1 : 1;
  } while (s.gear.some((item) => item.uid === `forged-${serial}`));
  return {
    ...s,
    gearSerial: serial,
    gear: [...s.gear, { uid: `forged-${serial}`, base, level: 0 }],
  };
}
export function craftGear(s, base) {
  const g = gearById(base);
  if (!canCraftGear(s, g)) return s;
  return {
    ...addGear(s, base),
    ...Object.fromEntries(Object.entries(g.materials).map(([currency, amount]) =>
      [currency, s[currency] - amount],
    )),
  };
}
export function equipGear(s, hero, slot, uid) {
  const item = s.gear.find((g) => g.uid === uid);
  if (
    !s.heroes[hero] ||
    !GEAR_SLOTS.includes(slot) ||
    (uid && gearById(item?.base)?.slot !== slot)
  )
    return s;
  const heroes = structuredClone(s.heroes);
  for (const o of Object.values(heroes)) {
    o.equipment ||= {};
    if (uid && o.equipment[slot] === uid) delete o.equipment[slot];
  }
  heroes[hero].equipment[slot] = uid || null;
  return { ...s, heroes };
}
export function enhancementCost(item) {
  const g = gearById(item?.base);
  return {
    gold: (item.level + 1) * (g.tier + 1) * 250,
    dust: (item.level + 1) * 10,
  };
}
export function enhanceGear(s, uid) {
  const item = s.gear.find((g) => g.uid === uid);
  if (!item || item.level >= 10) return s;
  const cost = enhancementCost(item);
  if (s.gold < cost.gold || s.dust < cost.dust) return s;
  return {
    ...s,
    gold: s.gold - cost.gold,
    dust: s.dust - cost.dust,
    gear: s.gear.map((g) => (g.uid === uid ? { ...g, level: g.level + 1 } : g)),
  };
}
export function salvageGear(s, uid) {
  const item = s.gear.find((g) => g.uid === uid);
  if (
    !item ||
    Object.values(s.heroes).some((h) =>
      Object.values(h.equipment || {}).includes(uid),
    )
  )
    return s;
  return {
    ...s,
    gear: s.gear.filter((g) => g.uid !== uid),
    forgeTokens: s.forgeTokens + Math.floor(gearById(item.base).cost / 2),
    dust: s.dust + 5 + item.level * 5,
  };
}
export const SHOP = [
  {
    id: "scroll",
    name: "Summon Scroll",
    desc: "One summon without spending Moonstones.",
    pay: "gems",
    cost: 250,
    gain: "scrolls",
    amount: 1,
  },
  {
    id: "forge",
    name: "Smith's Satchel",
    desc: "Craft a Rare item or save for a higher tier.",
    pay: "arenaTokens",
    cost: 10,
    gain: "forgeTokens",
    amount: 25,
  },
  {
    id: "dust",
    name: "Relic Dust Pouch",
    desc: "Enhance gear or rank up your relics.",
    pay: "arenaTokens",
    cost: 10,
    gain: "dust",
    amount: 50,
  },
  {
    id: "essence",
    name: "Essence Flask",
    desc: "A training boost for your growing collection.",
    pay: "gold",
    cost: 2000,
    gain: "essence",
    amount: 250,
  },
  {
    id: "emblem",
    name: "Faction Insignia",
    desc: "20 emblems summon from a chosen universe.",
    pay: "gems",
    cost: 600,
    gain: "emblems",
    amount: 20,
  },
];
export function buyOffer(s, id) {
  const offer = SHOP.find((o) => o.id === id);
  if (!offer || s[offer.pay] < offer.cost) return s;
  return {
    ...s,
    [offer.pay]: s[offer.pay] - offer.cost,
    [offer.gain]: s[offer.gain] + offer.amount,
  };
}
