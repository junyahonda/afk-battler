# Everdawn — Idle Chronicles

A mobile-first, local-save AFK auto-battler at **https://afk.junyahonda.com**. No account, backend, ads, purchases, or tracking.

## Play

- Start a campaign battle. Attacks and (by default) ultimates are automatic. Tap Auto to switch to manual ultimates, then tap a charged hero. Speed cycles through 1×, 2×, and 3×.
- Recruit from 132 original fantasy and playful pop-culture-parody heroes across 20 universe filters, with distinct portraits, roles, elements, stats, signature abilities, and combat motifs. The enemy codex contains 40 regular enemies and 8 chapter bosses across eight regions (80 stages before regions cycle).
- Summon for 300 Moonstones, or 2,700 for ten. Rates: Rare 72%, Epic 24%, Legendary 4%. The 50th pull since the last Legendary is guaranteed Legendary. Duplicates become ascension copies.
- Upgrade heroes with gold and essence; ascend with duplicate copies. Deploy three of one element for +15% squad attack. Formation changes apply to the next battle.
- Discover one of 12 relics every third stage. Duplicate relics become Stardust. Equip relics through hero details and upgrade them in Heroes → Relics. Gold and Stardust are consumed by forging.
- Gold, essence, and Moonstones accumulate while away for up to 12 hours. After your first victory, auto-advance also clears safely outpowered stages every 90 seconds, up to 40 per return. Offline progression is an estimated safe-power simulation; foreground battles use the real-time engine.
- Daily supplies reset at midnight UTC. All currencies are earned by playing.
- Spend Summon Scrolls for single or ten-pulls, or 20 Faction Emblems to summon from a chosen universe. All summon methods share the same rates and Legendary pity counter.
- Visit Shop / Forge to craft Common, Rare, Epic, or Legendary Weapons, Armor, Helms, and Boots with Forge Tokens. Equip four pieces per hero, transfer them freely, and enhance to +10 using Gold and Relic Dust. Gear boosts displayed stats, squad power, live combat, and offline progression. Unequipped gear can be salvaged; the armory holds 200 pieces.
- Chapter bosses award Arena Tokens and Scrolls. Every victory gives Forge Tokens and Faction Emblems; AFK chests also give Forge Tokens. Trade Arena Tokens, Gold, or Moonstones for useful supplies in the Shop. Relic Dust is the existing Stardust currency with a clearer name; its balance is preserved.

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

The app uses React, Vite, Lucide icons, original generated portrait/environment artwork, and animated SVG combatants. Artwork is bundled locally; Google Fonts has a system-font fallback. Reduced-motion preferences are respected. No runtime API keys are required.

## Saves and offline behavior

Progress is automatically stored under `everdawn-save-v1` in `localStorage`. Export/import a validated JSON backup from Settings to move devices. Clearing browser site data deletes the local save. If storage cannot be written, a warning asks the player to export.

Save schema v2 keeps the same storage key and automatically migrates v1 saves without losing heroes, ascensions, levels, formation, relics, currencies, timestamps, or settings. First-time workshop supplies include four Common gear pieces, 5 Scrolls, 20 Emblems, 20 Arena Tokens and 40 Forge Tokens. The migration is idempotent; spent supplies and salvaged gear stay spent. Gear imports validate slots, instance identifiers, exclusive ownership, and enhancement caps. V2 exports need this version of the game or newer.

Loot accrual uses a separately persisted claim timestamp so it cannot be collected twice. Offline campaign progression uses the last-seen timestamp and conservative power thresholds. Returning players see a welcome banner and tap to open their rewards; dialogs only open after interaction so Android Chrome can dismiss them with Back. Time is device-local; this single-player game does not attempt server-side clock-tamper prevention.

Production builds install a versioned service worker that caches the app shell, scripts, styles, icon, and manifest. After the first completed online load, the game can reload without a connection. Portraits and environment art are cached when viewed; art not previously loaded may be unavailable offline, while vector heroes and gameplay remain available. Google Fonts are optional and fall back to local fonts. New deployments refresh the shell and retire old caches without touching saves. Android Back and Escape close dialogs or the formation picker before returning through previous tabs.

## Deployment

The GitHub Actions workflow tests and builds every pull request. Pushes to `main` deploy `dist` with GitHub Pages Actions. Enable Pages with source **GitHub Actions**, set the custom domain to `afk.junyahonda.com`, and enable HTTPS after the certificate is available. `public/CNAME` is copied into the build.

## Project structure

- `src/game.js`: deterministic state transitions, save validation, combat, summons, and offline simulation.
- `src/roster.js`: original parody-inspired hero roster, enemies, and relic definitions.
- `src/multiverse.js`: 72 additional parody heroes, 24 enemies, and chapter/effect metadata.
- `src/gear.js`: gear, enhancement, salvage, currencies, and Shop transitions.
- `src/ShopForge.jsx` / `src/visuals.jsx`: workshop UI and lightweight local vector portraits/effects.
- `src/main.jsx`: responsive game interface and animated vector combatants.
- `src/style.css`: responsive layouts, visual effects, and reduced-motion support.
- `tests/game.test.js`: gameplay and persistence regression checks.

All characters are original fantasy caricatures and playful genre references, not affiliated with the franchises that inspired them.
