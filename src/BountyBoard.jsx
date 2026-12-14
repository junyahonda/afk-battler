import React, { useEffect, useState } from "react";
import { CURRENCIES, gearById } from "./gear.js";
import {
  BOUNTIES,
  canDispatch,
  claimBounty,
  dispatchBounty,
} from "./bounties.js";

export default function BountyBoard({ save, heroes, update, fighting }) {
  const [now, setNow] = useState(Date.now),
    [selected, setSelected] = useState({});
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const reserves = heroes.filter(
    (h) => canDispatch(save, h.id) && !fighting.includes(h.id),
  );
  const act = (event, apply) => {
    event.currentTarget.closest("article").querySelector("h3").focus();
    update(apply);
  };
  return (
    <>
      <span className="eyebrow">REWARDS WHILE YOU REST</span>
      <h2>AFK Bounty Board</h2>
      <p>
        Dispatch reserve heroes who aren't in your formation. Contracts run
        while offline; heroes return when you claim their rewards.
      </p>
      <p className="bounty-wallet">
        Star Stones: <strong>{save.starStones}</strong> · Bounty Seals:{" "}
        <strong>{save.bountySeals}</strong>
      </p>
      {!reserves.length && (
        <p className="bounty-wallet">
          No reserve heroes available. Recruit at the Celestial Gate or make
          room in your formation.
        </p>
      )}
      <div className="bounty-contracts">
        {BOUNTIES.map((b) => {
          const job = save.bounties[b.id],
            seconds = job
              ? Math.max(
                  0,
                  Math.ceil((job.startedAt + b.duration - now) / 1000),
                )
              : 0,
            hero = heroes.find((h) => h.id === job?.heroId),
            selection = reserves.find((h) => h.id === selected[b.id])?.id || "",
            armoryFull = b.gear && save.gear.length >= 200;
          return (
            <article className="bounty-contract" key={b.id}>
              <h3 tabIndex={-1}>
                {b.name} · {b.duration / 3600000}h
              </h3>
              <p>{b.description}</p>
              <p>
                {Object.entries(b.rewards)
                  .map(([k, v]) => `${v} ${CURRENCIES[k].name}`)
                  .join(" · ")}
                {b.gear && ` · ${gearById(b.gear).name}`}
              </p>
              {job ? (
                <>
                  <p>
                    {hero?.name} ·{" "}
                    {seconds
                      ? `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m ${seconds % 60}s remaining`
                      : "Ready to claim"}
                  </p>
                  {armoryFull && (
                    <p>Clear a space in the Forge armory to claim this gear.</p>
                  )}
                  <button
                    className="secondary-button full"
                    disabled={seconds > 0 || armoryFull}
                    onClick={(e) => act(e, (s) => claimBounty(s, b.id))}
                  >
                    Claim {b.name}
                  </button>
                </>
              ) : (
                <>
                  <label className="bounty-selector">
                    Choose a reserve hero
                    <select
                      aria-label={`Reserve hero for ${b.name}`}
                      value={selection}
                      onChange={(e) =>
                        setSelected({ ...selected, [b.id]: e.target.value })
                      }
                    >
                      <option value="">Select a hero</option>
                      {reserves.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="primary-button full"
                    disabled={!selection}
                    onClick={(e) => {
                      const startedAt = Date.now();
                      setNow(startedAt);
                      act(e, (s) =>
                        dispatchBounty(s, b.id, selection, startedAt),
                      );
                    }}
                  >
                    Dispatch to {b.name}
                  </button>
                </>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
