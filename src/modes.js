import { addGear, GEAR_SLOTS } from "./gear.js";
import { WAVE4_ENEMIES, WAVE4_HEROES } from "./wave4.js";
import { GUILD_BOSSES, WAVE5_HEROES, WAVE5_TOWER_ENEMIES } from "./wave5.js";
import { balanceHero } from "./balance.js";

const utcDay = (now) => new Date(now).toISOString().slice(0, 10);
const integer = (value, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(value) ? Math.max(0, Math.min(max, value)) : 0;
const TOWER_ENEMIES = [...WAVE4_ENEMIES, ...WAVE5_TOWER_ENEMIES];
const ARENA_HEROES = [...WAVE4_HEROES, ...WAVE5_HEROES].map(balanceHero);
const themes = [...new Set(TOWER_ENEMIES.map((e) => e.theme))];
const towerGear = ["mythic", "celestial"].flatMap((tier) =>
  GEAR_SLOTS.map((slot) => `${tier}-${slot.toLowerCase()}`),
);
const guildBossIds = new Set(GUILD_BOSSES.map((b) => b.id));

export const ARENA_TIERS = [
  {
    name: "Bronze",
    floor: 0,
    squad: "Pixel Patrol",
    worlds: ["Nintendo", "Mario", "Pokemon"],
    scale: 0.35,
  },
  {
    name: "Silver",
    floor: 100,
    squad: "Toon Union",
    worlds: ["Cartoon Network"],
    scale: 0.55,
  },
  {
    name: "Gold",
    floor: 200,
    squad: "Queue Dodgers",
    worlds: ["Deadlock", "Valorant", "Overwatch", "League of Legends"],
    scale: 0.85,
  },
  {
    name: "Platinum",
    floor: 300,
    squad: "Final Arc Club",
    worlds: ["Dragon Ball", "Bleach", "One Piece", "Jujutsu Kaisen", "MHA", "Cowboy Bebop", "Evangelion", "Persona"],
    scale: 1.2,
  },
  {
    name: "Diamond",
    floor: 400,
    squad: "Prime-Time All-Stars",
    worlds: ["NBA", "NFL", "Soccer", "F1", "Baseball", "Golf", "Celebrities"],
    scale: 1.7,
  },
  {
    name: "Legend",
    floor: 500,
    squad: "Cape Council",
    worlds: ["DC", "Marvel Cinema", "AFK Arena", "Solo Leveling"],
    scale: 2.5,
  },
];
export const arenaTier = (rating) =>
  ARENA_TIERS.findLast((tier) => rating >= tier.floor);
export const MAX_ARENA_RATING = 1e6;
export const freshModes = () => ({
  tower: { best: 0, gearPending: {} },
  arena: {
    rating: 0,
    best: 0,
    matches: 0,
    wins: 0,
    defense: [],
    daily: "",
    milestones: 0,
  },
  guild: {
    best: {},
    daily: "",
    attempts: 0,
    runs: 0,
    gearPending: {},
  },
});

function cleanDefense(ids, heroes) {
  const seen = new Set();
  const result = (Array.isArray(ids) ? ids.slice(0, 5) : []).map((id) => {
    if (typeof id !== "string" || !Object.hasOwn(heroes, id) || seen.has(id))
      return null;
    seen.add(id);
    return id;
  });
  while (result.length && result.at(-1) === null) result.pop();
  return result;
}
export function cleanModes(raw, s, now) {
  const tower = raw.tower,
    arena = raw.arena,
    guild = raw.guild;
  const rating = integer(arena?.rating, MAX_ARENA_RATING);
  const best = Math.max(rating, integer(arena?.best, MAX_ARENA_RATING));
  const matches = integer(arena?.matches);
  const milestones = (1 << (ARENA_TIERS.indexOf(arenaTier(best)) + 1)) - 1;
  const today = utcDay(now);
  const guildDaily =
    typeof guild?.daily === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(guild.daily) &&
    guild.daily <= today
      ? guild.daily
      : "";
  const guildBest = {};
  for (const id of guildBossIds) {
    const dmg = integer(guild?.best?.[id]);
    if (dmg > 0) guildBest[id] = dmg;
  }
  return {
    tower: {
      best: integer(tower?.best, Number.MAX_SAFE_INTEGER - 1),
      gearPending: Object.fromEntries(
        towerGear.flatMap((id) => {
          const amount = integer(tower?.gearPending?.[id]);
          return amount ? [[id, amount]] : [];
        }),
      ),
    },
    arena: {
      rating,
      best,
      matches,
      wins: integer(arena?.wins, matches),
      defense: cleanDefense(arena?.defense, s.heroes),
      daily:
        typeof arena?.daily === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(arena.daily) &&
        arena.daily <= today
          ? arena.daily
          : "",
      milestones:
        integer(arena?.milestones, (1 << ARENA_TIERS.length) - 1) & milestones,
    },
    guild: {
      best: guildBest,
      daily: guildDaily,
      attempts: guildDaily ? integer(guild?.attempts, GUILD_DAILY_HUNTS) : 0,
      runs: integer(guild?.runs),
      gearPending: Object.fromEntries(
        towerGear.flatMap((id) => {
          const amount = integer(guild?.gearPending?.[id]);
          return amount ? [[id, amount]] : [];
        }),
      ),
    },
  };
}

export function towerFloor(floor) {
  const scale = 0.42 + (floor - 1) * 0.055 + Math.sqrt(floor - 1) * 0.02;
  const theme = themes[Math.floor((floor - 1) / 5) % themes.length];
  const pool = TOWER_ENEMIES.filter((e) => e.theme === theme && !e.boss);
  const boss =
    floor % 5 === 0
      ? TOWER_ENEMIES.find((e) => e.theme === theme && e.boss)
      : null;
  const offset = ((floor - 1) % pool.length) * 3;
  const enemies = Array.from(
    { length: boss ? 4 : 5 },
    (_, i) => pool[(offset + i) % pool.length],
  );
  return {
    name: boss?.name || theme,
    theme,
    boss,
    enemies: boss ? [boss, ...enemies] : enemies,
    scale,
    targetPower: 1700 * scale * (boss ? 1.09 : 1),
  };
}
export function towerRewards(floor) {
  if (floor % 5 !== 0)
    return {
      gold: 150 + floor * 35,
      gems: 0,
      scrolls: 0,
      starStones: 0,
      gear: null,
    };
  const milestone = floor / 5;
  return {
    gold: 150 + floor * 35,
    gems: floor % 10 === 0 ? 450 : 225,
    scrolls: floor % 10 === 0 ? 3 : 1,
    starStones: floor % 10 === 0 ? 10 : 4,
    gear: `${floor % 10 === 0 ? "celestial" : "mythic"}-${GEAR_SLOTS[Math.floor((milestone - 1) / 2) % GEAR_SLOTS.length].toLowerCase()}`,
  };
}
export function settleTower(s, battle) {
  if (
    battle.mode !== "tower" ||
    battle.result !== "victory" ||
    battle.floor !== s.tower.best + 1
  )
    return s;
  const { gold, gems, scrolls, starStones, gear } = towerRewards(battle.floor);
  const awarded = gear ? addGear(s, gear) : s;
  const gearPending =
    gear && awarded === s
      ? { ...s.tower.gearPending, [gear]: (s.tower.gearPending[gear] || 0) + 1 }
      : s.tower.gearPending;
  return {
    ...awarded,
    gold: s.gold + gold,
    gems: s.gems + gems,
    scrolls: s.scrolls + scrolls,
    starStones: s.starStones + starStones,
    tower: { best: battle.floor, gearPending },
  };
}
export function claimTowerGear(s, gear) {
  const amount = s.tower.gearPending[gear];
  if (!towerGear.includes(gear) || !amount) return s;
  const next = addGear(s, gear);
  if (next === s) return s;
  const gearPending = { ...s.tower.gearPending };
  if (amount > 1) gearPending[gear] = amount - 1;
  else delete gearPending[gear];
  return { ...next, tower: { ...s.tower, gearPending } };
}

export function arenaOpponent(arena) {
  const tier = arenaTier(arena.rating);
  const next = ARENA_TIERS[ARENA_TIERS.indexOf(tier) + 1];
  const pool = ARENA_HEROES.filter((h) => tier.worlds.includes(h.universe));
  const offset = (arena.matches % pool.length) * 3;
  const tank = pool.find((h) => h.role === "Tank");
  const lineup = pool.filter((h) => h !== tank);
  const scale = next
    ? tier.scale + (next.scale - tier.scale) * (arena.rating - tier.floor) / (next.floor - tier.floor)
    : tier.scale * (1 + Math.min(arena.rating - tier.floor, 200) / 500);
  return {
    name: tier.squad,
    tier,
    enemies: [
      tank,
      ...Array.from(
        { length: 4 },
        (_, i) => lineup[(offset + i) % lineup.length],
      ),
    ],
    scale,
    targetPower: 1760 * scale,
  };
}
export function setArenaDefense(s, slot, id) {
  if (
    !Number.isInteger(slot) ||
    slot < 0 ||
    slot >= 5 ||
    (id !== null && !Object.hasOwn(s.heroes, id))
  )
    return s;
  const defense = Array.from(
    { length: Math.max(slot + 1, s.arena.defense.length) },
    (_, i) =>
      i === slot
        ? id
        : s.arena.defense[i] === id
          ? null
          : (s.arena.defense[i] ?? null),
  );
  return {
    ...s,
    arena: { ...s.arena, defense: cleanDefense(defense, s.heroes) },
  };
}
export function arenaMatchRewards(rating, won) {
  const rank = ARENA_TIERS.indexOf(arenaTier(rating));
  return won
    ? { rating: 36, arenaTokens: 12 + rank * 4 }
    : { rating: -Math.min(rating, 12), arenaTokens: 0 };
}
export function settleArena(s, battle) {
  if (
    battle.mode !== "arena" ||
    !["victory", "defeat"].includes(battle.result) ||
    battle.match !== s.arena.matches ||
    battle.rating !== s.arena.rating
  )
    return s;
  const won = battle.result === "victory";
  const r = arenaMatchRewards(s.arena.rating, won);
  const rating = Math.min(MAX_ARENA_RATING, s.arena.rating + r.rating);
  return {
    ...s,
    arenaTokens: s.arenaTokens + r.arenaTokens,
    arena: {
      ...s.arena,
      rating,
      best: Math.max(rating, s.arena.best),
      matches: s.arena.matches + 1,
      wins: s.arena.wins + Number(won),
    },
  };
}
export function arenaDailyRewards(arena) {
  return {
    arenaTokens: 15 + 5 * ARENA_TIERS.indexOf(arenaTier(arena.rating)),
    emblems: 5,
  };
}
export const canClaimArenaDaily = (arena, now = Date.now()) =>
  arena.daily < utcDay(now);
function award(s, rewards) {
  return {
    ...s,
    ...Object.fromEntries(
      Object.entries(rewards).map(([id, n]) => [id, s[id] + n]),
    ),
  };
}
export function claimArenaDaily(s, now = Date.now()) {
  if (!canClaimArenaDaily(s.arena, now)) return s;
  return {
    ...award(s, arenaDailyRewards(s.arena)),
    arena: { ...s.arena, daily: utcDay(now) },
  };
}
export function arenaMilestoneRewards(rank) {
  return {
    arenaTokens: 30 + rank * 20,
    scrolls: 1 + rank,
    emblems: 10 + rank * 5,
  };
}
export const canClaimArenaRank = (arena, rank) =>
  Number.isInteger(rank) &&
  Boolean(
    ARENA_TIERS[rank] &&
      arena.best >= ARENA_TIERS[rank].floor &&
      !(arena.milestones & (1 << rank)),
  );
export function claimArenaRank(s, rank) {
  if (!canClaimArenaRank(s.arena, rank)) return s;
  return {
    ...award(s, arenaMilestoneRewards(rank)),
    arena: { ...s.arena, milestones: s.arena.milestones | (1 << rank) },
  };
}

export const ARENA_SHOP = [
  { id: "pixel", hero: "master-mitten", cost: 120 },
  { id: "arc", hero: "cha-chime", cost: 150 },
  { id: "stadium", hero: "shohei-showtime", cost: 175 },
  { id: "emblems", emblems: 20, cost: 40 },
  ...GEAR_SLOTS.map((slot) => ({
    id: slot,
    gear: `mythic-${slot.toLowerCase()}`,
    cost: 220,
  })),
];
export function buyArenaOffer(s, id) {
  const offer = ARENA_SHOP.find((item) => item.id === id);
  if (!offer || s.arenaTokens < offer.cost) return s;
  let next = s;
  if (offer.hero) {
    const owned = s.heroes[offer.hero];
    const hero = owned
      ? { ...owned, copies: owned.copies + 1 }
      : { level: 1, stars: 1, copies: 0 };
    next = { ...s, heroes: { ...s.heroes, [offer.hero]: hero } };
  } else if (offer.gear) {
    next = addGear(s, offer.gear);
    if (next === s) return s;
  } else {
    next = { ...s, emblems: s.emblems + offer.emblems };
  }
  return { ...next, arenaTokens: s.arenaTokens - offer.cost };
}

export const GUILD_DAILY_HUNTS = 2;
export const GUILD_CHESTS = [
  {
    id: "bronze",
    name: "Bronze Chest",
    damage: 2_500,
    gold: 800,
    gems: 40,
    guildCoins: 45,
    starStones: 0,
    gearTier: null,
  },
  {
    id: "silver",
    name: "Silver Chest",
    damage: 8_000,
    gold: 1_600,
    gems: 80,
    guildCoins: 90,
    starStones: 2,
    gearTier: null,
  },
  {
    id: "gold",
    name: "Gold Chest",
    damage: 20_000,
    gold: 3_000,
    gems: 140,
    guildCoins: 150,
    starStones: 4,
    gearTier: null,
  },
  {
    id: "mythic",
    name: "Mythic Chest",
    damage: 50_000,
    gold: 5_200,
    gems: 220,
    guildCoins: 240,
    starStones: 8,
    gearTier: "mythic",
  },
  {
    id: "celestial",
    name: "Celestial Chest",
    damage: 120_000,
    gold: 8_500,
    gems: 320,
    guildCoins: 360,
    starStones: 14,
    gearTier: "celestial",
  },
  {
    id: "legend",
    name: "Legend Chest",
    damage: 250_000,
    gold: 14_000,
    gems: 450,
    guildCoins: 520,
    starStones: 22,
    gearTier: "celestial",
  },
];

export function guildBossForDay(now = Date.now()) {
  const dayIndex = Math.floor(now / 86_400_000);
  const idx = ((dayIndex % GUILD_BOSSES.length) + GUILD_BOSSES.length) % GUILD_BOSSES.length;
  return GUILD_BOSSES[idx];
}

export function guildBossById(id) {
  return GUILD_BOSSES.find((b) => b.id === id) || null;
}

export function guildEncounter(bossId = null, now = Date.now()) {
  const boss = (bossId && guildBossById(bossId)) || guildBossForDay(now);
  return {
    name: boss.name,
    boss,
    enemies: [boss],
    scale: 1,
  };
}

export function guildAttemptsLeft(guild, now = Date.now()) {
  if (!guild) return GUILD_DAILY_HUNTS;
  return guild.daily < utcDay(now)
    ? GUILD_DAILY_HUNTS
    : Math.max(0, GUILD_DAILY_HUNTS - guild.attempts);
}

export function guildChestProgress(damage, bossId = null) {
  const bossIndex = Math.max(
    0,
    GUILD_BOSSES.findIndex((b) => b.id === bossId),
  );
  const unlocked = GUILD_CHESTS.filter((c) => damage >= c.damage);
  const nextChest = GUILD_CHESTS.find((c) => damage < c.damage) || null;
  const slot = GEAR_SLOTS[bossIndex % GEAR_SLOTS.length].toLowerCase();
  const highestGearTier = unlocked.findLast((c) => c.gearTier)?.gearTier || null;
  const rewards = unlocked.reduce(
    (sum, c) => ({
      gold: sum.gold + c.gold,
      gems: sum.gems + c.gems,
      guildCoins: sum.guildCoins + c.guildCoins,
      starStones: sum.starStones + c.starStones,
      gear: sum.gear,
    }),
    {
      gold: 0,
      gems: 0,
      guildCoins: 0,
      starStones: 0,
      gear: highestGearTier ? `${highestGearTier}-${slot}` : null,
    },
  );
  // Guarantee a modest participation stipend even before Bronze threshold.
  if (!unlocked.length && damage > 0) {
    rewards.gold = 250;
    rewards.guildCoins = 15;
  }
  return {
    unlocked,
    count: unlocked.length,
    nextChest,
    rewards,
  };
}

export function settleGuildBoss(s, battle, now = Date.now()) {
  if (
    battle.mode !== "guild" ||
    battle.result !== "complete" ||
    battle.runId !== s.guild.runs
  )
    return s;
  const damage = Math.max(0, Math.floor(battle.damageDealt || 0));
  const bossId = battle.bossId || guildBossForDay(now).id;
  const prevBest = s.guild.best[bossId] || 0;
  const best = {
    ...s.guild.best,
    [bossId]: Math.max(prevBest, damage),
  };
  const today = utcDay(now);
  const left = guildAttemptsLeft(s.guild, now);
  if (left <= 0) {
    return {
      ...s,
      guild: {
        ...s.guild,
        best,
        runs: s.guild.runs + 1,
      },
    };
  }
  const { rewards } = guildChestProgress(damage, bossId);
  const awarded = rewards.gear ? addGear(s, rewards.gear) : s;
  const gearPending =
    rewards.gear && awarded === s
      ? {
          ...s.guild.gearPending,
          [rewards.gear]: (s.guild.gearPending[rewards.gear] || 0) + 1,
        }
      : s.guild.gearPending;
  const usedToday = s.guild.daily === today ? s.guild.attempts : 0;
  return {
    ...awarded,
    gold: s.gold + rewards.gold,
    gems: s.gems + rewards.gems,
    guildCoins: s.guildCoins + rewards.guildCoins,
    starStones: s.starStones + rewards.starStones,
    guild: {
      best,
      daily: today,
      attempts: usedToday + 1,
      runs: s.guild.runs + 1,
      gearPending,
    },
  };
}

export function claimGuildGear(s, gear) {
  const amount = s.guild.gearPending[gear];
  if (!towerGear.includes(gear) || !amount) return s;
  const next = addGear(s, gear);
  if (next === s) return s;
  const gearPending = { ...s.guild.gearPending };
  if (amount > 1) gearPending[gear] = amount - 1;
  else delete gearPending[gear];
  return { ...next, guild: { ...s.guild, gearPending } };
}

export const GUILD_SHOP = [
  { id: "bebop", hero: "spike-spiegel-spin", cost: 180 },
  { id: "phantom", hero: "joker-jargon", cost: 220 },
  { id: "fairway", hero: "tiger-tee", cost: 200 },
  { id: "dust-pack", dust: 80, cost: 60 },
  { id: "emblem-pack", emblems: 25, cost: 85 },
  { id: "star-pack", starStones: 12, cost: 110 },
  { id: "mythic-weapon", gear: "mythic-weapon", cost: 260 },
  { id: "mythic-armor", gear: "mythic-armor", cost: 260 },
  { id: "celestial-helm", gear: "celestial-helm", cost: 420 },
  { id: "celestial-boots", gear: "celestial-boots", cost: 420 },
];

export function buyGuildOffer(s, id) {
  const offer = GUILD_SHOP.find((item) => item.id === id);
  if (!offer || (s.guildCoins || 0) < offer.cost) return s;
  let next = s;
  if (offer.hero) {
    const owned = s.heroes[offer.hero];
    const hero = owned
      ? { ...owned, copies: owned.copies + 1 }
      : { level: 1, stars: 1, copies: 0 };
    next = { ...s, heroes: { ...s.heroes, [offer.hero]: hero } };
  } else if (offer.gear) {
    next = addGear(s, offer.gear);
    if (next === s) return s;
  } else if (offer.dust) {
    next = { ...s, dust: s.dust + offer.dust };
  } else if (offer.emblems) {
    next = { ...s, emblems: s.emblems + offer.emblems };
  } else if (offer.starStones) {
    next = { ...s, starStones: s.starStones + offer.starStones };
  }
  return { ...next, guildCoins: s.guildCoins - offer.cost };
}
