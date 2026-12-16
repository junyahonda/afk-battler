import test from "node:test";
import assert from "node:assert/strict";
import {
  cleanSave,
  freshSave,
  loadSave,
  makeBattle,
  sameProgress,
  SAVE_KEY,
  tickBattle,
} from "../src/game.js";
import {
  ARENA_SHOP,
  ARENA_TIERS,
  arenaTier,
  buyArenaOffer,
  claimArenaDaily,
  claimArenaRank,
  claimTowerGear,
  setArenaDefense,
  settleArena,
  settleTower,
  towerFloor,
  towerRewards,
} from "../src/modes.js";
import { WAVE4_ENEMIES, WAVE4_HEROES } from "../src/wave4.js";

test("Wave 4 has distinct playable kits and inline art across the requested franchises", () => {
  const worlds = new Set(
    WAVE4_HEROES.flatMap((hero) => [hero.universe, hero.franchise]),
  );
  for (const world of [
    "Nintendo",
    "Mario",
    "Zelda",
    "Metroid",
    "Kirby",
    "Donkey Kong",
    "Fire Emblem",
    "Splatoon",
    "Star Fox",
    "Smash",
    "Pokemon",
    "Cartoon Network",
    "Adventure Time",
    "Regular Show",
    "Ben 10",
    "Powerpuff Girls",
    "Samurai Jack",
    "Teen Titans",
    "Gumball",
    "Steven Universe",
    "AFK Arena",
    "League of Legends",
    "Deadlock",
    "Valorant",
    "Overwatch",
    "Dragon Ball",
    "One Piece",
    "Naruto",
    "Jujutsu Kaisen",
    "Demon Slayer",
    "Bleach",
    "JoJo",
    "Attack on Titan",
    "Chainsaw Man",
    "Solo Leveling",
    "Hunter x Hunter",
    "FMA",
    "MHA",
    "Marvel Cinema",
    "DC",
    "NBA",
    "NFL",
    "Soccer",
    "Tennis",
    "Boxing/MMA",
    "F1",
    "Baseball",
    "Celebrities",
    "Music",
    "Film",
    "Icons",
  ])
    assert.ok(worlds.has(world), world);
  assert.ok(WAVE4_HEROES.length >= 84);
  for (const key of [
    (h) => h.name,
    (h) => h.technique,
    (h) => h.skill,
    (h) => h.lore,
    (h) => h.portraitSeed,
    (h) => `${h.hp},${h.atk}`,
    (h) => JSON.stringify(h.fx),
  ])
    assert.equal(new Set(WAVE4_HEROES.map(key)).size, WAVE4_HEROES.length);
  for (const hero of WAVE4_HEROES) {
    assert.ok(
      hero.role &&
        hero.element &&
        hero.effect &&
        hero.techniqueDesc &&
        hero.desc &&
        !("art" in hero),
    );
    const s = freshSave(1000);
    s.squad = [hero.id];
    s.heroes[hero.id] = { level: 1, stars: 1 };
    const battle = makeBattle(s, "tower");
    battle.units.forEach((u) => (u.cooldown = 10));
    const ally = battle.units[0];
    ally.attacks = hero.cadence - 1;
    ally.cooldown = 0;
    const technique = tickBattle(battle, 0.1, true, () => 0);
    assert.ok(
      technique.events.some(
        (e) => e.type === "skill" && e.value === hero.technique,
      ),
      hero.id,
    );
    assert.ok(
      technique.events.some((e) => e.type === "fx" && e.technique && e.crit),
      hero.id,
    );
    ally.energy = 100;
    const ultimate = tickBattle(battle, 0.1, true, () => 0);
    assert.ok(
      ultimate.events.some((e) => e.type === "skill" && e.value === hero.skill),
      hero.id,
    );
    assert.ok(
      ultimate.events.some((e) => e.type === "fx" && e.ultimate),
      hero.id,
    );
  }
});

