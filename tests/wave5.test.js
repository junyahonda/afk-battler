import test from "node:test";
import assert from "node:assert/strict";
import {
  ENEMIES,
  HEROES,
  SAVE_KEY,
  cleanSave,
  freshSave,
  heroById,
  loadSave,
  makeBattle,
  sameProgress,
  stats,
  tickBattle,
} from "../src/game.js";
import {
  GUILD_CHESTS,
  GUILD_DAILY_HUNTS,
  GUILD_SHOP,
  buyGuildOffer,
  claimGuildGear,
  guildAttemptsLeft,
  guildBossForDay,
  guildChestProgress,
  settleGuildBoss,
  towerFloor,
} from "../src/modes.js";
import {
  MAX_SIG_RELIC,
  SIG_MILESTONES,
  canUpgradeSigRelic,
  sigRelicBonus,
  sigRelicCost,
  sigRelicTier,
  signatureRelicInfo,
  upgradeSigRelic,
} from "../src/relics.js";
import {
  GUILD_BOSSES,
  WAVE5_ENEMIES,
  WAVE5_HEROES,
  WAVE5_TOWER_ENEMIES,
} from "../src/wave5.js";

test("Wave 5 adds 92+ distinct playable parody heroes across every requested universe & franchise", () => {
  assert.ok(HEROES.length >= 400);
  assert.ok(WAVE5_HEROES.length >= 92);
  assert.ok(ENEMIES.length >= 144);
  assert.ok(WAVE5_ENEMIES.length >= 32);

  const worlds = new Set(
    WAVE5_HEROES.flatMap((hero) => [hero.universe, hero.franchise]),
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
    "Animal Crossing",
    "Pokemon",
    "Cartoon Network",
    "Adventure Time",
    "Regular Show",
    "Ben 10",
    "Powerpuff Girls",
    "Samurai Jack",
    "Courage",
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
    "Cowboy Bebop",
    "Evangelion",
    "Persona",
    "Marvel Cinema",
    "DC",
    "NBA",
    "NFL",
    "Soccer",
    "Tennis",
    "Boxing/MMA",
    "F1",
    "Baseball",
    "Golf",
    "Celebrities",
    "Music",
    "Film",
    "Icons",
  ]) {
    assert.ok(worlds.has(world), `missing world: ${world}`);
  }

  for (const key of [
    (h) => h.id,
    (h) => h.name,
    (h) => h.technique,
    (h) => h.skill,
    (h) => h.lore,
    (h) => h.portraitSeed,
    (h) => `${h.hp},${h.atk}`,
    (h) => JSON.stringify(h.fx),
  ]) {
    assert.equal(new Set(WAVE5_HEROES.map(key)).size, WAVE5_HEROES.length);
  }

  for (const hero of WAVE5_HEROES) {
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
    s.heroes[hero.id] = { level: 1, stars: 1, copies: 0 };
    const battle = makeBattle(s, "guild");
    battle.units.forEach((u) => (u.cooldown = 10));
    const ally = battle.units[0];
    ally.attacks = hero.cadence - 1;
    ally.cooldown = 0;
    const tech = tickBattle(battle, 0.1, true, () => 0);
    assert.ok(
      tech.events.some((e) => e.type === "skill" && e.value === hero.technique),
      hero.id,
    );
    ally.energy = 100;
    const ult = tickBattle(battle, 0.1, true, () => 0);
    assert.ok(
      ult.events.some((e) => e.type === "skill" && e.value === hero.skill),
      hero.id,
    );
    assert.ok(ult.events.some((e) => e.type === "fx" && e.ultimate), hero.id);
  }
});

test("Wave 5 Tower enemies all appear in Rift Tower and Guild Bosses rotate daily", () => {
  const seen = new Set();
  for (let floor = 1; floor <= 120; floor++) {
    towerFloor(floor).enemies.forEach((e) => seen.add(e.id));
  }
  for (const e of WAVE5_TOWER_ENEMIES) {
    assert.ok(seen.has(e.id), `missing Wave 5 tower enemy: ${e.id}`);
  }
  const rotated = new Set();
  for (let day = 0; day < GUILD_BOSSES.length; day++) {
    rotated.add(guildBossForDay(day * 86_400_000).id);
  }
  assert.equal(rotated.size, GUILD_BOSSES.length);
});

