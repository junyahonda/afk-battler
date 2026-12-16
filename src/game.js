import { EXPANSION, ENEMIES, RELICS } from "./roster.js";
import { MULTIVERSE, CHAPTERS, combatEffect } from "./multiverse.js";
import { WAVE3_HEROES, WAVE3_CHAPTERS } from "./wave3.js";
import { WAVE4_HEROES } from "./wave4.js";
import { WAVE5_HEROES } from "./wave5.js";
import { GEAR_SLOTS, gearById, starterGear, gearStats, equippedSets } from "./gear.js";
import { cleanBounties, isDispatched } from "./bounties.js";
import { arenaOpponent, cleanModes, freshModes, guildAttemptsLeft, guildEncounter, towerFloor } from "./modes.js";
import { MAX_SIG_RELIC, sigRelicBonus } from "./relics.js";
import { balanceHero, combatPower, scaleEnemyPower } from "./balance.js";
export { ENEMIES, RELICS };
const LEGACY_SAVE_KEY = "everdawn-save-v1";
export const SAVE_KEY = "everdawn-save-v5";
export function loadSave(storage, now = Date.now()) {
  return cleanSave(
    JSON.parse(
      storage.getItem(SAVE_KEY) ??
        storage.getItem("everdawn-save-v4") ??
        storage.getItem("everdawn-save-v3") ??
        storage.getItem(LEGACY_SAVE_KEY),
    ),
    now,
  );
}
export const ELEMENTS = {
  Grove: "#78c991",
  Flame: "#ef956f",
  Tide: "#81cfe2",
  Void: "#b59be8",
  Light: "#ead395",
};
export const HEROES = [
  {
    id: "aurel",
    name: "Dawnwarden",
    title: "Keeper of First Light",
    role: "Tank",
    element: "Light",
    rarity: "Epic",
    hp: 1550,
    atk: 108,
    skill: "Daybreak",
    desc: "Raises a radiant shield and strikes the front line.",
    color: "#d9bb72",
    hair: "#e6cc87",
    art: 0,
  },
  {
    id: "lyra",
    name: "Wildwood Archer",
    title: "Whisper of the Wild",
    role: "Ranger",
    element: "Grove",
    rarity: "Epic",
    hp: 920,
    atk: 156,
    skill: "Thornfall",
    desc: "A rain of enchanted arrows strikes every enemy.",
    color: "#75bd81",
    hair: "#b96440",
    art: 1,
  },
  {
    id: "mira",
    name: "Winter Star",
    title: "Glacial Spellweaver",
    role: "Mage",
    element: "Tide",
    rarity: "Rare",
    hp: 840,
    atk: 172,
    skill: "Glacial Nova",
    desc: "Freezes the battlefield in a burst of frost damage.",
    color: "#83cadf",
    hair: "#dceffa",
    art: 2,
  },
  {
    id: "kael",
    name: "Cinderfoot",
    title: "Emberblade Scout",
    role: "Assassin",
    element: "Flame",
    rarity: "Rare",
    hp: 890,
    atk: 168,
    skill: "Ember Rush",
    desc: "Dashes behind the enemy with the lowest health.",
    color: "#e68a62",
    hair: "#a34336",
    art: 3,
  },
  {
    id: "flora",
    name: "Bloomkeeper",
    title: "Healer of the Glade",
    role: "Support",
    element: "Grove",
    rarity: "Epic",
    hp: 1020,
    atk: 94,
    skill: "Verdant Grace",
    desc: "Restores health to every living ally.",
    color: "#8bd3a8",
    hair: "#39735e",
    art: 4,
  },
  {
    id: "nyx",
    name: "Veil Sorceress",
    title: "Beyond the Veil",
    role: "Mage",
    element: "Void",
    rarity: "Legendary",
    hp: 1060,
    atk: 208,
    skill: "Event Horizon",
    desc: "Unleashes a devastating void storm on all foes.",
    color: "#b09add",
    hair: "#ded5ed",
    art: 5,
  },
  {
    id: "sol",
    name: "Ashen Knight",
    title: "The Ashen Oath",
    role: "Tank",
    element: "Flame",
    rarity: "Legendary",
    hp: 1870,
    atk: 132,
    skill: "Solar Verdict",
    desc: "Shields herself and scorches the enemy front line.",
    color: "#e9ab62",
    hair: "#cb6041",
    art: 6,
  },
  {
    id: "vex",
    name: "Stormchaser",
    title: "Blade of the Rift",
    role: "Assassin",
    element: "Void",
    rarity: "Epic",
    hp: 970,
    atk: 184,
    skill: "Thunderstep",
    desc: "A lightning-fast strike seeks the weakest foe.",
    color: "#aa90e6",
    hair: "#715393",
    art: 7,
  },
  {
    id: "oak",
    name: "Mountain Guardian",
    title: "Heart of the Mountain",
    role: "Tank",
    element: "Grove",
    rarity: "Rare",
    hp: 1620,
    atk: 90,
    skill: "Earthshatter",
    desc: "Slams the earth and gains a stone shield.",
    color: "#92b17a",
    hair: "#57483b",
    art: 8,
  },
  {
    id: "lune",
    name: "Moon Oracle",
    title: "Seer by Moonlight",
    role: "Support",
    element: "Light",
    rarity: "Legendary",
    hp: 1220,
    atk: 118,
    skill: "Moonlit Promise",
    desc: "Moonlight restores a large amount of ally health.",
    color: "#d7c5ed",
    hair: "#b7a2d6",
    art: 9,
  },
  {
    id: "taro",
    name: "Tidewalker",
    title: "Archer of the Shallows",
    role: "Ranger",
    element: "Tide",
    rarity: "Rare",
    hp: 960,
    atk: 149,
    skill: "Tidal Volley",
    desc: "A sweeping volley washes over the enemy squad.",
    color: "#6dbcc6",
    hair: "#3c868b",
    art: 10,
  },
  {
    id: "shade",
    name: "Silent Thorn",
    title: "Stalker of the Briars",
    role: "Assassin",
    element: "Grove",
    rarity: "Epic",
    hp: 940,
    atk: 179,
    skill: "Nightbloom",
    desc: "Emerges from shadow to finish the weakest enemy.",
    color: "#91b5ab",
    hair: "#e1e5dc",
    art: 11,
  },
  ...EXPANSION,
  ...MULTIVERSE,
  ...WAVE3_HEROES,
  ...WAVE4_HEROES,
  ...WAVE5_HEROES,
].map((h, i) => ({
  ...balanceHero(h),
  universe: h.universe || (i < 12 ? "Everdawn" : "Rift Classics"),
  basic: h.basic || `${h.element} strike`,
  effect: combatEffect(h),
}));
export const UNIVERSES = [...new Set(HEROES.map((h) => h.universe))];
const heroesById = new Map(HEROES.map((h) => [h.id, h]));
export const heroById = (id) => heroesById.get(id);
export const fmt = (n) =>
  n >= 1000000
    ? (n / 1000000).toFixed(1) + "m"
    : n >= 10000
      ? (n / 1000).toFixed(1) + "k"
      : Math.floor(n).toLocaleString();