test("Rift Tower has no campaign ceiling, fields all 32 new enemies, and awards each clear once", () => {
  const seen = new Set();
  for (let floor = 1; floor <= 100; floor++) {
    const encounter = towerFloor(floor);
    assert.equal(Boolean(encounter.boss), floor % 5 === 0);
    assert.equal(new Set(encounter.enemies.map((e) => e.id)).size, 5);
    encounter.enemies.forEach((e) => seen.add(e.id));
  }
  for (const e of WAVE4_ENEMIES) assert.ok(seen.has(e.id), e.id);
  assert.ok(seen.size >= WAVE4_ENEMIES.length);
  const s = freshSave(1000);
  s.cleared = 120;
  s.stage = 121;
  s.tower.best = 10_000;
  const far = makeBattle(s, "tower");
  assert.equal(far.floor, 10_001);
  assert.ok(towerFloor(far.floor).scale > towerFloor(120).scale);
  assert.ok(far.units.every((u) => Number.isFinite(u.hp) && u.hp > 0));
  s.tower.best = 4;
  const battle = makeBattle(s, "tower");
  assert.equal(battle.units.filter((u) => u.boss).length, 1);
  assert.equal(settleTower(s, { ...battle, result: "defeat" }), s);
  const victory = { ...battle, result: "victory" },
    after = settleTower(s, victory);
  const r = towerRewards(5);
  assert.equal(after.tower.best, 5);
  assert.equal(after.stage, s.stage);
  assert.equal(after.gems, s.gems + r.gems);
  assert.equal(after.scrolls, s.scrolls + r.scrolls);
  assert.equal(after.starStones, s.starStones + r.starStones);
  assert.match(after.gear.at(-1).base, /^mythic-/);
  assert.match(towerRewards(10).gear, /^celestial-/);
  assert.equal(settleTower(after, victory), after);
});

test("Tower gear stays claimable until there is a free armory slot", () => {
  const s = freshSave(1000);
  s.tower.best = 9;
  s.gear = Array.from({ length: 200 }, (_, i) => ({
    ...s.gear[0],
    uid: `full-${i}`,
  }));
  const cleared = settleTower(s, {
    ...makeBattle(s, "tower"),
    result: "victory",
  });
  const id = towerRewards(10).gear;
  assert.equal(cleared.tower.gearPending[id], 1);
  assert.equal(claimTowerGear(cleared, id), cleared);
  const freed = cleanSave({ ...cleared, gear: cleared.gear.slice(1) }, 1000);
  const next = claimTowerGear(freed, id);
  assert.equal(next.gear.at(-1).base, id);
  assert.deepEqual(next.tower.gearPending, {});
  assert.equal(claimTowerGear(next, id), next);
});

test("Arena fields distinct tier squads and persists a separate defense formation", () => {
  let s = freshSave(1000);
  assert.deepEqual(
    ARENA_TIERS.map((t) => t.name),
    ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Legend"],
  );
  const squads = ARENA_TIERS.map(({ name, floor, worlds }) => {
    assert.equal(arenaTier(floor).name, name);
    const b = makeBattle(
      { ...s, arena: { ...s.arena, rating: floor } },
      "arena",
    );
    const enemies = b.units.filter((u) => u.side === "enemy");
    assert.equal(enemies.length, 5);
    assert.ok(enemies.every((e) => worlds.includes(e.universe)));
    return b.name;
  });
  assert.equal(new Set(squads).size, ARENA_TIERS.length);
  assert.equal(setArenaDefense(s, 1, "unrecruited"), s);
  s = setArenaDefense(setArenaDefense(s, 2, "lyra"), 4, "lyra");
  assert.deepEqual(s.arena.defense, [null, null, null, null, "lyra"]);
  const b = makeBattle(cleanSave(s, 1000), "arena", true);
  const allies = b.units.filter((u) => u.side === "ally");
  assert.deepEqual(
    allies.map(({ id, slot }) => [id, slot]),
    [["lyra", 4]],
  );
  assert.equal(s.squad.length, 5);
});

