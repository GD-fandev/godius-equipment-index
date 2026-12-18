import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as C from '../web/core.js';
const read=name=>JSON.parse(readFileSync('data/'+name+'.json'));
const d=read('catalog'),m={...read('character'),poses:read('poses')};
test('Dragon Tail is a searchable tier-four shield with verified base stats',()=>{
 const i=d.items.find(i=>i.id==='D-004-09');
 assert.equal(i.item_id,9);assert.equal(i.category,'shield');assert.equal(i.tier,4);
 assert.deepEqual(i.stats,{ac:8,dc:5,weight:5});assert.equal(C.durability(i).total,250);
 assert.equal(i.gender,'unisex');assert.equal(C.steps(d,i).length,0);
 for(const locale of ['ko','ja','en','zh-TW'])
  assert.ok(C.filterItems(d,{category:'shield',tier:'4',query:i.name[locale],locale}).some(v=>v.id===i.id));
 assert.equal(d.items.filter(i=>i.category==='shield'&&i.item_id===14).length,0);
});
test('Dragon Tail has original male/female fitting and all idle/attack directions',()=>{
 const i=d.items.find(i=>i.id==='D-004-09');
 for(const gender of ['male','female']){
  const ch={gender,male:{style:'0',color:'0'},female:{style:'0',color:'0'},worn:{male:{},female:{}}};
  assert.ok(C.wear(d,m,ch,i));
  assert.equal(ch.worn[gender].shield.id,i.id);
  const path=m.gender_equipment[i.id][gender];assert.ok(C.layers(d,m,ch).includes(path));
  const bytes=readFileSync('data/poses/'+m.poses.paths[path]+'.webp');
  assert.equal(bytes.toString('ascii',12,16),'VP8L');
  const size=bytes.readUInt32LE(21);
  assert.equal(1+(size&16383),544);assert.equal(1+((size>>>14)&16383),240);
 }
});
