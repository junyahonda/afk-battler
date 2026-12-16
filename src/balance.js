export const combatPower = (hp, atk) => hp * 0.12 + atk * 2.5;

const attackRange = {
  Tank: [110, 155], Support: [106, 145], Mage: [170, 221],
  Ranger: [156, 205], Assassin: [172, 213],
};
const rarityScale = { Rare: 1, Epic: 1.035, Legendary: 1.075 };
export function balanceHero(hero) {
  const scale = rarityScale[hero.rarity];
  const [min, max] = attackRange[hero.role];
  return {
    ...hero,
    hp: Math.round(hero.hp * scale),
    atk: Math.round(Math.min(max, Math.max(min, hero.atk)) * scale),
    ...(hero.technique && {
      techniquePower: Math.min(hero.techniquePower, 1 + 0.15 * (hero.cadence || 3)),
    }),
  };
}

export function scaleEnemyPower(units, target) {
  const multiplier = target / units.reduce((sum, u) => sum + combatPower(u.maxHp, u.atk), 0);
  return units.map((u) => {
    const hp = Math.max(1, Math.round(u.maxHp * multiplier));
    return { ...u, hp, maxHp: hp, atk: u.atk * multiplier };
  });
}
