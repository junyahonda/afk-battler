import React from "react";
import { Castle, Flame, Shield, ShoppingBag, Swords, Trophy } from "lucide-react";
import { fmt, heroById } from "./game.js";
import { isDispatched } from "./bounties.js";
import { CURRENCIES, gearById } from "./gear.js";
import { GUILD_BOSSES } from "./wave5.js";
import {
  ARENA_SHOP,
  ARENA_TIERS,
  GUILD_CHESTS,
  GUILD_DAILY_HUNTS,
  GUILD_SHOP,
  arenaDailyRewards,
  arenaMilestoneRewards,
  arenaTier,
  buyArenaOffer,
  buyGuildOffer,
  canClaimArenaDaily,
  canClaimArenaRank,
  claimArenaDaily,
  claimArenaRank,
  claimGuildGear,
  claimTowerGear,
  guildAttemptsLeft,
  guildBossForDay,
  guildChestProgress,
  setArenaDefense,
  towerFloor,
  towerRewards,
} from "./modes.js";

const arenaPage = (page) =>
  ["arena", "arena-defense", "arena-shop"].includes(page);
const guildPage = (page) => ["guild", "guild-store"].includes(page);
export const isBattlePage = (page) =>
  page === "campaign" || page === "tower" || arenaPage(page) || guildPage(page);