test("Arena matches, UTC dailies, rank rewards, and shop honor balances and avoid double payouts", () => {
  let s = freshSave(1000);
  for (let i = 0; i < 3; i++) {
    const won = { ...makeBattle(s, "arena"), result: "victory" };
    s = settleArena(s, won);
    assert.equal(settleArena(s, won), s);
  }
  assert.equal(s.arena.rating, 108);
  assert.equal(s.arena.wins, 3);
  assert.equal(s.arenaTokens, 56);
  s = settleArena(s, { ...makeBattle(s, "arena"), result: "defeat" });
  assert.equal(s.arena.rating, 96);
  assert.equal(s.arena.best, 108);
  assert.equal(claimArenaRank(s, 2), s);
  s = claimArenaRank(s, 1);
  assert.equal(claimArenaRank(s, 1), s);
  s = claimArenaDaily(s, 1000);
  assert.equal(claimArenaDaily(s, 86_399_999), s);
  assert.ok(claimArenaDaily(s, 86_400_000).arenaTokens > s.arenaTokens);
  const emblem = ARENA_SHOP.find((o) => o.emblems);
  const next = buyArenaOffer(s, emblem.id);
  assert.equal(next.arenaTokens, s.arenaTokens - emblem.cost);
  assert.equal(next.emblems, s.emblems + emblem.emblems);
  for (const offer of ARENA_SHOP.filter((o) => o.hero || o.gear)) {
    const funds = { ...s, arenaTokens: offer.cost * 2 };
    const first = buyArenaOffer(funds, offer.id);
    assert.equal(first.arenaTokens, offer.cost);
    if (offer.hero) {
      assert.equal(first.heroes[offer.hero].copies, 0);
      assert.equal(buyArenaOffer(first, offer.id).heroes[offer.hero].copies, 1);
    } else {
      assert.equal(first.gear.at(-1).base, offer.gear);
      const full = { ...funds, gear: Array(200).fill(s.gear[0]) };
      assert.equal(buyArenaOffer(full, offer.id), full);
    }
    const short = { ...s, arenaTokens: offer.cost - 1 };
    assert.equal(buyArenaOffer(short, offer.id), short);
  }
});

test("v3 saves migrate without overwriting progress; v4 validates mode data and round-trips it", () => {
  const now = 1000,
    old = {
      ...freshSave(now),
      version: 3,
      cleared: 30,
      arenaTokens: 89,
      bountySeals: 7,
    };
  const storage = new Map([["everdawn-save-v3", JSON.stringify(old)]]);
  const facade = { getItem: (id) => storage.get(id) ?? null };
  const migrated = loadSave(facade, now);
  assert.equal(migrated.version, 5);
  assert.equal(migrated.stage, 31);
  assert.equal(migrated.arenaTokens, 89);
  assert.equal(migrated.bountySeals, 7);
  assert.equal(migrated.tower.best, 0);
  assert.equal(migrated.arena.rating, 0);
  const imported = cleanSave(
    {
      ...migrated,
      tower: {
        best: 11,
        gearPending: { "mythic-boots": 2, "unknown-item": 400 },
      },
      arena: {
        rating: 105,
        best: 10,
        matches: 4,
        wins: 5,
        defense: ["lyra", "lyra", "fake", "mira"],
        daily: "2099-01-01",
        milestones: 63,
      },
    },
    now,
  );
  assert.deepEqual(imported.tower, {
    best: 11,
    gearPending: { "mythic-boots": 2 },
  });
  assert.deepEqual(imported.arena, {
    rating: 105,
    best: 105,
    matches: 4,
    wins: 4,
    defense: ["lyra", null, null, "mira"],
    daily: "",
    milestones: 3,
  });
  storage.set(SAVE_KEY, JSON.stringify(imported));
  storage.set("everdawn-save-v3", JSON.stringify({ ...old, cleared: 0 }));
  assert.deepEqual(loadSave(facade, now), imported);
  assert.ok(!sameProgress(migrated, imported));
});
