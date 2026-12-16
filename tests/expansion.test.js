import test from "node:test";
import assert from "node:assert/strict";
import {
  freshSave,
  loadSave,
  SAVE_KEY,
  cleanSave,
  HEROES,
  UNIVERSES,
  ENEMIES,
  stats,
  squadPower,
  setFormationSlot,
  makeBattle,
  tickBattle,
  summon,
  stageInfo,
  CAMPAIGN_STAGES,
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
  gearStats,
  equippedSets,
} from "../src/gear.js";
import { BOUNTIES, canDispatch, claimBounty, dispatchBounty } from "../src/bounties.js";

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
    "bounties",
    "starStones",
    "bountySeals",
  ])
    delete old[key];
  old.heroes.aurel.level = 24;
  old.heroes.aurel.relic = "dawnblade";
  const migrated = cleanSave(old, 1000);
  assert.equal(migrated.version, 5);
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
  for (const [cast, length] of [[HEROES.slice(60, 132), 72], [HEROES.slice(132, 216), 84]]) {
    assert.equal(new Set(cast.map((h) => h.skill)).size, length);
    assert.equal(new Set(cast.map((h) => `${h.hp}-${h.atk}`)).size, length);
    assert.ok(new Set(cast.map((h) => h.effect)).size >= 10);
  }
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
  let s = { ...freshSave(), forgeTokens: 10000, starStones: 180, bountySeals: 32 };
  for (const g of GEAR) s = craftGear(s, g.id);
  assert.equal(s.gear.length, 28);
  assert.equal(new Set(s.gear.map((g) => g.uid)).size, 28);
  assert.equal(s.starStones, 32);
  assert.equal(s.bountySeals, 0);
  assert.equal(new Set(GEAR.map((g) => g.slot)).size, GEAR_SLOTS.length);
  assert.equal(craftGear({ ...s, forgeTokens: 0 }, GEAR[0].id).gear.length, 28);
  assert.equal(craftGear({ ...s, starStones: 0 }, "mythic-weapon").gear.length, 28);
  assert.equal(craftGear(s, "celestial-weapon"), s);
  assert.equal(craftGear(s, "bogus"), s);
  assert.equal(
    craftGear({ ...s, gear: Array(200).fill(s.gear[0]) }, GEAR[0].id).gear
      .length,
    200,
  );
  const n = salvageGear(s, s.gear[4].uid);
  assert.equal(n.gear.length, 27);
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
test("crafting after import preserves unique gear IDs at the safe-integer boundary", () => {
  const save = freshSave(1000);
  const base = GEAR[0].id;
  save.gear.push(
    { uid: "forged-1", base },
    { uid: `forged-${Number.MAX_SAFE_INTEGER}`, base },
    { uid: "forged-9999999999999999999999999999", base },
  );
  const imported = cleanSave(save, 1000);
  assert.equal(imported.gear.length, save.gear.length - 1);
  assert.equal(craftGear(imported, base).gear.at(-1).uid, "forged-2");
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
test("twelve chapters select matching bosses; added enemies are actually fought", () => {
  assert.equal(CAMPAIGN_STAGES, 120);
  assert.equal(ENEMIES.filter((e) => e.boss && !e.theme).length, 12);
  const regions = new Set(),
    bosses = new Set(),
    encountered = new Set();
  for (let stage = 1; stage <= CAMPAIGN_STAGES; stage++) {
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
  assert.equal(regions.size, 12);
  assert.equal(bosses.size, 12);
  for (const e of ENEMIES.slice(24).filter((e) => !e.theme)) assert.ok(encountered.has(e.name), e.name);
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
test("Wave 3 adds three offline-safe heroes per requested universe and a real third-hit skill", () => {
  const cast = HEROES.slice(132, 216);
  assert.equal(new Set(cast.map((h) => h.universe)).size, 28);
  assert.equal(new Set(cast.map((h) => h.technique)).size, cast.length);
  for (const h of cast) {
    assert.ok(Number.isInteger(h.portraitSeed) && h.lore && h.techniqueDesc && h.fx.crit);
    const s = freshSave(0);
    s.heroes[h.id] = { level: 1, stars: 1 };
    s.squad = [h.id];
    const b = makeBattle(s);
    b.units.forEach((u) => (u.cooldown = 10));
    b.units[0].attacks = 2;
    b.units[0].cooldown = 0;
    const n = tickBattle(b, 0.1, true, () => 0);
    assert.ok(n.events.some((e) => e.type === "skill" && e.value === h.technique), h.id);
    assert.ok(n.events.some((e) => e.type === "fx" && e.technique && e.crit), h.id);
  }
});
test("new chapter bosses shield and heal, lag, steal charge, or pierce shields", () => {
  for (const stage of [90, 100, 110, 120]) {
    const b = makeBattle({ ...freshSave(), stage });
    const boss = b.units.find((u) => u.boss);
    const minion = b.units.find((u) => u.side === "enemy" && !u.boss);
    const hero = b.units[1];
    minion.hp = minion.maxHp / 2;
    b.units.forEach((u) => (u.cooldown = 10));
    boss.energy = 100;
    hero.energy = 90;
    hero.shield = 1e10;
    const n = tickBattle(b, 0.1, false, () => 0.5);
    assert.ok(stageInfo(stage).mechanic, boss.name);
    if (stage === 90) {
      assert.ok(n.units.find((u) => u.id === minion.id).hp > minion.hp);
      assert.ok(n.units.filter((u) => u.side === "enemy").every((u) => u.shield > 0));
    } else if (stage === 100) {
      assert.equal(n.units[1].energy, 65);
      assert.ok(n.units[1].cooldown > hero.cooldown);
    } else if (stage === 110) {
      assert.equal(n.units.find((u) => u.boss).energy, 35);
      assert.ok(n.events.some((e) => e.value === "STOLEN CHARGE" && e.unit === hero.id));
    } else {
      assert.ok(n.units[1].hp < hero.hp);
      assert.equal(n.units[1].shield, hero.shield);
    }
  }
  assert.equal(stageInfo(120).clearedNodes, 9);
  const s = victory({ ...freshSave(), stage: 120, cleared: 119 }, 120);
  assert.equal(s.cleared, 120);
  assert.equal(s.starStones, 10);
  assert.equal(victory(s, 121), s);
  assert.equal(makeBattle(s), null);
  assert.equal(stageInfo(s.stage).label, "12-10");
  assert.equal(stageInfo(s.stage).clearedNodes, 10);
});
test("two- and four-piece sets stack, transfer, and affect battle stats", () => {
  let s = freshSave();
  const h = HEROES[0], unarmed = stats(h);
  const getStats = () => stats(h, s.heroes.aurel, s.gear);
  const bonuses = s.gear.reduce((sum, g) => ({
    hp: sum.hp + gearStats(g).hp,
    atk: sum.atk + gearStats(g).atk,
  }), { hp: 0, atk: 0 });
  s = equipGear(s, h.id, "Weapon", "starter-0");
  assert.equal(getStats().hp, unarmed.hp + gearStats(s.gear[0]).hp);
  s = equipGear(s, h.id, "Armor", "starter-1");
  assert.equal(getStats().hp, Math.round((unarmed.hp + gearStats(s.gear[0]).hp + gearStats(s.gear[1]).hp) * 1.08));
  s = equipGear(s, h.id, "Helm", "starter-2");
  s = equipGear(s, h.id, "Boots", "starter-3");
  assert.equal(getStats().hp, Math.round((unarmed.hp + bonuses.hp) * 1.08));
  assert.equal(getStats().atk, Math.round((unarmed.atk + bonuses.atk) * 1.1));
  assert.equal(makeBattle(s).units[0].atk, getStats().atk);
  s = equipGear(s, "lyra", "Weapon", "starter-0");
  assert.equal(equippedSets(s.heroes.aurel.equipment, s.gear)[0].pieces, 3);
  assert.equal(getStats().atk, unarmed.atk + bonuses.atk - gearStats(s.gear[0]).atk);
});
test("v2 migration preserves armory and progress, and v4 rejects invalid bounty assignments", () => {
  const s = equipGear(freshSave(1000), "aurel", "Weapon", "starter-0");
  const { bounties, starStones, bountySeals, ...old } = s;
  const migrated = cleanSave({ ...old, version: 2, cleared: 82 }, 1000);
  assert.equal(migrated.version, 5);
  assert.equal(migrated.stage, 83);
  assert.equal(migrated.starStones, 0);
  assert.equal(migrated.bountySeals, 0);
  assert.deepEqual(migrated.bounties, {});
  assert.deepEqual(migrated.gear, s.gear);
  assert.equal(migrated.heroes.aurel.equipment.Weapon, "starter-0");
  const hostile = { ...migrated, bounties: {
    "lost-delivery": { heroId: "aurel", startedAt: 100 },
    "signal-watch": { heroId: "flora", startedAt: 1001 },
    "starlight-vault": { heroId: "unknown", startedAt: 100 },
  } };
  hostile.squad = ["aurel"];
  assert.deepEqual(cleanSave(hostile, 1000).bounties, {});
});
test("a legacy tab cannot replace an existing v4 save on reload", () => {
  const storage = new Map([["everdawn-save-v1", JSON.stringify({
    ...freshSave(1000), version: 2, gold: 123,
  })]]);
  const facade = { getItem: (key) => storage.get(key) ?? null };
  const migrated = loadSave(facade, 1000);
  assert.equal(migrated.gold, 123);
  storage.set(SAVE_KEY, JSON.stringify({ ...migrated, bountySeals: 7 }));
  storage.set("everdawn-save-v1", JSON.stringify({ ...migrated, version: 2, gold: 1 }));
  assert.equal(loadSave(facade, 1000).gold, 123);
  assert.equal(loadSave(facade, 1000).bountySeals, 7);
});
test("formation vacancies persist without shifting allies and honor the selected slot", () => {
  const s = freshSave(1000);
  const benched = setFormationSlot(s, 1);
  assert.deepEqual(benched.squad, ["aurel", null, "mira", "kael", "flora"]);
  const loaded = cleanSave(JSON.parse(JSON.stringify(benched)), 1000);
  assert.deepEqual(loaded.squad, benched.squad);
  assert.ok(squadPower(loaded) < squadPower(s));
  assert.equal(makeBattle(loaded).units.find((u) => u.id === "mira").slot, 2);
  const moved = setFormationSlot(loaded, 3, "lyra");
  assert.deepEqual(moved.squad, ["aurel", null, "mira", "lyra", "flora"]);
  const lone = { ...loaded, squad: ["aurel"] };
  assert.equal(setFormationSlot(lone, 0), lone);
  assert.deepEqual(setFormationSlot(lone, 4, "lyra").squad, ["aurel", null, null, null, "lyra"]);
});
test("bounties reserve a hero, persist offline, and pay currency and gear only once", () => {
  const s = freshSave(1000), bounty = BOUNTIES[2];
  assert.equal(dispatchBounty(s, bounty.id, "flora", 1000), s);
  s.squad.pop();
  const next = dispatchBounty(s, bounty.id, "flora", 1000);
  assert.ok(!canDispatch(next, "flora"));
  assert.ok(!sameProgress(s, next));
  assert.equal(dispatchBounty(next, BOUNTIES[0].id, "flora", 1000), next);
  const due = 1000 + bounty.duration,
    loaded = cleanSave(JSON.parse(JSON.stringify(next)), due);
  assert.equal(claimBounty(loaded, bounty.id, due - 1), loaded);
  const full = { ...loaded, gear: Array(200).fill(loaded.gear[0]) };
  assert.equal(claimBounty(full, bounty.id, due), full);
  const claimed = claimBounty(loaded, bounty.id, due);
  assert.equal(claimed.starStones, bounty.rewards.starStones);
  assert.equal(claimed.bountySeals, bounty.rewards.bountySeals);
  assert.equal(claimed.gear.at(-1).base, bounty.gear);
  assert.ok(canDispatch(claimed, "flora"));
  assert.equal(claimBounty(claimed, bounty.id, due), claimed);
});
