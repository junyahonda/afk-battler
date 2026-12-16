import test from "node:test";
import assert from "node:assert/strict";
import {
  HEROES,
  freshSave,
  heroById,
  heroPower,
  levelUpStrongest,
  autoFormTeam,
  topUpMoonstones,
  MOONSTONE_TOP_UP,
  strongestHeroes,
} from "../src/game.js";
import { BOUNTIES } from "../src/bounties.js";

const withHeroes = (ids, extra = {}) => {
  const s = freshSave();
  for (const [i, id] of ids.entries()) s.heroes[id] = { level: 1 + i * 5, stars: 1, copies: 0 };
  return { ...s, ...extra };
};

test("top up adds Moonstones without touching other progress", () => {
  const s = freshSave();
  const next = topUpMoonstones(s);
  assert.equal(next.gems, s.gems + MOONSTONE_TOP_UP);
  assert.equal(next.gold, s.gold);
  assert.equal(topUpMoonstones(s, -5), s);
});

test("auto team picks the five strongest heroes with tanks up front", () => {
  const ids = HEROES.slice(0, 12).map((h) => h.id);
  const s = withHeroes(ids, { squad: [ids[0]] });
  const next = autoFormTeam(s);
  const top = strongestHeroes(s, 5);
  assert.equal(next.squad.length, 5);
  assert.deepEqual([...next.squad].sort(), [...top].sort());
  const tanks = next.squad.filter((id) => heroById(id).role === "Tank");
  assert.deepEqual(next.squad.slice(0, Math.min(2, tanks.length)), tanks.slice(0, 2));
  const weakest = Math.min(...next.squad.map((id) => heroPower(s, id)));
  for (const id of ids.filter((id) => !next.squad.includes(id)))
    assert.ok(heroPower(s, id) <= weakest);
  assert.equal(autoFormTeam(next), next);
});

test("auto team skips heroes away on bounties", () => {
  const ids = HEROES.slice(0, 8).map((h) => h.id);
  const s = withHeroes(ids);
  const strongest = strongestHeroes(s, 1)[0];
  const busy = { ...s, bounties: { [BOUNTIES[0].id]: { heroId: strongest } } };
  const next = autoFormTeam(busy);
  assert.ok(!next.squad.includes(strongest));
  assert.equal(next.squad.length, 5);
});

test("level up strongest spends resources only on the top heroes", () => {
  const ids = HEROES.slice(0, 8).map((h) => h.id);
  const s = withHeroes(ids, { gold: 50000, essence: 5000 });
  const top = strongestHeroes(s, 5);
  const r = levelUpStrongest(s);
  assert.ok(r.levels > 0);
  assert.ok(r.save.gold < s.gold);
  for (const id of ids) {
    const gained = r.save.heroes[id].level - s.heroes[id].level;
    if (top.includes(id)) assert.ok(gained >= 0);
    else assert.equal(gained, 0);
  }
  assert.equal(levelUpStrongest({ ...s, gold: 0, essence: 0 }).levels, 0);
});
