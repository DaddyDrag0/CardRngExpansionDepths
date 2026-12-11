import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const src=readFileSync(new URL("../browser/depths-worker.js",import.meta.url),"utf8");
const ui=readFileSync(new URL("../src/depths-ui.js",import.meta.url),"utf8");
const data=JSON.parse(readFileSync(new URL("../src/data/christmas-depths-2026.json",import.meta.url),"utf8"));
new Function(src);new Function(ui);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),a+" != "+b);
const slot=cardName=>({cardName,borders:[],mutationWeather:null});
const deck=(names,statAura=null,abilityAura=null)=>({cards:names.map(slot),statAura,abilityAura});
const aura=(auraName,border=null)=>({auraName,border});
const mocked={postMessage:()=>{},navigator:{hardwareConcurrency:8}};
new Function("self","performance",src.replace("self.onmessage=async a=>","self.test={Ee,Be,Os,__xInit,__xEntry,__xDamage,__xAfter,__xBefore,__xLethal,__xDeath,__xEnemiesForFloor,__depthsRealPlaybackTime,__xRewardResult};self.onmessage=async a=>"))(mocked,{now:()=>0});
const e=mocked.test;
const enemies=(names,power=3000)=>names.map(name=>({card:e.Be(name),power,health:power,attack:power/3}));
for(const c of data.cards)for(const pos of [0,3]){
 const names=["Archer","Arthur","Buddha","Ankylosaurus"];names[pos]=c.name;
 const b=e.Ee(deck(names,aura("Christmas Wonders")),enemies(["Achlys","Arthur","Archer","Ankylosaurus"]),1234,1000,true,true);
 assert.equal(b.debug.initialAllies[pos].name,c.name);
 assert.ok(Number.isFinite(b.turns));
 assert.equal(b.trusted,false);
}
const rt=(names,op=["Achlys","Arthur"],skill=null,stat=null)=>{
 const state=e.Os(deck(names,stat,skill),enemies(op));
 const a={state,rng:{next:()=>0},captureDebug:false,debug:{events:[]},orchardSeeds:new Map()};
 e.__xInit(a);return a;
};
{
 const a=rt(["Archer","The Star Weaver"]),[c]=a.state.teams.Allies,[enemy]=a.state.teams.Enemies;
 near(e.__xDamage(a,enemy,c,100,false),65);
 a.state.teams.Allies[1].hp=0;near(e.__xDamage(a,enemy,c,100,false),100);
}
{
 const a=rt(["Frost Hare"]),[c]=a.state.teams.Allies,[enemy]=a.state.teams.Enemies;
 near(e.__xDamage(a,enemy,c,100,false),0);near(e.__xDamage(a,enemy,c,100,false),0);near(e.__xDamage(a,enemy,c,100,false),100);
}
{
 const a=rt(["Starlit Sentinel"]),[c]=a.state.teams.Allies,[enemy]=a.state.teams.Enemies,old=enemy.hp;
 a.state.turn=1;near(e.__xDamage(a,enemy,c,100,false),100);
 near(e.__xDamage(a,enemy,c,100,false),0);near(enemy.hp,old-50);
 a.state.turn++;near(e.__xDamage(a,enemy,c,100,false),100);
}
{
 const a=rt(["Coalheart"]),[coal]=a.state.teams.Allies,[bad,good]=a.state.teams.Enemies,base=coal.damage,old=bad.damage;
 e.__xEntry(a,coal);near(bad.damage,old*.75);near(good.damage,1000);near(coal.damage,base+old*.25);
}
{
 const a=rt(["The Real Santa","The Real Santa","Arthur"]),[s1,s2,c]=a.state.teams.Allies,base=c.damage;
 e.__xEntry(a,s1);near(c.damage,base*1.5);e.__xEntry(a,s2);near(c.damage,base*1.5);
}
{
 const a=rt(["The Nutcracker King","The Nutcracker King","Arthur"]),[s1,s2,c]=a.state.teams.Allies,base=c.damage;
 e.__xEntry(a,s1);near(c.damage,base*1.2);e.__xEntry(a,s2);near(c.damage,base*1.2);
}
{
 const a=rt(["Arthur"],["Archer"],aura("Christmas Present","Galaxy")),[c]=a.state.teams.Allies,hp=c.maxHp;
 e.__xBefore(a,c);assert.equal(a.state.teams.Allies.length,4);
 for(const ghost of a.state.teams.Allies.slice(1))near(ghost.maxHp,hp*.2);
 e.__xBefore(a,c);assert.equal(a.state.teams.Allies.length,4);
}
{
 const a=rt(["Arthur","Lantern Bearer"]),[c]=a.state.teams.Allies;c.hp=c.maxHp*.5;c.status.burn=3;
 e.__xBefore(a,c);e.__xBefore(a,c);near(c.hp,c.maxHp*.75);assert.equal(c.status.burn,0);
}
{
 const a=rt(["Gilded Reindeer"]),[c]=a.state.teams.Allies;c.hp=0;
 assert.equal(e.__xLethal(a,c),true);near(c.hp,Math.min(c.maxHp,1+c.maxHp*.3));
 c.hp=0;assert.equal(e.__xLethal(a,c),false);
}
{
 const p=e.__xEnemiesForFloor(100,1,{christmasBanCap:1,bannedCardNames:["Snowflake Sprite"],christmasEnemyPool:["Snowflake Sprite","Candle Elf"]});
 assert.ok(p.every(v=>v.card.name==="Candle Elf"));
 const scaled=e.__xEnemiesForFloor(100,1,{christmasEnemyFactor:2,christmasEnemyPool:["Candle Elf"]});
 near(scaled[0].power,p[0].power*2+((scaled[0].power===p[0].power*2-1)?-1:0));
}
{
 const r=e.__xRewardResult({estimatedFloorLow:11,medianFloor:11,estimatedFloorHigh:11},[{deathFloor:11}],{startFloor:1});
 near(r.christmasRewards.meteorExpected,.0005);
 assert.equal(r.potionRewards,null);assert.equal(r.trusted,false);
 const settings={christmasMode:true,baseBattleSpeed:3,chronoShard:false,battleSpeedStructureLevel:0,skillTreeBattleSpeedLevel:0};
 near(e.__depthsRealPlaybackTime(2000,10,settings),e.__depthsRealPlaybackTime(2000,10,{...settings,skillTreeBattleSpeedLevel:6}));
 assert.ok(e.__depthsRealPlaybackTime(20000,10,settings)<e.__depthsRealPlaybackTime(1000,10,settings));
}
const outputs=[],performance={now:()=>0};let timerId=0;
const setTimeout=()=>++timerId,clearTimeout=()=>{};
class Worker{
 constructor(){this.terminated=false;this.self={location:{href:"mock://worker"},navigator:{hardwareConcurrency:8},postMessage:m=>Promise.resolve().then(()=>{if(!this.terminated)this.onmessage?.({data:m})})};new Function("self","performance","Worker","setTimeout","clearTimeout",src)(this.self,performance,Worker,setTimeout,clearTimeout)}
 postMessage(data){Promise.resolve().then(()=>this.self.onmessage({data})).catch(e=>this.onerror?.({message:String(e)}))}
 terminate(){this.terminated=true}
}
const self={location:{href:"mock://worker"},navigator:{hardwareConcurrency:8},postMessage:m=>outputs.push(m)};
new Function("self","performance","Worker","setTimeout","clearTimeout",src)(self,performance,Worker,setTimeout,clearTimeout);
const cfg={id:1,loadout:deck(["The Star Weaver","Coal Imp","Lantern Bearer","Hearth Keeper"],null,aura("Bag of Coal","Galaxy")),christmasMode:true,christmasBanCap:1,bannedCardNames:["Snowflake Sprite"],christmasEnemyFactor:3,startFloor:1,floorCap:300,floorStride:1,seed:1234,runs:3,parallelWorkers:3,baseBattleSpeed:3,skillTreeBattleSpeedLevel:6,gemPveBonus:30,accessories:[{id:"BagOfCoal",roll:50}]};
await self.onmessage({data:cfg});const o=outputs.at(-1);assert.equal(o.ok,true,o.error);const x=o.result;
assert.equal(x.christmasMode,true);assert.equal(x.hardMode,false);assert.equal(x.trusted,false);assert.equal(x.runs.length,3);assert.equal(x.potionRewards,null);assert.ok(x.christmasRewards.meteorPerDay>0);
let replays=0;for(const run of x.runs){if(run.capReached)continue;outputs.length=0;await self.onmessage({data:{...cfg,id:2,kind:"battle-replay",floor:run.deathFloor,runSeed:run.runSeed}});const replay=outputs.at(-1);assert.equal(replay.ok,true,replay.error);assert.deepEqual(replay.result.debug.initialEnemies.map(c=>c.name),run.endingEnemies);assert.notEqual(replay.result.winner,"Allies");replays++}
assert.equal(replays,3);
const storage=new Map(),localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
const root={innerHTML:"",querySelector:()=>null,querySelectorAll:()=>[]};
const document={getElementById:()=>root,querySelector:()=>null,documentElement:{dataset:{}}},window={};
const MockURL=class{constructor(){this.searchParams={has:()=>false,get:()=>null};this.pathname="/";this.search="";this.hash=""}};
const fixture=ui.replace("  load();\n})();","  window.__test={state,render,persist,restore,switchDepthMode,banCap,setActiveDepthBans,init(data){christmasData=data;baseDepthCards=[{name:'Achlys',rarity:700000000,ability:'Divine Mist',statMultiplier:2,pack:null}];state.auras=data.auras;state.abilities=data.abilityDescriptions;setDepthCardPool()}};\n})();");
new Function("document","window","URL","location","localStorage","history","console",fixture)(document,window,MockURL,{href:"https://test.local/"},localStorage,{}, {error:()=>{}});
const u=window.__test;u.init(data);u.render();assert.ok(root.innerHTML.includes('data-depth-mode="Christmas"'));
u.state.teams[0].cards[0].cardName="Achlys";u.persist();u.switchDepthMode("Christmas");assert.equal(u.state.teams[0].cards[0].cardName,"");assert.equal(u.banCap(),0);
u.state.teams[0].cards[0].cardName="The Star Weaver";u.state.christmasBanCap=2;u.setActiveDepthBans(["Coalheart","Snowflake Sprite","Candle Elf"]);u.persist();
u.switchDepthMode("Hard");assert.equal(u.state.teams[0].cards[0].cardName,"Achlys");assert.equal(u.banCap(),14);
u.switchDepthMode("Christmas");assert.equal(u.state.teams[0].cards[0].cardName,"The Star Weaver");assert.deepEqual(u.state.depthBans,["Coalheart","Snowflake Sprite"]);assert.equal(u.banCap(),2);
u.state.teams[0].result=x;u.render();assert.ok(root.innerHTML.includes("CHRISTMAS ESTIMATE"));assert.ok(root.innerHTML.includes("Meteor Shards / day"));assert.ok(root.innerHTML.includes("Potion odds unavailable."));
console.log("Christmas integration regression passed");
