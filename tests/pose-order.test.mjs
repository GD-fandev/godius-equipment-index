import {test} from 'node:test';
import assert from 'node:assert/strict';
import {weaponInFront,maskGrip,maskStreak} from '../web/pose-order.js';
import {layers} from '../web/core.js';

test('gloves stay visible and instruments move into playing position for both sexes',()=>{
 for(const sex of ['male','female'])for(const attack of [true,false])for(const rear of [true,false]){
  assert.equal(weaponInFront('27',sex,attack,rear,null),true);
  assert.equal(weaponInFront('54',sex,attack,rear,null),attack?(sex==='male'||!rear):rear);
 }
});

test('two-handed attacks and staff use the grip side of the pose',()=>{
 for(const rear of [true,false]){
  for(const type of ['1','3','5'])assert.equal(weaponInFront(type,'male',true,rear,null),!rear);
  assert.equal(weaponInFront('31','female',true,rear,null),!rear);
  assert.equal(weaponInFront('31','male',true,rear,null),!rear);
  assert.equal(weaponInFront('7','male',true,rear,null),true);
 }
});

test('hand occlusion is mirrored and never cuts through empty space',()=>{
 for(const [row,col,x,y] of [[3,0,56,42],[3,1,57,59]]){
  for(const right of [false,true]){
   const width=136,height=120;
   const weapon={width,height,pixels:new Float32Array(width*height*4).fill(1)};
   const body={pixels:new Float32Array(weapon.pixels.length)};
   const a=(y*width+(right?135-x:x))*4+3;
   body.pixels[a]=1;
   maskGrip(weapon,body,row,right?3-col:col);
   assert.equal(weapon.pixels[a],0);
   assert.equal(weapon.pixels[a+4],1);
  }
 }
});

test('shield depth follows the sex-specific sheet in every direction',()=>{
 const shield='shield',body='body';
 for(const gender of ['male','female']){
  const m={genders:{[gender]:{body,leg:'leg',styles:[{id:'0',colors:[{id:'0',image:'hair'}]}]}},
   covers_hair:[],gender_equipment:{shield:{[gender]:shield}}};
  for(const facing of ['nw','left','right','ne']){
   const ch={gender,facing,[gender]:{style:'0',color:'0'},worn:{[gender]:{shield:{id:shield}}}};
   const paths=layers({},m,ch);
   assert.equal(paths.indexOf(shield)>paths.indexOf(body),gender==='male');
  }
 }
});

test('female front grips cover the hilt without hiding its tip',()=>{
 for(const col of [1,2]){
  for(const [type,action,x,y,visibleX,visibleY] of [['0',1,68,30,71,33]]){
   const width=136,height=120;
   const weapon={width,height,pixels:new Float32Array(width*height*4).fill(1)};
   const body={pixels:weapon.pixels.slice()};
   const at=(x,y)=>(y*width+(col===1?x:135-x))*4+3;
   maskGrip(weapon,body,action,col,'female',type);
   assert.equal(weapon.pixels[at(x,y)],0);
   assert.equal(weapon.pixels[at(visibleX,visibleY)],1);
  }
 }
});

test('male two-handed grips sit under both fists, above the leg',()=>{
 for(const col of [1,2]){
  const width=136,height=120;
  const weapon={width,height,pixels:new Float32Array(width*height*4).fill(1)};
  const body={pixels:weapon.pixels.slice()};
  const at=(x,y)=>(y*width+(col===1?x:135-x))*4+3;
  maskGrip(weapon,body,2,col,'male','1');
  assert.equal(weapon.pixels[at(73,70)],0);
  assert.equal(weapon.pixels[at(72,75)],0);
  assert.equal(weapon.pixels[at(62,77)],1);
  assert.equal(weapon.pixels[at(65,71)],1);
 }
});

test('spear shaft passes behind the elbow and in front of the hip',()=>{
 for(const col of [1,2]){
  const width=136,height=120;
  const weapon={width,height,pixels:new Float32Array(width*height*4).fill(1)};
  const body={pixels:weapon.pixels.slice()};
  const at=(x,y)=>(y*width+(col===1?x:135-x))*4+3;
  maskGrip(weapon,body,3,col,'male','7');
  assert.equal(weapon.pixels[at(68,54)],0);
  assert.equal(weapon.pixels[at(62,58)],0);
  assert.equal(weapon.pixels[at(52,64)],1);
 }
});

test('only the glove streak behind opaque character pixels is hidden',()=>{
 const weapon={pixels:Float32Array.from([191,227,207,255,159,199,179,255,191,199,191,255],v=>v/255)};
 const head={pixels:new Float32Array(12)};
 head.pixels[3]=head.pixels[11]=1;
 maskStreak(weapon,[weapon,head]);
 assert.deepEqual([weapon.pixels[3],weapon.pixels[7],weapon.pixels[11]],[0,1,1]);
});

test('casting keeps the shaft over both open palms',()=>{
 for(const gender of ['male','female'])for(const col of [1,2]){
  const width=136,height=120;
  const weapon={width,height,pixels:new Float32Array(width*height*4).fill(1)};
  const body={pixels:weapon.pixels.slice()};
  maskGrip(weapon,body,4,col,gender,'31');
  assert.deepEqual(weapon.pixels,body.pixels);
 }
});

test('male performance keeps the soundboard above the waist and below the wrist',()=>{
 for(const col of [1,2]){
  const width=136,height=120;
  const weapon={width,height,pixels:new Float32Array(width*height*4).fill(1)};
  const body={pixels:weapon.pixels.slice()};
  const at=(x,y)=>(y*width+(col===1?x:135-x))*4+3;
  maskGrip(weapon,body,3,col,'male','54');
  for(const [x,y] of [[38,71],[57,61],[65,57]])assert.equal(weapon.pixels[at(x,y)],0);
  for(const [x,y] of [[46,57],[66,60],[65,61],[54,62],[60,62],[68,62]])assert.equal(weapon.pixels[at(x,y)],1);
 }
});

test('female performance keeps the rim over the forearm and behind the hands',()=>{
 for(const col of [0,1,2,3]){
  const width=136,height=120;
  const weapon={width,height,pixels:new Float32Array(width*height*4).fill(1)};
  const body={pixels:weapon.pixels.slice()};
  const at=(x,y)=>(y*width+(col<2?x:135-x))*4+3;
  maskGrip(weapon,body,3,col,'female','54');
  const front=col===1||col===2;
  for(const [x,y] of [[47,71],[71,60]])assert.equal(weapon.pixels[at(x,y)],front?0:1);
  for(const [x,y] of [[57,58],[54,63],[64,60],[69,63],[60,70],[73,68]])assert.equal(weapon.pixels[at(x,y)],1);
 }
});
