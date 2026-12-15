import { addGear, GEAR_SLOTS } from "./gear.js";
import { WAVE4_ENEMIES, WAVE4_HEROES } from "./wave4.js";

const utcDay = (now) => new Date(now).toISOString().slice(0, 10);
const integer = (value, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(value) ? Math.max(0, Math.min(max, value)) : 0;
const themes = [...new Set(WAVE4_ENEMIES.map((e) => e.theme))];
const towerGear = ["mythic", "celestial"].flatMap((tier) =>
  GEAR_SLOTS.map((slot) => `${tier}-${slot.toLowerCase()}`),
);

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
    worlds: ["Dragon Ball", "Bleach", "One Piece", "Jujutsu Kaisen", "MHA"],
    scale: 1.2,
  },
  {
    name: "Diamond",
    floor: 400,
    squad: "Prime-Time All-Stars",
    worlds: ["NBA", "NFL", "Soccer", "F1", "Baseball", "Celebrities"],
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
    arena = raw.arena;
  const rating = integer(arena?.rating, MAX_ARENA_RATING);
  const best = Math.max(rating, integer(arena?.best, MAX_ARENA_RATING));
  const matches = integer(arena?.matches);
  const milestones = (1 << (ARENA_TIERS.indexOf(arenaTier(best)) + 1)) - 1;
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
        arena.daily <= utcDay(now)
          ? arena.daily
          : "",
      milestones:
        integer(arena?.milestones, (1 << ARENA_TIERS.length) - 1) & milestones,
    },
  };
}

export function towerFloor(floor) {
  const theme = themes[Math.floor((floor - 1) / 5) % themes.length];
  const pool = WAVE4_ENEMIES.filter((e) => e.theme === theme && !e.boss);
  const boss =
    floor % 5 === 0
      ? WAVE4_ENEMIES.find((e) => e.theme === theme && e.boss)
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
    scale: 0.42 + (floor - 1) * 0.055 + Math.sqrt(floor - 1) * 0.02,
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
  const pool = WAVE4_HEROES.filter((h) => tier.worlds.includes(h.universe));
  const offset = (arena.matches % pool.length) * 3;
  const tank = pool.find((h) => h.role === "Tank");
  const lineup = pool.filter((h) => h !== tank);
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
    scale: tier.scale * (1 + Math.min(arena.rating - tier.floor, 200) / 500),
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
