import { test } from "node:test";
import assert from "node:assert/strict";
import { HEROES, autoEquipBest, enemyPower, freshSave, makeBattle, squadPowerBreakdown, stats, tickBattle } from "../src/game.js";
import { combatPower } from "../src/balance.js";
import { GEAR, GEAR_SLOTS, equippedSets } from "../src/gear.js";
import { GUILD_BOSSES } from "../src/wave5.js";

const enemyScore = (battle) => battle.units.filter((u) => u.side === "enemy")
  .reduce((sum, u) => sum + combatPower(u.maxHp, u.atk), 0);

test("all 405 heroes stay within comparable power and technique budgets per rarity and role", () => {
  assert.equal(HEROES.length, 405);
  for (const level of [1, 60, 120, 200]) {
    const groups = Map.groupBy(HEROES, (h) => h.rarity + h.role);
    for (const [group, heroes] of groups) {
      const powers = heroes.map((hero) => {
        const { hp, atk } = stats(hero, { level, stars: 3 });
        if (hero.technique) {
          assert.ok((hero.techniquePower - 1) / (hero.cadence || 3) <= 0.15 + 1e-8, hero.name);
        }
        return combatPower(hp, atk);
      });
      assert.ok(Math.max(...powers) / Math.min(...powers) <= 1.43, group);
    }
  }
});

test("campaign estimates match live lineups and bosses stay near the surrounding stage curve", () => {
  const s = freshSave();
  for (let stage = 1; stage <= 120; stage++) {
    assert.ok(Math.abs(enemyScore(makeBattle({ ...s, stage })) - enemyPower(stage)) < 0.4);
    if (stage > 1) {
      const ratio = enemyPower(stage) / enemyPower(stage - 1);
      assert.ok(ratio > 0.87 && ratio < 1.29, `stage ${stage}: ${ratio}`);
    }
  }
});

test("Tower milestone spikes and Arena tier transitions do not depend on lineup RNG", () => {
  const s = freshSave();
  let last = enemyScore(makeBattle(s, "tower"));
  for (let best = 1; best <= 300; best++) {
    const next = enemyScore(makeBattle({ ...s, tower: { ...s.tower, best } }, "tower"));
    assert.ok(next / last > 0.89 && next / last < 1.21, `floor ${best + 1}`);
    last = next;
  }
  last = enemyScore(makeBattle(s, "arena"));
  for (let rating = 1; rating <= 800; rating++) {
    const next = enemyScore(makeBattle({ ...s, arena: { ...s.arena, rating, matches: rating } }, "arena"));
    assert.ok(next > last - 0.5 && next / last < 1.015, `rating ${rating}`);
    last = next;
  }
});

test("boss windups precede natural casts and guild shields do not scale with raid HP", () => {
  for (const guildBoss of GUILD_BOSSES) {
    let battle = makeBattle(freshSave(), "guild", false, guildBoss.id);
    battle.units.forEach((u) => { u.cooldown = u.boss ? 0 : 10; });
    battle.units.at(-1).energy = 90;
    battle = tickBattle(battle, 0.1, false, () => 0.5);
    assert.equal(battle.units.at(-1).castAt, 0.9);
    for (let i = 0; i < 7; i++) battle = tickBattle(battle, 0.1, false, () => 0.5);
    assert.ok(!battle.events.some((e) => e.ultimate));
    battle = tickBattle(battle, 0.1, false, () => 0.5);
    assert.ok(battle.events.some((e) => e.ultimate));
    assert.ok(battle.units.at(-1).shield < 2_000);
  }
});

test("auto-equip scores sets, leaves other heroes alone, and is idempotent", () => {
  const s = freshSave();
  const set = GEAR.filter((g) => g.rarity === "Mythic")
    .map((g, i) => ({ uid: `mythic-${i}`, base: g.id, level: 0 }));
  s.gear.push(...set);
  const strongest = GEAR.find((g) => g.rarity === "Celestial" && g.slot === "Weapon");
  s.gear.push({ uid: "reserved", base: strongest.id, level: 10 });
  s.heroes.lyra.equipment = { Weapon: "reserved" };
  const equipped = autoEquipBest(s, "aurel");
  const equipment = equipped.heroes.aurel.equipment;
  assert.equal(equipped.heroes.lyra, s.heroes.lyra);
  assert.deepEqual(Object.keys(equipment), GEAR_SLOTS);
  assert.ok(!Object.values(equipment).includes("reserved"));
  assert.equal(equippedSets(equipment, equipped.gear)[0].pieces, 4);
  assert.equal(autoEquipBest(equipped, "aurel"), equipped);
  assert.equal(autoEquipBest(s, "not-owned"), s);
});

test("formation power breakdown equals deployed battle stats including the elemental bond", () => {
  const s = freshSave();
  s.squad = ["lyra", "flora", "oak"];
  s.heroes.oak = { level: 5, stars: 1 };
  const power = squadPowerBreakdown(s);
  const side = makeBattle(s).units.filter((u) => u.side === "ally");
  assert.equal(power.bond, "Grove");
  assert.equal(power.bonusAttack, power.atk * .15);
  assert.equal(power.total, Math.round(side.reduce((sum, u) => sum + combatPower(u.hp, u.atk), 0)));
});

test("auto-equip values the active bond only for deployed heroes", () => {
  const s = freshSave();
  s.squad = ["lyra", "flora", "oak"];
  s.heroes.oak = { level: 1, stars: 1 };
  s.heroes.lyra.equipment = { Weapon: "weapon", Armor: "armor", Helm: "epic", Boots: "boots" };
  s.gear = [
    ["weapon", "epic-weapon", 9],
    ["armor", "rare-armor", 9],
    ["epic", "epic-helm", 6],
    ["mythic", "mythic-helm", 1],
    ["boots", "celestial-boots", 9],
  ].map(([uid, base, level]) => ({ uid, base, level }));
  assert.equal(autoEquipBest(s, "lyra"), s);
  const noBond = { ...s, squad: ["lyra", "flora"] };
  assert.equal(autoEquipBest(noBond, "lyra").heroes.lyra.equipment.Helm, "mythic");
  const reserve = {
    ...s,
    squad: ["flora", "oak", "shade"],
    heroes: { ...s.heroes, shade: { level: 1, stars: 1 } },
  };
  assert.equal(squadPowerBreakdown(reserve).bond, "Grove");
  assert.equal(autoEquipBest(reserve, "lyra").heroes.lyra.equipment.Helm, "mythic");
});
