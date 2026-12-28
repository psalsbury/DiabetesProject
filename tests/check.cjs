/* Walks every possible set of answers to the diabetes signs quiz and checks where each one ends up. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
require('../public_html/check.js');
const {FOUR,nextStep,decide}=globalThis.DiabetesCheck;
const YNU=['yes','no','unsure'],multi=(...o)=>{const r=[['none']];for(let m=1;m<1<<o.length;m++)r.push(o.filter((_,i)=>m>>i&1));return r};
const OPT={who:['adult','child'],known:['yes','no'],now:multi('sleepy','breathing','tummy','fruity','worse'),toilet:YNU,thirsty:YNU,tired:YNU,thinner:YNU,speed:['fast','slow','unsure'],other:multi('blurred','healing','thrush','infection'),risk:multi('age40','age25','family','weight','bp')};
const seen={};let paths=0,longest=0;
(function walk(a,n){const s=nextStep(a);assert.ok(n<=11,'too many questions');
 if(s!=='result'){for(const v of OPT[s])walk({...a,[s]:v},n+1);return}
 paths++;longest=Math.max(longest,n);const r=decide(a);seen[r]=(seen[r]||0)+1;
 if(a.known==='yes'){assert.equal(r,'known');return}
 const y=k=>a[k]==='yes'||a[k]==='unsure',now=a.now.filter(x=>x!=='none'),t=FOUR.filter(y),J=JSON.stringify(a);
 // NHS: peeing, thirsty and tired, plus any of these right now = 999
 if(y('toilet')&&y('thirsty')&&y('tired')&&now.length)assert.equal(r,'999',J);
 // Any "right now" sign is never sent away with less than same-day help
 if(now.length)assert.ok(r==='999'||r==='today',J);
 // Any of the 4 Ts in a child = the same day at least
 if(a.who==='child'&&t.length)assert.ok(r==='999'||r==='today',J);
 // Fast-starting toilet, thirst or weight loss in an adult = the same day at least
 if((y('toilet')||y('thirsty')||y('thinner'))&&a.speed==='fast')assert.ok(r==='999'||r==='today',J);
 // Any sign at all is never "none" or "risk"
 if(t.length||(a.other||[]).some(x=>x!=='none'))assert.ok(!['none','risk'].includes(r),J);
 if(r==='none')assert.ok(a.other&&a.risk&&!t.length&&!now.length&&a.risk[0]==='none',J);
})({},0);
assert.deepEqual(Object.keys(seen).sort(),['999','gp','known','none','risk','today']);
// The quiz must stay signposting only: no likelihoods, scores or percentages in its own words
const src=fs.readFileSync(path.join(__dirname,'../public_html/check.js'),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
assert.ok(!/(probably|likely|may|might) have diabetes|this means you have|\d+ ?% (chance|risk)|your risk is/i.test(src));
console.log('PASS:',paths,'sets of answers, at most',longest,'questions, results',JSON.stringify(seen));