test("Guild Boss 90s timed damage race tracks damage, chests, personal best, daily cap, and overflow gear", () => {
  let s = freshSave(1000);
  const b0 = makeBattle(s, "guild", false, GUILD_BOSSES[0].id);
  assert.equal(b0.mode, "guild");
  assert.equal(b0.bossId, GUILD_BOSSES[0].id);
  assert.equal(b0.units.filter((u) => u.side === "enemy").length, 1);

  let running = b0;
  for (let i = 0; i < 950 && !running.result; i++) {
    running = tickBattle(running, 0.1, true, () => 0.4);
  }
  assert.equal(running.result, "complete");
  assert.ok(running.damageDealt > 0);

  // Settle a high-damage run that unlocks Mythic gear and verify rewards + no double payout
  const mythicRun = {
    ...b0,
    damageDealt: 60_000,
    result: "complete",
  };
  const prog = guildChestProgress(60_000, b0.bossId);
  assert.equal(prog.count, 4);
  assert.match(prog.rewards.gear, /^mythic-/);

  const after1 = settleGuildBoss(s, mythicRun, 1000);
  assert.equal(after1.guild.best[b0.bossId], 60_000);
  assert.equal(after1.guildCoins, s.guildCoins + prog.rewards.guildCoins);
  assert.equal(after1.gems, s.gems + prog.rewards.gems);
  assert.equal(after1.starStones, s.starStones + prog.rewards.starStones);
  assert.equal(after1.gear.at(-1).base, prog.rewards.gear);
  assert.equal(guildAttemptsLeft(after1.guild, 1000), GUILD_DAILY_HUNTS - 1);
  // Double settle does nothing
  assert.equal(settleGuildBoss(after1, mythicRun, 1000), after1);

  // Second rewarded hunt on the same day
  const run2 = {
    ...makeBattle(after1, "guild", false, b0.bossId),
    damageDealt: 10_000,
    result: "complete",
  };
  const after2 = settleGuildBoss(after1, run2, 2000);
  assert.equal(guildAttemptsLeft(after2.guild, 2000), 0);
  assert.equal(after2.guild.best[b0.bossId], 60_000);

  // Third run on the same day is a practice run: updates personal best without paying chests
  const practice = {
    ...makeBattle(after2, "guild", false, b0.bossId),
    damageDealt: 150_000,
    result: "complete",
  };
  const after3 = settleGuildBoss(after2, practice, 3000);
  assert.equal(after3.guild.best[b0.bossId], 150_000);
  assert.equal(after3.guildCoins, after2.guildCoins);

  // Next UTC day resets attempts and supports overflow gearPending
  const fullArmory = {
    ...after3,
    gear: Array.from({ length: 200 }, (_, i) => ({
      ...s.gear[0],
      uid: `full-${i}`,
    })),
  };
  const nextDay = 86_400_000 + 5000;
  assert.equal(guildAttemptsLeft(fullArmory.guild, nextDay), GUILD_DAILY_HUNTS);
  const run4 = {
    ...makeBattle(fullArmory, "guild", false, b0.bossId),
    damageDealt: 260_000,
    result: "complete",
  };
  const after4 = settleGuildBoss(fullArmory, run4, nextDay);
  const gearId = guildChestProgress(260_000, b0.bossId).rewards.gear;
  assert.equal(after4.guild.gearPending[gearId], 1);
  assert.equal(claimGuildGear(after4, gearId), after4);
  const freed = cleanSave({ ...after4, gear: after4.gear.slice(1) }, nextDay);
  const claimed = claimGuildGear(freed, gearId);
  assert.equal(claimed.gear.at(-1).base, gearId);
  assert.deepEqual(claimed.guild.gearPending, {});
});

test("Guild Store purchases heroes, materials, and gear while honoring balances and armory cap", () => {
  const base = freshSave(1000);
  for (const offer of GUILD_SHOP) {
    const short = { ...base, guildCoins: offer.cost - 1 };
    assert.equal(buyGuildOffer(short, offer.id), short);

    const funded = { ...base, guildCoins: offer.cost * 2 };
    const first = buyGuildOffer(funded, offer.id);
    assert.equal(first.guildCoins, offer.cost);
    if (offer.hero) {
      assert.equal(first.heroes[offer.hero].copies, 0);
      assert.equal(buyGuildOffer(first, offer.id).heroes[offer.hero].copies, 1);
    } else if (offer.gear) {
      assert.equal(first.gear.at(-1).base, offer.gear);
      const full = { ...funded, gear: Array(200).fill(base.gear[0]) };
      assert.equal(buyGuildOffer(full, offer.id), full);
    } else if (offer.dust) {
      assert.equal(first.dust, funded.dust + offer.dust);
    } else if (offer.emblems) {
      assert.equal(first.emblems, funded.emblems + offer.emblems);
    } else if (offer.starStones) {
      assert.equal(first.starStones, funded.starStones + offer.starStones);
    }
  }
});

