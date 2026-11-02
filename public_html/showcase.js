/* Homepage showcase: animated CGM day (mmol/L or mg/dL), "Growing up with Type 1" stages
   and the visitor welcome ribbon. No data leaves the browser. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* ---------- Welcome ribbon (shown during November 2026 only) ---------- */
(function(){
 var r=$('welcome');if(!r)return;
 var now=new Date(),end=new Date('2026-12-01T00:00:00Z');
 if(now>=end||store.get('dlh-welcome-closed')==='1'){r.remove();return}
 r.hidden=false;
 var page='https://salsbury.co.uk/';
 r.querySelectorAll('a[data-tl]').forEach(function(a){a.href='https://translate.google.com/translate?sl=en&tl='+a.dataset.tl+'&u='+encodeURIComponent(page)});
 $('welcome-close').onclick=function(){store.set('dlh-welcome-closed','1');r.remove()};
})();

/* ---------- Animated CGM day ---------- */
(function(){
 var svg=$('cgm-svg');if(!svg)return;
 var NS='http://www.w3.org/2000/svg',W=600,H=220,PL=40,PR=10,PT=26,PB=34,LO=2,HI=13.5;
 // Illustrative school-day trace for a child on a hybrid closed loop: [hour from 06:00, mmol/L]
 var K=[[0,6.6],[1,6.9],[2,8.6],[2.6,10.6],[3.3,9.4],[4.2,7.4],[5,6.6],[6,6.0],[7.4,4.6],[7.8,4.3],[8.3,5.6],[9,7.6],[9.7,8.9],[10.5,8.0],[11.5,7.0],[12.3,8.6],[13,10.8],[13.6,11.2],[14.4,9.6],[15.4,7.8],[16.5,6.9],[18,6.2],[19.5,5.4],[20.8,4.7],[21.4,4.8],[22.2,5.6],[23,6.2],[24,6.6]];
 var EV=[[2,'🥣','Breakfast'],[7.5,'⚽','PE lesson'],[9,'🥪','Lunch'],[12.5,'🍝','Tea'],[20.8,'🌙','Overnight dip']];
 var N=289,S=[];
 function cr(p0,p1,p2,p3,t){var t2=t*t,t3=t2*t;return .5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3)}
 for(var i=0;i<N;i++){var h=i*24/(N-1),k=0;while(k<K.length-2&&K[k+1][0]<h)k++;
  var a=K[Math.max(0,k-1)],b=K[k],c=K[k+1],d=K[Math.min(K.length-1,k+2)],t=(h-b[0])/(c[0]-b[0]||1);
  S.push(Math.max(LO+.2,cr(a[1],b[1],c[1],d[1],t)))}
 var x=function(i){return PL+(W-PL-PR)*i/(N-1)},y=function(v){return PT+(H-PT-PB)*(1-(v-LO)/(HI-LO))};
 function el(n,attrs,parent){var e=document.createElementNS(NS,n);for(var a in attrs)e.setAttribute(a,attrs[a]);(parent||svg).appendChild(e);return e}
 var defs=el('defs',{}),g=el('linearGradient',{id:'cgmline',gradientUnits:'userSpaceOnUse',x1:0,x2:0,y1:y(HI),y2:y(LO)},defs);
 [[0,'#ffd166'],[(HI-10)/(HI-LO),'#ffd166'],[(HI-10)/(HI-LO),'#a9f0cf'],[(HI-3.9)/(HI-LO),'#a9f0cf'],[(HI-3.9)/(HI-LO),'#ff8a80'],[1,'#ff8a80']].forEach(function(s){el('stop',{offset:s[0],'stop-color':s[1]},g)});
 var band=el('rect',{x:PL,width:W-PL-PR,y:y(10),height:y(3.9)-y(10),rx:6,fill:'rgba(169,240,207,.13)',stroke:'rgba(169,240,207,.35)','stroke-dasharray':'4 4'});
 var axis=el('g',{'font-size':11,fill:'rgba(255,255,255,.62)','font-family':'Nunito,sans-serif'});
 var labels=[];[3.9,10].forEach(function(v){var t=el('text',{x:PL-6,y:y(v)+4,'text-anchor':'end'},axis);t.dataset.v=v;labels.push(t)});
 ['06:00','12:00','18:00','00:00','06:00'].forEach(function(s,j){var t=el('text',{x:x(j*72),y:H-8,'text-anchor':j===0?'start':j===4?'end':'middle'},axis);t.textContent=s});
 var evg=el('g',{}),evs=EV.map(function(e){var gg=el('g',{opacity:0,transform:'translate('+x(Math.round(e[0]*12))+','+(H-PB+2)+')'},evg);
  el('line',{x1:0,x2:0,y1:-(H-PT-PB),y2:0,stroke:'rgba(255,255,255,.14)','stroke-dasharray':'2 4'},gg);
  var t=el('text',{y:-6,'text-anchor':'middle','font-size':16},gg);t.textContent=e[1];var ti=el('title',{},gg);ti.textContent=e[2];return{i:Math.round(e[0]*12),g:gg}});
 var area=el('path',{fill:'rgba(169,240,207,.08)'}),line=el('path',{fill:'none',stroke:'url(#cgmline)','stroke-width':3.2,'stroke-linecap':'round','stroke-linejoin':'round'});
 var halo=el('circle',{r:11,fill:'rgba(255,255,255,.18)'}),dot=el('circle',{r:5.5,fill:'#fff'});
 var unit=store.get('dlh-unit')==='mgdl'?'mgdl':'mmol';
 var fmt=function(v){return unit==='mgdl'?String(Math.round(v*18.016)):v.toFixed(1)},uname=function(){return unit==='mgdl'?'mg/dL':'mmol/L'};
 function paintUnits(){labels.forEach(function(t){t.textContent=unit==='mgdl'?String(Math.round(t.dataset.v*18.016/5)*5):(+t.dataset.v).toFixed(1)});
  document.querySelectorAll('#cgm-units button').forEach(function(b){var on=b.dataset.u===unit;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  $('cgm-unit').textContent=uname();$('cgm-range').textContent=unit==='mgdl'?'70–180 mg/dL':'3.9–10.0 mmol/L';draw(cur,true)}
 function arrow(i){var j=Math.max(0,i-3),r=(S[i]-S[j])/((i-j||1)*5);return r>.11?'↑':r>.055?'↗':r<-.11?'↓':r<-.055?'↘':'→'}
 var cur=0,tir=[0,0,0];
 function draw(n,quiet){n=Math.max(1,Math.min(N-1,Math.floor(n)));var d='M'+x(0)+' '+y(S[0]).toFixed(1);for(var i=1;i<=n;i++)d+='L'+x(i).toFixed(1)+' '+y(S[i]).toFixed(1);
  line.setAttribute('d',d);area.setAttribute('d',d+'L'+x(n).toFixed(1)+' '+(H-PB)+'L'+x(0)+' '+(H-PB)+'Z');
  dot.setAttribute('cx',x(n));dot.setAttribute('cy',y(S[n]));halo.setAttribute('cx',x(n));halo.setAttribute('cy',y(S[n]));
  var v=S[n],state=v<3.9?'low':v>10?'high':'in';$('cgm-value').textContent=fmt(v);$('cgm-arrow').textContent=arrow(n);
  var card=$('cgm');card.dataset.state=state;$('cgm-state').textContent=state==='low'?'Low: treat now':state==='high'?'Above range':'In range';
  var mins=(6*60+n*5)%1440;$('cgm-time').textContent=String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0');
  var inr=0;for(i=0;i<=n;i++)if(S[i]>=3.9&&S[i]<=10)inr++;var p=Math.round(inr/(n+1)*100);$('cgm-tir').textContent=p+'%';
  $('cgm-ring').style.strokeDashoffset=(100-p).toFixed(1);
  evs.forEach(function(e){e.g.setAttribute('opacity',n>=e.i?1:0)});
  var live=null;EV.forEach(function(e){if(n>=Math.round(e[0]*12)&&n<Math.round(e[0]*12)+18)live=e});$('cgm-event').textContent=live?live[1]+' '+live[2]:'';
  cur=n}
 document.querySelectorAll('#cgm-units button').forEach(function(b){b.onclick=function(){unit=b.dataset.u;store.set('dlh-unit',unit);paintUnits()}});
 if(reduce){draw(N-1);paintUnits();return}
 var start=null,DUR=14000,HOLD=3500,visible=true;
 if('IntersectionObserver'in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting}).observe(svg);
 function tick(ts){if(start===null)start=ts;var e=ts-start;if(!visible||document.hidden){start=ts-e;requestAnimationFrame(tick);return}
  if(e<DUR)draw(e/DUR*(N-1));else if(e<DUR+HOLD)draw(N-1);else start=ts;requestAnimationFrame(tick)}
 paintUnits();requestAnimationFrame(tick);
})();

