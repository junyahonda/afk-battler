import React, { useState } from "react";
import {
  Hammer,
  ShoppingBag,
  Shield,
  Swords,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  GEAR,
  GEAR_SLOTS,
  GEAR_TIERS,
  GEAR_SETS,
  CURRENCIES,
  SHOP,
  gearById,
  gearStats,
  equippedSets,
  canCraftGear,
  craftGear,
  equipGear,
  enhanceGear,
  enhancementCost,
  salvageGear,
  buyOffer,
} from "./gear.js";
const bonusText = (bonus) => Object.entries(bonus).map(([stat, amount]) =>
  `+${Math.round(amount * 100)}% ${stat.toUpperCase()}`,
).join(", ");
export function EquipmentPicker({ save, hero, update, disabled = false }) {
  const sets = equippedSets(save.heroes[hero.id]?.equipment, save.gear);
  return (
    <>
    <div className="equipment-picker">
      {GEAR_SLOTS.map((slot) => (
        <label key={slot}>
          <span>
            {slot === "Weapon" ? <Swords size={14} /> : <Shield size={14} />}{" "}
            {slot}
          </span>
          <select
            aria-label={`${hero.name} ${slot}`}
            disabled={disabled}
            value={save.heroes[hero.id]?.equipment?.[slot] || ""}
            onChange={(e) =>
              update((s) => equipGear(s, hero.id, slot, e.target.value))
            }
          >
            <option value="">Empty {slot.toLowerCase()}</option>
            {save.gear
              .filter((item) => gearById(item.base).slot === slot)
              .map((item) => {
                const owner = Object.entries(save.heroes).find(
                  ([, h]) => h.equipment?.[slot] === item.uid,
                )?.[0];
                return (
                  <option key={item.uid} value={item.uid}>
                    {gearById(item.base).name} +{item.level}
                    {owner && owner !== hero.id ? " · transfer" : ""}
                  </option>
                );
              })}
          </select>
        </label>
      ))}
    </div>
    {sets.length > 0 && (
      <ul className="gear-set-summary" aria-label="Gear set bonuses">
        {sets.map(({ name, pieces, two, four }) => (
          <li key={name}>
            <strong>{name} · {pieces}/4 equipped</strong>
            <span>2 pieces: {bonusText(two)} · {pieces >= 2 ? "Active" : "Inactive"}</span>
            <span>4 pieces: {bonusText(four)} · {pieces >= 4 ? "Active" : "Inactive"}</span>
          </li>
        ))}
      </ul>
    )}
    </>
  );
}
export default function ShopForge({ save, heroes, update, tab, tier, navigate }) {
  const [heroId, setHeroId] = useState(save.squad.find(Boolean)),
    [message, setMessage] = useState("");
  const hero =
    heroes.find((h) => h.id === heroId && save.heroes[h.id]) ||
    heroes.find((h) => save.heroes[h.id]);
  const act = (fn, note) => {
    update(fn);
    setMessage(note);
  };
  return (
    <section className="shop-forge">
      <div className="forge-banner">
        <div>
          <span className="tiny-label">THE CROSSOVER WORKSHOP</span>
          <h2>
            A little steel.
            <br />A lot of possibility.
          </h2>
          <p>
            Four gear slots. Six rarities. Match two or four pieces for set bonuses.
          </p>
        </div>
        <Hammer size={70} strokeWidth={1} />
      </div>
      <div className="currency-grid">
        {Object.entries(CURRENCIES).map(([key, c]) => (
          <div key={key} title={c.source}>
            <span className="currency-symbol">{c.symbol}</span>
            <div>
              <strong>{save[key].toLocaleString()}</strong>
              <small>{c.name}</small>
            </div>
          </div>
        ))}
      </div>
      <div className="filter-row" aria-label="Workshop sections">
        {["Forge", "Shop"].map((name) => (
          <button
            key={name}
            className={tab === name ? "active" : ""}
            aria-pressed={tab === name}
            onClick={() => {
              navigate({ forgeTab: name });
              setMessage("");
            }}
          >
            {name === "Forge" ? (
              <Hammer size={15} />
            ) : (
              <ShoppingBag size={15} />
            )}{" "}
            {name}
          </button>
        ))}
      </div>
      {message && (
        <p role="status" className="notice">
          {message}
        </p>
      )}
      {tab === "Shop" ? (
        <>
          <p className="notice">
            No real money. Arena Tokens come from chapter bosses; Faction
            Emblems recruit from a chosen universe in Summon.
          </p>
          <div className="shop-grid">
            {SHOP.map((offer) => (
              <article className="shop-card" key={offer.id}>
                <span className="gear-icon">
                  <Sparkles />
                </span>
                <span className="tiny-label">
                  {offer.amount} {CURRENCIES[offer.gain].name}
                </span>
                <h3>{offer.name}</h3>
                <p>{offer.desc}</p>
                <button
                  className="secondary-button full"
                  disabled={save[offer.pay] < offer.cost}
                  onClick={() =>
                    act(
                      (s) => buyOffer(s, offer.id),
                      `${offer.name} purchased.`,
                    )
                  }
                >
                  Buy · {offer.cost.toLocaleString()}{" "}
                  {CURRENCIES[offer.pay].name}
                </button>
              </article>
            ))}
          </div>
          <div className="currency-guide">
            <h3>Earn while you adventure</h3>
            {Object.entries(CURRENCIES).map(([key, c]) => (
              <p key={key}>
                <b>{c.name}</b>
                <span>{c.source}</span>
              </p>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="forge-loadout">
            <label className="forge-hero-label">
              Gear a hero
              <select
                aria-label="Gear a hero"
                value={hero.id}
                onChange={(e) => setHeroId(e.target.value)}
              >
                {heroes
                  .filter((h) => save.heroes[h.id])
                  .map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
              </select>
            </label>
            <EquipmentPicker save={save} hero={hero} update={update} />
            <small className="quiet">
              Gear transfers between heroes, never duplicates. Stats apply to
              the next battle.
            </small>
          </div>
          <div className="section-title">
            <h2>Craft equipment</h2>
            <span className="quiet">Spend crafting materials</span>
          </div>
          <div className="filter-row">
            {GEAR_TIERS.map((name) => (
              <button
                key={name}
                className={tier === name ? "active" : ""}
                aria-pressed={tier === name}
                onClick={() => navigate({ forgeTier: name })}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="gear-grid">
            {GEAR.filter((g) => g.rarity === tier).map((g) => (
              <article
                className={`gear-card tier-${g.rarity.toLowerCase()}`}
                key={g.id}
              >
                <span className="gear-icon">
                  {g.slot === "Weapon" ? <Swords /> : <Shield />}
                </span>
                <span className="tiny-label">
                  {g.rarity} · {g.slot} · {GEAR_SETS[g.set].name} set
                </span>
                <h3>{g.name}</h3>
                <p>
                  ATK +{g.atk} · HP +{g.hp}
                </p>
                <p>2 pieces: {bonusText(GEAR_SETS[g.set].two)} · 4 pieces: {bonusText(GEAR_SETS[g.set].four)}</p>
                <button
                  className="secondary-button full"
                  disabled={!canCraftGear(save, g)}
                  onClick={() =>
                    act(
                      (s) => craftGear(s, g.id),
                      `${g.name} crafted. Equip it in a hero's loadout below.`,
                    )
                  }
                >
                  Craft · {Object.entries(g.materials).map(([key, amount]) =>
                    `${amount} ${CURRENCIES[key].name}`,
                  ).join(" + ")}
                </button>
              </article>
            ))}
          </div>
          <div className="section-title">
            <h2>
              Armory <span>{save.gear.length}/200</span>
            </h2>
          </div>
          <p className="notice">
            Enhance up to +10 with Gold and Relic Dust. Salvage unequipped gear
            for half its crafting tokens and bonus dust. Your first four pieces
            are on the house.
          </p>
          <div className="gear-grid">
            {save.gear.map((item) => {
              const g = gearById(item.base),
                bonus = gearStats(item),
                cost = enhancementCost(item),
                owner = heroes.find((h) =>
                  Object.values(save.heroes[h.id]?.equipment || {}).includes(
                    item.uid,
                  ),
                );
              return (
                <article
                  className={`gear-card tier-${g.rarity.toLowerCase()}`}
                  key={item.uid}
                >
                  <span className="tiny-label">
                    {g.rarity} · {g.slot} · {GEAR_SETS[g.set].name} set
                  </span>
                  <h3>
                    {g.name} <em>+{item.level}</em>
                  </h3>
                  <p>
                    ATK +{bonus.atk} · HP +{bonus.hp}
                  </p>
                  <span className={owner ? "equipped-label" : "quiet"}>
                    {owner ? `Equipped · ${owner.name}` : "Unequipped"}
                  </span>
                  <button
                    className="primary-button full"
                    disabled={
                      item.level >= 10 ||
                      save.gold < cost.gold ||
                      save.dust < cost.dust
                    }
                    onClick={() =>
                      act(
                        (s) => enhanceGear(s, item.uid),
                        `${g.name} enhanced to +${item.level + 1}.`,
                      )
                    }
                  >
                    {item.level >= 10
                      ? "Max enhancement"
                      : `Enhance · ${cost.gold.toLocaleString()} Gold + ${cost.dust} Dust`}
                  </button>
                  <div className="gear-card-actions">
                    <button
                      className="secondary-button"
                      onClick={() =>
                        act(
                          (s) => equipGear(s, hero.id, g.slot, item.uid),
                          `${g.name} equipped to ${hero.name}.`,
                        )
                      }
                      disabled={owner?.id === hero.id}
                    >
                      Equip to {hero.name}
                    </button>
                    <button
                      className="icon-btn"
                      disabled={!!owner}
                      aria-label={`Salvage ${g.name}`}
                      title={
                        owner
                          ? "Unequip before salvaging"
                          : "Salvage for tokens and dust"
                      }
                      onClick={() =>
                        act(
                          (s) => salvageGear(s, item.uid),
                          `${g.name} salvaged.`,
                        )
                      }
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          {!save.gear.length && (
            <p className="notice">
              Your armory is empty. Craft a piece above to get started.
            </p>
          )}
        </>
      )}
    </section>
  );
}
