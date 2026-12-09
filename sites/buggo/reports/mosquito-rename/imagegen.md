# Muỗi đột kích ready-title artwork

- Tool: built-in `image_gen` via the `imagegen` skill (no CLI/API-key fallback).
- Use case: text-localization.
- Edit source: `public/assets/game-panels/defender-ready-v1.webp`.
- Final PNG: `public/assets/game-panels/defender-ready-v2.png`.
- Runtime WebP: `public/assets/game-panels/defender-ready-v2.webp` (quality .94, alpha retained).
- Original generation retained under the Codex generated_images folder; selected PNG copied into the project.
- Visually checked Vietnamese diacritics and preservation of the character/composition. Browser checks confirmed a transparent corner pixel, natural width 1374, correct v2 asset path and zero page errors on desktop/mobile.

## Generation prompt

Use case: text-localization. Edit target: the provided transparent BugGO game title artwork. Replace ONLY all the English words HOME DEFENDER with the exact Vietnamese title "MUỖI ĐỘT KÍCH", arranged on two centered lines: "MUỖI" on the first line and "ĐỘT KÍCH" on the second. Render all Vietnamese diacritics correctly, including the horn and tilde on Ũ? Exact text is MUỖI (M U-with-horn-and-tilde O? Read literal Vietnamese MUỖI exactly), and ĐỘT KÍCH; use the literal spelling MUỖI ĐỘT KÍCH exactly, not phonetic alternatives. Keep the cute lime-green gecko, leaves, pose, facial expression, original bright palette and composition unchanged. Match existing chunky rounded glossy gold/yellow raised 3D letters, cream highlights and thick brown-orange extrusion. Preserve a genuinely transparent alpha background. No extra text, no English title, no watermark. Final output is a production transparent popup title asset, not a screenshot.

## Verification and scope

`results.json` and `1440-ready.png` / `390-ready.png` document browser checks. Ranking requests were stubbed for UI verification; no test score was submitted. The visible name is Muỗi đột kích while the canonical ID remains `home-defender`, retaining all existing progress and online scores. Historical v1 images and archived reports remain as reference material; they are no longer selected by the live ready panel.

Changes are local; this rename was not deployed as part of this request.
