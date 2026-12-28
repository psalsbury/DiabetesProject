/* Checks every page: working links between pages, unique titles, sitemap, and matching file versions. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),R=path.join(__dirname,'../public_html/');
const pages=fs.readdirSync(R).filter(f=>f.endsWith('.html')),map=fs.readFileSync(R+'sitemap.xml','utf8'),sw=fs.readFileSync(R+'sw.js','utf8'),titles=new Set(),descs=new Set(),vers={};
for(const f of pages){
 const h=fs.readFileSync(R+f,'utf8'),body=h.replace(/<script[\s\S]*?<\/script>/g,'');
 const ids=[...body.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,f+': repeated id');
 for(const [,l,frag] of body.matchAll(/(?:href|src)="([^"#?]*)(?:\?[^"#]*)?(#[^"]*)?"/g)){
  if(/^(https?|tel|mailto|data):/.test(l))continue;
  const t=l===''?f:l==='/'?'index.html':l.replace(/^\//,'');assert.ok(fs.existsSync(R+t),f+': missing '+l);
  if(frag&&frag.length>1)assert.ok(fs.readFileSync(R+t,'utf8').includes('id="'+frag.slice(1)+'"'),f+': missing '+l+frag);
 }
 for(const [,n,v] of h.matchAll(/([\w-]+\.(?:js|css))\?v=([\w-]+)/g)){(vers[n]||=new Set()).add(v)}
 assert.ok(!/fonts\.(googleapis|gstatic)/.test(h),f+': still loads Google Fonts');
 for(const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(m[1]);
 if(/content="noindex/.test(h))continue;
 const t=h.match(/<title>([^<]+)/)[1],d=h.match(/<meta name="description" content="([^"]+)/)[1];
 assert.ok(!titles.has(t)&&!descs.has(d),f+': title or description used twice');titles.add(t);descs.add(d);
 assert.ok(d.replace(/&\w+;/g,'&').length<=165,f+': description too long '+d.length);
 assert.equal((h.match(/<h1/g)||[]).length,1,f+': needs one h1');
 const u='https://salsbury.co.uk/'+(f==='index.html'?'':f);assert.ok(h.includes('<link rel="canonical" href="'+u+'">'),f+': canonical');assert.ok(map.includes('<loc>'+u+'</loc>'),f+': not in sitemap');
}
for(const n in vers){assert.equal(vers[n].size,1,n+': different versions '+[...vers[n]]);assert.ok(sw.includes(n+'?v='+[...vers[n]][0]),n+': sw.js has another version')}
for(const [,p] of sw.match(/ASSETS=\[(.*?)\]/)[1].matchAll(/'\/([^'?]*)[^']*'/g))assert.ok(p===''||fs.existsSync(R+p),'sw.js lists missing '+p);
console.log('PASS:',pages.length,'pages, links, titles, sitemap and versions');
