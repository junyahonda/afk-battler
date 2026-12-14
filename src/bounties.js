import { addGear } from "./gear.js";

const hour = 3600000;
export const BOUNTIES = [
  {
    id: "lost-delivery",
    name: "Lost Delivery",
    description: "Escort an overdue parcel through Pipe Dream Province.",
    duration: hour,
    rewards: { starStones: 3, bountySeals: 2, forgeTokens: 10 },
  },
  {
    id: "signal-watch",
    name: "Signal Watch",
    description: "Watch the studios' antenna for unwanted reruns.",
    duration: 4 * hour,
    rewards: { starStones: 8, bountySeals: 4 },
    gear: "epic-helm",
  },
  {
    id: "starlight-vault",
    name: "Starlight Vault",
    description: "Recover a suit of armor after the All-Star afterparty.",
    duration: 8 * hour,
    rewards: { starStones: 14, bountySeals: 7 },
    gear: "mythic-armor",
  },
];

export const isDispatched = (s, heroId) =>
  BOUNTIES.some(({ id }) => s.bounties?.[id]?.heroId === heroId);

export function canDispatch(s, heroId) {
  return (
    Object.hasOwn(s.heroes, heroId) &&
    !s.squad.includes(heroId) &&
    !isDispatched(s, heroId)
  );
}

export function cleanBounties(raw, s, now) {
  const bounties = {};
  for (const { id } of BOUNTIES) {
    const job = raw?.[id];
    if (
      !job ||
      typeof job.heroId !== "string" ||
      !Number.isSafeInteger(job.startedAt) ||
      job.startedAt < 0 ||
      job.startedAt > now ||
      !canDispatch({ ...s, bounties }, job.heroId)
    )
      continue;
    bounties[id] = { heroId: job.heroId, startedAt: job.startedAt };
  }
  return bounties;
}

export function dispatchBounty(s, id, heroId, now = Date.now()) {
  if (
    !BOUNTIES.some((b) => b.id === id) ||
    s.bounties[id] ||
    !canDispatch(s, heroId)
  )
    return s;
  const bounties = { ...s.bounties, [id]: { heroId, startedAt: now } };
  return { ...s, bounties };
}

export function claimBounty(s, id, now = Date.now()) {
  const bounty = BOUNTIES.find((b) => b.id === id),
    job = s.bounties[id];
  if (!bounty || !job || now < job.startedAt + bounty.duration) return s;
  const next = bounty.gear ? addGear(s, bounty.gear) : s;
  if (bounty.gear && next === s) return s;
  const bounties = { ...s.bounties };
  delete bounties[id];
  return {
    ...next,
    bounties,
    ...Object.fromEntries(
      Object.entries(bounty.rewards).map(([k, v]) => [k, next[k] + v]),
    ),
  };
}