export function BattleModeNav({ page, changePage }) {
  const modes = [
    ["campaign", "Campaign", Swords],
    ["tower", "Rift Tower", Castle],
    ["arena", "AFK Arena", Trophy],
    ["guild", "Guild Boss", Flame],
  ];
  return (
    <>
      <nav className="mode-nav" aria-label="Battle modes">
        {modes.map(([id, label, Icon]) => (
          <button
            key={id}
            aria-current={
              (id === "arena"
                ? arenaPage(page)
                : id === "guild"
                  ? guildPage(page)
                  : page === id)
                ? "true"
                : undefined
            }
            onClick={() => changePage(id)}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>
      {arenaPage(page) && (
        <nav className="mode-nav arena-nav" aria-label="Arena sections">
          {[
            ["arena", "Ladder", Trophy],
            ["arena-defense", "Defense squad", Shield],
            ["arena-shop", "Arena Shop", ShoppingBag],
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              aria-current={page === id ? "page" : undefined}
              onClick={() => changePage(id)}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>
      )}
      {guildPage(page) && (
        <nav className="mode-nav arena-nav" aria-label="Guild sections">
          {[
            ["guild", "Boss Hunt", Flame],
            ["guild-store", "Guild Store", ShoppingBag],
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              aria-current={page === id ? "page" : undefined}
              onClick={() => changePage(id)}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>
      )}
    </>
  );
}

export function rewardSummary(rewards) {
  return Object.entries(rewards)
    .filter(([, n]) => n)
    .map(([id, n]) => {
      if (id === "gear")
        return gearById(n).name + " (" + gearById(n).rarity + ")";
      if (id === "rating") return `${n > 0 ? "+" : "−"}${Math.abs(n)} rating`;
      const name = id === "gems" ? "Diamonds" : CURRENCIES[id].name;
      return `+${fmt(n)} ${name}`;
    })
    .join(" · ");
}

export function TowerPanel({ save, update }) {
  const nextBoss = (Math.floor(save.tower.best / 5) + 1) * 5;
  const floor = towerFloor(save.tower.best + 1);
  const pending = Object.entries(save.tower.gearPending);
  return (
    <section className="mode-panel" aria-labelledby="tower-progress">
      <div className="mode-panel-heading">
        <div>
          <h2 id="tower-progress">
            Floor {fmt(save.tower.best + 1)} · {floor.name}
          </h2>
          <p>
            {floor.boss
              ? `Boss floor: ${floor.boss.desc}`
              : `${floor.theme} squad`}
          </p>
        </div>
        <strong className="mode-badge">
          Personal best: {fmt(save.tower.best)}
        </strong>
      </div>
      <p>
        <strong>Floor {fmt(nextBoss)} milestone:</strong>{" "}
        {rewardSummary(towerRewards(nextBoss))}
      </p>
      <p>
        Bosses appear every 5 floors. Earn Mythic gear on the fifth and
        Celestial gear on the tenth floor of each cycle. Tower Diamonds go into
        your Moonstone wallet.
      </p>
      {pending.length > 0 && (
        <div className="mode-grid">
          {pending.map(([id, count]) => (
            <button
              key={id}
              type="button"
              className="secondary-button"
              disabled={save.gear.length >= 200}
              onClick={() => update((s) => claimTowerGear(s, id))}
            >
              Claim {gearById(id).name} ({fmt(count)})
            </button>
          ))}
          {save.gear.length >= 200 && (
            <p>Free an armory slot to claim your saved gear.</p>
          )}
        </div>
      )}
    </section>
  );
}

export function ArenaPanel({ save, update, startDefense, isBusy, changePage }) {
  const { arena } = save,
    tier = arenaTier(arena.rating);
  const defenseReady = arena.defense.some(
    (id) => id && !isDispatched(save, id),
  );
  return (
    <section className="mode-panel" aria-labelledby="arena-progress">
      <div className="mode-panel-heading">
        <div>
          <h2 id="arena-progress">
            {tier.name} · {fmt(arena.rating)} rating
          </h2>
          <p>
            {fmt(arena.wins)} wins / {fmt(arena.matches)} matches · Best{" "}
            {fmt(arena.best)} ({arenaTier(arena.best).name})
          </p>
        </div>
        <strong className="mode-badge">
          {fmt(save.arenaTokens)} Arena Tokens
        </strong>
      </div>
      <p>
        Fight themed AI squads. Wins earn rating and Arena Tokens; losses cost
        up to 12 rating. The ladder runs locally on this device.
      </p>
      <div className="mode-actions">
        <button
          className="secondary-button"
          disabled={!canClaimArenaDaily(arena)}
          onClick={() => update((s) => claimArenaDaily(s))}
        >
          {canClaimArenaDaily(arena)
            ? "Claim daily reward"
            : "Daily reward claimed"}
        </button>
        <span>
          {rewardSummary(arenaDailyRewards(arena))} · Resets at 00:00 UTC
        </span>
      </div>
      <div className="mode-actions">
        <button
          className="secondary-button"
          disabled={isBusy || !defenseReady}
          onClick={startDefense}
        >
          <Shield size={16} aria-hidden="true" /> Battle with defense squad
        </button>
        {!defenseReady && (
          <button
            className="secondary-button"
            onClick={() => changePage("arena-defense")}
          >
            Set available defenders
          </button>
        )}
      </div>
      <details className="rank-rewards">
        <summary>Rank milestones</summary>
        <ul className="mode-grid">
          {ARENA_TIERS.map(({ name, floor }, index) => (
            <li className="mode-card" key={name}>
              <h3>
                {name} · {floor} rating
              </h3>
              <p>{rewardSummary(arenaMilestoneRewards(index))}</p>
              <button
                className="secondary-button"
                disabled={!canClaimArenaRank(arena, index)}
                onClick={() => update((s) => claimArenaRank(s, index))}
                aria-label={`${arena.milestones & (1 << index) ? "Claimed" : "Claim"} ${name} milestone`}
              >
                {arena.milestones & (1 << index)
                  ? "Claimed"
                  : arena.best < floor
                    ? "Locked"
                    : "Claim reward"}
              </button>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

export function ArenaDefense({ save, update, owned, isBusy }) {
  return (
    <section className="mode-panel" aria-labelledby="arena-defense">
      <h2 id="arena-defense">Defense squad</h2>
      <p>
        Save a separate five-position lineup. Choose “Battle with defense squad”
        on the ladder to field these heroes instead of your main formation.
        Heroes on bounties sit out.
      </p>
      <div className="mode-actions">
        <button
          className="secondary-button"
          disabled={isBusy}
          onClick={() =>
            update((s) =>
              s.squad.reduce(
                (next, id, slot) => setArenaDefense(next, slot, id),
                {
                  ...s,
                  arena: { ...s.arena, defense: [] },
                },
              ),
            )
          }
        >
          Copy main formation
        </button>
      </div>
      <div className="defense-slots">
        {Array.from({ length: 5 }, (_, slot) => (
          <label key={slot}>
            Position {slot + 1}
            <select
              aria-label={`Position ${slot + 1}`}
              value={save.arena.defense[slot] || ""}
              disabled={isBusy}
              onChange={(e) => {
                const id = e.target.value || null;
                update((s) => setArenaDefense(s, slot, id));
              }}
            >
              <option value="">Empty</option>
              {owned.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                  {isDispatched(save, h.id) ? " (on bounty)" : ""}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </section>
  );
}

export function ArenaShop({ save, update, Portrait, notify }) {
  return (
    <section className="mode-panel" aria-labelledby="arena-shop">
      <div className="mode-panel-heading">
        <div>
          <h2 id="arena-shop">Arena Shop</h2>
          <p>
            Exchange Arena Tokens for recruits, Faction Emblems, and Mythic
            gear.
          </p>
        </div>
        <strong className="mode-badge">
          {fmt(save.arenaTokens)} Arena Tokens
        </strong>
      </div>
      <ul className="mode-grid">
        {ARENA_SHOP.map((offer) => {
          const hero = heroById(offer.hero),
            gear = gearById(offer.gear);
          const name =
            hero?.name || gear?.name || `${offer.emblems} Faction Emblems`;
          const full = gear && save.gear.length >= 200;
          return (
            <li key={offer.id} className="mode-card">
              {hero && <Portrait h={hero} />}
              <h3>{name}</h3>
              <p>
                {hero
                  ? save.heroes[hero.id]
                    ? "1 ascension copy"
                    : `${hero.rarity} ${hero.role}`
                  : gear
                    ? `Mythic ${gear.slot}`
                    : "Summon from a chosen universe"}
              </p>
              <button
                className="secondary-button"
                disabled={save.arenaTokens < offer.cost || full}
                aria-label={`Buy ${name} for ${offer.cost} Arena Tokens`}
                onClick={() => {
                  update((s) => buyArenaOffer(s, offer.id));
                  notify(`${name} purchased.`);
                }}
              >
                {full ? "Armory full" : `${offer.cost} Arena Tokens`}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function GuildBossPanel({ save, update, selectedBossId, onSelectBoss, isBusy }) {
  const dailyBoss = guildBossForDay();
  const boss =
    GUILD_BOSSES.find((b) => b.id === selectedBossId) || dailyBoss;
  const best = save.guild.best[boss.id] || 0;
  const left = guildAttemptsLeft(save.guild);
  const bestProgress = guildChestProgress(best, boss.id);
  const pending = Object.entries(save.guild.gearPending || {});
  return (
    <section className="mode-panel" aria-labelledby="guild-boss-heading">
      <div className="mode-panel-heading">
        <div>
          <h2 id="guild-boss-heading">
            {boss.name} {boss.id === dailyBoss.id ? "· Today's Hunt" : ""}
          </h2>
          <p>{boss.desc}</p>
        </div>
        <strong className="mode-badge">
          {fmt(save.guildCoins)} Guild Coins
        </strong>
      </div>
      <div className="guild-boss-pills" role="group" aria-label="Rotating Guild Bosses">
        {GUILD_BOSSES.map((b) => (
          <button
            key={b.id}
            type="button"
            className={"secondary-button" + (b.id === boss.id ? " active-boss" : "")}
            aria-pressed={b.id === boss.id}
            disabled={isBusy}
            onClick={() => onSelectBoss(b.id)}
          >
            {b.name}
            {b.id === dailyBoss.id ? " ★" : ""}
          </button>
        ))}
      </div>
      <p>
        <strong>Personal best:</strong> {fmt(best)} damage ({bestProgress.count}/
        {GUILD_CHESTS.length} chests) ·{" "}
        <strong>
          {left}/{GUILD_DAILY_HUNTS}
        </strong>{" "}
        rewarded hunts left today (resets 00:00 UTC). Practice runs still save
        your best damage.
      </p>
      <details className="rank-rewards">
        <summary>Damage-tier reward chests ({GUILD_CHESTS.length} tiers)</summary>
        <ul className="mode-grid">
          {GUILD_CHESTS.map((chest) => {
            const reached = best >= chest.damage;
            return (
              <li
                className={"mode-card" + (reached ? " chest-reached" : "")}
                key={chest.id}
              >
                <h3>
                  {chest.name} · {fmt(chest.damage)} dmg
                </h3>
                <p>
                  +{fmt(chest.gold)} Gold · +{fmt(chest.gems)} Diamonds · +
                  {fmt(chest.guildCoins)} Guild Coins
                  {chest.starStones ? ` · +${fmt(chest.starStones)} Star Stones` : ""}
                  {chest.gearTier ? ` · ${chest.gearTier[0].toUpperCase() + chest.gearTier.slice(1)} Gear` : ""}
                </p>
                <span className="mode-badge">
                  {reached ? "Best cleared" : "Unclaimed tier"}
                </span>
              </li>
            );
          })}
        </ul>
      </details>
      {pending.length > 0 && (
        <div className="mode-grid">
          {pending.map(([id, count]) => (
            <button
              key={id}
              type="button"
              className="secondary-button"
              disabled={save.gear.length >= 200}
              onClick={() => update((s) => claimGuildGear(s, id))}
            >
              Claim {gearById(id).name} ({fmt(count)})
            </button>
          ))}
          {save.gear.length >= 200 && (
            <p>Free an armory slot to claim your saved Guild Boss gear.</p>
          )}
        </div>
      )}
    </section>
  );
}

export function GuildStore({ save, update, Portrait, notify }) {
  return (
    <section className="mode-panel" aria-labelledby="guild-store-heading">
      <div className="mode-panel-heading">
        <div>
          <h2 id="guild-store-heading">Guild Store</h2>
          <p>
            Spend Guild Coins earned from 90-second Guild Boss hunts on
            exclusive Wave 5 heroes, Signature Relic materials, and endgame gear.
          </p>
        </div>
        <strong className="mode-badge">
          {fmt(save.guildCoins)} Guild Coins
        </strong>
      </div>
      <ul className="mode-grid">
        {GUILD_SHOP.map((offer) => {
          const hero = heroById(offer.hero),
            gear = gearById(offer.gear);
          const name =
            hero?.name ||
            gear?.name ||
            (offer.dust
              ? `${offer.dust} Relic Dust`
              : offer.emblems
                ? `${offer.emblems} Faction Emblems`
                : `${offer.starStones} Star Stones`);
          const desc = hero
            ? save.heroes[hero.id]
              ? "1 ascension copy"
              : `${hero.rarity} ${hero.role} · ${hero.universe}`
            : gear
              ? `${gear.rarity} ${gear.slot}`
              : offer.dust
                ? "Upgrade Signature Relics & enhance gear"
                : offer.emblems
                  ? "Unlock & upgrade Signature Relics or summon"
                  : "Craft Mythic & Celestial gear";
          const full = gear && save.gear.length >= 200;
          return (
            <li key={offer.id} className="mode-card">
              {hero && <Portrait h={hero} />}
              <h3>{name}</h3>
              <p>{desc}</p>
              <button
                className="secondary-button"
                disabled={(save.guildCoins || 0) < offer.cost || full}
                aria-label={`Buy ${name} for ${offer.cost} Guild Coins`}
                onClick={() => {
                  update((s) => buyGuildOffer(s, offer.id));
                  notify(`${name} purchased.`);
                }}
              >
                {full ? "Armory full" : `${offer.cost} Guild Coins`}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
