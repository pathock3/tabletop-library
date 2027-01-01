const fs=require('fs'),http=require('http'),path=require('path');const site=path.resolve('_site');const {webkit}=require('playwright');const {states,L8}=JSON.parse(fs.readFileSync('shoot/states.json'));
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.png':'image/png'};
const sv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(site,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
const S={ipad:{width:820,height:1180},phone:{width:402,height:874},side:{width:874,height:402}};
(async()=>{fs.mkdirSync('shots',{recursive:true});await new Promise(r=>sv.listen(0,r));const b=await webkit.launch();
const jobs=[];for(const z of Object.keys(S))for(const k of Object.keys(states))jobs.push([k,z]);
await Promise.all([1,2,3].map(async()=>{for(let j;(j=jobs.shift());){const [k,z]=j;const c=await b.newContext({viewport:S[z],hasTouch:true,isMobile:true,deviceScaleFactor:1,serviceWorkers:'block'}),p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 const shot=async n=>{await p.screenshot({path:`shots/${k}${n}-${z}.jpg`,quality:55});},hit=async(q,ms=900)=>{const ok=await p.evaluate(q=>{const l=[...document.querySelectorAll(q)];const e=l[l.length-1];if(!e)return false;e.click();return true;},q);if(!ok)errs.push('no '+q);await p.waitForTimeout(ms);},txt=async(re,ms=900)=>{const ok=await p.evaluate(s=>{const e=[...document.querySelectorAll('button')].filter(x=>new RegExp(s).test(x.textContent)).pop();if(!e)return false;e.click();return true;},re);if(!ok)errs.push('no text '+re);await p.waitForTimeout(ms);};
 try{await p.addInitScript(s=>{for(const[a,v]of Object.entries(s))if(!localStorage.getItem(a))localStorage.setItem(a,v);},states[k]);await p.goto(`http://localhost:${sv.address().port}/games/pokemon-roll/`);await p.waitForTimeout(900);await hit('[data-key=go]',2600);
 await shot('');
 if(k==='misty'){await hit('.homeat.lost .why');await shot('-why');}
 if(k==='freed'){await hit('.newswhy');await shot('-why');}
 if(k==='map'){await hit('.legpile');await shot('-list');await txt('^OK$');await hit(`[data-key="at-${L8}"] .eye`);await shot('-cinnabar');await txt('^OK$');await hit('.mbtn');await txt('^Pokédex$',2600);await p.evaluate(()=>{const e=[...document.querySelectorAll('.dxc')].find(x=>/Articuno/.test(x.textContent));e&&e.scrollIntoView({block:'center'});});await p.waitForTimeout(400);await shot('-dex');await p.evaluate(()=>{const e=[...document.querySelectorAll('.dxc')].find(x=>/Articuno/.test(x.textContent));e&&e.click();});await p.waitForTimeout(1200);await shot('-articuno');}
 }catch(e){errs.push(String(e).slice(0,300));}
 console.log(k,z,errs.length?'ERR '+errs.join(' | '):'ok');await c.close();}}));await b.close();sv.close();})();
