import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = name => JSON.parse(readFileSync('data/'+name+'.json'));
const poses = read('poses');
const character = read('character');

function checkSheet(key,rows){
  const bytes=readFileSync('data/poses/'+key+'.webp');
  assert.equal(bytes.toString('ascii',12,16),'VP8L',key);
  const size=bytes.readUInt32LE(21);
  assert.equal(1+(size&16383),4*136,key);
  assert.equal(1+((size>>>14)&16383),rows*120,key);
}

test('four angles for idle and every supported attack',()=>{
  const instruments=new Set(read('catalog').items.filter(i=>i.weapon_type==='54').flatMap(i=>Object.values(character.gender_equipment[i.id])));
  const handheld=new Set(Object.values(character.gender_equipment).flatMap(Object.values));
  for(const [path,key] of Object.entries(poses.paths))
    checkSheet(key,instruments.has(path)?3:handheld.has(path)?2:5);
  for(const [id,paths] of Object.entries(character.gender_equipment)){
    assert.ok(poses.motions[id]>=1 && poses.motions[id]<=4,id);
    for(const path of Object.values(paths))assert.ok(poses.paths[path],path);
  }
});

test('skin variants and seasonal costume colors for both genders',()=>{
  assert.deepEqual(poses.skins.map(i=>i.name.ko),["지팡이봉", "눈사람", "롤리팝캔디"]);
  for(const sex of [0,1]){
    for(const skin of poses.skins)checkSheet('c'+sex+skin.id.padStart(2,'0'),7);
    const outfits=poses.extras.filter(i=>i.gender===(sex?'female':'male'));
    assert.deepEqual(outfits.map(i=>i.name.ko),['산타룩','설빔','기모노']);
    for(const item of outfits){
      assert.equal(item.colors.length,5);
      for(const c of item.colors){
        assert.ok(poses.paths[c.image.replace('-icon','')]);
        assert.ok(readFileSync('data/'+c.image).length);
      }
    }
  }
});

import {footOffset} from '../web/scene.js';
test('attack feet align with the one-handed baseline to half a native pixel',()=>{
 for(const [gender,col,feet] of [
  ['male',0,[[68,93],[67.5,92],[65.5,86],[64.5,84]]],
  ['male',1,[[73,99],[69.5,97],[63,90],[51.5,89]]],
  ['female',0,[[75,87],[71.5,91],[76.5,99],[69,91]]],
  ['female',1,[[76.5,89],[74.5,93],[70.5,93],[69,97]]]
 ]){
  assert.deepEqual(footOffset(gender,0,col),[0,0]);
  feet.forEach(([x,y],i)=>{
   const [dx,dy]=footOffset(gender,i+1,col);
   const [rx,ry]=footOffset(gender,i+1,3-col);
   assert.ok(Math.abs(x+dx-feet[0][0])<=0.5);
   assert.equal(y+dy,feet[0][1]);
   assert.equal(dx+rx,0);
   assert.equal(dy,ry);
  });
 }
});

import {elementSheet,elementalMotions} from '../web/core.js';
test('fire, ice, neutral and holy cover melee poses only',()=>{
 assert.deepEqual(elementalMotions,[9,8,11,10]);
 for(const motion of elementalMotions)assert.ok(readFileSync('data/poses/elements/'+motion+'.png').length);
 const d=read('catalog'),m={...character,poses};
 for(const gender of ['male','female']){
  const ch={gender,attack:true,worn:{}};
  for(const i of d.items.filter(i=>i.category==='weapon')){
   ch.worn[gender]={weapon:{id:i.id}};
   const key=elementSheet(d,m,ch);
   if(['31','54'].includes(i.weapon_type))assert.equal(key,null);
   else checkSheet('elements/'+key,4);
   assert.equal(elementSheet(d,m,{...ch,attack:false}),null);
  }
  for(const {id} of poses.skins)for(const type of ['0','1','7','31','54']){
   ch.worn[gender]={skin:{id,type}};
   const key=elementSheet(d,m,ch);
   if(['31','54'].includes(type))assert.equal(key,null);
   else checkSheet('elements/'+key,4);
  }
 }
});
