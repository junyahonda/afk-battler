import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  HEROES,
  ENEMIES,
  RELICS,
  SAVE_KEY,
  freshSave,
  cleanSave,
  heroById,
  loadSave,
  sameProgress,
  summon,
  levelUp,
  levelCost,
  ascend,
  stats,
  victory,
  loot,
  claimLoot,
  offline,
  daily,
  makeBattle,
  tickBattle,
  equipRelic,
  forgeRelic,
  synergy,
} from "../src/game.js";
test("405 unique complete heroes, 148 unique enemies and 12 relics", () => {
  assert.equal(HEROES.length, 405);
  assert.equal(new Set(HEROES.map((h) => h.id)).size, 405);
  assert.equal(ENEMIES.length, 148);
  assert.equal(new Set(ENEMIES.map((e) => e.id)).size, 148);
  assert.equal(RELICS.length, 12);
  for (const h of HEROES) {
    assert.ok(h.hp > 0 && h.atk > 0 && h.skill && h.role && h.element);
    assert.ok(Number.isInteger(h.art) || Number.isInteger(h.portraitSeed));
    assert.ok(h.universe && h.effect && h.basic);
  }
});
test("hero and enemy display names are short, unique, and do not reuse retired names", () => {
  const normalize = (name) => name.toLowerCase();
  const retired = readFileSync(new URL("./retired-roster-names.json", import.meta.url), "utf8");
  const retiredNames = new Set(
    JSON.parse(retired).map(normalize),
  );
  const names = new Set();
  for (const { id, name } of [...HEROES, ...ENEMIES]) {
    const key = normalize(name);
    assert.match(name, /^\S+( \S+){0,2}$/, `Expected 1–3 words: ${name} (${id})`);
    assert.ok(!names.has(key), `Duplicate display name: ${name} (${id})`);
    assert.ok(!retiredNames.has(key), `Retired display name: ${name} (${id})`);
    names.add(key);
  }
  assert.equal(heroById("moonwalk").name, "Moonwalker");
});
test("a save with the original hero and guild boss IDs resolves the new names", () => {
  const now = 5000;
  const owned = { level: 25, stars: 3, copies: 4 };
  const progress = {
    version: 5,
    heroes: { plumbo: owned },
    squad: ["plumbo"],
    arena: { defense: ["plumbo"] },
    guild: { best: { "wrizz-warden": 12345 } },
  };
  const storage = new Map([[SAVE_KEY, JSON.stringify(progress)]]);
  const save = loadSave({ getItem: (key) => storage.get(key) ?? null }, now);
  assert.deepEqual(save.squad, progress.squad);
  assert.deepEqual(save.arena.defense, progress.arena.defense);
  assert.deepEqual(save.heroes.plumbo, { ...owned, equipment: {} });
  assert.deepEqual(save.guild.best, progress.guild.best);
  assert.equal(heroById("plumbo").name, "Mushroom Plumber");
  const battle = makeBattle(save, "guild", false, "wrizz-warden");
  assert.equal(battle.bossId, "wrizz-warden");
  assert.equal(battle.name, "Guild Vault Dragon");
  assert.equal(battle.units.find((unit) => unit.enemyId === "wrizz-warden").name, battle.name);
});
test("presence heartbeats do not change progress but currency and recruits do", () => {
  const s = freshSave();
  assert.ok(sameProgress(s, { ...s, lastSeen: s.lastSeen + 1000 }));
  assert.ok(!sameProgress(s, { ...s, gems: s.gems - 300 }));
  const r = summon(s, 1, () => 0.01);
  assert.ok(!sameProgress(s, r.save));
});
test("single and ten pulls charge correctly; duplicates grant copies", () => {
  const s = freshSave();
  const r = summon(s, 10, () => 0.6);
  assert.equal(r.save.gems, s.gems - 2700);
  assert.equal(r.results.length, 10);
  assert.equal(r.save.pulls, 10);
  assert.equal(r.save.pity, 10);
  assert.equal(s.gems, 5400);
  assert.ok(r.results.slice(1).every((h) => h.duplicate));
  assert.equal(summon({ ...s, gems: 299 }, 1), null);
  assert.equal(summon(s, 7), null);
});
test("hard pity occurs on pull 50 and resets even within ten pull", () => {
  const r = summon({ ...freshSave(), pity: 48 }, 10, () => 0.9);
  assert.equal(r.results[0].rarity, "Rare");
  assert.equal(r.results[1].rarity, "Legendary");
  assert.equal(r.save.pity, 8);
  const natural = summon({ ...freshSave(), pity: 20 }, 1, () => 0.01);
  assert.equal(natural.save.pity, 0);
});
test("level and ascension costs deduct exactly and improve stats", () => {
  const s = freshSave(),
    c = levelCost(s.heroes.aurel),
    n = levelUp(s, "aurel");
  assert.equal(n.gold, s.gold - c.gold);
  assert.equal(n.essence, s.essence - c.essence);
  assert.ok(
    stats(HEROES[0], n.heroes.aurel).hp > stats(HEROES[0], s.heroes.aurel).hp,
  );
  assert.equal(levelUp({ ...s, gold: 0 }, "aurel").heroes.aurel.level, 1);
  s.heroes.aurel.copies = 1;
  const a = ascend(s, "aurel");
  assert.equal(a.heroes.aurel.stars, 2);
  assert.equal(a.heroes.aurel.copies, 0);
});
test("loot caps at 12 hours and cannot be claimed twice", () => {
  const start = 1000000,
    s = freshSave(start),
    now = start + 24 * 3600000,
    l = loot(s, now);
  assert.equal(l.seconds, 43200);
  const n = claimLoot(s, now);
  assert.equal(n.gold, s.gold + l.gold);
  assert.equal(loot(n, now).gold, 0);
  assert.equal(loot(s, start - 10000).gold, 0);
});
test("offline campaign progresses only when enabled, powerful, and previously victorious", () => {
  let s = freshSave(1000);
  assert.equal(offline(s, 1000 + 3600000).stages, 0);
  s = victory(s, 1);
  assert.ok(offline(s, 1000 + 3600000).stages > 0);
  assert.equal(offline({ ...s, autoAdvance: false }, 1000 + 3600000).stages, 0);
  const r = offline(s, 1000 + 3600000);
  assert.equal(offline(r.save, 1000 + 3600000).stages, 0);
  assert.ok(r.stages <= 40);
});
test("claiming before any loot is accrued does not reset the accrual clock", () => {
  const save = freshSave(1000);
  assert.equal(claimLoot(save, 3500), save);
  assert.equal(claimLoot(save, 4000).gold, save.gold + 1);
});