test("Signature Relics unlock at +0, scale to +30, and apply +10/+20/+30 combat passives", () => {
  let s = {
    ...freshSave(1000),
    emblems: 5000,
    dust: 50000,
    guildCoins: 50000,
  };
  const h = heroById("aurel");
  assert.ok(signatureRelicInfo(h).name.includes("Dawnwarden"));
  assert.equal(sigRelicTier(null), 0);
  assert.equal(SIG_MILESTONES.length, 3);

  const baseStats = stats(h, s.heroes.aurel, s.gear);
  assert.equal(canUpgradeSigRelic(s, "aurel"), true);
  assert.equal(canUpgradeSigRelic(s, "unowned-hero"), false);

  // Unlock (+0)
  const unlockCost = sigRelicCost(null);
  s = upgradeSigRelic(s, "aurel");
  assert.equal(s.heroes.aurel.sigRelic, 0);
  assert.equal(sigRelicTier(0), 1);
  assert.equal(s.emblems, 5000 - unlockCost.emblems);
  assert.equal(s.dust, 50000 - unlockCost.dust);
  assert.ok(stats(h, s.heroes.aurel, s.gear).atk > baseStats.atk);

  // Upgrade to +10: Opening Surge (+25 starting energy)
  for (let i = 0; i < 10; i++) s = upgradeSigRelic(s, "aurel");
  assert.equal(s.heroes.aurel.sigRelic, 10);
  assert.equal(sigRelicTier(10), 2);
  assert.equal(sigRelicBonus(10).startEnergy, 25);
  const b10 = makeBattle(s, "guild");
  assert.equal(b10.units[0].energy, 45); // 20 + 0*9 + 25

  // Upgrade to +20: Mastery Edge (+12% crit, +15% skill/ult damage)
  for (let i = 0; i < 10; i++) s = upgradeSigRelic(s, "aurel");
  assert.equal(s.heroes.aurel.sigRelic, 20);
  assert.equal(sigRelicTier(20), 3);
  assert.equal(sigRelicBonus(20).critBonus, 0.12);
  assert.equal(sigRelicBonus(20).skillMult, 1.15);

  // Upgrade to +30: Ascendant Aegis (15% max-HP shield + 18 energy refund on ultimate)
  for (let i = 0; i < 10; i++) s = upgradeSigRelic(s, "aurel");
  assert.equal(s.heroes.aurel.sigRelic, MAX_SIG_RELIC);
  assert.equal(sigRelicTier(30), 4);
  assert.equal(sigRelicCost(30), null);
  assert.equal(canUpgradeSigRelic(s, "aurel"), false);
  assert.equal(upgradeSigRelic(s, "aurel"), s);

  const b30 = makeBattle(s, "guild");
  b30.units.forEach((u) => (u.cooldown = 10));
  b30.units[0].energy = 100;
  b30.units[0].cooldown = 0;
  const afterUlt = tickBattle(b30, 0.1, true, () => 0.5);
  const aurelUnit = afterUlt.units[0];
  assert.equal(aurelUnit.energy, 18);
  assert.ok(aurelUnit.shield > aurelUnit.maxHp * 0.4); // Tank shield + 15% Sig Aegis
  assert.ok(
    afterUlt.events.some((e) => e.type === "status" && e.value === "SIG AEGIS"),
  );
});

test("Guild hunt damage never includes overkill", () => {
  const battle = makeBattle(freshSave(1000), "guild");
  const boss = battle.units.find((unit) => unit.guildBoss);
  const attacker = battle.units.find((unit) => unit.side === "ally");
  battle.units = [{ ...attacker, atk: 10000, cooldown: 0 }, { ...boss, hp: 100 }];
  const result = tickBattle(battle, 0.1, true, () => 0.5);
  assert.equal(result.damageDealt, 100);
  assert.equal(result.result, "complete");
});

test("v4 saves migrate cleanly to v5 and hostile v5 guild/sigRelic data is sanitized", () => {
  const now = 5000;
  const v4 = {
    ...freshSave(now),
    version: 4,
    cleared: 42,
    arenaTokens: 77,
    tower: { best: 12, gearPending: {} },
  };
  delete v4.guild;
  delete v4.guildCoins;
  const storage = new Map([["everdawn-save-v4", JSON.stringify(v4)]]);
  const facade = { getItem: (k) => storage.get(k) ?? null };
  const migrated = loadSave(facade, now);
  assert.equal(migrated.version, 5);
  assert.equal(migrated.stage, 43);
  assert.equal(migrated.tower.best, 12);
  assert.equal(migrated.guildCoins, 0);
  assert.deepEqual(migrated.guild, {
    best: {},
    daily: "",
    attempts: 0,
    runs: 0,
    gearPending: {},
  });

  const hostile = cleanSave(
    {
      ...migrated,
      guildCoins: -50,
      heroes: {
        ...migrated.heroes,
        aurel: { level: 10, stars: 2, copies: 0, sigRelic: 99 },
        lyra: { level: 10, stars: 2, copies: 0, sigRelic: -3 },
      },
      guild: {
        best: { [GUILD_BOSSES[0].id]: 42000, "fake-boss": 999999 },
        daily: "2099-01-01",
        attempts: 99,
        runs: 4,
        gearPending: { "celestial-weapon": 1, "not-real": 5 },
      },
    },
    now,
  );
  assert.equal(hostile.guildCoins, 0);
  assert.equal(hostile.heroes.aurel.sigRelic, 30);
  assert.equal(hostile.heroes.lyra.sigRelic, undefined);
  assert.deepEqual(hostile.guild, {
    best: { [GUILD_BOSSES[0].id]: 42000 },
    daily: "",
    attempts: 0,
    runs: 4,
    gearPending: { "celestial-weapon": 1 },
  });
  storage.set(SAVE_KEY, JSON.stringify(hostile));
  assert.deepEqual(loadSave(facade, now), hostile);
  assert.ok(!sameProgress(migrated, hostile));
});
