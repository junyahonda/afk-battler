import { HEROES } from "./game.js";

export const OWNERSHIP_FILTERS = ["All", "Owned", "Not Owned"];

const heroArtIndex = new Map(
  HEROES.map((hero, index) => [hero.id, Number.isInteger(hero.art) ? hero.art : index]),
);

const heroSearchText = new Map(
  HEROES.map((hero) => [
    hero.id,
    [hero.name, hero.title, hero.element, hero.role, hero.universe, hero.franchise, hero.lore]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
  ]),
);

export function heroPortraitUrl(hero) {
  if (!hero) return null;
  const artIndex = heroArtIndex.has(hero.id)
    ? heroArtIndex.get(hero.id)
    : Number.isInteger(hero.art)
      ? hero.art
      : undefined;
  return artIndex !== undefined ? `/art/hero-${artIndex}.webp` : null;
}

export function filterHeroCollection(
  heroes,
  ownedHeroes = {},
  { role = "All", universe = "All", ownership = "All", query = "" } = {},
) {
  const needle = query.trim().toLowerCase();
  const ownedMap = ownedHeroes && typeof ownedHeroes === "object" ? ownedHeroes : {};
  return heroes.filter((hero) => {
    if (role !== "All" && hero.role !== role) return false;
    if (universe !== "All" && hero.universe !== universe) return false;
    const isOwned = Boolean(ownedMap[hero.id]);
    if (ownership === "Owned" && !isOwned) return false;
    if (ownership === "Not Owned" && isOwned) return false;
    if (!needle) return true;
    const text =
      heroSearchText.get(hero.id) ??
      [hero.name, hero.title, hero.element, hero.role, hero.universe, hero.franchise, hero.lore]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
    return text.includes(needle);
  });
}
