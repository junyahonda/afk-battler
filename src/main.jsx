import React, { Component, memo, Suspense, useState, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import {
  Swords,
  Users,
  Sparkles,
  Map as MapIcon,
  Backpack,
  Settings,
  ChevronRight,
  ChevronLeft,
  Volume2,
  VolumeX,
  Shield,
  Flame,
  Leaf,
  Droplets,
  Sun,
  Moon,
  Star,
  Plus,
  ChevronsUp,
  Check,
  Coins,
  Gem,
  Hourglass,
  Gift,
  ArrowUp,
  Heart,
  Zap,
  X,
  Play,
  Pause,
  RotateCcw,
  Download,
  Upload,
  Info,
  Trophy,
  Lock,
  Compass,
  ArrowRight,
  Target,
  Hammer,
} from "lucide-react";
import {
  SAVE_KEY,
  loadSave,
  HEROES,
  UNIVERSES,
  ENEMIES,
  RELICS,
  ELEMENTS,
  heroById,
  fmt,
  freshSave,
  cleanSave,
  sameProgress,
  stats,
  autoEquipBest,
  squadPowerBreakdown,
  setFormationSlot,
  synergy,
  levelCost,
  levelUp,
  levelUpStrongest,
  autoFormTeam,
  topUpMoonstones,
  MOONSTONE_TOP_UP,
  ascend,
  equipRelic,
  forgeRelic,
  summon,
  stageInfo,
  CAMPAIGN_STAGES,
  rewards,
  victory,
  loot,
  claimLoot,
  offline,
  daily,
  makeBattle,
  tickBattle,
} from "./game.js";
import { combatPower } from "./balance.js";
import "./style.css";
import { isDispatched } from "./bounties.js";
import { VectorPortrait, HeroAccents, CombatEffects, fighterPositions } from "./visuals.jsx";
import { OWNERSHIP_FILTERS, filterHeroCollection, heroPortraitUrl } from "./collection.js";
import { useGameHistory } from "./useGameHistory.js";
import { battleModesUrl, bountyBoardUrl, shopForgeUrl } from "virtual:panel-urls";
import { createPanelLoader } from "./panelLoader.js";
import { COMBAT_STEP, createCombatClock, createCombatStore } from "./combatClock.js";
import { combatCue, createFeedback, summonCue } from "./feedback.js";
import { BattleModeNav, isBattlePage, rewardSummary } from "./BattleModeNav.jsx";
import {
  GUILD_CHESTS,
  arenaMatchRewards,
  guildBossForDay,
  guildChestProgress,
  settleArena,
  settleGuildBoss,
  settleTower,
  towerRewards,
} from "./modes.js";
import {
  MAX_SIG_RELIC,
  SIG_MILESTONES,
  canUpgradeSigRelic,
  sigRelicBonus,
  sigRelicCost,
  sigRelicTier,
  signatureRelicInfo,
  upgradeSigRelic,
} from "./relics.js";

class PanelBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? (
      <div className="notice">
        <p role="status">Panel unavailable offline</p>
        <button className="secondary-button" onClick={this.props.onRetry}>Retry</button>
      </div>
    ) : this.props.children;
  }
}

function deferredPanel(url, name = "default") {
  const panels = createPanelLoader(url, name);
  return function DeferredPanel(props) {
    const [attempt, setAttempt] = useState(0);
    const [Panel, setPanel] = useState(() => panels.current);
    function retry() {
      const nextPanel = panels.retry();
      setPanel(() => nextPanel);
      setAttempt((value) => value + 1);
    }
    return (
      <PanelBoundary key={attempt} onRetry={retry}>
        <Suspense fallback={<p className="notice" role="status">Loading…</p>}>
          <Panel {...props} />
        </Suspense>
      </PanelBoundary>
    );
  };
}

const ShopForge = deferredPanel(shopForgeUrl);
const EquipmentPicker = deferredPanel(shopForgeUrl, "EquipmentPicker");
const BountyBoard = deferredPanel(bountyBoardUrl);
const lazyBattlePanel = (name) => deferredPanel(battleModesUrl, name);
const ArenaDefense = lazyBattlePanel("ArenaDefense");
const ArenaPanel = lazyBattlePanel("ArenaPanel");
const ArenaShop = lazyBattlePanel("ArenaShop");
const GuildBossPanel = lazyBattlePanel("GuildBossPanel");
const GuildStore = lazyBattlePanel("GuildStore");
const TowerPanel = lazyBattlePanel("TowerPanel");

const HERO_PAGE_SIZE = 24;
const enemySearchIndex = ENEMIES.map((h) => [
  h, [h.name, h.role, h.element, h.theme].join(" ").toLowerCase(),
]);
const universeCounts = new Map(UNIVERSES.map((universe) => [
  universe, HEROES.reduce((count, hero) => count + Number(hero.universe === universe), 0),
]));

function CollectionGrid({ items, className, renderCard }) {
  const [page, setPage] = useState(0);
  const heading = useRef(null);
  const changedPage = useRef(false);
  const lastPage = Math.max(0, Math.ceil(items.length / HERO_PAGE_SIZE) - 1);
  const current = Math.min(page, lastPage);
  const from = current * HERO_PAGE_SIZE;
  const to = Math.min(from + HERO_PAGE_SIZE, items.length);
  useEffect(() => {
    if (changedPage.current) {
      changedPage.current = false;
      heading.current?.focus();
      heading.current?.scrollIntoView({ block: "nearest" });
    }
  }, [current]);
  function changePage(next) {
    changedPage.current = true;
    setPage(next);
  }
  if (!items.length) return <p className="quiet">No matches found.</p>;
  return (
    <>
      <p className="quiet collection-range" ref={heading} tabIndex={-1} role="status">
        Showing {from + 1}–{to} of {items.length}
      </p>
      <div className={className}>{items.slice(from, to).map(renderCard)}</div>
      {lastPage > 0 && (
        <nav className="collection-pagination" aria-label="Collection pages">
          <button className="secondary-button" disabled={!current} onClick={() => changePage(current - 1)}>
            <ChevronLeft size={16} /> Previous
          </button>
          <span>Page {current + 1} of {lastPage + 1}</span>
          <button className="secondary-button" disabled={current === lastPage} onClick={() => changePage(current + 1)}>
            Next <ChevronRight size={16} />
          </button>
        </nav>
      )}
    </>
  );
}

const ICONS = { Grove: Leaf, Flame, Tide: Droplets, Void: Moon, Light: Sun };
function Element({ name, size = 14 }) {
  const I = ICONS[name] || Leaf;
  return <I size={size} style={{ color: ELEMENTS[name] }} />;
}
function Portrait({ h, className = "" }) {
  const source = heroPortraitUrl(h),
    [failedSource, setFailedSource] = useState(null);
  if (!source || failedSource === source)
    return <VectorPortrait h={h} className={className} />;
  return (
    <img
      className={"portrait " + className}
      src={source}
      alt={h.name}
      draggable="false"
      loading="lazy"
      decoding="async"
      onError={() => setFailedSource(source)}
    />
  );
}
function Resource({ type, value, small = false }) {
  const I = type === "gold" ? Coins : type === "gems" ? Gem : Sparkles;
  return (
    <span className={"resource " + type + (small ? " small" : "")}>
      <I size={small ? 15 : 18} />
      <b>{fmt(value)}</b>
    </span>
  );
}
function Stars({ n = 1 }) {
  return (
    <span className="stars">
      {Array.from({ length: n }, (_, i) => (
        <Star key={i} size={10} fill="currentColor" />
      ))}
    </span>
  );
}

// Each fighter is layered vector art: silhouettes remain crisp on small Android screens.
const FighterArt = memo(function FighterArt({ u }) {
  const mage = ["Mage", "Support"].includes(u.role),
    tank = u.role === "Tank",
    ranger = u.role === "Ranger";
  return (
    <svg viewBox="0 0 100 125" className="fighter-art" aria-hidden="true">
      <defs>
        <linearGradient id={"body-" + u.id} x2="1" y2="1">
          <stop stopColor={u.color} />
          <stop offset="1" stopColor="#263f3a" />
        </linearGradient>
      </defs>
      <ellipse cx="49" cy="116" rx="27" ry="6" fill="#061511" opacity=".5" />
      <g className="body">
        <path d="M29 54 Q48 42 69 55 L80 108 20 108Z" fill="#162d2a" />
        <path
          d="M31 58 18 95 30 99 44 70M65 57 82 88 73 96 55 71"
          fill={u.color}
        />
        <path d="m35 91-4 24 13 1 8-23 5 23 13-1-6-26" fill="#243a36" />
        <path d="m29 110 16 1v8H27Zm26 1 15-1 4 9H55Z" fill="#152521" />
        <path
          d="M31 55 Q49 47 66 55 L70 91 Q50 103 29 91Z"
          fill={"url(#body-" + u.id + ")"}
          stroke="#d6c895"
          strokeWidth="1.2"
        />
        <path d="m34 57 15 27 15-27-15 7Z" fill="#e5d9ad" opacity=".6" />
        <path d="M29 86h41v7H29Z" fill="#2a3029" />
        <circle cx="49" cy="90" r="4" fill="#dfc075" />
        <path d="M31 30 Q28 7 51 9 Q77 11 70 39L59 48 35 44Z" fill={u.hair} />
        <ellipse
          cx="50"
          cy="37"
          rx="17"
          ry="19"
          fill={
            u.side === "enemy"
              ? "#b3a1a0"
              : u.id === "flora" || u.id === "oak"
                ? "#bd916c"
                : "#efd0ab"
          }
        />
        <path
          d="M31 33 Q28 8 53 11 Q76 12 70 34 L62 24 55 31 51 22 39 35Z"
          fill={u.hair}
        />
        <path d="m34 38-8-5 8 13m33-8 8-5-8 13" fill="#d5b18c" />
        <path
          d="M40 38h5m11 0h5"
          stroke="#233b36"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="m47 47 6 0"
          stroke="#a67560"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path d="m32 23 16-7 20 7-2 5-17-5-15 6Z" fill="#d0b36c" />
        {tank ? (
          <>
            <path
              d="m29 53-12 9 4 12 16-10m28-11 14 8-3 14-17-11"
              fill="#d2b574"
              stroke="#7d815d"
              strokeWidth="2"
            />
            <path
              d="m17 72 21-3 1 26-13 13-14-12Z"
              fill={u.color}
              stroke="#eed695"
              strokeWidth="3"
            />
            <path d="m27 78 1 21m-8-12 15-1" stroke="#eed695" strokeWidth="3" />
            <path d="m79 43 3 33-6 2-3-32 3-11Z" fill="#e5ebdf" />
            <path d="m70 77 19-2m-10 2 2 14" stroke="#c7a458" strokeWidth="4" />
          </>
        ) : mage ? (
          <>
            <path d="m78 48 1 59" stroke="#8c7551" strokeWidth="5" />
            <path
              d="m79 24 12 18-12 16-11-16Z"
              fill={u.color}
              stroke="#e7d6a5"
              strokeWidth="2"
            />
            <circle
              cx="79"
              cy="41"
              r="7"
              fill="#e4fff1"
              className="staff-glow"
            />
            <path d="M32 69 18 88l12 6 12-13" fill={u.color} />
          </>
        ) : ranger ? (
          <>
            <path
              d="M80 43q27 29-1 58"
              fill="none"
              stroke="#d6bd7e"
              strokeWidth="4"
            />
            <path d="m80 43-2 58" stroke="#f0e3bd" />
            <path d="M56 72h40m-5-4 6 4-6 4" stroke="#e8e1bd" strokeWidth="2" />
          </>
        ) : (
          <>
            <path
              d="m18 62 6 29-7 2-5-28 2-10Zm62 0-5 30 7 1 5-27-3-10Z"
              fill="#d3e4d8"
            />
            <path d="m12 91 18-3m39 2 19 3" stroke="#c5a365" strokeWidth="4" />
            <path d="M28 57q20 15 43-1l-5 13-39 4" fill="#b55c50" />
          </>
        )}
        <HeroAccents u={u} />
        {u.weapon === "ball" && (
          <circle
            cx="77"
            cy="77"
            r="12"
            fill="#d79551"
            stroke="#573a27"
            strokeWidth="2"
          />
        )}
        {u.weapon === "mic" && (
          <>
            <path d="m78 68 1 28" stroke="#b1a9b9" strokeWidth="5" />
            <ellipse cx="78" cy="64" rx="8" ry="10" fill="#bfc8b8" />
          </>
        )}
        {u.weapon === "fist" && (
          <>
            <circle cx="22" cy="82" r="10" fill={u.color} stroke="#dac593" />
            <circle cx="79" cy="82" r="10" fill={u.color} stroke="#dac593" />
          </>
        )}
        {u.weapon === "hammer" && (
          <>
            <path d="m81 51-5 49" stroke="#9a754c" strokeWidth="6" />
            <path
              d="m65 42 29 3-1 17-29-2Z"
              fill="#9caca0"
              stroke="#dbcc91"
              strokeWidth="2"
            />
          </>
        )}
        {u.weapon === "mushroom" && (
          <path
            d="M25 23Q48-9 75 23Z"
            fill="#c76d5b"
            stroke="#eeddb9"
            strokeWidth="3"
          />
        )}
        {u.weapon === "cannon" && (
          <path
            d="M67 68h29v14H67Z"
            fill="#718c88"
            stroke="#d5c17b"
            strokeWidth="3"
          />
        )}
        {u.weapon === "wrench" && (
          <path
            d="m77 92 6-40-8-7 3-9 4 6 7 1 4-6 1 12-7 5-3 39Z"
            fill="#b0c0b4"
          />
        )}
      </g>
      {u.pose === "attack" && (
        <path
          className="slash-effect"
          d="M75 23Q135 55 78 112Q113 63 75 23"
          fill={u.color}
          opacity=".8"
        />
      )}
      {u.pose === "ultimate" && (
        <>
          <circle
            className="ultimate-ring"
            cx="50"
            cy="65"
            r="47"
            fill="none"
            stroke={u.color}
            strokeWidth="4"
          />
          <path
            className="ultimate-rays"
            d="m50-5 5 39 31-21-21 31 39 6-39 5 21 31-31-21-5 39-6-39-31 21 21-31-39-5 39-6-21-31 31 21Z"
            fill={u.color}
            opacity=".3"
          />
        </>
      )}
    </svg>
  );
}, (prev, next) => prev.u.id === next.u.id &&
  prev.u.enemyId === next.u.enemyId && prev.u.pose === next.u.pose);

