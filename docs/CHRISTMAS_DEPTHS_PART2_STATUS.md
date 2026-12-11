# Christmas Depths — Part 2 status (2026-12-11)

Branch: `christmas-depths-2026`. Main remains untouched. Only the Depths UI, active Depths worker, Christmas-specific data/model, tests and documentation are changed. No Hit Calc or tower worker changes.

## Implemented
- 53 player/boss cards + 3 summon-only Ghosts, 16 returning card definitions, all 56 new descriptions and corresponding description-derived combat hooks. Returning Christmas stats are global per Cards module. Santa's Workshop, Magical Elf art, new auras, and Toy Car's new normal attack behavior included.
- Exact Christmas stat mutations: Snow Storm 3x, Yuletide 4x, Krampusnacht 7x, Longest Night 8x, Starfall Eve 10x. Normal and Hard can use Christmas cards and auras.
- Separate Christmas loadout/ban profiles in local storage; mode selector, world-specific card/mutation/aura selection; independent floor stride, actual ban limit input (zero free slots), observed pool input, enemy scaling factor; same ban-lab algorithm using Christmas mode and 8 workers.
- Separate worker mode propagated through parent/child workers, replay config, reports, and reward results. Speed uses Christmas +1 per 1000 floors (cap +20), no normal skill tree bonus. Existing timing calibration reused as estimate, not verified for Christmas.
- Christmas pack schedule projection, expected Meteor Shards per run/day and probability of >=1 shard. No invented exact potion chances. Accessory settings from part 1 preserved.
- New effects and Christmas simulations explicitly marked untrusted/experimental. Ghosts cannot be selected as ordinary player cards.

## Tests executed in this session
The JavaScript bodies of all three committed test scripts were evaluated using mocked worker/browser environments; 553 assertions passed (22 model, 134 data/accessory, 397 integration). Integration includes 112 seeded battles (every new card front/back), targeted Star Weaver/Snow Dash/Starfall Ward/Coalheart/Santa/Nutcracker/Lantern/Three Spirits/Golden Resolve tests, enemy ban and scaling checks, Christmas timing & reward checks, a 3-run mocked parallel batch with all 3 actual losing-floor replays matching, and mocked DOM/profile isolation and result rendering. No full browser layout or full npm suite executed. Legacy Normal/Hard: 12 exact seeded replay outputs compared against main, all identical for the unchanged four-card deck; intentional returning Christmas card buffs and Toy Car changes excluded from this comparison.

Run in a real checkout:
```sh
node tests/christmas-depths-model.test.mjs
node tests/christmas-accessories.test.mjs
node tests/christmas-depths-integration.test.mjs
npm run check
```
The active browser worker is a historically patched bundle. Do not regenerate it from stale TypeScript; reconcile canonical engine source and existing DummyLab patches before any future rebuild.

## Experimental assumptions and missing information
Server `DepthsState` supplies exact Pool, MaxBans, Odds. The uploaded client file does not expose them. The explicit fallback estimate uses budget = 3000 + 40 * floor^2.75 * 3, power = ceil(sqrt(2 * budget) * 5 * calibration factor), 4 independent uniform draws among eligible Christmas cards, with rarity eligibility estimated from base ATK * HP. Default excludes summon-only, unobtainable, Xmas bosses and Present Hunt exclusive cards; observed pool can override eligibility. This formula, selection weights, enemy stats, HP scaling and exclusion rules are NOT confirmed. All Christmas mode results are estimates.
Pack projection assumes 5x normal pack schedule and user-specified pack boost. Shard rate 0.005% per cleared floor assumes independent rolls. Exact Christmas potion/drop odds, loot boost stacking, whether server rewards defeat floor, and wall-time calibration remain unverified. Skill tree is disabled in Christmas timing per BattleClient. Temporary blessings excluded from sustained timing; gem/accessory additive stacking remains provisional. New abilities are implementations based on descriptions, not exact server code: particularly field buff timing, revive exclusions/order, statuses, reflection, bypass, multi-hit, stat stealing and damage rounding need actual parity.

## Remaining verification
DummyLab get_status returned connection failed (UNAVAILABLE). Do not queue blindly or claim actual game fights passed. When PC is online, capture Christmas Depths enemy ban screen (all pages), MaxBans, drop odds at multiple floors (1, 100, 1000, 5000, 10000, 20000), enemy damage/HP snapshots at these floors, and run times for at least two decks at 1x/3x speeds. Compare against the experimental model; replace estimated formula/pool/odds once verified.
Prioritize Target Dummy at 1x unbordered/no boosts: Star Weaver in back, Coalheart vs Bad/Good mixed, Hearth Keeper stat steal after small/overkill hits, Starfall Ward vs multi-hit, Santa duplicate once/team, Nutcracker duplicate once/team, Star of Bethlehem first death + cap, Lantern Bearer every second allied turn with statuses, Yuletide King revives normal vs revive card, Christmas Star lethal+AoE incl pierce, Three Spirits chance/stats/summon order and each Ghost, Ancient Bark first hit, Toy Car normal/awakened. Test new abilities against Honor, Jealousy, End Times, status immunity, and old verified mechanics. Verify accessory grades and red gem stacking. Use actual card ownership and preserve recordings.
Do not merge unfinished branch into main. No deployment was performed.
