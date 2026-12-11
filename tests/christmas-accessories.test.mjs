import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const worker=readFileSync(new URL("../browser/depths-worker.js",import.meta.url),"utf8");
const data=JSON.parse(readFileSync(new URL("../src/data/christmas-depths-2026.json",import.meta.url),"utf8"));
const all=[...data.cards,...data.returningCards];
assert.equal(data.cards.length,56);
assert.equal(data.returningCards.length,16);
assert.equal(data.auras.length+data.returningAuras.length,11);
assert.equal(new Set(all.map(c=>c.name)).size,all.length);
for(const c of data.cards)assert.ok(data.abilityDescriptions[c.ability],c.name+" missing description");
assert.equal(data.weatherMutationMultipliers["Snow Storm"],3);
assert.equal(data.weatherMutationMultipliers["Starfall Eve"],10);
assert.equal(data.weatherRarityDivisors["Starfall Eve"],2);
const out=[];
const self={postMessage:m=>out.push(m),navigator:{hardwareConcurrency:8}};
new Function("self","performance",worker)(self,{now:()=>0});
const loadout={cards:["Achlys","Seraphim","Pangu","The Jade Emperor"].map(cardName=>({cardName,borders:[],mutationWeather:null})),statAura:null,abilityAura:null};
async function replay(accessories=[],extraAccessorySlot=false,gemPveBonus=0){
  await self.onmessage({data:{id:1,kind:"battle-replay",floor:100,runSeed:1234,loadout,bannedCardNames:[],hardMode:false,gemPveBonus,accessories,extraAccessorySlot}});
  const x=out.at(-1);assert.equal(x.ok,true,x.error);return x.result.debug.initialAllies;
}
const base=await replay(), coal={id:"BagOfCoal",roll:50},star={id:"WishingStar",roll:50};
for(const [slots,extra,gem,mult] of [
  [[coal],false,0,1.225], [[coal,star],true,0,1.3], [[coal,star],false,0,1.225],
  [[coal,star],true,30,1.6], [[coal,coal],true,0,1.225],
  [[{id:"BagOfCoal",roll:1000}],false,0,1.225], [[],false,0,1]
]){
  const team=await replay(slots,extra,gem);
  assert.equal(team.length,base.length);
  for(let i=0;i<base.length;i++)for(const k of ["hp","damage"]){
    const expected=base[i][k]*mult;
    assert.ok(Math.abs(team[i][k]-expected)<1e-8*Math.max(1,expected),k+" multiplier mismatch");
  }
}
console.log("Christmas data + accessory replay tests passed");
