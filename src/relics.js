export const MAX_SIG_RELIC = 30;

export const SIG_MILESTONES = [
  {
    level: 10,
    name: "Opening Surge",
    desc: "Begins every battle with +25 starting Energy.",
  },
  {
    level: 20,
    name: "Mastery Edge",
    desc: "+12% critical strike chance and +15% skill & ultimate damage.",
  },
  {
    level: 30,
    name: "Ascendant Aegis",
    desc: "Every ultimate grants a 15% max-HP shield and refunds 18 Energy.",
  },
];

const nouns = {
  Tank: "Aegis",
  Ranger: "Quiver",
  Mage: "Grimoire",
  Assassin: "Edge",
  Support: "Chalice",
};

export function signatureRelicInfo(hero) {
  if (!hero) return null;
  const noun = nouns[hero.role] || "Crest";
  return {
    name: `${hero.name}'s ${noun} of ${hero.skill}`,
    subtitle: `${hero.element} ${hero.role} Signature Relic`,
  };
}

export function sigRelicTier(level) {
  if (level === null || level === undefined) return 0;
  if (level >= 30) return 4;
  if (level >= 20) return 3;
  if (level >= 10) return 2;
  return 1;
}

export function sigRelicBonus(level) {
  if (level === null || level === undefined || !Number.isInteger(level) || level < 0) {
    return {
      hp: 0,
      atk: 0,
      startEnergy: 0,
      critBonus: 0,
      skillMult: 1,
      ultShield: 0,
      ultRefund: 0,
    };
  }
  const clamped = Math.min(MAX_SIG_RELIC, level);
  const stat = 0.04 + clamped * 0.015;
  return {
    hp: stat,
    atk: stat,
    startEnergy: clamped >= 10 ? 25 : 0,
    critBonus: clamped >= 20 ? 0.12 : 0,
    skillMult: clamped >= 20 ? 1.15 : 1,
    ultShield: clamped >= 30 ? 0.15 : 0,
    ultRefund: clamped >= 30 ? 18 : 0,
  };
}

export function sigRelicCost(currentLevel) {
  if (currentLevel === null || currentLevel === undefined) {
    return { emblems: 10, dust: 30, guildCoins: 0 };
  }
  if (!Number.isInteger(currentLevel) || currentLevel < 0 || currentLevel >= MAX_SIG_RELIC) {
    return null;
  }
  const next = currentLevel + 1;
  if (next <= 10) {
    return {
      emblems: 2 + Math.floor(next / 2),
      dust: 15 + next * 5,
      guildCoins: 0,
    };
  }
  if (next <= 20) {
    const step = next - 10;
    return {
      emblems: 4 + Math.floor(step / 2),
      dust: 35 + step * 6,
      guildCoins: 20 + step * 8,
    };
  }
  const step = next - 20;
  return {
    emblems: 6 + Math.floor(step / 2),
    dust: 60 + step * 8,
    guildCoins: 60 + step * 14,
  };
}

export function canUpgradeSigRelic(save, heroId) {
  const owned = save?.heroes?.[heroId];
  if (!owned) return false;
  const cost = sigRelicCost(owned.sigRelic ?? null);
  if (!cost) return false;
  return (
    (save.emblems || 0) >= cost.emblems &&
    (save.dust || 0) >= cost.dust &&
    (save.guildCoins || 0) >= cost.guildCoins
  );
}

export function upgradeSigRelic(save, heroId) {
  if (!canUpgradeSigRelic(save, heroId)) return save;
  const owned = save.heroes[heroId];
  const current = owned.sigRelic ?? null;
  const cost = sigRelicCost(current);
  const nextLevel = current === null ? 0 : current + 1;
  return {
    ...save,
    emblems: save.emblems - cost.emblems,
    dust: save.dust - cost.dust,
    guildCoins: save.guildCoins - cost.guildCoins,
    heroes: {
      ...save.heroes,
      [heroId]: {
        ...owned,
        sigRelic: nextLevel,
      },
    },
  };
}
