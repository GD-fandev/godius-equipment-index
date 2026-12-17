import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import * as C from '../web/core.js';
const d=JSON.parse(await readFile(new URL('../data/catalog.json',import.meta.url))),m=JSON.parse(await readFile(new URL('../data/character.json',import.meta.url)));
test('all 330 items and every referenced asset are present',async()=>{assert.equal(d.items.length,330);const ids=d.items.map(i=>i.id);assert.equal(new Set(ids).size,ids.length);const paths=new Set();const walk=o=>{if(typeof o==='string'&&o.endsWith('.webp'))paths.add(o);else if(o&&typeof o==='object')Object.values(o).forEach(walk);};walk(d);walk(m);for(const p of paths){assert.ok(!p.includes('..'));await access(new URL('../data/'+p,import.meta.url));}});
test('enhancement limits and excluded weapon types',()=>{for(const i of d.items){const steps=C.steps(d,i);assert.deepEqual(C.enhanced(d,i,999),C.enhanced(d,i,steps.length));assert.deepEqual(C.enhanced(d,i,-1),C.enhanced(d,i,0));if(i.category==='shoes')assert.equal(steps.length,4);if(['shield','outfit','ring','necklace'].includes(i.category))assert.equal(steps.length,0);if(['31','54'].includes(i.weapon_type))assert.equal(steps.length,0);}});
test('search covers every localized name and no-match',()=>{for(const locale of ['ko','ja','en','zh-TW'])for(const item of d.items)assert.ok(C.filterItems(d,{query:C.name(item,locale)}).some(i=>i.id===item.id));assert.equal(C.filterItems(d,{query:'__no_such_equipment__'}).length,0);});
test('sets add shoes and their enhancement once',()=>{for(const i of d.items){const s=C.breakdown(d,i,{set:true,level:9,shoeLevel:4});if(!s)continue;const own=C.enhanced(d,i,9);for(const key of Object.keys(s.total)){const expected=(own[key]||0)+(s.shoes[key]||0)+(s.bonus[key]||0);assert.equal(s.total[key],expected);}}});
test('weapon/shield mutual exclusion and tier 4 fitting',()=>{const ch={gender:'male',worn:{male:{},female:{}}};const two=d.items.find(i=>i.category==='weapon'&&i.tier<4&&!['0','2','4'].includes(i.weapon_type)&&C.canWear(m,i));const shield=d.items.find(i=>i.category==='shield'&&C.canWear(m,i));assert.ok(C.wear(d,m,ch,shield));assert.ok(C.wear(d,m,ch,two));assert.equal(ch.worn.male.shield,undefined);assert.ok(C.wear(d,m,ch,shield));assert.equal(ch.worn.male.weapon,undefined);for(const i of d.items.filter(i=>i.category==='weapon'&&i.tier>=4))assert.ok(C.wear(d,m,ch,i));});
test('all wearable combinations produce available gender-correct layers',async()=>{for(const gender of ['male','female'])for(const i of d.items.filter(i=>[gender,'unisex'].includes(i.gender)&&C.canWear(m,i))){for(const color of i.colors){const ch={gender,male:{style:'0',color:'0'},female:{style:'0',color:'0'},worn:{male:{},female:{}}};assert.ok(C.wear(d,m,ch,i,color.id,9));for(const p of C.layers(d,m,ch))await access(new URL('../data/'+p,import.meta.url));}}});
test('durability boosts preserve base and clamp multipliers',()=>{for(const i of d.items){const v=C.durability(i,{durable:true,multiplier:5});if(v)assert.equal(v.total,v.base+v.bonus);if(i.category==='weapon'&&i.tier>=1&&i.weapon_type!=='54')assert.equal(v.total,i.durability*5);}});
test('no private source metadata is exported',()=>{const json=JSON.stringify(d);for(const marker of ['table_rva','durability_source','generated_from','C:\\\\Users','localization_keys'])assert.ok(!json.includes(marker),marker);});
test('shoe speed stages for both genders',()=>{
 for(const g of [0,1]){
  const shoe=id=>d.items.find(i=>i.id==='S'+g+'-000-'+id);
  assert.equal(C.speedStage(shoe('18'),4),2);
  assert.equal(C.speedStage(shoe('09')),4);
  assert.equal(C.speedStage(shoe('19'),4),0);
  assert.equal(C.speedStage(shoe('19'),0,true),4);
  for(let level=0;level<=4;level++)assert.equal(C.speedStage(shoe('11'),level),level);
  assert.equal(C.speedStage(shoe('01'),4),null);
 }
});
test('worn totals count enhancements and matching bonuses once',()=>{
 const worn={body:{id:'C1-067-01'},leg:{id:'S1-000-19'},weapon:{id:'weapon-081',level:9},shield:{id:'D-003-21'}};
 assert.deepEqual(C.equipmentStats(d,worn),{ac:24,dc:11,wc:63,hc:15,attack_speed:2,weight:25,move_speed:4});
 worn.body={id:'A1-040-02',level:9};
 assert.equal(C.equipmentStats(d,worn).move_speed,undefined);
 assert.equal(C.equipmentStats(d,worn).ac,45);
 const shoe=d.items.find(i=>i.id==='S1-000-23');
 worn.body={id:shoe.set_effect.required_item.id};
 worn.leg={id:shoe.id,level:3};
 const stats=C.equipmentStats(d,worn);
 assert.equal(stats.poison_resistance,2);
 assert.equal(stats.move_speed,3);
 assert.equal(stats.weight,C.weight(d,worn).total);
});
test('female Qipao slit is left-only except Pure, closed on both sides',()=>{
 const item=d.items.find(i=>i.id==='C1-065-01');
 const ch={gender:'female',female:{style:'0',color:'0'},worn:{female:{}}};
 for(const color of item.colors){
  assert.ok(C.wear(d,m,ch,item,color.id,9));
  const closed=m.equipment[item.id][color.id];
  assert.notEqual(closed,color.image);
  for(const facing of ['left','right','left']){
   ch.facing=facing;
   const open=facing==='left'&&String(color.id)!=='1';
   assert.ok(C.layers(d,m,ch).includes(open?color.image:closed));
  }
 }
});