test("import preserves 4× speed and rejects arrays and inherited relic names", () => {
  const save = freshSave(1000);
  save.speed = 4;
  save.heroes.aurel.relic = "constructor";
  const imported = cleanSave(save, 1000);
  assert.equal(imported.speed, 4);
  assert.equal(imported.heroes.aurel.relic, undefined);
  assert.throws(() => cleanSave({ ...save, heroes: [] }), /Not an Everdawn save/);
});
test("stage rewards pay once; relics drop every third stage", () => {
  let s = freshSave();
  s = victory(s, 1);
  assert.equal(victory(s, 1), s);
  s = victory(s, 2);
  s = victory(s, 3);
  assert.ok(s.dust > 100);
  for (let i = 4; i <= 9; i++) s = victory(s, i);
  assert.ok(s.relics.starglass);
  assert.equal(s.stage, 10);
});
test("equipping is exclusive, forging boosts stats and costs currency", () => {
  let s = freshSave();
  s = equipRelic(s, "aurel", "dawnblade");
  const before = stats(HEROES[0], s.heroes.aurel).atk;
  s = forgeRelic(s, "dawnblade");
  assert.equal(s.dust, 75);
  assert.equal(s.gold, 17700);
  assert.ok(stats(HEROES[0], s.heroes.aurel).atk > before);
  s = equipRelic(s, "lyra", "dawnblade");
  assert.equal(s.heroes.aurel.relic, undefined);
  assert.equal(s.heroes.lyra.relicLevel, 2);
});
test("daily supplies cannot be claimed twice on a UTC date", () => {
  const s = freshSave(),
    now = Date.UTC(2026, 11, 14),
    n = daily(s, now);
  assert.equal(n.gems, s.gems + 400);
  assert.equal(daily(n, now), n);
  assert.equal(daily(n, now + 86400000).gems, n.gems + 400);
});
test("malformed imports cannot inject currencies, foreign heroes, duplicated formations, or shared relics", () => {
  const s = freshSave();
  assert.throws(() => cleanSave({}));
  const raw = {
    ...s,
    gold: -9,
    gems: Infinity,
    squad: ["aurel", "aurel", "bogus"],
    speed: 9,
    lastSeen: Date.now() + 100000,
  };
  raw.heroes.aurel = { level: 999, stars: 999, copies: -4, relic: "dawnblade" };
  raw.heroes.lyra = { ...s.heroes.lyra, relic: "dawnblade" };
  const n = cleanSave(raw);
  assert.equal(n.gold, 0);
  assert.equal(n.gems, 5400);
  assert.equal(n.heroes.aurel.level, 200);
  assert.equal(n.heroes.aurel.stars, 5);
  assert.deepEqual(n.squad, ["aurel"]);
  assert.equal(n.speed, 1);
  assert.ok(n.lastSeen <= Date.now());
  assert.equal(n.heroes.lyra.relic, undefined);
});
test("starter combat finishes in victory with skills, crits, and no invalid health", () => {
  let b = makeBattle(freshSave()),
    skills = 0,
    crits = 0;
  for (let i = 0; i < 1000 && !b.result; i++) {
    b = tickBattle(b, 0.1, true, () => 0.1);
    skills += b.events.filter((e) => e.type === "skill").length;
    crits += b.events.filter((e) => e.type === "crit").length;
    for (const u of b.units)
      assert.ok(Number.isFinite(u.hp) && u.hp >= 0 && u.hp <= u.maxHp);
  }
  assert.equal(b.result, "victory");
  assert.ok(skills > 0);
  assert.ok(crits > 0);
});
test("manual ultimates wait for hero taps; elemental bond boosts squad attack", () => {
  let s = freshSave(),
    b = makeBattle(s);
  b.units[0].energy = 100;
  b.units.forEach((u) => (u.cooldown = 10));
  let n = tickBattle(b, 0.1, false, () => 0.9);
  assert.equal(n.units[0].energy, 100);
  n = tickBattle(n, 0.1, false, () => 0.9, "aurel");
  assert.equal(n.units[0].energy, 0);
  s.heroes.oak = { level: 1, stars: 1, copies: 0 };
  s.squad = ["lyra", "flora", "oak"];
  assert.ok(synergy(s).some(([e, n]) => e === "Grove" && n === 3));
  assert.equal(makeBattle(s).units[0].atk, stats(HEROES[1]).atk * 1.15);
});
test("overpowered enemies cause defeat and chapter bosses exist", () => {
  const s = { ...freshSave(), stage: 40, cleared: 39 };
  let b = makeBattle(s);
  assert.equal(b.units.filter((u) => u.side === "enemy").length, 3);
  assert.ok(b.units.some((u) => u.boss));
  for (let i = 0; i < 1000 && !b.result; i++)
    b = tickBattle(b, 0.1, true, () => 0.5);
  assert.equal(b.result, "defeat");
});
test("current timestamps survive save validation without granting unearned loot", () => {
  const now = Date.UTC(2026, 11, 14),
    s = freshSave(now);
  s.cleared = 1;
  s.stage = 2;
  const loaded = cleanSave(s, now);
  assert.equal(loaded.lastSeen, now);
  assert.equal(loaded.lastClaim, now);
  assert.equal(loot(loaded, now).gold, 0);
  assert.equal(offline(loaded, now).stages, 0);
});
