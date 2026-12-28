/* Diabetes signs quiz: asks about the signs listed by the NHS and points people to the right care.
 *
 * It only signposts (999, NHS 111, GP). It must never give a diagnosis, a likelihood, a percentage or a
 * risk score: MHRA guidance on symptom checkers treats signposting-only software as unlikely to be a
 * medical device, and software that scores or diagnoses as one that may need UKCA marking.
 * The rules below follow the NHS pages for type 1 and type 2 diabetes symptoms and for DKA (checked
 * 28 December 2026). Where the NHS wording leaves a gap, the more cautious advice is given.
 * Answers live in memory only. Nothing is saved or sent.
 */
(function(root){
'use strict';
var FOUR=['toilet','thirsty','tired','thinner'];
function said(a,k){return a[k]==='yes'||a[k]==='unsure'} // "not sure" counts as yes, to be on the safe side
function list(a,k){return (a[k]||[]).filter(function(x){return x!=='none'})}
function anyT(a){return FOUR.some(function(k){return said(a,k)})}
function strongT(a){return said(a,'toilet')||said(a,'thirsty')||said(a,'thinner')}

/* Which question comes next, or 'result'. */
function nextStep(a){
 if(!a.who)return'who';
 if(!a.known)return'known';
 if(a.known==='yes')return'result';
 if(!a.now)return'now';
 for(var i=0;i<FOUR.length;i++)if(!a[FOUR[i]])return FOUR[i];
 if(list(a,'now').length)return'result';
 if(a.who==='child'&&anyT(a))return'result';
 if(anyT(a)&&!a.speed)return'speed';
 if(a.who==='adult'&&strongT(a)&&a.speed!=='slow')return'result';
 if(!a.other)return'other';
 if(!a.risk)return'risk';
 return'result';
}
/* Where to go: known | 999 | today | gp | risk | none */
function decide(a){
 if(a.known==='yes')return'known';
 var now=list(a,'now');
 if(now.length){
  if(strongT(a))return'999';
  if(said(a,'tired')&&now.some(function(x){return x==='sleepy'||x==='breathing'||x==='fruity'}))return'999';
  return'today';
 }
 if(a.who==='child'&&anyT(a))return'today';
 if(strongT(a)&&a.speed!=='slow')return'today';
 if(anyT(a)||list(a,'other').length)return'gp';
 if(list(a,'risk').length)return'risk';
 return'none';
}
var api={FOUR:FOUR,nextStep:nextStep,decide:decide};
root.DiabetesCheck=api;
if(typeof document==='undefined')return;

var box=document.getElementById('check');if(!box)return;
var preset=box.getAttribute('data-who')||'';
var A,trail;
function child(){return A.who==='child'}
function p(adult,kid){return child()?kid:adult}
var YNU=[['yes','Yes'],['no','No'],['unsure','Not sure']];
var STEPS={
 who:function(){return{q:'Who is this quiz about?',o:[['adult','Me, or another adult'],['child','A child or teenager under 18']]}},
 known:function(){return{q:p('Has a doctor already told you that you have diabetes?','Has a doctor already said that your child has diabetes?'),o:[['no','No'],['yes','Yes']]}},
 now:function(){return{q:'Is any of this happening right now?',h:'Tick all that apply.',multi:true,o:[
  ['sleepy','Feeling sleepy or confused'],['breathing','Breathing faster or more deeply than usual'],['tummy','Stomach pain, diarrhoea, or feeling or being sick'],
  ['fruity','Breath that smells sweet or fruity, like pear drops or nail polish remover'],['worse','Feeling unwell and getting worse quickly'],['none','None of these']]}},
 toilet:function(){return{t:'Toilet',q:p('Are you peeing more than usual, especially at night?','Is your child peeing more than usual?'),h:p('','For example: up in the night, wetting the bed after being dry, or heavier nappies.'),o:YNU}},
 thirsty:function(){return{t:'Thirsty',q:p('Are you very thirsty, or drinking more than usual?','Is your child very thirsty, or drinking more than usual?'),h:'The kind of thirst that drinking does not settle.',o:YNU}},
 tired:function(){return{t:'Tired',q:p('Are you feeling much more tired than usual?','Is your child much more tired than usual?'),o:YNU}},
 thinner:function(){return{t:'Thinner',q:p('Have you lost weight without trying to?','Has your child lost weight, or do they look thinner?'),o:YNU}},
 speed:function(){return{q:'How quickly did these signs start?',o:[['fast','Over a few days or weeks'],['slow','Slowly, over months or longer'],['unsure','Not sure']]}},
 other:function(){return{q:p('Do you have any of these as well?','Does your child have any of these?'),h:'Tick all that apply.',multi:true,o:[
  ['blurred','Blurred vision'],['healing','Cuts or wounds that take longer to heal'],['thrush','Itching around the penis or vagina, or thrush that keeps coming back'],
  ['infection','Other infections that keep coming back or do not clear up'],['none','None of these']]}},
 risk:function(){return child()?
  {q:'Do any of these apply to your child?',h:'Tick all that apply.',multi:true,o:[['family','A parent, brother or sister has diabetes'],['weight','They are overweight and not very active'],['none','None of these']]}:
  {q:'Do any of these apply to you?',h:'Tick all that apply.',multi:true,o:[['age40','I am over 40'],['age25','I am over 25 and from a South Asian, Chinese, Black African or Black Caribbean background'],
   ['family','A parent, brother or sister has type 2 diabetes'],['weight','I am overweight and not very active'],['bp','I have high blood pressure'],['none','None of these']]}}
};
var ABOUT=9; // most people see 6 to 10 questions
var N1='https://www.nhs.uk/conditions/type-1-diabetes/symptoms/',N2='https://www.nhs.uk/conditions/type-2-diabetes/symptoms/',DKA='https://www.nhs.uk/conditions/diabetic-ketoacidosis/',KYR='https://riskscore.diabetes.org.uk/start';
function ext(u,t){return'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+t+' ↗</a>'}
var OUT={
 '999':function(){return{c:'r-999',k:'Get emergency help',t:'Call 999 or go to A&amp;E now',
  b:'<p>The NHS says to get emergency help when signs like these happen together. They can be signs of '+ext(DKA,'diabetic ketoacidosis (DKA)')+', which needs hospital treatment quickly.</p>',
  go:'<a class="btn red" href="tel:999">📞 Call 999</a><a class="btn light" href="https://www.nhs.uk/service-search/find-an-accident-and-emergency-service" target="_blank" rel="noopener noreferrer">Find an A&amp;E ↗</a>',
  n:['Say: “I’m worried about diabetes and DKA. Please check blood glucose and ketones.”','Do not drive yourself to A&amp;E. Ask someone to take you, or call an ambulance.','Do not wait to see if it passes.']}},
 today:function(){return{c:'r-today',k:'Get help today',t:p('Get help today: call your GP or NHS 111','Get your child checked today: call the GP or NHS 111'),
  b:'<p>Ask for an <strong>urgent GP appointment</strong>, or call <strong>111</strong> if the surgery is closed or cannot see '+p('you','your child')+' today. '+p('When signs like these start quickly','When a child has any of these signs')+', the NHS advice is not to wait.</p>',
  go:'<a class="btn dark" href="tel:111">📞 Call 111</a><a class="btn light" href="https://111.nhs.uk/" target="_blank" rel="noopener noreferrer">Use 111 online ↗</a>',
  n:['Say: “'+p('I have','My child has')+' some of the signs of diabetes. Can we have a finger-prick blood glucose test today?”','A finger-prick test is quick, and can often be done at the surgery.','<strong>Call 999 or go to A&amp;E</strong> if '+p('you are','your child is')+' sleepy or confused, breathing fast or deeply, being sick, in pain, or getting worse quickly.']}},
 gp:function(){return{c:'r-gp',k:'See your GP',t:'Book a GP appointment and ask about a diabetes test',
  b:'<p>You picked at least one sign that the NHS lists for diabetes. These signs have many other causes too, and a blood test is the way to find out.</p>',
  go:'<a class="btn dark" href="https://www.nhs.uk/service-search/find-a-gp" target="_blank" rel="noopener noreferrer">Find a GP surgery ↗</a>',
  n:['Take the list below with you, or show it on your phone.','Ask: “Could this be diabetes? Can '+p('I','my child')+' have a blood test?”','If the signs get worse quickly, or '+p('you start','your child starts')+' to feel very unwell, call 111. In an emergency call 999.']}},
 risk:function(){return{c:'r-risk',k:'Worth checking',t:child()?'No signs picked, but worth mentioning to the GP':'No signs picked, but it’s worth getting checked',
  b:child()?'<p>You did not pick any signs of diabetes. You did pick something the NHS says can make type 2 diabetes more likely, so mention it next time you see the GP.</p>':
   '<p>You did not pick any signs of diabetes. But not everyone with type 2 diabetes has signs, and you picked something the NHS says can raise the risk. The NHS advice is to see a GP and get checked.</p>',
  go:child()?'<a class="btn dark" href="'+N2+'" target="_blank" rel="noopener noreferrer">Who is more likely to get it? (NHS) ↗</a>':'<a class="btn dark" href="'+KYR+'" target="_blank" rel="noopener noreferrer">Diabetes UK: Know Your Risk ↗</a><a class="btn light" href="https://www.nhs.uk/tests-and-treatments/nhs-health-check/" target="_blank" rel="noopener noreferrer">NHS Health Check ↗</a>',
  n:child()?['Learn the 4 Ts: Toilet, Thirsty, Tired, Thinner.','If any of them appear, contact the GP or 111 the same day.']:['Diabetes UK’s free tool gives you a proper risk level. Have a tape measure ready.','In England, people aged 40 to 74 without certain conditions are offered a free NHS Health Check.','Learn the 4 Ts: Toilet, Thirsty, Tired, Thinner. If they appear, contact your GP.']}},
 none:function(){return{c:'r-none',k:'No signs picked',t:'You didn’t pick any signs of diabetes',
  b:'<p>That’s good to know, but this quiz can’t rule diabetes out. If something still doesn’t feel right, speak to a GP or pharmacist.</p>',
  go:'<a class="btn dark" href="symptom-sorter.html">Play Symptom Sorter →</a><a class="btn light" href="diabetes-training.html">Free diabetes training</a>',
  n:['Remember the 4 Ts: Toilet, Thirsty, Tired, Thinner.','If they appear in a child, contact the GP or 111 the same day.','Share the quiz: spotting diabetes early matters.']}},
 known:function(){return{c:'r-gp',k:'This quiz isn’t the right one',t:'Speak to '+p('your','your child’s')+' diabetes team',
  b:'<p>This quiz is for people who have not been told they have diabetes. If '+p('you feel','your child feels')+' unwell, follow the sick-day plan and contact the diabetes team or NHS 111.</p>',
  go:'<a class="btn dark" href="'+DKA+'" target="_blank" rel="noopener noreferrer">NHS: signs of DKA ↗</a><a class="btn light" href="diabetes-training.html">Free diabetes training</a>',
  n:['<strong>Call 999 or go to A&amp;E</strong> for high ketones (over 3 mmol/L in blood, or over 2+ in pee), or for signs of DKA such as thirst and peeing a lot with sleepiness, confusion or fruity breath.','Never stop insulin because of illness unless the diabetes team says so.']}}
};
var LABEL={toilet:'Peeing more than usual',thirsty:'Very thirsty or drinking more',tired:'Much more tired than usual',thinner:'Losing weight without trying, or looking thinner'};
function optText(step,v){var s=STEPS[step]();for(var i=0;i<s.o.length;i++)if(s.o[i][0]===v)return s.o[i][1];return v}
function told(){var h=[];
 FOUR.forEach(function(k){if(said(A,k))h.push(LABEL[k]+(A[k]==='unsure'?' (not sure)':''))});
 if(A.speed&&A.speed!=='unsure')h.push('Started: '+optText('speed',A.speed).toLowerCase());
 ['now','other','risk'].forEach(function(k){list(A,k).forEach(function(v){h.push(optText(k,v))})});return h}

function paint(html,focus){box.innerHTML=html;if(focus){var h=box.querySelector('h2');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}
 var y=box.getBoundingClientRect().top;if(y<0||y>innerHeight*.5)window.scrollTo(0,Math.max(0,y+pageYOffset-80))}}
function render(focus){
 var id=nextStep(A);if(id==='result')return result();
 var s=STEPS[id](),n=trail.length+1;
 var h='<div class="ck-top"><span>Question '+n+'</span>'+(trail.length?'<button type="button" class="ck-back">← Back</button>':'')+'</div><div class="ck-bar" aria-hidden="true"><i style="width:'+Math.min(95,Math.round(n/ABOUT*90))+'%"></i></div>'+
  (s.t?'<span class="ck-t">'+s.t+'</span>':'')+'<h2 id="ck-q">'+s.q+'</h2>'+(s.h?'<p class="ck-h">'+s.h+'</p>':'');
 if(s.multi){h+='<form><div role="group" aria-labelledby="ck-q" class="ck-opts">'+s.o.map(function(o){return'<label class="ck-opt"><input type="checkbox" value="'+o[0]+'"><span>'+o[1]+'</span></label>'}).join('')+'</div><button class="btn dark ck-go" disabled>Next →</button></form>'}
 else h+='<div role="group" aria-labelledby="ck-q" class="ck-opts">'+s.o.map(function(o){return'<button type="button" class="ck-opt" data-v="'+o[0]+'"><span>'+o[1]+'</span></button>'}).join('')+'</div>';
 paint(h,focus);
 var back=box.querySelector('.ck-back');if(back)back.onclick=function(){delete A[trail.pop()];render(true)};
 function done(v){A[id]=v;trail.push(id);render(true)}
 if(!s.multi){box.querySelectorAll('.ck-opt').forEach(function(b){b.onclick=function(){done(b.getAttribute('data-v'))}});return}
 var form=box.querySelector('form'),boxes=[].slice.call(form.querySelectorAll('input')),go=form.querySelector('.ck-go');
 form.onchange=function(e){var none=boxes[boxes.length-1];if(e.target===none){if(none.checked)boxes.forEach(function(b){if(b!==none)b.checked=false})}else if(e.target.checked)none.checked=false;
  go.disabled=!boxes.some(function(b){return b.checked})};
 form.onsubmit=function(e){e.preventDefault();var v=boxes.filter(function(b){return b.checked}).map(function(b){return b.value});if(v.length)done(v)};
}
function result(){
 var key=decide(A),r=OUT[key](),t=told(),urgent=key==='999'||key==='today';
 var h='<div class="ck-result '+r.c+'"><span class="ck-k">'+r.k+'</span><h2>'+r.t+'</h2>'+r.b+'<div class="ck-cta">'+r.go+'</div><ul class="ck-next">'+r.n.map(function(x){return'<li>'+x+'</li>'}).join('')+'</ul></div>'+
  (t.length&&key!=='known'?'<div class="ck-told"><h3>What you told us</h3><ul>'+t.map(function(x){return'<li>'+x+'</li>'}).join('')+'</ul>'+(urgent?'':'<button type="button" class="btn light ck-print">🖨️ Print or save for the GP</button>')+'</div>':'')+
  '<p class="ck-note"><strong>This is not a diagnosis.</strong> This quiz repeats NHS advice about when to get help. It can’t tell you whether '+p('you have','your child has')+' diabetes: only a blood test can. Outside the UK, call your local emergency number.</p>'+
  '<div class="ck-foot"><button type="button" class="btn light ck-back">← Back</button><button type="button" class="btn light ck-again">Start again</button>'+(key==='999'?'':'<button type="button" class="btn light ck-share">Share this quiz ↗</button>')+'</div>';
 paint(h,true);
 box.querySelectorAll('.ck-again').forEach(function(b){b.onclick=function(){begin(true)}});
 box.querySelector('.ck-back').onclick=function(){delete A[trail.pop()];render(true)};
 var pr=box.querySelector('.ck-print');if(pr)pr.onclick=function(){window.print()};
 var sh=box.querySelector('.ck-share');if(sh)sh.onclick=function(){Hub.share('Do you know the signs of diabetes? This free 2-minute quiz uses NHS advice:',sh,'https://salsbury.co.uk/'+(preset==='child'?'does-my-child-have-diabetes.html':'do-i-have-diabetes-quiz.html'))};
}
function begin(focus){A={};trail=[];if(preset)A.who=preset;render(focus)}
begin(false);
})(typeof window==='undefined'?globalThis:window);
