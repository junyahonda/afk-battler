# Everdawn — Idle Chronicles

A mobile-first, local-save AFK auto-battler at **https://afk.junyahonda.com**. No account, backend, ads, purchases, or tracking.

## Play

- Start a campaign battle. Attacks and (by default) ultimates are automatic. Tap Auto to switch to manual ultimates, then tap a charged hero. Speed cycles through 1×, 2×, 3×, and 4×. Bosses show a wind-up before their ultimates.
- Recruit from 405 original fantasy and pop-culture-parody heroes with distinct portraits, roles, elements, stats, signature abilities, and combat effects. The codex covers enemies across the 120-stage Campaign, Rift Tower, and Guild Hunts. Later recruits can use signature skills every second, third, or fourth basic attack, alongside their charged ultimate.
- Summon for 300 Moonstones, or 2,700 for ten. Rates: Rare 72%, Epic 24%, Legendary 4%. The 50th pull since the last Legendary is guaranteed Legendary. Duplicates become ascension copies.
- Upgrade heroes with gold and essence; ascend with duplicate copies. Deploy three of one element for +15% squad attack. Formation changes apply to the next battle.
- Use Auto-Equip Best Gear in a hero's details to optimize that hero's equipment and set bonuses without taking another hero's gear. Formation shows the active bond and its contribution to squad attack.
- Discover one of 12 relics every third stage. Duplicate relics become Stardust. Equip relics through hero details and upgrade them in Heroes → Relics. Gold and Stardust are consumed by forging.
- Gold, essence, and Moonstones accumulate while away for up to 12 hours. After your first victory, auto-advance also clears safely outpowered stages every 90 seconds, up to 40 per return. Offline progression is an estimated safe-power simulation; foreground battles use the real-time engine.
- Daily supplies reset at midnight UTC. All currencies are earned by playing.
- Spend Summon Scrolls for single or ten-pulls, or 20 Faction Emblems to summon from a chosen universe. All summon methods share the same rates and Legendary pity counter.
- Visit Shop / Forge to craft and enhance four slots of Common through Celestial equipment. Equip two or four pieces from the same set to unlock cumulative stat bonuses. Mythic gear costs Forge Tokens and Star Stones; Celestial gear also requires Bounty Seals. Unequipped gear can be salvaged; the armory holds 200 pieces.
- Open the AFK Bounty Board from Campaign or AFK rewards. Dispatch reserve heroes on one-, four-, or eight-hour contracts to earn Star Stones, Bounty Seals, and bonus gear or Forge Tokens. Contracts continue while offline; claim a completed contract to return that hero to the reserve roster. Wave 3 bosses also award Star Stones.
- Chapter bosses award Arena Tokens and Scrolls. Every victory gives Forge Tokens and Faction Emblems; AFK chests also give Forge Tokens. Trade Arena Tokens, Gold, or Moonstones for useful supplies in the Shop. Relic Dust is the existing Stardust currency with a clearer name; its balance is preserved.
- Open Battle → Rift Tower to fight increasingly tough themed squads and track your personal best. Every fifth floor is a boss milestone with Diamonds (credited to the existing Moonstone wallet), Summon Scrolls, Star Stones, and Mythic gear. Every tenth floor upgrades the rewards to Celestial gear. Gear earned with a full armory stays claimable in Rift Tower.
- Open Battle → AFK Arena to fight themed AI squads from Bronze through Legend. Set and field a separate defense squad, claim UTC daily supplies and one-time rank rewards, and exchange Arena Tokens for recruits, Faction Emblems, and Mythic gear in the Arena Shop. The ladder is local and does not use accounts or match with other players.

## Local development

Node.js 22 or later:

```sh
npm install
npm run dev
```

If Node is installed through nvm, first run `source "$HOME/.nvm/nvm.sh"`.

```sh
npm test
npm run build
npm run preview -- --port 4173
```

The app uses React, Vite, Lucide icons, original generated portrait/environment artwork, and animated combatants. Artwork is bundled locally and the game uses system fonts. Reduced-motion preferences are respected. No runtime API keys are required.

## Saves and offline behavior

Progress is automatically stored under `everdawn-save-v5` in `localStorage`. The game only falls back to older keys if no v5 save exists, so tabs running an older release cannot overwrite migrated progress. Export/import a validated JSON backup from Settings to move devices. Clearing browser site data deletes the local save. If storage cannot be written, a warning asks the player to export.

Settings includes independent Sound and Haptics switches. Cues are synthesized locally after the first interaction; vibration is used only on supported Android browsers. Both settings default on when absent, and explicit opt-outs are preserved.

Save schema v4 automatically migrates v1–v3 saves without losing heroes, ascensions, levels, formation, relics, currencies, timestamps, settings, existing gear, or bounty contracts. Tower and Arena start at floor 1 and Bronze for migrated saves. The migration is idempotent; spent supplies and salvaged gear stay spent. Imports validate gear, bounty assignments, Tower progress, and Arena lineups and rewards. V4 exports need this version of the game or newer.

Loot accrual uses a separately persisted claim timestamp so it cannot be collected twice. Offline campaign progression uses the last-seen timestamp and conservative power thresholds. Returning players see a welcome banner and tap to open their rewards; dialogs only open after interaction so Android Chrome can dismiss them with Back. Time is device-local; this single-player game does not attempt server-side clock-tamper prevention.

Production builds install a versioned service worker that precaches the app shell, scripts (including deferred panels), styles, battlefield, and starter portraits. Other raster portraits are cached when viewed and have a local placeholder when unavailable. Vector portraits never need a network request. Once installation completes, the game can reload without a connection. New builds activate when the previous build's tabs close and retire old caches without touching saves. Android Back and Escape close dialogs or the formation picker before returning through previous tabs.

## Deployment

The GitHub Actions workflow tests and builds every pull request. Pushes to `main` deploy `dist` with GitHub Pages Actions. Enable Pages with source **GitHub Actions**, set the custom domain to `afk.junyahonda.com`, and enable HTTPS after the certificate is available. `public/CNAME` is copied into the build.

## Project structure

- `src/game.js`: deterministic state transitions, save validation, combat, summons, and offline simulation.
- `src/roster.js`: original parody-inspired hero roster, enemies, and relic definitions.
- `src/multiverse.js`: 72 additional parody heroes, 24 enemies, and chapter/effect metadata.
- `src/wave3.js`: 84 Wave 3 heroes, 32 enemies, and four campaign regions.
- `src/bounties.js` / `src/BountyBoard.jsx`: timed contract dispatch, save validation, reward claims, and board UI.
- `src/gear.js`: gear, enhancement, salvage, currencies, and Shop transitions.
- `src/ShopForge.jsx` / `src/visuals.jsx`: workshop UI and lightweight local vector portraits/effects.
- `src/main.jsx`: responsive game interface and animated vector combatants.
- `src/style.css`: responsive layouts, visual effects, and reduced-motion support.
- `tests/game.test.js`: gameplay and persistence regression checks.

All characters are original fantasy caricatures and playful genre references, not affiliated with the franchises that inspired them.