export function freshSave(now = Date.now()) {
  return {
    version: 5,
    ...freshModes(),
    gold: 18000,
    gems: 5400,
    essence: 1600,
    dust: 100,
    scrolls: 5,
    emblems: 20,
    arenaTokens: 20,
    forgeTokens: 40,
    starStones: 0,
    bountySeals: 0,
    guildCoins: 0,
    bounties: {},
    gear: starterGear(),
    gearSerial: 0,
    relics: { dawnblade: 1, bloomheart: 1 },
    stage: 1,
    cleared: 0,
    pity: 0,
    pulls: 0,
    squad: ["aurel", "lyra", "mira", "kael", "flora"],
    heroes: Object.fromEntries(
      HEROES.slice(0, 5).map((h) => [h.id, { level: 1, stars: 1, copies: 0 }]),
    ),
    lastSeen: now,
    lastClaim: now,
    lastDaily: "",
    autoAdvance: true,
    autoUlt: true,
    speed: 1,
    sound: true,
    haptics: true,
  };
}
export function cleanSave(raw, now = Date.now()) {
  if (
    !raw ||
    ![1, 2, 3, 4, 5].includes(raw.version) ||
    !raw.heroes ||
    typeof raw.heroes !== "object" ||
    Array.isArray(raw.heroes)
  )
    throw Error("Not an Everdawn save");
  const s = freshSave(now),
    num = (v, d, max = 1e12) =>
      Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : d;
  for (const k of ["gold", "gems", "essence", "cleared", "pity", "pulls"])
    s[k] = num(raw[k], s[k], k === "pity" ? 49 : k === "cleared" ? 9999 : 1e12);
  s.stage = s.cleared + 1;
  s.dust = num(raw.dust, 100);
  for (const k of ["scrolls", "emblems", "arenaTokens", "forgeTokens", "starStones", "bountySeals", "guildCoins"])
    s[k] = num(raw[k], s[k]);
  s.gear = [];
  const gearIds = new Set();
  for (const item of Array.isArray(raw.gear)
    ? raw.gear.slice(0, 200)
    : raw.version === 1
      ? starterGear()
      : []) {
    if (
      !item ||
      !gearById(item.base) ||
      typeof item.uid !== "string" ||
      !/^[a-z0-9-]{1,48}$/.test(item.uid) ||
      (/^forged-\d+$/.test(item.uid) &&
        !Number.isSafeInteger(Number(item.uid.slice(7)))) ||
      gearIds.has(item.uid)
    )
      continue;
    gearIds.add(item.uid);
    s.gear.push({
      uid: item.uid,
      base: item.base,
      level: num(item.level, 0, 10),
    });
  }
  s.gearSerial = Math.max(
    num(raw.gearSerial, 0),
    ...s.gear.map((g) => Number(/^forged-(\d+)$/.exec(g.uid)?.[1]) || 0),
  );
  s.relics = {};
  for (const r of RELICS)
    if (raw.relics?.[r.id])
      s.relics[r.id] = Math.max(1, num(raw.relics[r.id], 1, 10));
  if (!Object.keys(s.relics).length) s.relics = { dawnblade: 1, bloomheart: 1 };
  for (const h of HEROES)
    if (raw.heroes[h.id]) {
      const v = raw.heroes[h.id];
      const entry = {
        level: Math.max(1, num(v.level, 1, 200)),
        stars: Math.max(1, num(v.stars, 1, 5)),
        copies: num(v.copies, 0, 1e6),
      };
      if (Number.isInteger(v.sigRelic) && v.sigRelic >= 0) {
        entry.sigRelic = Math.min(MAX_SIG_RELIC, v.sigRelic);
      }
      s.heroes[h.id] = entry;
    }
  const equipped = new Set();
  const equippedGear = new Set();
  for (const h of HEROES) {
    const o = s.heroes[h.id],
      rid = raw.heroes[h.id]?.relic;
    if (o && typeof rid === "string" && Object.hasOwn(s.relics, rid) && !equipped.has(rid)) {
      o.relic = rid;
      o.relicLevel = s.relics[rid];
      equipped.add(rid);
    }
    if (o) {
      o.equipment = {};
      for (const slot of GEAR_SLOTS) {
        const uid = raw.heroes[h.id]?.equipment?.[slot];
        const item = s.gear.find((g) => g.uid === uid);
        if (
          item &&
          gearById(item.base).slot === slot &&
          !equippedGear.has(uid)
        ) {
          o.equipment[slot] = uid;
          equippedGear.add(uid);
        }
      }
    }
  }
  const assigned = new Set();
  s.squad = (Array.isArray(raw.squad) ? raw.squad.slice(0, 5) : []).map((id) => {
    if (!s.heroes[id] || !heroById(id) || assigned.has(id)) return null;
    assigned.add(id);
    return id;
  });
  trimFormation(s.squad);
  if (!s.squad.length) s.squad = ["aurel"];
  s.bounties = cleanBounties(raw.bounties, s, now);
  if (raw.version >= 4) Object.assign(s, cleanModes(raw, s, now));
  for (const k of ["lastSeen", "lastClaim"])
    s[k] = Math.min(now, num(raw[k], now, Number.MAX_SAFE_INTEGER));
  s.lastDaily = typeof raw.lastDaily === "string" ? raw.lastDaily : "";
  for (const k of ["autoAdvance", "autoUlt", "sound", "haptics"])
    s[k] = typeof raw[k] === "boolean" ? raw[k] : s[k];
  s.speed = [1, 2, 3, 4].includes(raw.speed) ? raw.speed : 1;
  return s;
}
export function sameProgress(a, b) {
  const fingerprint = (s) => {
    const { lastSeen, sound, haptics, ...progress } = cleanSave(s);
    return JSON.stringify(progress);
  };
  return fingerprint(a) === fingerprint(b);
}
export function stats(h, owned = { level: 1, stars: 1 }, inventory = []) {
  const mult = (1 + (owned.level - 1) * 0.105) * (1 + (owned.stars - 1) * 0.28),
    r = RELICS.find((r) => r.id === owned.relic),
    rank = 1 + ((owned.relicLevel || 1) - 1) * 0.2;
  const gear = Object.values(owned.equipment || {}).reduce(
    (sum, uid) => {
      const bonus = gearStats(inventory.find((g) => g.uid === uid));
      return { hp: sum.hp + bonus.hp, atk: sum.atk + bonus.atk };
    },
    { hp: 0, atk: 0 },
  );
  const setBonus = { hp: 0, atk: 0 };
  for (const { pieces, two, four } of equippedSets(owned.equipment, inventory)) {
    for (const [threshold, bonus] of [[2, two], [4, four]]) {
      if (pieces < threshold) continue;
      setBonus.hp += bonus.hp || 0;
      setBonus.atk += bonus.atk || 0;
    }
  }
  const sig = sigRelicBonus(owned.sigRelic);
  return {
    hp: Math.round((Math.round(h.hp * mult * (1 + (r?.hp || 0) * rank)) + gear.hp) * (1 + setBonus.hp) * (1 + sig.hp)),
    atk: Math.round((Math.round(h.atk * mult * (1 + (r?.atk || 0) * rank)) + gear.atk) * (1 + setBonus.atk) * (1 + sig.atk)),
  };
}
export function equipRelic(s, id, rid) {
  if (!s.heroes[id] || (rid && !s.relics[rid])) return s;
  const heroes = structuredClone(s.heroes);
  for (const o of Object.values(heroes))
    if (o.relic === rid) {
      delete o.relic;
      delete o.relicLevel;
    }
  heroes[id].relic = rid || null;
  heroes[id].relicLevel = s.relics[rid] || 1;
  return { ...s, heroes };
}
export function forgeRelic(s, rid) {
  const rank = s.relics[rid];
  if (!rank || rank >= 10 || s.dust < rank * 25 || s.gold < rank * 300)
    return s;
  const heroes = structuredClone(s.heroes);
  for (const o of Object.values(heroes))
    if (o.relic === rid) o.relicLevel = rank + 1;
  return {
    ...s,
    dust: s.dust - rank * 25,
    gold: s.gold - rank * 300,
    relics: { ...s.relics, [rid]: rank + 1 },
    heroes,
  };
}
function trimFormation(squad) {
  while (squad.length && !squad[squad.length - 1]) squad.pop();
}
export function setFormationSlot(s, slot, id = null) {
  if (!Number.isInteger(slot) || slot < 0 || slot >= 5) return s;
  if (id && (!Object.hasOwn(s.heroes, id) || isDispatched(s, id))) return s;
  const squad = Array.from(
    { length: Math.max(s.squad.length, slot + 1) },
    (_, i) => s.squad[i] ?? null,
  );
  if (squad[slot] === id) return s;
  const previous = id ? squad.indexOf(id) : -1;
  if (previous !== -1) squad[previous] = squad[slot];
  squad[slot] = id;
  trimFormation(squad);
  return squad.length ? { ...s, squad } : s;
}
const BOND_ATTACK_BONUS = 0.15;
const activeBond = (s) => synergy(s).find(([, count]) => count >= 3)?.[0];

