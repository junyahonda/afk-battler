import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { HEROES, freshSave } from "../src/game.js";
import {
  OWNERSHIP_FILTERS,
  filterHeroCollection,
  heroPortraitUrl,
} from "../src/collection.js";

test("every hero across all 405 has a unique existing illustrated WebP portrait", () => {
  assert.equal(HEROES.length, 405);
  const seen = new Set();
  for (const hero of HEROES) {
    const url = heroPortraitUrl(hero);
    assert.match(url, /^\/art\/hero-\d+\.webp$/, hero.id);
    assert.ok(!seen.has(url), `duplicate portrait ${url} for ${hero.id}`);
    seen.add(url);
    const filePath = fileURLToPath(new URL(`../public${url}`, import.meta.url));
    assert.ok(existsSync(filePath), `missing file ${filePath}`);
    assert.ok(statSync(filePath).size > 4000, `suspiciously small portrait ${filePath}`);
  }
  assert.equal(seen.size, 405);
});

test("hero collection filters cleanly by Owned, Not Owned, role, universe, and search", () => {
  assert.deepEqual(OWNERSHIP_FILTERS, ["All", "Owned", "Not Owned"]);
  const save = freshSave(1000);
  const ownedCount = Object.keys(save.heroes).length;
  assert.equal(ownedCount, 5);

  const all = filterHeroCollection(HEROES, save.heroes, { ownership: "All" });
  const owned = filterHeroCollection(HEROES, save.heroes, { ownership: "Owned" });
  const notOwned = filterHeroCollection(HEROES, save.heroes, { ownership: "Not Owned" });

  assert.equal(all.length, HEROES.length);
  assert.equal(owned.length, ownedCount);
  assert.equal(notOwned.length, HEROES.length - ownedCount);
  assert.ok(owned.every((h) => Boolean(save.heroes[h.id])));
  assert.ok(notOwned.every((h) => !save.heroes[h.id]));

  const ownedTanks = filterHeroCollection(HEROES, save.heroes, {
    ownership: "Owned",
    role: "Tank",
  });
  assert.deepEqual(ownedTanks.map((h) => h.id), ["aurel"]);

  const notOwnedNintendo = filterHeroCollection(HEROES, save.heroes, {
    ownership: "Not Owned",
    universe: "Nintendo",
  });
  assert.ok(notOwnedNintendo.length > 0);
  assert.ok(notOwnedNintendo.every((h) => h.universe === "Nintendo" && !save.heroes[h.id]));

  const searchedOwned = filterHeroCollection(HEROES, save.heroes, {
    ownership: "Owned",
    query: "wildwood archer",
  });
  assert.deepEqual(searchedOwned.map((h) => h.id), ["lyra"]);
  assert.deepEqual(
    filterHeroCollection(HEROES, save.heroes, { ownership: "Not Owned", query: "wildwood archer" }),
    [],
  );
});
