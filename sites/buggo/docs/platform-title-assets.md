# Platform title artwork — 2026-12-09

Generated using the built-in imagegen tool and the imagegen skill. Reference: `public/assets/game-panels/gecko-ready-v1.webp` (style only).

Each title was generated separately as a transparent cutout: puffy glossy yellow-gold Vietnamese lettering, cream highlights, extruded chocolate-brown outline, soft cartoon toy finish and glossy green leaves. Exact text requested on one line; no scene, background rectangle, extra logo or words. All three outputs were visually checked for Vietnamese accents.

| File prefix | Exact title | Small decorative subject | Generated source filename |
|---|---|---|---|
| leaderboard-v1 | BẢNG XẾP HẠNG | Golden star trophy | exec-4c928975-9300-4b0e-a55b-72a8e27b0cc1.png |
| account-v1 | TÀI KHOẢN | Friendly green gecko head | exec-487c2f42-0b02-46b5-baa2-af57bb7966cd.png |
| settings-v1 | CÀI ĐẶT | Golden gear | exec-aca36f28-a9b1-4789-a828-4c752d355e67.png |

Project assets live in `public/assets/platform-titles/`. Original PNGs are preserved; `scripts/prepare-platform-titles.mjs` converts them to 1080px-wide WebP at quality 0.94 using browser canvas, retaining transparency. Runtime WebPs total about 272 KB. Accessible heading labels remain available via image alt text.

Screenshots and final results: `reports/cozy-platform-popups/`. Tests use intercepted local guest/member fixtures rather than production data. No new renderer or game loop is introduced.