export function autoEquipBest(s, id) {
  const h = heroById(id), o = s.heroes[id];
  if (!h || !o) return s;
  const unavailable = new Set(Object.entries(s.heroes)
    .filter(([hero]) => hero !== id)
    .flatMap(([, owned]) => Object.values(owned.equipment || {})));
  const bestByBase = new Map();
  for (const item of s.gear) {
    if (unavailable.has(item.uid)) continue;
    if (!bestByBase.has(item.base) || item.level > bestByBase.get(item.base).level) {
      bestByBase.set(item.base, item);
    }
  }
  const items = [...bestByBase.values()];
  const choices = GEAR_SLOTS.map((slot) => items.filter((item) => gearById(item.base).slot === slot));
  const attackBonus = s.squad.includes(id) && activeBond(s) ? BOND_ATTACK_BONUS : 0;
  let best;
  const evaluate = (equipment, inventory) => {
    const { hp, atk } = stats(h, { ...o, equipment }, inventory);
    return combatPower(hp, atk + atk * attackBonus);
  };
  let score = evaluate(o.equipment, s.gear);
  const equipment = {};
  function search(index) {
    if (index === GEAR_SLOTS.length) {
      const next = evaluate(equipment, items);
      if (next > score) {
        score = next;
        best = { ...equipment };
      }
      return;
    }
    const slot = GEAR_SLOTS[index];
    if (!choices[index].length) search(index + 1);
    for (const item of choices[index]) {
      equipment[slot] = item.uid;
      search(index + 1);
    }
  }
  search(0);
  return best ? { ...s, heroes: { ...s.heroes, [id]: { ...o, equipment: best } } } : s;
}

