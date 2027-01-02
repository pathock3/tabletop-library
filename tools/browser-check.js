// every game with rivals: a rival's turn, untouched and with one tap on nothing: how long it takes, how many moves of it are seen, whether any is skipped
const fs=require('fs'),http=require('http'),path=require('path');const {webkit}=require('playwright');
const S=path.resolve(process.argv[2]),only=process.argv[3];
eval(fs.readFileSync('tools/walkparts.txt','utf8').split('\n').filter(l=>/^const (TYPES|server|LEAVE|START|tappable|waiting)/.test(l)).join('\n').replace(/^const /gm,'var '));
(async()=>{await new Promise(r=>server.listen(0,r));const port=server.address().port;
 const b=await webkit.launch();
 const jobs=(only?only.split(','):fs.readdirSync(path.join(S,'games')).filter(g=>!/loaded-blackjack|memorize-pi|advanced-counting/.test(g)));
 await Promise.all([0,1,2].map(async()=>{for(let id;(id=jobs.shift());){const ctx=await b.newContext({viewport:{width:820,height:1180},hasTouch:true,isMobile:true,serviceWorkers:'block'}),p=await ctx.newPage(),pg=p,errs=[];
  await pg.addInitScript(()=>{let a=12345;Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),a|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};});
  await pg.addInitScript(()=>{const T={};let m;Object.defineProperty(T,'medals',{configurable:true,enumerable:true,get:()=>m,set:v=>{const c=v.create;m={create:(...a)=>(window.__M=c(...a))};}});let rn;Object.defineProperty(T,'run',{configurable:true,enumerable:true,get:()=>rn,set:v=>{rn=(g,o)=>{window.GAME=g;return window.APP=v(g,o);};}});window.TL=T;});
p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
  try{await p.goto(`http://localhost:${port}/games/${id}/${waiting(id)?'?standins':''}`);await p.waitForTimeout(600);const tried={};
   for(let k=0;k<20;k++){if(await p.evaluate(()=>!!(window.APP&&APP.state&&APP.table&&APP.table.t&&!APP.table.t.front&&APP.table.t.frame)))break;const all=(await p.evaluate(tappable)).filter(t=>t.text&&!LEAVE.test(t.text)&&!/^(‹ )?back|, locked$|🔒/i.test(t.text)&&(tried[t.text]||0)<3);let t=null;for(const r of START){t=all.find(a=>r.test(a.text));if(t)break;}t=t||all[0];if(!t)break;tried[t.text]=(tried[t.text]||0)+1;await p.touchscreen.tap(t.x,t.y);await p.waitForTimeout(450);}
   const run=tap=>p.evaluate(async tap=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),T=()=>APP.table.t,F=()=>T()&&T().frame,bots=()=>{const f=F();return f&&!f.over&&f.active&&f.active.length&&!f.active.some(i=>(f.mine||[]).includes(i));};
     const tip=()=>{const g=[...document.querySelectorAll('button')].find(e=>/^(got it|ok|close|tap to start)/i.test(e.textContent.trim())&&e.offsetWidth);if(g)g.click();};
     const t0=Date.now();while(!bots()&&Date.now()-t0<6000){tip();const f=F();if(!f){await wait(30);continue;}if(f.over)return 'over';const s=APP.state,a=TL.active(GAME,s).find(i=>(f.mine||[]).includes(i));if(a!==undefined){const l=TL.legalMoves(GAME,s,a);if(l&&l.length)try{T().play(l[Math.floor(Math.random()*l.length)]);}catch(e){}}await wait(15);}
     if(!bots())return 'no rival turn';const r=T().root||document.querySelector('.t-root'),s0=JSON.stringify(APP.state);let n=0,was=s0,skipped='';const t1=Date.now();
     if(tap){const e=new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch'});r.dispatchEvent(e);r.dispatchEvent(new MouseEvent('click',{bubbles:true}));skipped=JSON.stringify(APP.state)===s0?'':'JUMPED';}
     const fast=T().fast;while(bots()&&Date.now()-t1<5000){const s=JSON.stringify(APP.state);if(s!==was){n++;was=s;}await wait(4);tip();}return `${Date.now()-t1}ms ${n} moves ${tap?'fast='+fast:''} ${skipped}`;},tap);
   const out=[];for(const q of [0,1])out.push((q?'TAP ':'')+await run(q));console.log(id.padEnd(18),out.join(' | '),errs.join(';'));
  }catch(e){console.log(id,'STOP',e.message.split('\n')[0]);}await ctx.close();}}));await b.close();server.close();})();