const ROLE_ICONS = { Tank: Shield, Assassin: Target, Mage: Sparkles, Ranger: Zap, Support: Heart };
const BOSS_WARNINGS = {
  meteor: "Frontline impact · pierces shields",
  rerun: "Enemy healing and shielding",
  lag: "Squad energy and speed reduced",
  steal: "Highest hero charge targeted",
};

function BattleArena({ combat, battle, preview, mode, speed, paused }) {
  const snapshot = useSyncExternalStore(combat.subscribe, combat.get);
  const field = useRef(null);
  const activeBattle = battle && snapshot?.mode === mode ? snapshot : preview;
  const fightStage = mode === "campaign" && activeBattle ? stageInfo(activeBattle.stage) : null;
  const eventsByUnit = new Map();
  let ultimate, impact;
  for (const event of activeBattle?.events || []) {
    if (event.type === "fx") {
      if (event.ultimate || event.crit) impact = event;
    } else if (event.ultimate) {
      ultimate = event;
    } else {
      if (!eventsByUnit.has(event.unit)) eventsByUnit.set(event.unit, []);
      const floats = eventsByUnit.get(event.unit);
      if (floats.length === 3) floats.shift();
      floats.push(event);
    }
  }
  const impactId = impact?.id;
  const finished = Boolean(activeBattle?.result);
  useEffect(() => {
    if (!impactId || paused || finished || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const amplitude = impact.ultimate ? 3.5 : 2;
    const battlefield = field.current;
    battlefield.dataset.hitStop = "";
    const resume = () => delete battlefield.dataset.hitStop;
    const hold = setTimeout(resume, (impact.ultimate ? 60 : 40) / Math.sqrt(speed));
    const animation = battlefield?.animate?.([
      { transform: "translate(0)" },
      { transform: `translate(${-amplitude}px, 1px)`, offset: 0.22 },
      { transform: `translate(${amplitude * 0.6}px, -1px)`, offset: 0.44 },
      { transform: "translate(0)" },
    ], { duration: 175 / Math.sqrt(speed), easing: "ease-out" });
    return () => {
      clearTimeout(hold);
      resume();
      animation?.cancel();
    };
  }, [impactId, paused, finished, speed]);
  if (!activeBattle) return null;
  const caster = ultimate && activeBattle.units.find((u) => u.id === ultimate.unit);
  const RoleIcon = ROLE_ICONS[caster?.role] || Swords;
  const casting = !finished && activeBattle.units.find((u) => u.boss && u.hp > 0 && u.energy >= 100 && u.castAt);
  return (
    <div className="arena" style={{ "--fx-speed": Math.sqrt(speed), "--battle-speed": speed }} data-paused={paused || undefined}>
      <div className="arena-shade" />
      {caster && !finished && (
        <div className="ultimate-cutin" data-element={caster.element} data-role={caster.role} key={ultimate.id}
          style={{ "--cutin-color": ELEMENTS[caster.element] || ultimate.color }} aria-hidden="true">
          <div className="cutin-emblem"><Element name={caster.element} size={22} /></div>
          <div className="cutin-name">
            <small>{caster.element} · {caster.role} · {caster.name}</small>
            <strong>{ultimate.value}</strong>
          </div>
          <RoleIcon className="cutin-class" size={22} />
        </div>
      )}
      <div className="arena-top">
        <div className="arena-place">
          <span className="live-dot" />
          {fightStage?.name || activeBattle.name}
          <small>
            {fightStage
              ? `STAGE ${fightStage.label}`
              : mode === "tower"
                ? `FLOOR ${activeBattle.floor}`
                : mode === "guild"
                  ? "GUILD HUNT · 90s DAMAGE RACE"
                  : `${activeBattle.tier} · ${activeBattle.defend ? "DEFENSE" : "LADDER"}`}
            {(fightStage?.boss || activeBattle.boss) ? " · BOSS" : ""}
          </small>
        </div>
        {mode === "guild" && (() => {
          const gp = guildChestProgress(activeBattle.damageDealt || 0, activeBattle.bossId);
          return (
            <div className="guild-damage-bar" aria-label="Guild hunt progress">
              <strong>{fmt(activeBattle.damageDealt || 0)} DMG</strong>
              <span>
                {gp.count}/{GUILD_CHESTS.length} chests
                {gp.nextChest ? ` · Next: ${fmt(gp.nextChest.damage)}` : " · MAX"}
              </span>
            </div>
          );
        })()}
        <div className="battle-clock">
          <Hourglass size={13} />
          {Math.max(0, 90 - Math.floor(activeBattle.elapsed))}s
        </div>
      </div>
      <div className="ambient a1" />
      <div className="ambient a2" />
      <div className="ambient a3" />
      {!battle && mode === "campaign" && (
        <div className="arena-intro">
          <span>THE VERDANT REACH</span>
          <h3>Adventure awaits.</h3>
          <p>Your next story begins here.</p>
        </div>
      )}
      <div className="battlefield" ref={field}>
        {impact && !activeBattle.result && <div className="impact-pulse" key={impact.id} />}
        <CombatEffects battle={activeBattle} speed={speed} paused={paused} />
        {casting && (
          <div className="boss-warning">
            <Target size={18} aria-hidden="true" />
            <div><strong>{casting.skill} incoming</strong><small>{BOSS_WARNINGS[casting.mechanic] || "Boss ultimate"}</small></div>
          </div>
        )}
        {activeBattle.units.map((u) => {
          const [x, y] = fighterPositions[u.side][u.slot];
          return (
            <div
              key={u.id}
              className={
                "fighter " +
                u.side +
                " " +
                u.pose +
                (u.hp <= 0 ? " fallen" : "") +
                (u.boss ? " boss" : "") +
                (casting === u ? " winding-up" : "") +
                (u.side === "ally" && sigRelicTier(u.sigRelic) > 0
                  ? " sig-aura-t" + sigRelicTier(u.sigRelic)
                  : "")
              }
              style={{
                left: x + "%",
                top: y + "%",
                "--unit-color": u.color,
              }}
            >
              <div className="unit-bars">
                <div className="unit-health">
                  <i
                    style={{
                    transform: `scaleX(${u.hp / u.maxHp})`,
                    }}
                  />
                </div>
                <div className="unit-energy">
                <i style={{ transform: `scaleX(${u.energy / 100})` }} />
                </div>
              </div>
              <FighterArt u={u} />
              <span className="unit-name">
                {u.name}
                {u.side === "ally" && u.sigRelic !== null && u.sigRelic !== undefined
                  ? ` +${u.sigRelic}`
                  : ""}
              </span>
              {(eventsByUnit.get(u.id) || [])
                .map((e) => (
                  <span
                    key={e.id}
                    className={"combat-float " + e.type}
                    style={{ color: e.color, "--float-drift": (e.id % 3 - 1) * 17 + "px" }}
                  >
                    {e.value}
                  </span>
                ))}
            </div>
          );
        })}
      </div>
      {battle?.result && (
        <div className={"battle-result " + battle.result}>
          <Trophy size={28} />
          <h3>
            {battle.result === "complete"
              ? "HUNT COMPLETE"
              : battle.result === "victory"
                ? "VICTORY"
                : "REGROUP & RISE"}
          </h3>
          <p role="status">
            {battle.result === "complete"
              ? `Dealt ${fmt(battle.damageDealt || 0)} damage (${guildChestProgress(battle.damageDealt || 0, battle.bossId).count}/${GUILD_CHESTS.length} chests).`
              : battle.result === "victory"
                ? mode === "tower"
                  ? `Floor ${battle.floor} cleared.`
                  : mode === "arena"
                    ? "Ladder match won."
                    : "Another step toward the dawn."
                : "Level up your heroes and try again."}
          </p>
          {mode === "guild" && battle.result === "complete" && (
            <span className="relic-drop">
              {battle.rewardedAttempt
                ? rewardSummary(guildChestProgress(battle.damageDealt || 0, battle.bossId).rewards) || "Practice run recorded"
                : "Daily chests claimed · Personal best updated"}
            </span>
          )}
          {mode === "arena" && (
            <span className="relic-drop">
              {rewardSummary(arenaMatchRewards(battle.rating, battle.result === "victory")) || "Rating unchanged"}
            </span>
          )}
          {mode === "tower" && battle.result === "victory" && (
            <span className="relic-drop">{rewardSummary(towerRewards(battle.floor))}</span>
          )}
          {mode === "campaign" && battle.result === "victory" && (
            <div className="result-loot">
              <Resource
                small
                type="gold"
                value={rewards(battle.stage).gold}
              />
              <Resource
                small
                type="gems"
                value={rewards(battle.stage).gems}
              />
              <Resource
                small
                type="essence"
                value={rewards(battle.stage).essence}
              />
            </div>
          )}
          {mode === "campaign" && battle.result === "victory" && (
            <span className="relic-drop">
              <Hammer size={12} /> +
              {rewards(battle.stage).forgeTokens} Forge Tokens · +
              {rewards(battle.stage).emblems} Emblems
              {rewards(battle.stage).starStones > 0 &&
                ` · +${rewards(battle.stage).starStones} Star Stones`}
              {battle.stage % 10 === 0
                ? " · +10 Arena Tokens · +2 Scrolls"
                : ""}
            </span>
          )}
          {mode === "campaign" && battle.result === "victory" &&
            battle.stage % 3 === 0 && (
              <span className="relic-drop">
                <Gem size={12} /> Relic discovered · or +40 Relic
                Dust if owned
              </span>
            )}
        </div>
      )}
      <div className="arena-footer">
        <span>
          <Shield size={13} /> {fmt(Math.round(activeBattle.units
            .filter((u) => u.side === "ally").reduce((n, u) => n + combatPower(u.maxHp, u.atk), 0)))}{" "}
          <small>SQUAD POWER</small>
        </span>
        <span className="enemy-power">
          <Swords size={13} />{" "}
          {mode === "guild" ? fmt(activeBattle.units.find((u) => u.guildBoss)?.maxHp || 0) : fmt(Math.round(activeBattle.units
            .filter((u) => u.side === "enemy").reduce((n, u) => n + combatPower(u.maxHp, u.atk), 0)))}{" "}
          <small>{mode === "guild" ? "BOSS HP" : "ENEMY POWER"}</small>
        </span>
      </div>
    </div>
  );
}

function CombatSquad({ combat, battle, preview, fighting, save, notify, chooseHero, queueUltimate }) {
  const snapshot = useSyncExternalStore(combat.subscribe, combat.get);
  const activeBattle = battle && snapshot?.mode === battle.mode ? snapshot : preview;
  if (!activeBattle) return null;
  return (
    <div className="squad-strip">
      {(fighting || save.squad.filter(Boolean)).map((id) => {
        const h = heroById(id),
          u = activeBattle.units.find((u) => u.id === id),
          ready = u?.hp > 0 && u.energy >= 100;
        return (
          <button
            key={id}
            className={
              "squad-mini " + (ready ? "ultimate-ready" : "")
            }
            onClick={() => {
              if (fighting) {
                if (ready) {
                  queueUltimate(id);
                } else notify("Ultimate charges during combat.");
              } else chooseHero(h);
            }}
          >
            <div className="mini-portrait">
              <Portrait h={h} />
              <span>
                <Element name={h.element} size={11} />
              </span>
            </div>
            <strong>{h.name}</strong>
            <small>
              Lv. {save.heroes[id].level} <span>{h.role}</span>
              {save.heroes[id].sigRelic !== undefined && save.heroes[id].sigRelic !== null
                ? ` · +${save.heroes[id].sigRelic}`
                : ""}
            </small>
            <div className="mini-energy">
              <i style={{ transform: `scaleX(${(u?.energy || 0) / 100})` }} />
            </div>
            {ready && <span className="ult-label">ULTIMATE</span>}
          </button>
        );
      })}
    </div>
  );
}

function App() {
  const boot = useRef(null);
  if (!boot.current) {
    let s;
    try {
      s = loadSave(localStorage);
    } catch {
      s = freshSave();
    }
    boot.current = offline(s);
  }
  const [combat] = useState(createCombatStore);
  const [feedback] = useState(createFeedback);
  function setBattle(next) {
    combat.set(next);
    setCurrentBattle(next);
  }
  const [save, setSave] = useState(boot.current.save),
    [page, setPage] = useState("campaign"),
    [forgeTab, setForgeTab] = useState("Forge"),
    [forgeTier, setForgeTier] = useState("Common"),
    [currentBattle, setCurrentBattle] = useState(null),
    [running, setRunning] = useState(false),
    [visible, setVisible] = useState(!document.hidden),
    [modal, setModal] = useState(null),
    [selected, setSelected] = useState(null),
    [summons, setSummons] = useState([]),
    [revealing, setRevealing] = useState(false),
    [toast, setToast] = useState(""),
    [filter, setFilter] = useState("All"),
    [ownership, setOwnership] = useState("All"),
    [universe, setUniverse] = useState("All"),
    [summonUniverse, setSummonUniverse] = useState("Nintendo"),
    [heroQuery, setHeroQuery] = useState(""),
    [slot, setSlot] = useState(null),
    [offlineReport, setOfflineReport] = useState(boot.current),
    [guildBossId, setGuildBossId] = useState(() => guildBossForDay().id),
    [help, setHelp] = useState(false),
    [storageError, setStorageError] = useState(false);
  const route = { page, modal, help, slot, selectedId: selected?.id || null, forgeTab, forgeTier };
  const applyRoute = (next) => {
    setPage(next.page);
    setModal(next.modal);
    setHelp(next.help);
    setSlot(next.slot);
    setSelected(heroById(next.selectedId) || null);
    setForgeTab(next.forgeTab);
    setForgeTier(next.forgeTier);
  };
  const writeHistory = useGameHistory(route, applyRoute);
  const go = (patch) => {
    const next = { ...route, ...patch };
    writeHistory(next);
    applyRoute(next);
  };
  const sr = useRef(save),
    rewarded = useRef(false),
    manual = useRef(null),
    toastTimer = useRef(null),
    importRef = useRef(null),
    bountyDialog = useRef(null);
  sr.current = save;
  useEffect(() => {
    const unlock = () => feedback.unlock(sr.current);
    const mouseDown = (event) => {
      if (event.pointerType === "mouse") unlock();
    };
    const tap = (event) => {
      if (event.target.closest?.("button:not(:disabled), a[href]")) {
        unlock();
        feedback.play("tap", sr.current);
      }
    };
    document.addEventListener("pointerdown", mouseDown, true);
    document.addEventListener("pointerup", unlock, true);
    document.addEventListener("keydown", unlock, true);
    document.addEventListener("click", tap, true);
    return () => {
      document.removeEventListener("pointerdown", mouseDown, true);
      document.removeEventListener("pointerup", unlock, true);
      document.removeEventListener("keydown", unlock, true);
      document.removeEventListener("click", tap, true);
    };
  }, [feedback]);
  useEffect(() => feedback.sync(save), [feedback, save.sound, save.haptics]);
  const notify = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3500);
  };
  useEffect(() => {
    if (modal !== "bounties") return;
    const opener = document.activeElement;
    bountyDialog.current?.querySelector("button")?.focus();
    return () => opener?.focus();
  }, [modal]);
  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [save]);
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) setSave((s) => ({ ...s, lastSeen: Date.now() }));
    }, 15000);
    const visibility = () => {
      setVisible(!document.hidden);
      if (document.hidden) {
        setSave((s) => ({ ...s, lastSeen: Date.now() }));
      } else {
        const r = offline(sr.current);
        setSave(r.save);
        if (r.seconds > 60) {
          setOfflineReport(r);
          setRunning(false);
          setBattle(null);
        }
      }
    };
    document.addEventListener("visibilitychange", visibility);
    const unload = () => {
      try {
        localStorage.setItem(
          SAVE_KEY,
          JSON.stringify({ ...sr.current, lastSeen: Date.now() }),
        );
      } catch {}
    };
    window.addEventListener("pagehide", unload);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", unload);
    };
  }, []);
  useEffect(() => {
    const sync = (e) => {
      if (e.key !== SAVE_KEY || !e.newValue) return;
      try {
        // A queued storage event can be older than the actual current disk save.
        const next = cleanSave(JSON.parse(localStorage.getItem(SAVE_KEY)));
        const changed = !sameProgress(next, sr.current);
        // Presence must still advance in hidden tabs, without canceling combat.
        next.lastSeen = Math.max(next.lastSeen, sr.current.lastSeen);
        sr.current = next;
        setSave(next);
        if (changed) {
          setRunning(false);
          setBattle(null);
        }
      } catch {}
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (!running || !visible) return;
    const advance = createCombatClock();
    let frame;
    function update(now) {
      const before = combat.get();
      if (!before || before.result) return;
      let battle = before;
      advance(now, sr.current.speed, () => {
        const command = manual.current;
        manual.current = null;
        battle = tickBattle(battle, COMBAT_STEP, sr.current.autoUlt, Math.random, command);
        return !battle.result;
      });
      if (battle !== before) {
        combat.set(battle);
        const cue = combatCue(battle.events, before.serial);
        if (!battle.result && cue) feedback.play(cue, sr.current);
      }
      if (battle.result) setCurrentBattle(battle);
      else frame = requestAnimationFrame(update);
    }
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [combat, feedback, running, visible, currentBattle]);
  useEffect(() => {
    if (!currentBattle?.result || rewarded.current) return;
    rewarded.current = true;
    setRunning(false);
    if (currentBattle.mode === "arena")
      setSave((s) => settleArena(s, currentBattle));
    else if (currentBattle.mode === "tower")
      setSave((s) => settleTower(s, currentBattle));
    else if (currentBattle.mode === "guild")
      setSave((s) => settleGuildBoss(s, currentBattle));
    else if (currentBattle.result === "victory")
      setSave((s) => victory(s, currentBattle.stage));
    feedback.play(currentBattle.result === "defeat" ? "defeat" : "victory", sr.current);
  }, [currentBattle?.result]);
  useEffect(() => {
    if (
      currentBattle?.mode !== "campaign" ||
      currentBattle.result !== "victory" ||
      save.stage > CAMPAIGN_STAGES ||
      !save.autoAdvance ||
      modal ||
      page !== "campaign"
    )
      return;
    const t = setTimeout(() => startBattle(), 3500);
    return () => clearTimeout(t);
  }, [currentBattle?.mode, currentBattle?.result, save.stage, save.autoAdvance, modal, page]);
  function toggleFeedback(key) {
    if (key === "sound" && !sr.current.sound) {
      feedback.unlock({ sound: true });
      feedback.play("tap", { sound: true, haptics: false });
    }
    setSave((s) => ({ ...s, [key]: !s[key] }));
  }
  function startBattle(mode = "campaign", defend = false, bossId = null) {
    const current = combat.get();
    if (current && !current.result) return;
    const next = makeBattle(sr.current, mode, defend, bossId ?? guildBossId);
    if (!next) return;
    rewarded.current = false;
    manual.current = null;
    setBattle(next);
    setRunning(true);
  }
  function pull(count, payment = "gems") {
    const r = summon(sr.current, count, Math.random, payment, summonUniverse);
    if (!r) {
      notify(
        "Not enough currency. Earn supplies in campaign, daily rewards, or the Shop.",
      );
      return;
    }
    setSave(r.save);
    setSummons(r.results);
    setRevealing(true);
    go({ modal: "summon" });
    setTimeout(() => {
      setRevealing(false);
      feedback.play(summonCue(r.results), sr.current);
    }, 1000);
  }
  function topUp() {
    setSave((s) => topUpMoonstones(s));
    notify(`Added ${fmt(MOONSTONE_TOP_UP)} Moonstones. Enjoy your summons!`);
  }
  function levelStrongest() {
    const r = levelUpStrongest(sr.current);
    if (!r.levels) {
      notify("Not enough gold or essence to level up your strongest heroes.");
      return;
    }
    setSave(r.save);
    notify(`Leveled up your strongest heroes ${r.levels} time${r.levels === 1 ? "" : "s"}.`);
  }
  function autoTeam() {
    const next = autoFormTeam(sr.current);
    go({ slot: null });
    if (next === sr.current) {
      notify("Your formation already uses your strongest available heroes.");
      return;
    }
    setSave(next);
    notify("Formation filled with your strongest heroes.");
  }
  function claim() {
    const l = loot(sr.current);
    if (!(l.gold || l.essence || l.gems || l.forgeTokens)) return;
    setSave((s) => claimLoot(s));
    setOfflineReport({ seconds: 0, stages: 0 });
    go({ modal: null });
    notify(
      `Collected ${fmt(l.gold)} gold, ${fmt(l.essence)} essence, ${l.gems} Moonstones, and ${l.forgeTokens} Forge Tokens.`,
    );
  }
  function chooseHero(h) {
    if (slot !== null) {
      if (isDispatched(sr.current, h.id)) return;
      setSave((s) => setFormationSlot(s, slot, h.id));
      go({ slot: null });
      notify(h.name + " joined the formation.");
      return;
    }
    go({ modal: "hero", selectedId: h.id });
  }
  const collection = useMemo(() => {
    if (page !== "heroes" || filter === "Relics") return [];
    if (filter === "Enemies") {
      const query = heroQuery.trim().toLowerCase();
      return enemySearchIndex.flatMap(([h, text]) => (text.includes(query) ? [h] : []));
    }
    return filterHeroCollection(HEROES, save.heroes, {
      role: filter,
      universe,
      ownership,
      query: heroQuery,
    });
  }, [filter, heroQuery, universe, ownership, save.heroes, page]);
  const mode = ["campaign", "tower", "arena", "guild"].includes(page) ? page : null,
    battle = currentBattle?.mode === mode ? currentBattle : null,
    stage = stageInfo(save.stage),
    squadCount = save.squad.filter(Boolean).length,
    campaignComplete = save.stage > CAMPAIGN_STAGES,
    breakdown = useMemo(() => squadPowerBreakdown(save), [save.squad, save.heroes, save.gear]),
    power = breakdown.total,
    owned = useMemo(() => HEROES.filter((h) => save.heroes[h.id]), [save.heroes]),
    earned = loot(save),
    activeBattle = battle || (mode ? makeBattle(save, mode, false, guildBossId) : null),
    activeCombatants = currentBattle && !currentBattle.result
      ? currentBattle.units.filter((u) => u.side === "ally").map((u) => u.id)
      : null,
    fighting = battle ? activeCombatants : null,
    isBusy = Boolean(currentBattle && !currentBattle.result),
    otherBattle = isBusy && currentBattle.mode !== mode,
    modeHeading = {
      tower: ["Rift Tower", "Climb an endless tower of parody squads and milestone bosses."],
      arena: ["AFK Arena", "Take on the parody PvP ladder, from Bronze to Legend."],
      "arena-defense": ["AFK Arena", "Prepare your defense squad for the ladder."],
      "arena-shop": ["AFK Arena", "Spend the Arena Tokens you earn on the ladder."],
      guild: ["Guild Boss", "90-second timed damage-race hunts for escalating reward chests."],
      "guild-store": ["Guild Store", "Spend Guild Coins on Wave 5 heroes, Signature Relic materials, and endgame gear."],
    }[page];
  const nav = [
    ["campaign", Swords, "Battle"],
    ["heroes", Users, "Heroes"],
    ["summon", Sparkles, "Summon"],
    ["formation", MapIcon, "Formation"],
    ["forge", Hammer, "Shop / Forge"],
    ["afk", Backpack, "AFK rewards"],
  ];
  const changePage = (p) => {
    go({ page: p, slot: null });
  };
  const activeNav = (id) => id === "campaign" ? isBattlePage(page) : page === id;
  const heroCard = (h, locked = false) => (
    <button
      key={h.id}
      className={
        "hero-card " + h.rarity.toLowerCase() + (locked ? " unowned" : "")
      }
      onClick={() => chooseHero(h)}
      disabled={slot !== null && isDispatched(save, h.id)}
      aria-label={
        h.name +
        (locked ? " not yet recruited" : " level " + save.heroes[h.id]?.level) +
        (isDispatched(save, h.id) ? ", on bounty" : "")
      }
    >
      <div className="hero-image">
        <Portrait h={h} />
        <span className="element-dot">
          <Element name={h.element} />
        </span>
        {!locked && (
          <span className="level-tag">Lv. {save.heroes[h.id]?.level}</span>
        )}
        {!locked && save.heroes[h.id]?.sigRelic !== undefined && save.heroes[h.id]?.sigRelic !== null && (
          <span
            className={"sig-badge sig-t" + sigRelicTier(save.heroes[h.id].sigRelic)}
            title={"Signature Relic +" + save.heroes[h.id].sigRelic}
          >
            +{save.heroes[h.id].sigRelic}
          </span>
        )}
        {locked && <Lock className="lock-icon" size={22} />}
        <span className="rarity-tag">{h.rarity}</span>
      </div>
      <div className="hero-card-label">
        <strong>{h.name}</strong>
        <span>
          {h.role} · {h.universe}
        </span>
        <Stars n={save.heroes[h.id]?.stars || 1} />
      </div>
      {!locked && save.squad.includes(h.id) && (
        <span className="in-squad">
          <Check size={10} /> In squad
        </span>
      )}
      {!locked && isDispatched(save, h.id) && (
        <span className="in-squad"><Hourglass size={10} /> On bounty</span>
      )}
    </button>
  );
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            changePage("campaign");
          }}
        >
          <span className="brand-sigil">✧</span>
          <span>
            EVERDAWN<small>IDLE CHRONICLES</small>
          </span>
        </a>
        <div className="nav-label">YOUR ADVENTURE</div>
        <nav>
          {nav.map(([id, I, label]) => (
            <button
              key={id}
              onClick={() => changePage(id)}
              className={activeNav(id) ? "active" : ""}
              aria-current={activeNav(id) ? "page" : undefined}
            >
              <I size={19} />
              <span>{label}</span>
              {id === "summon" && <span className="nav-new">NEW</span>}
              {id === "afk" && earned.gold > 100 && <i />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="journey-card">
            <span className="tiny-label">A WORLD WORTH SAVING</span>
            <h3>
              Every hero
              <br />
              has a beginning.
            </h3>
            <span>Your adventure never sleeps.</span>
            <Leaf size={74} />
          </div>
          <button
            className="settings-link"
            onClick={() => go({ modal: "settings" })}
          >
            <Settings size={17} /> Settings & save <ChevronRight size={15} />
          </button>
          <div className="local-state">
            <span /> Progress saved on this device
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="player">
            <div className="player-avatar">
              <Portrait h={HEROES[0]} />
            </div>
            <div>
              <strong>Wanderer</strong>
              <span>Adventurer · Lv. {Math.floor(save.cleared / 3) + 1}</span>
            </div>
          </div>
          <div className="wallet">
            <Resource type="gold" value={save.gold} />
            <Resource type="gems" value={save.gems} />
            <Resource type="essence" value={save.essence} />
          </div>
          <button
            className="icon-btn sound-btn"
            aria-label={save.sound ? "Mute sound" : "Enable sound"}
            onClick={() => toggleFeedback("sound")}
          >
            {save.sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
          </button>
          <button
            className="icon-btn mobile-settings"
            aria-label="Settings"
            onClick={() => go({ modal: "settings" })}
          >
            <Settings size={18} />
          </button>
        </header>
        {storageError && (
          <div className="save-warning">
            Device storage is unavailable. Export your save in Settings before
            closing.
          </div>
        )}
        <main>
          {offlineReport.seconds > 60 && (
            <button
              className="secondary-button full offline-welcome"
              onClick={() => go({ modal: "offline" })}
            >
              <Gift size={20} /> Welcome back! View your offline rewards
              {offlineReport.stages > 0 &&
                ` · ${offlineReport.stages} stages cleared`}
              <ArrowRight size={18} />
            </button>
          )}
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                <span /> THE ADVENTURE CONTINUES
              </div>
              <h1>
                {modeHeading?.[0] || (page === "campaign"
                  ? "A new dawn. A new legend."
                  : page === "heroes"
                    ? "Extraordinary, together."
                    : page === "summon"
                      ? "A little fate. A little stardust."
                      : page === "formation"
                        ? "Find your fighting spirit."
                        : page === "forge"
                          ? "Make your own legendary."
                          : "The world keeps turning.")}
              </h1>
              <p>
                {modeHeading?.[1] || (page === "campaign"
                  ? "Gather your heroes. Follow the light. Leave your mark."
                  : page === "heroes"
                    ? "Meet your heroes. Nurture their power. Discover their stories."
                    : page === "summon"
                      ? "Beyond the veil, a new companion awaits."
                      : page === "formation"
                        ? "Five heroes. Endless possibilities. Make every position count."
                        : page === "forge"
                          ? "Earn it in battle. Make it legendary at the workbench."
                          : "Even when you rest, your heroes are out making history.")}
              </p>
            </div>
            <div className="page-actions">
            {(page === "campaign" || page === "afk") && (
              <button className="secondary-button bounty-open" onClick={() => go({ modal: "bounties" })}>
                <Backpack size={17} /> AFK Bounty Board
              </button>
            )}
            <button
              className="subtle-button how-to"
              onClick={() => go({ help: true })}
            >
              <Info size={15} /> Field guide
            </button>
            </div>
          </div>
          {isBattlePage(page) && <BattleModeNav page={page} changePage={changePage} />}
          <div
            className={
              "content-grid " + (page !== "campaign" ? "wide-page" : "")
            }
          >
            <section className="primary-content">
              {page === "tower" && <TowerPanel save={save} update={setSave} />}
              {page === "arena" && (
                <ArenaPanel save={save} update={setSave} isBusy={isBusy} changePage={changePage}
                  startDefense={() => startBattle("arena", true)} />
              )}
              {page === "arena-defense" && <ArenaDefense save={save} update={setSave} owned={owned} isBusy={isBusy} />}
              {page === "arena-shop" && <ArenaShop save={save} update={setSave} Portrait={Portrait} notify={notify} />}
              {page === "guild" && (
                <GuildBossPanel
                  save={save}
                  update={setSave}
                  selectedBossId={guildBossId}
                  onSelectBoss={setGuildBossId}
                  isBusy={isBusy}
                />
              )}
              {page === "guild-store" && (
                <GuildStore save={save} update={setSave} Portrait={Portrait} notify={notify} />
              )}
              {page === "campaign" && campaignComplete && (
                <section className="forge-banner">
                  <div>
                    <span className="tiny-label">{CAMPAIGN_STAGES} STAGES CLEARED</span>
                    <h2>Campaign complete</h2>
                    <p>You brought down every chapter boss. Collect AFK rewards, gear up, or send your reserve heroes on bounties.</p>
                  </div>
                  <Check size={48} />
                </section>
              )}
              {activeBattle && (
                <>
                  {page === "campaign" && (
                    <>
                  <div className="chapter-bar">
                    <div className="chapter-emblem">
                      <Leaf size={22} />
                    </div>
                    <div>
                      <span className="tiny-label">
                        CHAPTER {String(stage.chapter).padStart(2, "0")}
                      </span>
                      <h2>{stage.region}</h2>
                    </div>
                    <span className="chapter-badge">
                      {stage.clearedNodes} / 10 stages
                    </span>
                  </div>
                  <div className="stage-path" aria-label="Chapter stages">
                    {Array.from({ length: 10 }, (_, i) => (
                      <React.Fragment key={i}>
                        {i > 0 && (
                          <div
                            className={
                              "path-line " + (i <= stage.clearedNodes ? "cleared" : "")
                            }
                          />
                        )}
                        <div
                          className={
                            "stage-node " +
                            (i < stage.clearedNodes
                              ? "cleared"
                              : i === stage.clearedNodes
                                ? "current"
                                : "locked")
                          }
                          title={i === 9 ? "Chapter boss" : "Stage " + (i + 1)}
                        >
                          {i < stage.clearedNodes ? (
                            <Check size={14} />
                          ) : i === 9 ? (
                            <Flame size={17} />
                          ) : (
                            i + 1
                          )}
                          <span>
                            {stage.chapter}-{i + 1}
                          </span>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                  {stage.mechanic && <p className="notice">{stage.name}: {stage.mechanic}</p>}
                    </>
                  )}
                  <BattleArena key={mode} combat={combat} battle={battle} preview={activeBattle}
                    mode={mode} speed={save.speed} paused={Boolean(battle && !battle.result && !running)} />
                  <div className="battle-controls">
                    <div className="battle-toggles">
                      <button
                        className={"toggle-chip " + (save.autoUlt ? "on" : "")}
                        onClick={() =>
                          setSave((s) => ({ ...s, autoUlt: !s.autoUlt }))
                        }
                      >
                        <Zap size={14} /> AUTO{" "}
                        <span>{save.autoUlt ? "ON" : "OFF"}</span>
                      </button>
                      <button
                        className="toggle-chip"
                        onClick={() =>
                          setSave((s) => ({
                            ...s,
                            speed: s.speed === 4 ? 1 : s.speed + 1,
                          }))
                        }
                      >
                        <ChevronRight size={16} />
                        {save.speed}× SPEED
                      </button>
                      {mode === "campaign" && <button
                        className={
                          "auto-next " + (save.autoAdvance ? "on" : "")
                        }
                        onClick={() =>
                          setSave((s) => ({
                            ...s,
                            autoAdvance: !s.autoAdvance,
                          }))
                        }
                      >
                        <span className="switch" />
                        Auto-advance
                      </button>}
                    </div>
                    <button
                      className="primary-button battle-button"
                      disabled={mode === "campaign" && campaignComplete && !otherBattle}
                      onClick={() =>
                        otherBattle
                          ? changePage(currentBattle.mode)
                          : battle && !battle.result
                          ? setRunning(!running)
                          : startBattle(mode)
                      }
                    >
                      {running && !otherBattle ? <Pause size={17} /> : <Swords size={17} />}{" "}
                      {otherBattle
                        ? "Return to current battle"
                        : running
                        ? "Pause battle"
                        : battle && !battle.result
                          ? "Resume battle"
                          : mode === "arena"
                            ? "Find match"
                            : mode === "guild"
                              ? "Start boss hunt"
                              : battle?.result === "defeat"
                                ? "Try again"
                                : mode === "tower" ? "Climb floor" : "Begin battle"}
                      <ChevronRight size={16} />
                    </button>
                  </div>
                  <div className="section-title">
                    <h2>
                      {battle?.defend && fighting ? "Defense squad" : "Your squad"} <span>{fighting?.length ?? squadCount}/5</span>
                    </h2>
                    <button onClick={() => changePage(battle?.defend && fighting ? "arena-defense" : "formation")}>
                      {battle?.defend && fighting ? "View defense" : "Edit formation"} <ArrowRight size={14} />
                    </button>
                  </div>
                  <CombatSquad combat={combat} battle={battle} preview={activeBattle}
                    fighting={fighting} save={save} notify={notify} chooseHero={chooseHero}
                    queueUltimate={(id) => { manual.current = id; }} />
                </>
              )}
              {page === "heroes" && (
                <>
                  <div className="section-title">
                    <h2>
                      Hero collection{" "}
                      <span>
                        {owned.length} / {HEROES.length}
                      </span>
                    </h2>
                    <span className="quiet">Tap a hero to upgrade</span>
                  </div>
                  <div className="quick-actions">
                    <button className="secondary-button" onClick={levelStrongest}>
                      <ChevronsUp size={16} /> Level up strongest
                    </button>
                    <button className="secondary-button" onClick={autoTeam}>
                      <Users size={16} /> Auto team
                    </button>
                  </div>
                  <div className="collection-summary">
                    <span>
                      <Users size={16} /> {HEROES.length} heroes
                    </span>
                    <span>
                      <Target size={16} /> {ENEMIES.length} enemies
                    </span>
                    <span>
                      <Gem size={16} /> {Object.keys(save.relics).length}/12
                      relics
                    </span>
                    <span className="dust-wallet">
                      <Sparkles size={15} /> {fmt(save.dust)} Relic Dust
                    </span>
                  </div>
                  <input
                    className="hero-search"
                    placeholder="Find a hero, role, element, or story…"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    aria-label="Search heroes"
                  />
                  <div className="filter-row">
                    {[
                      "All",
                      "Tank",
                      "Ranger",
                      "Mage",
                      "Assassin",
                      "Support",
                      "Relics",
                      "Enemies",
                    ].map((f) => (
                      <button
                        className={filter === f ? "active" : ""}
                        key={f}
                        onClick={() => setFilter(f)}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  {!["Relics", "Enemies"].includes(filter) && (
                    <>
                      <div
                        className="filter-row ownership-filter"
                        role="group"
                        aria-label="Filter by ownership"
                      >
                        {OWNERSHIP_FILTERS.map((mode) => {
                          const count =
                            mode === "All"
                              ? HEROES.length
                              : mode === "Owned"
                                ? owned.length
                                : HEROES.length - owned.length;
                          return (
                            <button
                              key={mode}
                              type="button"
                              className={ownership === mode ? "active" : ""}
                              aria-pressed={ownership === mode}
                              onClick={() => setOwnership(mode)}
                            >
                              {mode} ({count})
                            </button>
                          );
                        })}
                      </div>
                      <label className="universe-filter">
                        Universe
                        <select
                          aria-label="Filter by universe"
                          value={universe}
                          onChange={(e) => setUniverse(e.target.value)}
                        >
                          <option value="All">
                            All universes · {HEROES.length} heroes
                          </option>
                          {UNIVERSES.map((u) => (
                            <option key={u} value={u}>
                              {u} ·{" "}
                              {universeCounts.get(u)}
                            </option>
                          ))}
                        </select>
                        <small>
                          Original parody characters, one very crowded Rift.
                        </small>
                      </label>
                    </>
                  )}
                  {filter === "Relics" ? (
                    <>
                      <p className="notice">
                        Discover a relic every 3 campaign stages. Duplicate
                        relics become 40 Relic Dust. Equip relics in a hero's
                        detail panel, then forge them here.
                      </p>
                      <div className="relic-grid">
                        {RELICS.map((r) => {
                          const rank = save.relics[r.id];
                          return (
                            <div
                              key={r.id}
                              className={
                                "relic-card " + (!rank ? "unowned" : "")
                              }
                            >
                              <div className="relic-symbol">
                                {r.icon === "sword" ? (
                                  <Swords />
                                ) : r.icon === "heart" ? (
                                  <Heart />
                                ) : r.icon === "shield" ? (
                                  <Shield />
                                ) : r.icon === "flame" ? (
                                  <Flame />
                                ) : r.icon === "leaf" ? (
                                  <Leaf />
                                ) : r.icon === "moon" ? (
                                  <Moon />
                                ) : (
                                  <Gem />
                                )}
                              </div>
                              <span className="tiny-label">
                                {r.rarity}{" "}
                                {rank ? "· RANK " + rank : "· UNDISCOVERED"}
                              </span>
                              <h3>{r.name}</h3>
                              <p>{r.desc}</p>
                              <span className="relic-stats">
                                ATK +
                                {Math.round(
                                  r.atk * (1 + ((rank || 1) - 1) * 0.2) * 100,
                                )}
                                % · HP +
                                {Math.round(
                                  r.hp * (1 + ((rank || 1) - 1) * 0.2) * 100,
                                )}
                                %
                              </span>
                              <button
                                className="secondary-button full"
                                disabled={
                                  !rank ||
                                  rank >= 10 ||
                                  save.dust < rank * 25 ||
                                  save.gold < rank * 300
                                }
                                onClick={() =>
                                  setSave((s) => forgeRelic(s, r.id))
                                }
                              >
                                {rank >= 10
                                  ? "Max rank"
                                  : rank
                                    ? "Forge · " +
                                      rank * 25 +
                                      " Relic Dust · " +
                                      rank * 300 +
                                      " gold"
                                    : "Unlock in campaign"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : filter === "Enemies" ? (
                    <>
                      <p className="notice">
                        Meet the Rift's troublemakers from Campaign and Rift Tower.
                      </p>
                      <CollectionGrid key={heroQuery} items={collection} className="enemy-grid" renderCard={(h) => (
                          <div className="enemy-codex-card" key={h.id}>
                            <div className="enemy-art">
                              <FighterArt
                                u={{ ...h, id: "codex-" + h.id, side: "enemy" }}
                              />
                            </div>
                            <div>
                              <span className="tiny-label">
                                {h.theme ? h.theme + (h.boss ? " · TOWER BOSS" : "") : h.boss
                                  ? "REGION BOSS"
                                  : h.element + " · " + h.role}
                              </span>
                              <h3>{h.name}</h3>
                              <p>{h.skill}</p>
                              {h.desc && <p>{h.desc}</p>}
                              <span className="quiet">
                                Base HP {fmt(h.hp)} · ATK {h.atk}
                              </span>
                            </div>
                          </div>
                        )} />
                    </>
                  ) : (
                    <CollectionGrid
                      key={JSON.stringify([filter, universe, ownership, heroQuery])}
                      items={collection}
                      className="hero-grid"
                      renderCard={(h) => heroCard(h, !save.heroes[h.id])}
                    />
                  )}
                </>
              )}
              {page === "summon" && (
                <>
                  <div className="summon-banner">
                    <div className="summon-copy">
                      <span className="pill">
                        <Sparkles size={12} /> THE CELESTIAL GATE
                      </span>
                      <h2>
                        Written
                        <br />
                        in the stars.
                      </h2>
                      <p>
                        Some bonds are simply meant to be.
                        <br />
                        Discover the heroes who will shape your story.
                      </p>
                      <span className="featured-name">
                        <Stars n={5} />
                        <strong>Nyx</strong>Beyond the Veil · Legendary
                      </span>
                    </div>
                    <div className="portal" />
                    <Portrait h={HEROES[5]} className="featured-hero" />
                    <span className="banner-footer">
                      EVERY SUMMON BRINGS A NEW POSSIBILITY
                    </span>
                  </div>
                  <div className="summon-panel">
                    <div className="scroll-summons">
                      <div>
                        <span className="tiny-label">RIFT PASSPORT</span>
                        <h3>
                          {save.scrolls} Summon Scrolls · {save.emblems} Faction
                          Emblems
                        </h3>
                        <p>
                          Same rates and shared Legendary pity. Emblems choose
                          your universe.
                        </p>
                      </div>
                      <button
                        className="secondary-button"
                        disabled={save.scrolls < 1}
                        onClick={() => pull(1, "scrolls")}
                      >
                        Use 1 Scroll
                      </button>
                      <button
                        className="secondary-button"
                        disabled={save.scrolls < 10}
                        onClick={() => pull(10, "scrolls")}
                      >
                        Use 10 Scrolls
                      </button>
                      <label>
                        Universe
                        <select
                          aria-label="Summon universe"
                          value={summonUniverse}
                          onChange={(e) => setSummonUniverse(e.target.value)}
                        >
                          {UNIVERSES.map((u) => (
                            <option key={u}>{u}</option>
                          ))}
                        </select>
                      </label>
                      <button
                        className="primary-button"
                        disabled={save.emblems < 20}
                        onClick={() => pull(1, "emblems")}
                      >
                        Faction summon · 20 Emblems
                      </button>
                    </div>
                    <div className="pity-info">
                      <span>
                        <Shield size={16} /> Your wish is never wasted.
                      </span>
                      <strong>{save.pity} / 50</strong>
                      <div className="pity-bar">
                        <i style={{ width: save.pity * 2 + "%" }} />
                      </div>
                      <small>
                        Legendary guaranteed within {50 - save.pity} summons.
                        Any Legendary resets pity.
                      </small>
                    </div>
                    <div className="top-up-row">
                      <span>
                        <Gem size={16} /> {fmt(save.gems)} Moonstones
                      </span>
                      <button className="secondary-button" onClick={topUp}>
                        <Plus size={16} /> Top up {fmt(MOONSTONE_TOP_UP)}
                      </button>
                    </div>
                    <div className="summon-actions">
                      <button
                        className="secondary-button"
                        onClick={() => pull(1)}
                        disabled={save.gems < 300}
                      >
                        <Sparkles size={16} />
                        <span>
                          Summon ×1
                          <small>
                            <Gem size={12} /> 300
                          </small>
                        </span>
                      </button>
                      <button
                        className="primary-button"
                        onClick={() => pull(10)}
                        disabled={save.gems < 2700}
                      >
                        <Sparkles size={20} />
                        <span>
                          Summon ×10
                          <small>
                            <Gem size={12} /> 2,700 <s>3,000</s>
                          </small>
                        </span>
                        <span className="discount">SAVE 10%</span>
                      </button>
                    </div>
                    <p className="summon-rates">
                      Rare 72% · Epic 24% · Legendary 4%{" "}
                      <button onClick={() => go({ modal: "rates" })}>
                        Details <Info size={12} />
                      </button>
                    </p>
                  </div>
                  <div className="section-title">
                    <h2>Familiar faces. New adventures.</h2>
                  </div>
                  <div className="hero-grid showcase">
                    {[HEROES[6], HEROES[9], HEROES[7], HEROES[11]].map((h) => (
                      <div
                        key={h.id}
                        className={"hero-card " + h.rarity.toLowerCase()}
                      >
                        <div className="hero-image">
                          <Portrait h={h} />
                          <span className="rarity-tag">{h.rarity}</span>
                        </div>
                        <div className="hero-card-label">
                          <strong>{h.name}</strong>
                          <span>{h.title}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {page === "forge" && (
                <ShopForge save={save} heroes={HEROES} update={setSave}
                  tab={forgeTab} tier={forgeTier} navigate={go} />
              )}
              {page === "formation" && (
                <>
                  <div className="formation-panel">
                    <div className="section-title">
                      <h2>Battle formation</h2>
                      <span className="power-tag">
                        <Swords size={15} />
                        {fmt(power)}
                      </span>
                    </div>
                    <p className="quiet">
                      Tap a position, then choose a hero below. Tanks protect
                      the front line.
                    </p>
                    <div className="quick-actions">
                      <button className="primary-button" onClick={autoTeam}>
                        <Users size={16} /> Auto team
                      </button>
                      <button className="secondary-button" onClick={levelStrongest}>
                        <ChevronsUp size={16} /> Level up strongest
                      </button>
                    </div>
                    <div className="formation-board">
                      <div className="formation-line">
                        <span>BACK LINE</span>
                        {[2, 3, 4].map((i) => (
                          <button
                            key={i}
                            className={
                              "formation-slot " + (slot === i ? "selected" : "")
                            }
                            onClick={() => go({ slot: i })}
                            aria-label={"Change position " + (i + 1)}
                          >
                            {save.squad[i] ? (
                              <>
                                <Portrait h={heroById(save.squad[i])} />
                                <strong>{heroById(save.squad[i]).name}</strong>
                              </>
                            ) : (
                              <Plus />
                            )}
                            <span className="slot-num">{i + 1}</span>
                          </button>
                        ))}
                      </div>
                      <div className="formation-line">
                        <span>FRONT LINE</span>
                        {[0, 1].map((i) => (
                          <button
                            key={i}
                            className={
                              "formation-slot " + (slot === i ? "selected" : "")
                            }
                            onClick={() => go({ slot: i })}
                            aria-label={"Change position " + (i + 1)}
                          >
                            {save.squad[i] ? (
                              <>
                                <Portrait h={heroById(save.squad[i])} />
                                <strong>{heroById(save.squad[i]).name}</strong>
                              </>
                            ) : (
                              <Plus />
                            )}
                            <span className="slot-num">{i + 1}</span>
                          </button>
                        ))}
                      </div>
                      <div className="formation-direction">
                        <Swords size={20} />
                        <span>ENEMY FRONT</span>
                      </div>
                    </div>
                    <div className="synergy-row">
                      {synergy(save).map(([e, n]) => (
                        <span key={e}>
                          <Element name={e} />
                          {e} <b>{n} / 3{breakdown.bond === e ? " · Active" : ""}</b>
                        </span>
                      ))}
                    </div>
                    <p className="quiet synergy-note">
                      {breakdown.bond
                        ? `${breakdown.bond} bond: +15% squad attack (+${fmt(Math.round(breakdown.bonusAttack))} ATK).`
                        : "Deploy 3 heroes of one element to unlock +15% squad attack."}
                    </p>
                    <p className="power-breakdown">
                      {fmt(breakdown.hp)} HP · {fmt(breakdown.atk)} base ATK
                      {breakdown.bonusAttack > 0 && ` + ${fmt(Math.round(breakdown.bonusAttack))} bond ATK`}
                    </p>
                  </div>
                  <div className="section-title">
                    <h2>
                      {slot !== null
                        ? "Choose a hero for position " + (slot + 1)
                        : "Available heroes"}
                    </h2>
                    {slot !== null && (
                      <button onClick={() => go({ slot: null })}>
                        Cancel selection <X size={14} />
                      </button>
                    )}
                  </div>
                  {isBusy && (
                    <p className="notice">
                      Formation changes take effect at the start of your next
                      battle.
                    </p>
                  )}
                  {slot !== null && save.squad[slot] && squadCount > 1 && (
                    <button className="secondary-button" onClick={() => {
                      setSave((s) => setFormationSlot(s, slot));
                      go({ slot: null });
                    }}>
                      Move {heroById(save.squad[slot]).name} to reserves
                    </button>
                  )}
                  <CollectionGrid items={owned} className="hero-grid" renderCard={(h) => heroCard(h)} />
                </>
              )}
              {page === "afk" && (
                <div className="afk-page">
                  <div className="treasure-illustration">
                    <div className="treasure-rays" />
                    <Gift size={100} strokeWidth={1} />
                    <Sparkles className="treasure-spark s1" />
                    <Star className="treasure-spark s2" />
                    <Sparkles className="treasure-spark s3" />
                  </div>
                  <span className="eyebrow">A WELL-EARNED REST</span>
                  <h2>
                    They adventure.
                    <br />
                    You reap the rewards.
                  </h2>
                  <p>
                    Your squad gathers supplies while you're away.
                    <br />
                    The further you travel, the richer the rewards.
                  </p>
                  <div className="loot-cards">
                    <div>
                      <Coins />
                      <strong>{fmt(earned.gold)}</strong>
                      <span>Gold</span>
                    </div>
                    <div>
                      <Sparkles />
                      <strong>{fmt(earned.essence)}</strong>
                      <span>Hero essence</span>
                    </div>
                    <div>
                      <Gem />
                      <strong>{earned.gems}</strong>
                      <span>Moonstones</span>
                    </div>
                  </div>
                  <button className="primary-button" onClick={claim}
                    disabled={!(earned.gold || earned.essence || earned.gems || earned.forgeTokens)}>
                    <Gift size={17} /> Collect rewards <ArrowRight size={16} />
                  </button>
                  <div className="afk-meter">
                    <div>
                      <span>
                        Accumulated {Math.floor(earned.seconds / 3600)}h{" "}
                        {Math.floor((earned.seconds % 3600) / 60)}m
                      </span>
                      <span>12h capacity</span>
                    </div>
                    <div className="pity-bar">
                      <i style={{ width: earned.seconds / 432 + "%" }} />
                    </div>
                  </div>
                  <div className="afk-details">
                    <span>
                      <Hammer size={15} /> {earned.forgeTokens} Forge Tokens · 2
                      / hour
                    </span>
                    <span>
                      <Coins size={15} />
                      {fmt((0.35 + save.cleared * 0.045) * 3600)} gold / hour
                    </span>
                    <span>
                      <Sparkles size={15} />
                      {fmt((0.055 + save.cleared * 0.008) * 3600)} essence /
                      hour
                    </span>
                  </div>
                  <p className="quiet">
                    Offline campaign advances every 90 seconds when auto-advance
                    is on and your squad is strong enough (up to 40 stages per
                    return).
                  </p>
                </div>
              )}
            </section>
            <aside className="right-rail">
              <div className="daily-card">
                <div className="rail-heading">
                  <Gift size={16} />
                  <h3>A little boost</h3>
                  <span>DAILY</span>
                </div>
                <p>Plus 2 Scrolls, 5 Emblems, and 10 Forge Tokens.</p>
                <div className="daily-loot">
                  <Resource small type="gems" value={400} />
                  <Resource small type="gold" value={1000} />
                </div>
                <button
                  className="secondary-button"
                  disabled={
                    save.lastDaily === new Date().toISOString().slice(0, 10)
                  }
                  onClick={() => {
                    setSave((s) => daily(s));
                    notify("Daily supplies collected. Come back tomorrow!");
                  }}
                >
                  {save.lastDaily === new Date().toISOString().slice(0, 10) ? (
                    <>
                      <Check size={14} /> Collected
                    </>
                  ) : (
                    <>
                      Claim daily supplies <ChevronRight size={14} />
                    </>
                  )}
                </button>
              </div>
              <div className="rail-card idle-card">
                <div className="rail-heading">
                  <Hourglass size={16} />
                  <h3>Never truly idle</h3>
                  <span className="green-dot" />
                </div>
                <p>Your heroes are always at work.</p>
                <div className="idle-visual">
                  <Backpack size={47} strokeWidth={1} />
                  <Sparkles size={18} />
                </div>
                <div className="idle-total">
                  <Resource small type="gold" value={earned.gold} />
                  <Resource small type="essence" value={earned.essence} />
                </div>
                <button
                  onClick={() => {
                    go({ modal: "offline" });
                  }}
                >
                  Collect AFK rewards <ArrowRight size={14} />
                </button>
                <small>Up to 12 hours of rewards</small>
              </div>
              <div className="rail-card squad-bonus">
                <div className="rail-heading">
                  <Leaf size={16} />
                  <h3>Better together</h3>
                </div>
                <p>Elemental bonds make us stronger.</p>
                {synergy(save)
                  .slice(0, 3)
                  .map(([e, n]) => (
                    <div className="bond" key={e}>
                      <Element name={e} />
                      <span>{e} bond</span>
                      <b>{n} / 3</b>
                      <div>
                        {[1, 2, 3].map((i) => (
                          <i
                            className={i <= n ? "filled" : ""}
                            key={i}
                            style={{ "--bond-color": ELEMENTS[e] }}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                <div className="bond-tip">
                  {synergy(save).some(([, n]) => n >= 3)
                    ? "+15% squad attack active"
                    : "Deploy 3 of one element for +15% ATK."}
                </div>
              </div>
              <div className="rail-tip">
                <Compass size={21} />
                <p>
                  Great journeys start
                  <br />
                  with a single summon.
                </p>
              </div>
            </aside>
          </div>
          <footer className="page-footer">
            <span>
              EVERDAWN <i>✧</i> YOUR ADVENTURE NEVER SLEEPS
            </span>
            <span>
              Local save · No account needed ·{" "}
              <button
                className="footer-link"
                onClick={() => go({ modal: "privacy" })}
              >
                Privacy Policy
              </button>
            </span>
          </footer>
        </main>
      </div>
      <nav className="mobile-nav">
        {nav.map(([id, I, label]) => (
          <button
            key={id}
            className={activeNav(id) ? "active" : ""}
            aria-current={activeNav(id) ? "page" : undefined}
            onClick={() => changePage(id)}
          >
            <I size={20} />
            <span>
              {id === "afk" ? "AFK loot" : id === "forge" ? "Forge" : label}
            </span>
          </button>
        ))}
      </nav>
      {toast && (
        <div className="toast" role="status">
          <Check size={17} />
          {toast}
        </div>
      )}
      {(modal || help) && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              go({ modal: null, help: false, selectedId: null });
            }
          }}
        >
          <section
            className={"modal " + (modal === "summon" ? "summon-modal" : modal === "bounties" ? "bounty-modal" : "")}
            ref={modal === "bounties" ? bountyDialog : null}
            role="dialog"
            aria-modal="true"
            aria-label={
              help
                ? "Field guide"
                : modal === "hero"
                  ? selected?.name
                  : modal === "offline"
                    ? "AFK rewards"
                    : modal === "summon"
                      ? "Summon results"
                      : modal === "settings"
                        ? "Settings and save"
                        : modal === "bounties"
                          ? "AFK Bounty Board"
                          : modal === "privacy"
                            ? "Privacy policy"
                        : "Summon rates"
            }
            onKeyDown={modal === "bounties" ? (e) => {
              if (e.key !== "Tab") return;
              const controls = e.currentTarget.querySelectorAll("button:not(:disabled), select:not(:disabled)");
              const first = controls[0], last = controls[controls.length - 1];
              if ((e.shiftKey && document.activeElement === first) || (!e.shiftKey && document.activeElement === last)) {
                e.preventDefault();
                (e.shiftKey ? last : first).focus();
              }
            } : undefined}
          >
            <button
              className="modal-close icon-btn"
              aria-label="Close dialog"
              onClick={() => {
                go({ modal: null, help: false, selectedId: null });
              }}
            >
              <X size={20} />
            </button>
            {help ? (
              <>
                <div className="modal-icon">
                  <Compass />
                </div>
                <span className="eyebrow">THE WANDERER’S HANDBOOK</span>
                <h2>A small guide to a grand adventure.</h2>
                <div className="guide-list">
                  <p>
                    <Swords />
                    <span>
                      <b>Follow the campaign</b>Tap Begin battle. Heroes attack
                      automatically; turn Auto off to trigger charged ultimates
                      by tapping a hero. Try up to 4× speed.
                    </span>
                  </p>
                  <p>
                    <Users />
                    <span>
                      <b>Grow your squad</b>Upgrade heroes with gold and
                      essence. Duplicates provide copies for ascension. Three of
                      one element boost your entire squad's attack.
                    </span>
                  </p>
                  <p>
                    <Sparkles />
                    <span>
                      <b>Wish upon a star</b>Summon heroes with Moonstones. A
                      Legendary is guaranteed within 50 pulls. All currency is
                      earned by playing. No purchases.
                    </span>
                  </p>
                  <p>
                    <Hourglass />
                    <span>
                      <b>Come back to more</b>Loot accumulates for up to 12
                      hours. After your first victory, offline auto-advance
                      clears stages your squad safely outpowers. Keep
                      auto-advance on.
                    </span>
                  </p>
                </div>
                <p className="notice">
                  Your save belongs to this browser and device. Export a backup
                  in Settings before clearing browser data or switching devices.
                </p>
              </>
            ) : modal === "bounties" ? (
              <BountyBoard
                save={save}
                heroes={HEROES}
                update={setSave}
                fighting={activeCombatants || []}
              />
            ) : modal === "hero" && selected ? (
              (() => {
                const h = selected,
                  isOwned = !!save.heroes[h.id],
                  o = save.heroes[h.id] || { level: 1, stars: 1, copies: 0 },
                  st = stats(h, o, save.gear),
                  c = levelCost(o);
                return (
                  <>
                    <div
                      className={"hero-detail-art " + h.rarity.toLowerCase()}
                    >
                      <Portrait h={h} />
                      <span className="pill">
                        {h.rarity} · {h.element}
                      </span>
                    </div>
                    <div className="detail-heading">
                      <div>
                        <span className="eyebrow">
                          {h.universe}{h.franchise && ` / ${h.franchise}`} · {h.title}
                        </span>
                        <h2>{h.name}</h2>
                      </div>
                      <Stars n={o.stars} />
                    </div>
                    <div className="detail-stats">
                      <span>
                        <Heart /> {fmt(st.hp)} <small>Health</small>
                      </span>
                      <span>
                        <Swords /> {fmt(st.atk)} <small>Attack</small>
                      </span>
                      <span>
                        <Shield /> {h.role}
                        <small>Role</small>
                      </span>
                    </div>
                    {h.lore && <p className="hero-lore">{h.lore}</p>}
                    <p className="basic-attack">
                      <Swords size={14} /> {h.technique ? "Skill" : "Basic"} · {h.basic}{" "}
                      <span>Ultimate · {h.effect}</span>
                    </p>
                    {h.techniqueDesc && <p className="hero-lore">{h.techniqueDesc}</p>}
                    <div className="skill-desc">
                      <Zap size={20} />
                      <div>
                        <strong>{h.skill}</strong>
                        <p>
                          {h.desc}
                          {h.signature && !h.technique
                            ? " Bonus: " +
                              {
                                burn: "burns targets for 5 seconds.",
                                poison: "poisons targets for 5 seconds.",
                                slow: "delays the next enemy attack.",
                                stun: "stuns targets for 1.5 seconds.",
                                drain: "returns 35% damage as health.",
                                focus: "30% critical hit chance.",
                              }[h.signature]
                            : ""}
                        </p>
                      </div>
                    </div>
                    <label className="relic-equip">
                      <Gem size={16} /> Equipped relic
                      <select
                        disabled={!isOwned}
                        value={o.relic || ""}
                        onChange={(e) =>
                          setSave((s) => equipRelic(s, h.id, e.target.value))
                        }
                      >
                        <option value="">No relic</option>
                        {RELICS.filter((r) => save.relics[r.id]).map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name} · Rank {save.relics[r.id]}
                          </option>
                        ))}
                      </select>
                    </label>
                    {(() => {
                      const sigInfo = signatureRelicInfo(h),
                        sigLevel = o.sigRelic ?? null,
                        sigStat = sigRelicBonus(sigLevel),
                        sigCost = sigRelicCost(sigLevel),
                        sigReady = isOwned && canUpgradeSigRelic(save, h.id);
                      return (
                        <section className="sig-relic-panel" aria-label="Signature Relic">
                          <div className="sig-relic-head">
                            <div>
                              <span className="eyebrow">Signature Relic</span>
                              <h3>{sigInfo.name}</h3>
                            </div>
                            <span
                              className={
                                "sig-pill sig-t" + sigRelicTier(sigLevel)
                              }
                            >
                              {sigLevel === null
                                ? "Locked"
                                : `+${sigLevel} / +${MAX_SIG_RELIC}`}
                            </span>
                          </div>
                          <p className="sig-relic-stats">
                            {sigLevel === null
                              ? "Unlock to gain +4% HP & ATK and milestone battle passives."
                              : `Active bonus: +${Math.round(sigStat.hp * 100)}% HP & ATK`}
                          </p>
                          <ul className="sig-milestones">
                            {SIG_MILESTONES.map((m) => {
                              const active = sigLevel !== null && sigLevel >= m.level;
                              return (
                                <li
                                  key={m.level}
                                  className={active ? "unlocked" : ""}
                                >
                                  <strong>
                                    +{m.level} {m.name}
                                  </strong>{" "}
                                  <span>{m.desc}</span>
                                </li>
                              );
                            })}
                          </ul>
                          <button
                            type="button"
                            className="secondary-button sig-upgrade-btn"
                            disabled={!sigReady}
                            onClick={() => {
                              setSave((s) => upgradeSigRelic(s, h.id));
                              notify(
                                sigLevel === null
                                  ? `${sigInfo.name} unlocked (+0)!`
                                  : `${sigInfo.name} upgraded to +${sigLevel + 1}!`,
                              );
                            }}
                          >
                            {sigLevel === MAX_SIG_RELIC
                              ? "Signature Relic maxed (+30)"
                              : !isOwned
                                ? "Recruit hero to unlock"
                                : sigLevel === null
                                  ? `Unlock (+0) · ${sigCost.emblems} Emblems · ${sigCost.dust} Dust`
                                  : `Upgrade (+${sigLevel + 1}) · ${sigCost.emblems} Emblems · ${sigCost.dust} Dust${sigCost.guildCoins ? ` · ${sigCost.guildCoins} Guild Coins` : ""}`}
                          </button>
                        </section>
                      );
                    })()}
                    <h3 className="equipment-heading">Hero equipment</h3>
                    {isOwned && (
                      <button className="secondary-button full" onClick={() => {
                        const before = sr.current;
                        const next = autoEquipBest(before, h.id);
                        if (next !== before) setSave(next);
                        notify(next === before ? "No stronger gear available." : "Best available gear equipped.");
                      }}>
                        <Shield size={16} /> Auto-Equip Best Gear
                      </button>
                    )}
                    <EquipmentPicker
                      save={save}
                      hero={h}
                      update={setSave}
                      disabled={!isOwned}
                    />
                    <button
                      className="text-button"
                      onClick={() => {
                        go({
                          modal: null,
                          selectedId: null,
                          page: "forge",
                          slot: null,
                        });
                      }}
                    >
                      Visit Shop / Forge to craft and enhance →
                    </button>
                    <button
                      className="primary-button full"
                      disabled={
                        !isOwned ||
                        save.gold < c.gold ||
                        save.essence < c.essence ||
                        o.level >= 200
                      }
                      onClick={() => {
                        setSave((s) => levelUp(s, h.id));
                      }}
                    >
                      <ArrowUp size={17} />{" "}
                      {isOwned
                        ? "Level up · Lv. " + o.level + " → " + (o.level + 1)
                        : "Find in the Celestial Gate"}
                      <span className="button-cost">
                        <Resource small type="gold" value={c.gold} />
                        <Resource small type="essence" value={c.essence} />
                      </span>
                    </button>
                    <button
                      className="secondary-button full"
                      disabled={o.copies < o.stars || o.stars >= 5}
                      onClick={() => setSave((s) => ascend(s, h.id))}
                    >
                      <Star size={16} />{" "}
                      {o.stars >= 5
                        ? "Fully ascended"
                        : `Ascend · ${o.copies}/${o.stars} duplicate ${o.stars === 1 ? "copy" : "copies"}`}
                    </button>
                    <small className="quiet">
                      Copies consumed on ascension. Each star grants +28% base
                      stats.
                    </small>
                  </>
                );
              })()
            ) : modal === "offline" ? (
              <>
                <div className="modal-icon treasure">
                  <Gift size={40} />
                </div>
                <span className="eyebrow">YOUR ADVENTURE NEVER SLEEPS</span>
                <h2>
                  {offlineReport.seconds > 60
                    ? "Welcome back, Wanderer."
                    : "A little treasure for the road."}
                </h2>
                <p>Your heroes kept busy. Here's what they gathered.</p>
                {offlineReport.stages > 0 && (
                  <div className="offline-progress">
                    <Trophy size={18} />
                    {offlineReport.stages} stages cleared while you were away!
                  </div>
                )}
                <div className="loot-cards">
                  <div>
                    <Coins />
                    <strong>{fmt(earned.gold)}</strong>
                    <span>Gold</span>
                  </div>
                  <div>
                    <Sparkles />
                    <strong>{fmt(earned.essence)}</strong>
                    <span>Essence</span>
                  </div>
                  <div>
                    <Gem />
                    <strong>{earned.gems}</strong>
                    <span>Moonstones</span>
                  </div>
                </div>
                <p className="quiet">
                  +{earned.forgeTokens} Forge Tokens ·{" "}
                  {Math.floor(earned.seconds / 3600)}h{" "}
                  {Math.floor((earned.seconds % 3600) / 60)}m accumulated · 12h
                  maximum
                </p>
                <button className="primary-button full" onClick={claim}
                  disabled={!(earned.gold || earned.essence || earned.gems || earned.forgeTokens)}>
                  <Gift size={17} /> Claim rewards <ArrowRight size={16} />
                </button>
              </>
            ) : modal === "summon" ? (
              <>
                <div className="modal-icon">
                  <Sparkles size={30} />
                </div>
                <span className="eyebrow">THE STARS HAVE ANSWERED</span>
                <h2>
                  {revealing
                    ? "A new bond is forming…"
                    : "Your next chapter, together."}
                </h2>
                <div
                  className={"summon-results " + (revealing ? "revealing" : "")}
                >
                  {summons.map((h, i) => (
                    <div
                      className={"reveal-card " + h.rarity.toLowerCase()}
                      key={i}
                      style={{ "--delay": i * 0.08 + "s" }}
                    >
                      <Portrait h={h} />
                      <span className="reveal-rarity">{h.rarity}</span>
                      <strong>{h.name}</strong>
                      <span>
                        {h.duplicate ? "+1 duplicate copy" : "New hero!"}
                      </span>
                      <Element name={h.element} />
                    </div>
                  ))}
                </div>
                <p className="quiet">
                  Duplicates become copies for ascension. New heroes are in your
                  collection.
                </p>
                <button
                  className="primary-button full"
                  onClick={() => {
                    go({ modal: null, page: "heroes", slot: null });
                  }}
                >
                  Meet your heroes <ArrowRight size={16} />
                </button>
              </>
            ) : modal === "rates" ? (
              <>
                <div className="modal-icon">
                  <Sparkles />
                </div>
                <h2>The Celestial Gate</h2>
                <p>
                  {HEROES.length} heroes, each equally likely within their
                  rarity. Faction Emblems restrict the pool to your chosen
                  universe with the same rates and pity.
                </p>
                <div className="rate-list">
                  <p>
                    <span>Rare</span>
                    <b>72%</b>
                  </p>
                  <p>
                    <span>Epic</span>
                    <b>24%</b>
                  </p>
                  <p>
                    <span>Legendary</span>
                    <b>4%</b>
                  </p>
                </div>
                <p>
                  Your 50th pull without a Legendary is guaranteed Legendary.
                  Every Legendary resets the counter, including during a
                  10-pull. The 10-pull discount doesn't change the odds.
                </p>
                <p>
                  Duplicates grant one copy. Ascending to the next star costs
                  your current star count in copies (1, 2, 3, then 4).
                </p>
                <p className="notice">
                  No real-money purchases. Moonstones are earned in the
                  campaign, daily supplies, and AFK loot.
                </p>
              </>
            ) : modal === "settings" ? (
              <>
                <div className="modal-icon">
                  <Settings />
                </div>
                <h2>Make yourself at home.</h2>
                <p>Your journey is saved automatically on this device.</p>
                <div className="settings-actions">
                  {[["sound", "Sound"], ["haptics", "Haptics"]].map(([key, label]) => (
                    <button
                      key={key}
                      className="secondary-button full"
                      aria-label={label}
                      aria-pressed={save[key]}
                      onClick={() => toggleFeedback(key)}
                    >
                      {label}: {save[key] ? "On" : "Off"}
                    </button>
                  ))}
                  <button
                    className="secondary-button full"
                    onClick={() => {
                      const blob = new Blob(
                          [JSON.stringify(sr.current, null, 2)],
                          { type: "application/json" },
                        ),
                        url = URL.createObjectURL(blob),
                        a = document.createElement("a");
                      a.href = url;
                      a.download = "everdawn-save.json";
                      a.click();
                      URL.revokeObjectURL(url);
                      notify("Save exported. Keep it somewhere safe.");
                    }}
                  >
                    <Download size={17} /> Export save
                  </button>
                  <button
                    className="secondary-button full"
                    onClick={() => importRef.current.click()}
                  >
                    <Upload size={17} /> Import save
                  </button>
                  <input
                    ref={importRef}
                    type="file"
                    accept="application/json,.json"
                    hidden
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      e.target.value = "";
                      try {
                        if (f.size > 100000) throw Error();
                        const loaded = cleanSave(JSON.parse(await f.text()));
                        if (
                          !confirm(
                            "Replace your current progress with this save?",
                          )
                        )
                          return;
                        const r = offline(loaded);
                        setSave(r.save);
                        setOfflineReport(r);
                        setBattle(null);
                        setRunning(false);
                        go({ modal: null, selectedId: null });
                        notify("Save restored. Welcome home.");
                      } catch {
                        notify("That file is not a valid Everdawn save.");
                      }
                    }}
                  />
                  <button
                    className="secondary-button full"
                    onClick={() => {
                      go({ modal: null, help: true });
                    }}
                  >
                    <Info size={17} /> Field guide
                  </button>
                  <button
                    className="danger-link"
                    onClick={() => {
                      if (
                        confirm(
                          "Start a new adventure? All progress on this device will be erased. Export a backup first.",
                        )
                      ) {
                        setSave(freshSave());
                        setOfflineReport({ seconds: 0, stages: 0 });
                        setBattle(null);
                        setRunning(false);
                        go({
                          modal: null,
                          selectedId: null,
                          page: "campaign",
                          slot: null,
                        });
                        notify("A new dawn begins.");
                      }
                    }}
                  >
                    <RotateCcw size={14} /> Start a new adventure
                  </button>
                </div>
                <p className="notice">
                  Local saves don't sync between devices. Clearing site data
                  removes your save. Offline rewards cap at 12 hours; offline
                  campaign progress requires auto-advance and a previous
                  victory.
                </p>
                <small className="quiet">
                  Everdawn · Idle Chronicles · v1.0
                  <br />
                  Original heroes. Endless possibilities.
                </small>
              </>
            ) : modal === "privacy" ? (
              <>
                <div className="modal-icon">
                  <Shield />
                </div>
                <span className="eyebrow">PRIVACY POLICY</span>
                <h2>Your privacy, in plain terms.</h2>
                <div className="guide-list privacy-list">
                  <p>
                    <Swords />
                    <span>
                      <b>Local browser storage</b>Your save, settings (sound,
                      haptics), and progress are stored in this browser's
                      localStorage on your device. Nothing is sent to a game
                      server — there is no account and no server-side save.
                      Clearing site data erases it; export a backup in Settings
                      first.
                    </span>
                  </p>
                  <p>
                    <Sparkles />
                    <span>
                      <b>Google AdSense</b>This game shows ads served by Google
                      AdSense. Google may use cookies and similar technologies
                      to serve and measure ads, including personalized ads
                      based on your visits to this and other sites. You can
                      opt out of personalized advertising at{" "}
                      <a
                        href="https://www.google.com/settings/ads"
                        target="_blank"
                        rel="noreferrer"
                      >
                        google.com/settings/ads
                      </a>
                      , and learn more in{" "}
                      <a
                        href="https://policies.google.com/technologies/partner-sites"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Google's partner-sites policy
                      </a>
                      .
                    </span>
                  </p>
                  <p>
                    <Hourglass />
                    <span>
                      <b>No other tracking</b>Everdawn itself collects no
                      analytics, runs no accounts, and sells no data. Offline
                      play works without any network connection.
                    </span>
                  </p>
                </div>
              </>
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const sw = navigator.serviceWorker;
  let controlled = !!sw.controller,
    reloading = false;
  // Installed mobile apps resume instead of reloading; move them onto a new deploy.
  sw.addEventListener("controllerchange", () => {
    if (!controlled) {
      controlled = true;
      return;
    }
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });
  window.addEventListener("load", () => {
    sw.register("/sw.js", { updateViaCache: "none" })
      .then((registration) => {
        const activate = (worker) => {
          if (worker && sw.controller) worker.postMessage("skip-waiting");
        };
        activate(registration.waiting);
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          worker?.addEventListener("statechange", () => {
            if (worker.state === "installed") activate(worker);
          });
        });
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible")
            registration.update().catch(() => {});
        });
      })
      .catch(() => {
        // Storage-restricted/private modes can still play and export local saves.
      });
  });
}
