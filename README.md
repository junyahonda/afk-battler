# Everdawn — Idle Chronicles

A mobile-first, local-save AFK auto-battler at **https://afk.junyahonda.com**. No account, backend, ads, purchases, or tracking.

## Play

- Start a campaign battle. Attacks and (by default) ultimates are automatic. Tap Auto to switch to manual ultimates, then tap a charged hero. Speed cycles through 1×, 2×, and 3×.
- Recruit from 60 original fantasy and playful pop-culture-parody heroes, with distinct portraits, roles, elements, stats, signature abilities, and weapon silhouettes. The enemy codex contains 20 regular enemies and 4 chapter bosses.
- Summon for 300 Moonstones, or 2,700 for ten. Rates: Rare 72%, Epic 24%, Legendary 4%. The 50th pull since the last Legendary is guaranteed Legendary. Duplicates become ascension copies.
- Upgrade heroes with gold and essence; ascend with duplicate copies. Deploy three of one element for +15% squad attack. Formation changes apply to the next battle.
- Discover one of 12 relics every third stage. Duplicate relics become Stardust. Equip relics through hero details and upgrade them in Heroes → Relics. Gold and Stardust are consumed by forging.
- Gold, essence, and Moonstones accumulate while away for up to 12 hours. After your first victory, auto-advance also clears safely outpowered stages every 90 seconds, up to 40 per return. Offline progression is an estimated safe-power simulation; foreground battles use the real-time engine.
- Daily supplies reset at midnight UTC. All currencies are earned by playing.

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

Loot accrual uses a separately persisted claim timestamp so it cannot be collected twice. Offline campaign progression uses the last-seen timestamp and conservative power thresholds. Time is device-local; this single-player game does not attempt server-side clock-tamper prevention. Offline rewards mean progression while closed, not a promise the web page loads without an internet connection.

## Deployment

The GitHub Actions workflow tests and builds every pull request. Pushes to `main` deploy `dist` with GitHub Pages Actions. Enable Pages with source **GitHub Actions**, set the custom domain to `afk.junyahonda.com`, and enable HTTPS after the certificate is available. `public/CNAME` is copied into the build.

## Project structure

- `src/game.js`: deterministic state transitions, save validation, combat, summons, and offline simulation.
- `src/roster.js`: original parody-inspired hero roster, enemies, and relic definitions.
- `src/main.jsx`: responsive game interface and animated vector combatants.
- `src/style.css`: responsive layouts, visual effects, and reduced-motion support.
- `tests/game.test.js`: gameplay and persistence regression checks.

All characters are original fantasy caricatures and playful genre references, not affiliated with the franchises that inspired them.
