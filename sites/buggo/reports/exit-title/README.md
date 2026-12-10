# Exit confirmation title artwork

2026-12-10. User requested generated title art matching the existing BugGO popups.

Tool: built-in image_gen, imagegen skill; transparent background. Style references inspected and supplied: `public/assets/platform-titles/leaderboard-v1.webp` and `public/assets/game-panels/gecko-ready-v1.webp`. No Google Imagen API or external credentials were used.

Final source: `public/assets/platform-titles/exit-confirm-v1.png` (1,536,712 bytes). Runtime: `public/assets/platform-titles/exit-confirm-v1.webp` (880x440,84,002 bytes), resized/encoded with browser canvas, preserving alpha. Original generated file remains at `C:/Users/cuongnm.RUNSYSTEM/.codex/generated_images/01a22b62-7002-7fd3-95fb-ad2a944e6d8b/exec-6e741358-61e5-4a64-b863-026472f92acf.png`.

## Exact generation prompt

Create one production-ready transparent PNG title artwork for the existing BugGO casual game exit-confirmation popup. Image 1 and Image 2 are STYLE REFERENCES ONLY: match their premium cute glossy 3D cartoon typography, golden cream rounded inflated letters, orange caramel bevel and thick dark brown extruded outline, soft highlights, green leaves. Exact Vietnamese text, verbatim, with accurate accents and question mark: 'KẾT THÚC LƯỢT CHƠI?'. Arrange into two centered compact lines: first line 'KẾT THÚC', second line 'LƯỢT CHƠI?'. Clear very large readable letterforms, same playful thick lettering as the supplied popup titles. Small green leaves at the outside edges only; emphasize typography. No character mascot, no trophy, no additional words, no buttons, no popup frame, no solid background or drop shadow rectangle. Entire artwork isolated on actual alpha transparency with tight but safe padding, no clipping of letters or accents. Wide landscape composition about 2:1. This is only the header asset to integrate into an existing cream and forest-green popup, not a full interface mockup.

## Integration and checks

- `public/framework/exit-confirm.js`: decorative transparent title image; retain the exact heading as screen-reader text and the dialog's accessible name. Existing content, actions and save/pause callbacks unchanged.
- `public/framework/exit-confirm.css`: responsive image with reserved2:1 ratio, compact treatment for short landscape screens. No gameplay or database edits.
- `node reports/exit-title/check.mjs`: PASS4/4 viewports1440x900,390x844,320x568,844x390. Image decoded, transparency preserved, accessible title, both actions visible without scrolling, no horizontal page overflow or popup scrollbar, Continue and abort cleanup verified. Reduced motion used for stable geometry measurements.
- Visual inspection: mobile portrait and landscape screenshots. Final evidence: `results.json` and four viewport screenshots in this directory.
- Re-ran actual-game Gecko browser checks: online desktop, guest desktop, online mobile PASS (fixture APIs), including save failure/retry and return to House. `node --test --test-isolation=none test/gecko-exit-session.test.mjs`: PASS1/1. Full358-test suite was already passing before this image-only update; not rerun for the artwork change.
- `git diff --check`: checked after documentation edits. No commit, deploy or production write.

Initial QA harness failures were corrected: source data URLs were blocked by existing CSP, so optimization reads the same-origin PNG; isolated popup preview now waits for House initialization; layout assertions measure reduced-motion geometry after entrance scaling. No CSP relaxation was made.