/* ---------- Growing up with Type 1 ---------- */
(function(){
 var tabs=document.querySelectorAll('#stages [role=tab]');if(!tabs.length)return;
 var panels=document.querySelectorAll('#stages [role=tabpanel]'),bar=$('stage-progress');
 function show(i,focus){tabs.forEach(function(t,j){var on=j===i;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;t.classList.toggle('past',j<i);if(on&&focus)t.focus()});
  panels.forEach(function(p,j){p.hidden=j!==i;if(j===i){p.classList.remove('enter');void p.offsetWidth;p.classList.add('enter')}});
  if(bar)bar.style.width=(i/(tabs.length-1)*100)+'%'}
 tabs.forEach(function(t,i){t.onclick=function(){show(i)};t.onkeydown=function(e){var k=e.key,n=tabs.length;
  if(k==='ArrowRight'||k==='ArrowDown'){e.preventDefault();show((i+1)%n,true)}else if(k==='ArrowLeft'||k==='ArrowUp'){e.preventDefault();show((i+n-1)%n,true)}
  else if(k==='Home'){e.preventDefault();show(0,true)}else if(k==='End'){e.preventDefault();show(n-1,true)}}});
 show(0);
})();

/* ---------- Reveal on scroll ---------- */
(function(){
 var els=document.querySelectorAll('.reveal');if(reduce||!('IntersectionObserver'in window)){els.forEach(function(e){e.classList.add('in')});return}
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
 els.forEach(function(e){io.observe(e)});
})();
})();
