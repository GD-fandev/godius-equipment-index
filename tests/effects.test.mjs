import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {texture,rgba,compose,itemOutline,weaponSegment,visibility,Sparkles} from '../web/effects.js';
import {sceneLayout} from '../web/scene.js';
const fixture=JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/effects.json.gz',import.meta.url))));
const images=Object.fromEntries(Object.entries(fixture.assets).map(([path,t])=>[path,texture(t.width,t.height,Buffer.from(t.bytes,'base64'))]));
test('resized preview retains GodiNavi background crop, character pivot and scale',()=>{for(const c of fixture.layouts)assert.deepEqual(sceneLayout(...c.source,...c.viewport),c.expected);});
function same(actual,expected,label,tolerance=0){const b=Buffer.from(expected,'base64');assert.equal(actual.length,b.length);let max=0,count=0;for(let i=0;i<b.length;i++){const delta=Math.abs(actual[i]-b[i]);max=Math.max(max,delta);if(delta>tolerance)count++;}assert.equal(count,0,`${label}: ${count} channels differ; maximum ${max}`);}
function render(c){return compose(c.paths.map(p=>images[p]),new Map(c.presets.map(([p,v])=>[c.paths.indexOf(p),v])),c.background);}
test('7–9 enhancement compositions match GodiNavi for both genders and eight weapon types',()=>{for(const c of fixture.cases)same(rgba(render(c),136,120),c.expected,c.name);});
test('detail outlines match GodiNavi',()=>{for(const c of fixture.items)same(itemOutline(images[c.path],c.preset),c.expected,c.path);});
test('weapon axes exclude the body and match GodiNavi',()=>{for(const c of fixture.segments)assert.deepEqual(weaponSegment(images[c.weapon],images[c.body],c.kind),c.expected,c.weapon);});
test('sparkle texture, fading and front-layer occlusion match GodiNavi',()=>{for(const p of fixture.particles){const c=fixture.cases[p.case],rgb=render(c),emitter=new Sparkles(p.preset,[0,0,136,120]);emitter.particles=p.particles;emitter.draw(rgb,136,120,images[p.preset.texture],visibility(c.paths.map(path=>images[path]),c.paths.indexOf(p.path)));same(rgba(rgb,136,120),p.expected,p.path);}});
test('armor sparkles stay within original 27.2 by 24 native-pixel spawn region',()=>{let seed=42;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const spec=fixture.particles.find(p=>!p.path.includes('weapon')).preset,emitter=new Sparkles(spec,[0,0,136,120],null,random);let count=0;for(let i=0;i<600;i++){emitter.step(1/30);for(const p of emitter.particles){assert.ok(p.x>=54.4&&p.x<81.6&&p.y>=42&&p.y<66);assert.ok(p.remaining>0&&p.remaining<=p.life);count++;}}assert.ok(count>100);});
test('weapon sparkles follow the weapon segment instead of the character center',()=>{const spec=fixture.particles[0].preset,emitter=new Sparkles(spec,[0,0,136,120],[10,20,30,20],()=>0);for(let i=0;i<20;i++)emitter.step(.1);assert.ok(emitter.particles.length);for(const p of emitter.particles){assert.equal(p.x,10);assert.equal(p.y,16);}});
