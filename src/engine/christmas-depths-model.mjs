// Source-backed Christmas Depths math, independent of the legacy battle engine.
// Server-provided enemy pool, scaling formula and exact drop odds are NOT in the dump.
export const CHRISTMAS_DEPTHS = Object.freeze({
  statMult: 5, growthMult: 3, lootLuckMult: 5, auraPackMult: 5,
  meteorShardPerFloor: 0.00005, speedEvery: 1000, speedCapFloor: 20000,
  bansNoBase: true,
});
const finite = (x, fallback = 0) => Number.isFinite(Number(x)) ? Number(x) : fallback;
const nonnegative = x => Math.max(0, finite(x));
const floorInt = x => Math.floor(nonnegative(x));
export function christmasFloorSpeedBonus(floor) {
  return Math.floor(Math.min(floorInt(floor), CHRISTMAS_DEPTHS.speedCapFloor) / CHRISTMAS_DEPTHS.speedEvery);
}
// BattleClient.showBattle: regular SkillTreeBattleSpeedBonus is zero in XmasWorld.
// Blessings are temporary; only include them for a specifically active blessing.
export function christmasBattleSpeed({floor=1, base=1, relic=0, structure=0, blessing=null}={}) {
  const mult = blessing === "Song of War" ? 1.5 : ["Empyrean","Godlike Power"].includes(blessing) ? 2 : 1;
  return (Math.max(1,finite(base,1)) + nonnegative(relic) + nonnegative(structure) + christmasFloorSpeedBonus(floor)) * mult;
}
export function christmasBanCap(structureSlots=0, passSlots=0) {
  return floorInt(structureSlots) + floorInt(passSlots);
}
// endFloor is the last CLEARED floor, never the defeat floor.
export function christmasMeteorShards(startFloor, endFloor) {
  const start=Math.max(1,floorInt(startFloor)), end=floorInt(endFloor);
  const cleared=Math.max(0,end-start+1), p=CHRISTMAS_DEPTHS.meteorShardPerFloor;
  return {cleared, expected:cleared*p, probabilityAtLeastOne:-Math.expm1(cleared*Math.log1p(-p)), assumption:"Independent per-floor rolls; configured base rate only."};
}
// Apply the explicit pack multiplier to an externally confirmed normal pack count.
// Do not assume how other bonuses stack or what the actual server milestone formula is.
export function christmasAuraPacks(normalPacks) {
  return nonnegative(normalPacks)*CHRISTMAS_DEPTHS.auraPackMult;
}
export const CHRISTMAS_MUTATION_STATS=Object.freeze({"Snow Storm":3,"Yuletide":4,"Krampusnacht":7,"The Longest Night":8,"Starfall Eve":10});
export const CHRISTMAS_WEATHER_RARITY_DIVISORS=Object.freeze({"Snow Storm":2,"Yuletide":2,"Krampusnacht":2,"The Longest Night":2,"Starfall Eve":2});
// Report uncertainty explicitly: multipliers alone do not establish a server formula.
export const CHRISTMAS_UNVERIFIED=Object.freeze([
  "Exact enemy power/growth formula and unlock thresholds",
  "Server-defined enemy pool and per-card weights",
  "Server-provided reward odds and modifier stacking",
  "Christmas battle animation timing and ability interactions"
]);