test('standalone skins replace weapons and respect shield compatibility',()=>{
 const shield=d.items.find(i=>i.category==='shield'&&C.canWear(m,i));
 const weapon=d.items.find(i=>i.category==='weapon'&&i.weapon_type==='0'&&C.canWear(m,i));
 for(const gender of ['male','female']){
  const ch={gender,worn:{male:{},female:{}}},w=ch.worn[gender];
  C.wear(d,m,ch,weapon,'0',9);
  C.wear(d,m,ch,shield);
  C.wearSkin(w,'5');
  assert.deepEqual(w.skin,{id:'5',type:'0'});
  assert.ok(w.shield&&!w.weapon);
  assert.deepEqual(C.equipmentStats(d,w),C.equipmentStats(d,{shield:w.shield}));
  for(const type of C.skinTypes.slice(1)){
   C.wearSkin(w,'6');
   C.wear(d,m,ch,shield);
   assert.ok(w.skin&&w.shield);
   C.wearSkin(w,'6',type);
   assert.ok(!w.shield&&w.skin.type===type);
   C.wear(d,m,ch,shield);
   assert.ok(w.shield&&!w.skin);
  }
  C.wearSkin(w,'7');
  C.wear(d,m,ch,weapon);
  assert.ok(!w.skin&&w.weapon);
 }
});

test('skin pose rows match the body including casting and performance',()=>{
 assert.deepEqual(C.skinTypes.map(t=>C.skinPose(t,true)),[
  {action:1,row:1},{action:2,row:2},{action:3,row:3},{action:4,row:4},{action:3,row:3}
 ]);
 assert.deepEqual(C.skinTypes.map(t=>C.skinPose(t,false).row),[0,0,0,0,5]);
});

test('December weapon corrections and instrument MP apply to comparisons and worn totals',()=>{
 const sword=d.items.find(i=>i.id==='weapon-069');
 assert.equal(C.enhanced(d,sword,0).wc,57);
 assert.equal(C.durability(sword).total,450);
 assert.equal(C.weight(d,{weapon:{id:sword.id}}).total,14);
 for(const [id,mp] of [['weapon-091',2],['weapon-092',4],['weapon-093',6]]){
  assert.equal(C.breakdown(d,d.items.find(i=>i.id===id)).total.max_mp,mp);
  assert.equal(C.equipmentStats(d,{weapon:{id}}).max_mp,mp);
 }
});

test('client base WC, verified weights and enhancement stacking',()=>{
 for(const [id,wc,weight] of [[38,31],[41,32],[45,36],[53,42],[67,49,10],[81,48,10]]){
  const i=d.items.find(i=>i.category==='weapon'&&i.item_id===id);
  assert.equal(C.breakdown(d,i).total.wc,wc);
  assert.equal(C.enhanced(d,i,9).wc,wc+15);
  if(weight)assert.equal(C.weight(d,{weapon:{id:i.id}}).total,weight);
 }
});
test('inn costumes are wearable without legacy stats or effects',()=>{
 for(const gender of ['male','female']){
  const list=C.filterItems(d,{category:'outfit',gender});
  for(const name of ['한복','산타옷']){
   const matches=list.filter(i=>i.name.ko===name);
   assert.equal(matches.length,1);
   const [i]=matches;
   assert.ok(i.cosmetic_only&&C.canWear(m,i));
   assert.equal(C.breakdown(d,i),null);
   assert.equal(C.durability(i),null);
   assert.equal(C.steps(d,i).length,0);
   assert.equal(C.weight(d,{body:{id:i.id}}).total,0);
   assert.deepEqual(i.description,list[0].description);
   assert.deepEqual(i.effects_text,{});
  }
 }
});
