// node f.js <site> <out> [webkit]
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const [siteA,out,eng]=process.argv.slice(2),site=path.resolve(siteA);fs.mkdirSync(out,{recursive:true});
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(site,p);if(!f.startsWith(site)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end('no');}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
const SIZES={wide:{width:1180,height:820},ipad:{width:820,height:1180},phone:{width:390,height:700}};
const GOLD=['one-more','dig-dig-boom','this-means-war'],PLAT=['pokemon-roll','stackjack'];
(async()=>{await new Promise(r=>srv.listen(0,r));const url=process.env.URL||`http://localhost:${srv.address().port}/`;
 let b;if(eng==='webkit')b=await require('playwright').webkit.launch();else{const C=(await import('@sparticuz/chromium')).default;b=await require('playwright').chromium.launch({executablePath:await C.executablePath(),args:C.args});}
 for(const size of Object.keys(SIZES)){const ctx=await b.newContext({viewport:SIZES[size],hasTouch:true,isMobile:true,deviceScaleFactor:1,serviceWorkers:'block'}),p=await ctx.newPage(),err=[];
  p.on('pageerror',e=>err.push(String(e.stack||e)));const shot=n=>p.screenshot({path:`${out}/${size}-${n}.jpg`,type:'jpeg',quality:60});
  await p.goto(url);await p.evaluate(([g,pl])=>{for(const id of g.concat(pl))for(const x of TL.achievements.list(id))if(x.tier==='gold'||(pl.includes(id)&&x.tier==='platinum'))TL.achievements.earn(id,x.id);},[GOLD,PLAT]);await p.reload();
  const ids=()=>p.$$eval('a.box',l=>l.map(x=>x.dataset.id).sort()),heads=()=>p.$$eval('.name .sr',l=>l.map(x=>x.textContent)),chips=()=>p.$$eval('.tls-off',l=>l.map(x=>x.textContent.trim()));
  const LIB=await p.evaluate(()=>LIBRARY.games.map(g=>({id:g.id,tags:g.tags,shelf:g.shelf})));
  const box=id=>GOLD.includes(id)?'gold':PLAT.includes(id)?'platinum':'regular',want=(t,x)=>LIB.filter(g=>t.every(k=>g.tags.includes(k))&&(!x.length||x.includes(box(g.id)))).map(g=>g.id).sort();
  const open=()=>p.tap('.tls-btn'),pick=q=>p.tap(`.tls-pick[data-${q}]`),go=()=>p.$eval('.go',e=>e.textContent);
  const check=async(t,x,why)=>{const w=want(t,x);assert.deepEqual(await ids(),w,why);if(await p.$('.tls')){assert.equal(await go(),w.length?`Show ${w.length} game${w.length===1?'':'s'}`:'No games match');
    const pale=await p.$$eval('.tls-pick.none',l=>l.map(e=>e.dataset.tags||e.dataset.boxes).sort());const exp=['dice','cards','bluffing','memory','luck','campaign'].filter(k=>!t.includes(k)&&!want(t.concat(k),x).length).concat(['regular','gold','platinum'].filter(k=>!x.includes(k)&&!want(t,[k]).length)).sort();assert.deepEqual(pale,exp,why+' pale');}
    assert.deepEqual(await heads(),w.some(id=>LIB.find(g=>g.id===id).shelf==='progress')?['Works in Progress']:[],why+' headings');};
  await open();await shot('1-menu');await check([],[],'all');const all=await ids();assert.equal(await p.$eval('.clear',e=>e.hidden),true);
  await pick('tags="dice"');await pick('tags="campaign"');await check(['dice','campaign'],[],'dice+campaign');
  await pick('tags="dice"');await pick('tags="campaign"');await pick('tags="cards"');await pick('boxes="gold"');await check(['cards'],['gold'],'gold+cards');await shot('2-gold-cards-menu');
  // the footer stays in view and every button is big enough and not cut off
  const fit=await p.$$eval('.tls button:not([hidden])',l=>l.filter(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().height<48).map(e=>e.textContent));assert.deepEqual(fit,[]);
  const f=await p.$eval('.go',e=>e.getBoundingClientRect().bottom);assert.ok(f<=SIZES[size].height,'Show in view '+f);
  await pick('boxes="platinum"');await check(['cards'],['gold','platinum'],'gold or platinum, cards');await p.tap('.go');assert.equal(await p.$('.tls'),null);await shot('3-shelf');assert.deepEqual(await chips(),['Cards','Gold box','Platinum box','Clear all']);
  // kept after a visit to a game; one off; all off
  await p.goto(url+'games/blockzilla/');await p.goBack();await p.waitForSelector('a.box');await check(['cards'],['gold','platinum'],'back from a game');
  await p.reload();await check(['cards'],['gold','platinum'],'reloaded');
  await p.tap('.tls-off[data-boxes=gold]');await check(['cards'],['platinum'],'one off');assert.equal(await p.evaluate(()=>document.activeElement.className),'tls-off');await p.tap('.tls-off.all');assert.deepEqual(await ids(),all);assert.equal(await p.$('.tls-on'),null);
  // nothing matches
  await open();await pick('tags="memory"');await pick('tags="dice"');await pick('boxes="platinum"');await check(['memory','dice'],['platinum'],'none');await shot('4-none-menu');await p.tap('.go');await shot('5-none-shelf');assert.match(await p.$eval('.tls-none p',e=>e.textContent),/No games match/);
  await p.tap('.tls-none .tls-off');assert.deepEqual(await ids(),all);
  // clear in the menu
  await open();await pick('tags="luck"');await p.tap('.clear');await check([],[],'cleared');assert.equal(await p.$('.tls-pick[aria-pressed=true][data-tags]'),null);
  // only works in progress; regular
  await pick('boxes="regular"');await check([],['regular'],'regular');await pick('boxes="regular"');await pick('boxes="platinum"');await check([],['platinum'],'platinum');await pick('tags="luck"');await check(['luck'],['platinum'],'only progress');await p.tap('.go');await shot('6-progress-only');
  // earned while a box filter is on; another profile
  await p.tap('.tls-off.all');await open();await pick('boxes="regular"');await p.tap('.go');await p.evaluate(()=>{for(const x of TL.achievements.list('blockzilla'))if(x.tier==='gold')TL.achievements.earn('blockzilla',x.id);TLShelf.again();});assert.ok(!(await ids()).includes('blockzilla'),'it left the regular ones');
  await p.evaluate(()=>{const P=TL.profiles;P.use(P.add('Emily').id);dispatchEvent(new Event('tl-profile'));});assert.equal((await ids()).length,LIB.length,'nobody else has those boxes');
  await p.tap('.tls-off');await open();await pick('boxes="gold"');await p.tap('.go');await shot('7-no-gold');assert.equal(await p.$eval('.tls-none p',e=>e.textContent),'No gold boxes yet.');
  // all six tags, all boxes: the board wraps
  await open();for(const t of ['dice','cards','bluffing','memory','luck','campaign'])await pick(`tags="${t}"`);await pick('boxes="regular"');await p.tap('.go');await shot('8-everything');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'nothing sticks out');
  const t=await p.evaluate(()=>{const a=performance.now();for(let i=0;i<10;i++)TLShelf.find.empty();return (performance.now()-a)/10;});
  assert.deepEqual(err,[]);console.log(size,'ok; pale ones worked out in',t.toFixed(1),'ms');await ctx.close();}
 await b.close();srv.close();})().catch(e=>{console.error(e);process.exit(1);});
