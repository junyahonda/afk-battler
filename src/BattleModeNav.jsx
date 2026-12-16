import React from "react";
import { Castle, Flame, Shield, ShoppingBag, Swords, Trophy } from "lucide-react";
import { fmt } from "./game.js";
import { CURRENCIES, gearById } from "./gear.js";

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
