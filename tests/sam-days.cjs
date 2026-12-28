/* A Day with Sam: checks a full year of daily adventures and the UK midnight change-over. */
const assert=require('node:assert/strict');
require('../public_html/sam-days.js');
const S=global.SamDays,seen=new Set();
for(let n=0;n<365;n++){
 const now=new Date(Date.UTC(2026,11,1,12)+n*864e5),{day,index}=S.select(now),events=S.build(day);
 assert.equal(events.length,6,'six moments on day '+index);
 assert.equal(new Set(day.moments).size,6,'no moment twice in one day: '+day.moments);
 for(const e of events){
  assert.equal(e.o.length,3);assert.equal(e.o.filter(o=>o.r==='best').length,1);
  assert.ok(e.q&&e.learn&&e.src.startsWith('https://'));
  for(const o of e.o)assert.ok(o.t&&o.f&&Number.isFinite(o.after));
 }
 seen.add(JSON.stringify(events.map(e=>e.q)));
}
console.log('PASS: 365 days,',seen.size,'different adventures');
const key=s=>S.dateKey(new Date(s));
assert.equal(key('2026-12-28T23:59:00Z'),'2026-12-28');assert.equal(key('2026-12-29T00:00:00Z'),'2026-12-29');
assert.equal(key('2027-06-30T22:59:00Z'),'2027-06-30');assert.equal(key('2027-06-30T23:00:00Z'),'2027-07-01');
console.log('PASS: changes at midnight UK time, summer and winter');
