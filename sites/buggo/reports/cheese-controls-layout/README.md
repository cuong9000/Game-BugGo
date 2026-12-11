# Cheese Racing circular controls

Primary: item use (moved from the top slot). Drift button hidden. Secondary: Turbo, Nitro, Trick. Direction and reverse buttons are circular. Existing gameplay/input bindings remain unchanged.

Chrome six-viewport checks passed: circular aspect ratios, no dashboard/action overlap, no viewport overflow and enabled-button hit regions. Real pickup and pointer click on the item button passed; command consumed the current item. Screenshots and results.json are in this folder.

Regression: node --test --test-isolation=none test/cheese-assist.test.mjs test/racing-visual-overhaul.test.mjs test/race-occlusion.test.mjs ?15/15 PASS.

Re-run browser checks: node scripts/qa-cheese-controls.mjs with local server at port4173. Guest API mocked, score posts blocked; production was not modified or deployed.
