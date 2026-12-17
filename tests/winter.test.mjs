import test from 'node:test';
import assert from 'node:assert/strict';
import {season} from '../web/winter.js';
test('December follows Korean and Japanese midnight including New Year',()=>{
 for(const year of [2026,2027,2028]){
  const start=Date.parse(year+'-12-01T00:00:00+09:00');
  const end=Date.parse((year+1)+'-01-01T00:00:00+09:00');
  assert.deepEqual(season(start-1),{active:false,next:start});
  assert.deepEqual(season(start),{active:true,next:end});
  assert.deepEqual(season(end-1),{active:true,next:end});
  assert.equal(season(end).active,false);
 }
});
import {holiday} from '../web/winter.js';
test('KST holiday boundaries and Korean lunar calendar',()=>{
 for(const [date,name] of [['2026-12-01','winter'],['2027-01-01','solar'],['2027-01-15',null],['2027-02-04','lunar'],['2027-02-11',null]]){
  const start=Date.parse(date+'T00:00:00+09:00');
  assert.equal(holiday(start-1).next,start);
  assert.equal(holiday(start).name,name);
 }
});
