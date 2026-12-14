import test from "node:test";
import assert from "node:assert/strict";
import {
  freshSave,
  cleanSave,
  HEROES,
  UNIVERSES,
  ENEMIES,
  stats,
  squadPower,
  makeBattle,
  tickBattle,
  summon,
  stageInfo,
  victory,
  claimLoot,
  daily,
  sameProgress,
} from "../src/game.js";
import {
  GEAR,
  GEAR_SLOTS,
  starterGear,
  craftGear,
  equipGear,
  enhanceGear,
  salvageGear,
  buyOffer,
} from "../src/gear.js";

test("v1 migration preserves progress, recruits and relics and grants the workshop exactly once", () => {
  const old = {
    ...freshSave(1000),
    version: 1,
    cleared: 27,
    stage: 28,
    gold: 8765,
    dust: 777,
  };
  for (const key of [
    "scrolls",
    "emblems",
    "arenaTokens",
    "forgeTokens",
    "gear",
    "gearSerial",
  ])
    delete old[key];
  old.heroes.aurel.level = 24;
  old.heroes.aurel.relic = "dawnblade";
  const migrated = cleanSave(old, 1000);
  assert.equal(migrated.version, 2);
  assert.equal(migrated.stage, 28);
  assert.equal(migrated.gold, 8765);
  assert.equal(migrated.dust, 777);
  assert.equal(migrated.heroes.aurel.level, 24);
  assert.equal(migrated.heroes.aurel.relic, "dawnblade");
  assert.deepEqual(migrated.squad, old.squad);
  assert.deepEqual(migrated.gear, starterGear());
  assert.deepEqual(cleanSave(migrated, 1000), migrated);
  assert.deepEqual(
    cleanSave({ ...migrated, scrolls: 0, gear: [] }, 1000).gear,
    [],
  );
});
test("all universes have viable rarity pools; new cast has distinct stats and ultimates", () => {
  for (const universe of UNIVERSES)
    for (const rarity of ["Rare", "Epic", "Legendary"])
      assert.ok(
        HEROES.some((h) => h.universe === universe && h.rarity === rarity),
        `${universe}: ${rarity}`,
      );
  const cast = HEROES.slice(60);
  assert.equal(new Set(cast.map((h) => h.skill)).size, 72);
  assert.equal(new Set(cast.map((h) => `${h.hp}-${h.atk}`)).size, 72);
  assert.ok(new Set(cast.map((h) => h.effect)).size >= 10);
});
test("gear transfers exclusively, boosts actual battle power, enhances and persists", () => {
  let s = freshSave(1000);
  const base = squadPower(s),
    before = stats(HEROES[0], s.heroes.aurel, s.gear);
  s = equipGear(s, "aurel", "Weapon", "starter-0");
  assert.ok(stats(HEROES[0], s.heroes.aurel, s.gear).atk > before.atk);
  assert.ok(squadPower(s) > base);
  assert.equal(
    makeBattle(s).units[0].atk,
    stats(HEROES[0], s.heroes.aurel, s.gear).atk,
  );
  const enhanced = enhanceGear(s, "starter-0");
  assert.equal(enhanced.gear[0].level, 1);
  assert.equal(enhanced.gold, s.gold - 250);
  assert.equal(enhanced.dust, s.dust - 10);
  assert.ok(
    stats(HEROES[0], enhanced.heroes.aurel, enhanced.gear).atk >
      stats(HEROES[0], s.heroes.aurel, s.gear).atk,
  );
  s = equipGear(enhanced, "lyra", "Weapon", "starter-0");
  assert.equal(s.heroes.aurel.equipment.Weapon, undefined);
  assert.equal(s.heroes.lyra.equipment.Weapon, "starter-0");
  assert.equal(salvageGear(s, "starter-0"), s);
  assert.deepEqual(
    cleanSave(s, 1000),
    cleanSave(JSON.parse(JSON.stringify(s)), 1000),
  );
  assert.equal(equipGear(s, "lyra", "Boots", "starter-0"), s);
  assert.equal(equipGear(s, "missing", "Weapon", "starter-0"), s);
});
test("every gear slot and rarity crafts; insufficient funds and inventory cap do nothing", () => {
  let s = { ...freshSave(), forgeTokens: 10000 };
  for (const g of GEAR) s = craftGear(s, g.id);
  assert.equal(s.gear.length, 20);
  assert.equal(new Set(s.gear.map((g) => g.uid)).size, 20);
  assert.equal(new Set(GEAR.map((g) => g.slot)).size, GEAR_SLOTS.length);
  assert.equal(craftGear({ ...s, forgeTokens: 0 }, GEAR[0].id).gear.length, 20);
  assert.equal(craftGear(s, "bogus"), s);
  assert.equal(
    craftGear({ ...s, gear: Array(200).fill(s.gear[0]) }, GEAR[0].id).gear
      .length,
    200,
  );
  const n = salvageGear(s, s.gear[4].uid);
  assert.equal(n.gear.length, 19);
  assert.ok(n.forgeTokens > s.forgeTokens && n.dust > s.dust);
  assert.equal(salvageGear(n, s.gear[4].uid), n);
});
test("enhancement stops at +10 and cannot overspend", () => {
  let s = { ...freshSave(), gold: 1e8, dust: 1e8 };
  for (let i = 0; i < 15; i++) s = enhanceGear(s, "starter-0");
  assert.equal(s.gear[0].level, 10);
  assert.equal(enhanceGear(s, "starter-0"), s);
  s = { ...freshSave(), gold: 0 };
  assert.equal(enhanceGear(s, "starter-0"), s);
});
test("hostile gear imports cannot share equipment, cross slots, create invalid tiers, or duplicate ids", () => {
  const s = freshSave(1000);
  s.gear.push(
    { ...s.gear[0] },
    { uid: "fake", base: "invented", level: 999 },
    { uid: "forged-75", base: GEAR[4].id, level: 999 },
  );
  s.heroes.aurel.equipment = { Weapon: "starter-0", Boots: "starter-0" };
  s.heroes.lyra.equipment = { Weapon: "starter-0" };
  const n = cleanSave(s, 1000);
  assert.equal(n.gear.length, 5);
  assert.equal(n.gear[4].level, 10);
  assert.equal(n.heroes.aurel.equipment.Weapon, "starter-0");
  assert.equal(n.heroes.aurel.equipment.Boots, undefined);
  assert.equal(n.heroes.lyra.equipment.Weapon, undefined);
  assert.equal(craftGear(n, GEAR[0].id).gear.at(-1).uid, "forged-76");
});
test("scroll and faction summons debit only their currency and share hard pity", () => {
  const s = freshSave();
  const scroll = summon(s, 1, () => 0.9, "scrolls");
  assert.equal(scroll.save.scrolls, s.scrolls - 1);
  assert.equal(scroll.save.gems, s.gems);
  assert.equal(
    summon({ ...s, scrolls: 0 }, 1, () => 0.9, "scrolls"),
    null,
  );
  assert.equal(
    summon(s, 1, () => 0.9, "emblems", "missing"),
    null,
  );
  for (const universe of UNIVERSES) {
    const faction = summon(
      { ...s, pity: 49 },
      1,
      () => 0.99,
      "emblems",
      universe,
    );
    assert.equal(faction.results[0].universe, universe);
    assert.equal(faction.results[0].rarity, "Legendary");
    assert.equal(faction.save.pity, 0);
    assert.equal(faction.save.emblems, 0);
    assert.equal(faction.save.gems, s.gems);
  }
});
test("shop currencies are exact, repeatable, and insufficient funds never pay", () => {
  const s = freshSave();
  const n = buyOffer(s, "forge");
  assert.equal(n.arenaTokens, s.arenaTokens - 10);
  assert.equal(n.forgeTokens, s.forgeTokens + 25);
  assert.equal(
    buyOffer({ ...s, arenaTokens: 0 }, "forge").forgeTokens,
    s.forgeTokens,
  );
  assert.equal(buyOffer(s, "unknown"), s);
});
test("boss currencies and AFK forge tokens cannot be collected twice", () => {
  const s = { ...freshSave(1000), cleared: 9, stage: 10 };
  const n = victory(s, 10);
  assert.equal(n.arenaTokens, s.arenaTokens + 10);
  assert.equal(n.scrolls, s.scrolls + 2);
  assert.equal(victory(n, 10), n);
  const now = 1000 + 3600000;
  const afk = claimLoot(n, now);
  assert.equal(afk.forgeTokens, n.forgeTokens + 2);
  assert.equal(claimLoot(afk, now).forgeTokens, afk.forgeTokens);
  assert.equal(daily(daily(n, now), now).scrolls, n.scrolls + 2);
});
test("eight chapters select matching bosses; added enemies are actually fought", () => {
  assert.equal(ENEMIES.filter((e) => e.boss).length, 8);
  const regions = new Set(),
    bosses = new Set(),
    encountered = new Set();
  for (let stage = 1; stage <= 80; stage++) {
    const s = { ...freshSave(), stage, cleared: stage - 1 };
    const b = makeBattle(s);
    b.units
      .filter((u) => u.side === "enemy")
      .forEach((u) => encountered.add(u.name));
    regions.add(stageInfo(stage).region);
    if (stage % 10 === 0) {
      const boss = b.units.find((u) => u.boss);
      assert.equal(stageInfo(stage).name, boss.name);
      bosses.add(boss.name);
    }
  }
  assert.equal(regions.size, 8);
  assert.equal(bosses.size, 8);
  for (const e of ENEMIES.slice(24)) assert.ok(encountered.has(e.name), e.name);
});
test("every new hero can execute a finite-health ultimate with a source-target visual effect", () => {
  for (const h of HEROES.slice(60)) {
    const s = freshSave();
    s.heroes[h.id] = { level: 1, stars: 1, copies: 0 };
    s.squad = [h.id];
    const b = makeBattle(s);
    b.units.forEach((u) => (u.cooldown = 10));
    b.units[0].energy = 100;
    const n = tickBattle(b, 0.1, true, () => 0.5);
    assert.equal(n.units[0].energy, 0, h.name);
    assert.ok(n.events.some((e) => e.type === "skill" && e.value === h.skill));
    assert.ok(
      n.events.some((e) => e.type === "fx" && e.source === h.id && e.ultimate),
    );
    assert.ok(n.units.every((u) => Number.isFinite(u.hp) && u.hp >= 0));
  }
});
test("cross-tab fingerprints see gear and currency changes", () => {
  const s = freshSave();
  assert.ok(!sameProgress(s, equipGear(s, "aurel", "Weapon", "starter-0")));
  assert.ok(!sameProgress(s, buyOffer(s, "scroll")));
});