export function squadPowerBreakdown(s) {
  let hp = 0, atk = 0;
  for (const id of s.squad) {
    if (!id) continue;
    const st = stats(heroById(id), s.heroes[id], s.gear);
    hp += st.hp;
    atk += st.atk;
  }
  const bond = activeBond(s);
  const bonusAttack = bond ? atk * BOND_ATTACK_BONUS : 0;
  return { hp, atk, bond, bonusAttack, total: Math.round(combatPower(hp, atk + bonusAttack)) };
}
export function squadPower(s) {
  return squadPowerBreakdown(s).total;
}
export function synergy(s) {
  const counts = {};
  s.squad.forEach((id) => {
    if (!id) return;
    const e = heroById(id).element;
    counts[e] = (counts[e] || 0) + 1;
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}
export function levelCost(o) {
  return {
    gold: Math.floor(180 * 1.16 ** (o.level - 1)),
    essence: Math.floor(25 * 1.12 ** (o.level - 1)),
  };
}
export function levelUp(s, id) {
  const o = s.heroes[id];
  if (!o || o.level >= 200) return s;
  const c = levelCost(o);
  if (s.gold < c.gold || s.essence < c.essence) return s;
  return {
    ...s,
    gold: s.gold - c.gold,
    essence: s.essence - c.essence,
    heroes: { ...s.heroes, [id]: { ...o, level: o.level + 1 } },
  };
}
export const MOONSTONE_TOP_UP = 3000;
export function topUpMoonstones(s, amount = MOONSTONE_TOP_UP) {
  if (!Number.isFinite(amount) || amount <= 0) return s;
  return { ...s, gems: s.gems + Math.floor(amount) };
}
export function heroPower(s, id) {
  const h = heroById(id), o = s.heroes[id];
  if (!h || !o) return 0;
  const { hp, atk } = stats(h, o, s.gear);
  return combatPower(hp, atk);
}
export function strongestHeroes(s, count = 5, available = () => true) {
  const power = new Map(
    Object.keys(s.heroes)
      .filter((id) => heroById(id) && available(id))
      .map((id) => [id, heroPower(s, id)]),
  );
  return [...power.keys()]
    .sort((a, b) => power.get(b) - power.get(a) || a.localeCompare(b))
    .slice(0, count);
}
export function autoFormTeam(s) {
  const picks = strongestHeroes(s, 5, (id) => !isDispatched(s, id));
  if (!picks.length) return s;
  const front = picks.filter((id) => heroById(id).role === "Tank").slice(0, 2);
  const squad = [...front, ...picks.filter((id) => !front.includes(id))];
  return squad.join() === s.squad.join() ? s : { ...s, squad };
}
export function levelUpStrongest(s, count = 5) {
  const targets = strongestHeroes(s, count);
  let next = s, levels = 0;
  for (;;) {
    const id = targets
      .filter((t) => levelUp(next, t) !== next)
      .sort((a, b) => next.heroes[a].level - next.heroes[b].level)[0];
    if (!id) break;
    next = levelUp(next, id);
    levels++;
  }
  return { save: next, levels };
}
export function ascend(s, id) {
  const o = s.heroes[id];
  if (!o || o.stars >= 5 || o.copies < o.stars) return s;
  return {
    ...s,
    heroes: {
      ...s.heroes,
      [id]: { ...o, stars: o.stars + 1, copies: o.copies - o.stars },
    },
  };
}
export function summon(
  s,
  count,
  rng = Math.random,
  payment = "gems",
  universe = null,
) {
  const cost = count === 10 ? 2700 : 300;
  if (
    ![1, 10].includes(count) ||
    !["gems", "scrolls", "emblems"].includes(payment)
  )
    return null;
  const amount =
    payment === "gems" ? cost : payment === "scrolls" ? count : 20 * count;
  if (
    s[payment] < amount ||
    (payment === "emblems" && !UNIVERSES.includes(universe))
  )
    return null;
  let next = {
      ...s,
      [payment]: s[payment] - amount,
      heroes: structuredClone(s.heroes),
    },
    results = [];
  for (let i = 0; i < count; i++) {
    const roll = rng();
    let rarity =
      next.pity >= 49
        ? "Legendary"
        : roll < 0.04
          ? "Legendary"
          : roll < 0.28
            ? "Epic"
            : "Rare";
    let pool = HEROES.filter(
      (h) =>
        h.rarity === rarity &&
        (payment !== "emblems" || h.universe === universe),
    );
    // Every selectable universe has all rarity tiers; keep imports/future casts safe.
    if (!pool.length) pool = HEROES.filter((h) => h.universe === universe);
    const h = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
    const duplicate = !!next.heroes[h.id];
    if (duplicate) next.heroes[h.id].copies++;
    else next.heroes[h.id] = { level: 1, stars: 1, copies: 0 };
    next.pity = h.rarity === "Legendary" ? 0 : next.pity + 1;
    next.pulls++;
    results.push({ ...h, duplicate });
  }
  return { save: next, results };
}
export const CAMPAIGN_STAGES = (CHAPTERS.length + WAVE3_CHAPTERS.length) * 10;
const chapterBosses = ENEMIES.filter((e) => e.boss && !e.theme);
export function stageInfo(stage) {
  const complete = stage > CAMPAIGN_STAGES;
  stage = Math.min(stage, CAMPAIGN_STAGES);
  const chapter = Math.floor((stage - 1) / 10) + 1,
    node = ((stage - 1) % 10) + 1;
  const wave = WAVE3_CHAPTERS[chapter - CHAPTERS.length - 1];
  const boss = wave ? chapterBosses.find((e) => e.id === wave.boss) : chapterBosses[chapter - 1];
  return {
    chapter,
    node,
    clearedNodes: complete ? 10 : node - 1,
    label: `${chapter}-${node}`,
    boss: node === 10,
    region: wave?.region || CHAPTERS[chapter - 1],
    mechanic: node === 10 ? boss.desc : undefined,
    name:
      node === 10
        ? boss.name
        : wave
          ? wave.nodes[node - 1]
          : chapter > 4
          ? [
              "Welcome to the Crossover",
              "The Sidequest Queue",
              "Unexpected Cameos",
              "Patchwork Pass",
              "The Loot District",
              "Overtime Outpost",
              "The Loading Gate",
              "Final Form Avenue",
              "Boss Lobby",
            ][node - 1]
          : [
              "Whispering Wood",
              "Mosslight Path",
              "Ancient Crossing",
              "The Overgrown Gate",
              "Sunken Ruins",
              "Fernwood Hollow",
              "Watchers’ Grove",
              "The Silent Arch",
              "Sanctum Approach",
            ][node - 1],
  };
}
export function rewards(stage) {
  return {
    gold: 180 + stage * 42,
    essence: 30 + stage * 7,
    gems: stage % 10 === 0 ? 300 : 60,
    forgeTokens: stage % 10 === 0 ? 15 : 2,
    arenaTokens: stage % 10 === 0 ? 10 : 0,
    emblems: stage % 10 === 0 ? 5 : 1,
    scrolls: stage % 10 === 0 ? 2 : 0,
    starStones: stage > CHAPTERS.length * 10 && stage % 10 === 0 ? 10 : 0,
  };
}
export function victory(s, stage) {
  if (stage !== s.stage || stage > CAMPAIGN_STAGES) return s;
  const r = rewards(stage),
    relics = { ...s.relics };
  let dust = s.dust || 0;
  if (stage % 3 === 0) {
    const relic = RELICS[(stage / 3 - 1) % RELICS.length];
    if (relics[relic.id]) dust += 40;
    else relics[relic.id] = 1;
  }
  dust += stage % 10 === 0 ? 60 : 5;
  return {
    ...s,
    gold: s.gold + r.gold,
    essence: s.essence + r.essence,
    gems: s.gems + r.gems,
    forgeTokens: s.forgeTokens + r.forgeTokens,
    arenaTokens: s.arenaTokens + r.arenaTokens,
    emblems: s.emblems + r.emblems,
    scrolls: s.scrolls + r.scrolls,
    starStones: s.starStones + r.starStones,
    relics,
    dust,
    cleared: stage,
    stage: stage + 1,
  };
}
export function loot(s, now = Date.now()) {
  const seconds = Math.min(43200, Math.max(0, (now - s.lastClaim) / 1000));
  return {
    seconds,
    gold: Math.floor(seconds * (0.35 + s.cleared * 0.045)),
    essence: Math.floor(seconds * (0.055 + s.cleared * 0.008)),
    gems: Math.floor(seconds / 900),
    forgeTokens: Math.floor(seconds / 1800),
  };
}
export function claimLoot(s, now = Date.now()) {
  const r = loot(s, now);
  if (!(r.gold || r.essence || r.gems || r.forgeTokens)) return s;
  return {
    ...s,
    gold: s.gold + r.gold,
    essence: s.essence + r.essence,
    gems: s.gems + r.gems,
    forgeTokens: s.forgeTokens + r.forgeTokens,
    lastClaim: now,
  };
}
export function enemyPower(stage) {
  return Math.round(1350 * stageScale(stage) * (stage % 10 === 0 ? 1.15 : 1));
}
function stageScale(stage) {
  const steps = Math.max(0, stage - 1);
  const growth = [1.115, 1.095, 1.075, 1.05, 1.03];
  return growth.reduce((scale, rate, chapter) =>
    scale * rate ** Math.max(0, Math.min(10, steps - chapter * 10)), 1
  ) * 1.015 ** Math.max(0, steps - 50);
}
export function offline(s, now = Date.now()) {
  const seconds = Math.min(43200, Math.max(0, (now - s.lastSeen) / 1000));
  let next = { ...s, lastSeen: now },
    stages = 0;
  const attempts = Math.min(40, Math.floor(seconds / 90));
  if (s.autoAdvance && s.cleared > 0)
    for (let i = 0; i < attempts; i++) {
      if (next.stage > CAMPAIGN_STAGES || squadPower(next) < enemyPower(next.stage) * 1.3) break;
      next = victory(next, next.stage);
      stages++;
    }
  return { save: next, seconds, stages };
}
export function daily(s, now = Date.now()) {
  const date = new Date(now).toISOString().slice(0, 10);
  return s.lastDaily === date
    ? s
    : {
        ...s,
        lastDaily: date,
        gems: s.gems + 400,
        gold: s.gold + 1000,
        scrolls: s.scrolls + 2,
        emblems: s.emblems + 5,
        forgeTokens: s.forgeTokens + 10,
      };
}
export function makeBattle(s, mode = "campaign", defend = false, bossId = null) {
  if (mode === "campaign" && s.stage > CAMPAIGN_STAGES) return null;
  const squad = mode === "arena" && defend
    ? s.arena.defense.map((id) => id && !isDispatched(s, id) ? id : null)
    : s.squad;
  const bonus = activeBond({ ...s, squad }) ? 1 + BOND_ATTACK_BONUS : 1;
  const allies = squad.map((id, i) => {
    if (!id) return null;
    const h = heroById(id),
      owned = s.heroes[id],
      st = stats(h, owned, s.gear),
      sigLevel = owned?.sigRelic ?? null,
      sig = sigRelicBonus(sigLevel);
    return {
      ...h,
      ...st,
      atk: st.atk * bonus,
      maxHp: st.hp,
      sigRelic: sigLevel,
      energy: Math.min(100, 20 + i * 9 + sig.startEnergy),
      shield: 0,
      side: "ally",
      slot: i,
      cooldown: 0.5 + i * 0.15,
      pose: "idle",
    };
  }).filter(Boolean);
  if (!allies.length) return null;
  let encounter, state;
  if (mode === "tower") {
    const floor = s.tower.best + 1;
    encounter = towerFloor(floor);
    state = { mode, floor, name: encounter.name, boss: Boolean(encounter.boss) };
  } else if (mode === "arena") {
    encounter = arenaOpponent(s.arena);
    state = { mode, name: encounter.name, tier: encounter.tier.name,
      match: s.arena.matches, rating: s.arena.rating, defend };
  } else if (mode === "guild") {
    encounter = guildEncounter(bossId);
    state = {
      mode: "guild",
      bossId: encounter.boss.id,
      name: encounter.name,
      boss: true,
      runId: s.guild.runs,
      damageDealt: 0,
      rewardedAttempt: guildAttemptsLeft(s.guild) > 0,
    };
  } else {
    encounter = campaignEncounter(s.stage);
    state = { mode: "campaign", stage: s.stage };
  }
  const enemies = encounter.enemies.map((h, i) => {
    const big = Boolean(h.boss);
    const hp = h.guildBoss
      ? h.hp
      : Math.round(h.hp * (big ? (state.floor % 10 === 0 ? 3.7 : 3.4) : 0.78));
    const atk = h.guildBoss
      ? h.atk
      : h.atk * (big ? 1.25 : 0.65);
    return {
      ...h,
      id: "enemy-" + i,
      enemyId: h.id,
      hp,
      maxHp: hp,
      atk,
      energy: i * 9,
      shield: 0,
      side: "enemy",
      slot: i,
      cooldown: 1 + i * 0.16,
      pose: "idle",
      boss: big,
    };
  });
  const targetPower = mode === "campaign" ? enemyPower(s.stage)
    : mode === "tower" || mode === "arena" ? encounter.targetPower : null;
  return { ...state, units: [...allies, ...(targetPower ? scaleEnemyPower(enemies, targetPower) : enemies)], elapsed: 0, events: [], serial: 0, result: null };
}
function campaignEncounter(stage) {
  const boss = stage % 10 === 0,
    chapter = Math.floor((stage - 1) / 10) + 1,
    wave = WAVE3_CHAPTERS[chapter - CHAPTERS.length - 1],
    regional = wave && ENEMIES.filter((e) => e.chapter === chapter && !e.boss),
    legacyEnemies = ENEMIES.filter((e) => !e.boss && !e.chapter && !e.theme);
  const pool = regional || legacyEnemies.slice(chapter <= 4 ? 0 : 20);
  return {
    enemies: Array.from({ length: boss ? 3 : 5 }, (_, i) =>
      boss && i === 0
        ? wave ? chapterBosses.find((e) => e.id === wave.boss) : chapterBosses[chapter - 1]
        : pool[((stage - 1) * 3 + i) % pool.length],
    ),
  };
}
export function tickBattle(
  b,
  dt,
  auto = true,
  rng = Math.random,
  manual = null,
) {
  if (b.result) return b;
  const n = {
    ...b,
    elapsed: b.elapsed + dt,
    units: b.units.map((u) => ({
      ...u,
      pose: (u.poseUntil || 0) > b.elapsed + dt ? u.pose : "idle",
      cooldown: u.cooldown - dt,
    })),
    events: b.events.filter((e) => e.until > b.elapsed + dt),
  };
  const emit = (type, unit, value, color, ultimate = false) =>
    n.events.push({
      id: ++n.serial,
      type,
      unit: unit.id,
      value,
      color,
      ultimate,
      until: n.elapsed + 1.1,
    });
  const effect = (source, target, ultimate, technique = false, crit = false) =>
    n.events.push({
      id: ++n.serial,
      type: "fx",
      source: source.id,
      unit: target.id,
      ultimate,
      technique,
      crit,
      until: n.elapsed + 0.65,
    });
  const charge = (u, amount) => {
    if (u.boss && u.energy < 100 && u.energy + amount >= 100) {
      u.castAt = n.elapsed + 0.8;
    }
    u.energy = Math.min(100, u.energy + amount);
  };
  const shield = (u, amount, color) => {
    u.shield += amount;
    if (Math.round(amount) > 0) emit("shield", u, "◇ +" + Math.round(amount), color);
  };
  const heal = (u, amount) => {
    const restored = Math.min(amount, u.maxHp - u.hp);
    u.hp += restored;
    if (Math.round(restored) > 0) emit("heal", u, "+" + Math.round(restored), "#a5f7bc");
  };
  for (const u of n.units) {
    if (u.hp <= 0) continue;
    if (u.stunned > 0) {
      u.stunned -= dt;
      continue;
    }
    if (u.dot > 0) {
      u.dot -= dt;
      const dotDmg = u.guildBoss
        ? Math.min(Math.max(0, u.hp - 1), Math.round(u.atk * 1.4 * dt))
        : u.maxHp * 0.012 * dt;
      u.hp = Math.max(1, u.hp - dotDmg);
      if (n.mode === "guild" && u.guildBoss && dotDmg > 0) {
        n.damageDealt = (n.damageDealt || 0) + Math.round(dotDmg);
      }
    }
    const foes = n.units.filter((v) => v.side !== u.side && v.hp > 0),
      friends = n.units.filter((v) => v.side === u.side && v.hp > 0);
    if (!foes.length) break;
    const ult =
      u.energy >= 100 && (u.side === "enemy" || auto || manual === u.id);
    if (ult && u.castAt > n.elapsed + 1e-8) continue;
    if (u.cooldown > 0 && !ult) continue;
    const technique = !ult && u.technique &&
      ((u.attacks = (u.attacks || 0) + 1) % (u.cadence || 3) === 0);
    const sig = u.side === "ally" ? sigRelicBonus(u.sigRelic) : sigRelicBonus(null);
    u.cooldown = u.role === "Assassin" ? 1.05 : 1.5;
    u.pose = ult ? "ultimate" : "attack";
    u.poseUntil = n.elapsed + (ult ? 0.65 : 0.4);
    if (ult) {
      emit("skill", u, u.skill, u.color, true);
      u.energy = sig.ultRefund;
      u.castAt = null;
      if (sig.ultShield > 0) {
        shield(u, u.maxHp * sig.ultShield, "#f5d78c");
        emit("status", u, "SIG AEGIS", "#f5d78c");
      }
    } else {
      charge(u, 19);
      if (technique) emit("skill", u, u.technique, u.color);
    }
    let singled;
    if (ult && u.mechanic === "rerun") {
      const weakest = friends.reduce((a, v) => v.hp / v.maxHp < a.hp / a.maxHp ? v : a);
      for (const t of friends) {
        const capacity = t.guildBoss ? t.atk * 12 : t.maxHp * 0.2;
        shield(t, Math.max(0, capacity - t.shield), "#a6e1ff");
        emit("status", t, "RERUN SHIELD", u.color);
        effect(u, t, true);
      }
      heal(weakest, weakest.guildBoss ? weakest.atk * 16 : weakest.maxHp * 0.25);
      continue;
    }
    if (ult && u.mechanic === "lag") {
      for (const t of foes) {
        t.energy = Math.max(0, t.energy - 25);
        t.cooldown += 1.5;
        emit("status", t, "LAG", u.color);
        effect(u, t, true);
      }
      continue;
    }
    if (ult && u.mechanic === "steal") {
      singled = foes.reduce((a, v) => v.energy > a.energy ? v : a);
      u.energy = Math.min(35, singled.energy);
      singled.energy -= u.energy;
      emit("status", singled, "STOLEN CHARGE", u.color);
    }
    if (ult && u.role === "Support") {
      for (const t of friends) {
        heal(t, Math.round(u.atk * (u.ultimatePower || 4.2) * sig.skillMult));
        if (u.ultimatePower && t !== u)
          charge(t, u.recharge || 6);
        effect(u, t, true);
      }
      continue;
    }
    if (ult && u.role === "Tank") {
      shield(u, u.guildBoss ? u.atk * 12 : u.maxHp * ((u.shieldPercent || 35) / 100), "#a6e1ff");
      effect(u, u, true);
    }
    const targets =
      singled ? [singled] : ult && ["Mage", "Ranger"].includes(u.role)
        ? foes
        : [
            u.role === "Assassin"
              ? foes.reduce((a, v) => (v.hp < a.hp ? v : a))
              : foes.find((v) => v.role === "Tank") || foes[0],
          ];
    for (const t of targets) {
      const baseCrit =
        u.signature === "focus" && (!u.technique || technique || ult) ? 0.3 : 0.2;
      const crit = rng() < Math.min(0.95, baseCrit + sig.critBonus);
      const meteor = ult && u.mechanic === "meteor";
      const rawAttack = meteor ? (t.slot < 2 ? 3 : 1.5) : ult ? (u.ultimatePower || 2.75) : technique ? u.techniquePower : 1;
      const attack = rawAttack * (ult || technique ? sig.skillMult : 1);
      const guildScale = u.guildBoss ? 1 + n.elapsed / 120 : 1;
      let dmg = Math.round(
        u.atk * guildScale * attack * (crit ? 1.65 : 1) * (0.9 + rng() * 0.2),
      );
      const absorb = meteor ? 0 : Math.min(t.shield, dmg);
      t.shield -= absorb;
      dmg -= absorb;
      dmg = Math.min(t.hp, dmg);
      t.hp -= dmg;
      if (n.mode === "guild" && t.guildBoss && u.side === "ally") {
        n.damageDealt = (n.damageDealt || 0) + dmg + absorb;
      }
      charge(t, 8);
      t.pose = "hit";
      t.poseUntil = n.elapsed + 0.28;
      effect(u, t, ult, technique, crit);
      emit(
        crit ? "crit" : ult ? "burst" : "damage",
        t,
        (crit ? "✧ " : "") + dmg,
        ult ? u.color : undefined,
      );
      if (ult || technique) {
        if (["burn", "poison"].includes(u.signature)) {
          t.dot = 5;
          emit(
            "status",
            t,
            u.signature === "burn" ? "BURN" : "POISON",
            u.color,
          );
        }
        if (u.signature === "stun") {
          t.stunned = 1.5;
          emit("status", t, "STUN", u.color);
        }
        if (u.signature === "slow") {
          t.cooldown += 1.3;
          emit("status", t, "SLOW", u.color);
        }
        if (u.signature === "drain") {
          heal(u, dmg * 0.35);
        }
      }
    }
  }
  if (n.mode === "guild") {
    if (
      !n.units.some((u) => u.side === "enemy" && u.hp > 0) ||
      !n.units.some((u) => u.side === "ally" && u.hp > 0) ||
      n.elapsed >= 90 - 1e-8
    )
      n.result = "complete";
  } else if (!n.units.some((u) => u.side === "enemy" && u.hp > 0))
    n.result = "victory";
  else if (
    !n.units.some((u) => u.side === "ally" && u.hp > 0) ||
    n.elapsed >= 90 - 1e-8
  )
    n.result = "defeat";
  return n;
}
