# Mosquito icon in leaderboard and account history

Release update: the icon was published in source028038a with the Google popup-login release. Its production bytes match the local source. See ../google-login-release/README.md.

2026-12-10. Replace the stale blue fly art for Muỗi đột kích in both popup surfaces with the current House mosquito.

- Regenerated only `public/assets/ranking-characters/crazy-fly.webp` from the existing Three.js House GLB character. Transparent256x256 WebP,8,672 bytes. Coral body, long proboscis and slender legs distinguish it from the old round blue fly. No AI image generation or new model was needed.
- Both `BugGoGameTabs` and account `historyRow` already reference this shared asset. No markup, layout, registry/game IDs, gameplay, scoring, authentication or database changes. Legacy crazy-fly history resolves to the same current mosquito icon.
- `scripts/render-ranking-characters.mjs` accepts optional validated character IDs. `node scripts/render-ranking-characters.mjs crazy-fly` updates only the intended asset; default all-character behavior remains available.
- `node reports/mosquito-popup-icon/check.mjs`:2/2 viewport scenarios PASS (1440x900,390x844). Both leaderboard and history decode the new asset; legacy/current game IDs resolve correctly, served bytes match, no pageerrors. SHA checks verify the other five icons unchanged. Screenshots/results in this directory. Browser uses local account/history/leaderboard fixtures; no real player data accessed or changed.
- Visual spot-check of the new image and both mobile popup screenshots. `node --check scripts/render-ranking-characters.mjs` and `git diff --check`:PASS. Full regression suite was not repeated for a shared image/renderer utility change.

No commit, push, production deployment or schema migration performed for this asset change.
