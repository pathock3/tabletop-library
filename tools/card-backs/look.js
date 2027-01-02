const http=require('http'),fs=require('fs'),path=require('path');const [,,SITE,OUT,WK]=process.argv;
(async()=>{fs.mkdirSync(OUT,{recursive:true});let base=SITE,s;if(!/^http/.test(SITE)){s=http.createServer((q,r)=>{let p=new URL(q.url,'http://x').pathname;if(p.endsWith('/'))p+='index.html';const f=path.join(SITE,p);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(8125);base='http://localhost:8125/';}
 const b=WK?await require('playwright').webkit.launch():await require('/tmp/w.js').browser();
 const one=async(n,w,h,d)=>{const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage();p.on('pageerror',e=>console.log(n,'ERROR',e.message));
  await p.goto(base+'games/one-more/');await p.waitForTimeout(1300);
  await p.getByText('How to play').first().click().catch(()=>{});await p.waitForTimeout(900);await p.screenshot({path:`${OUT}/${n}-how.jpg`,type:'jpeg',quality:85});
  await p.goto(base+'games/one-more/');await p.waitForTimeout(1300);for(const t of ['Campaign','Pebble']){await p.getByText(t).first().click({timeout:5000}).catch(()=>console.log('no',t));await p.waitForTimeout(1100);}
  const end=Date.now()+40000;let got=false;while(Date.now()<end){const st=await p.evaluate(()=>({can:!!document.querySelector('.zdraw.can'),n:+((/Bank\s+(\d+)/.exec(document.body.innerText)||[])[1]||0)}));
   if(st.can&&st.n>=3){got=true;break;}if(st.can){const q=await p.evaluate(()=>{const r=document.querySelector('.zdraw .well').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];});await p.mouse.click(...q);}await p.waitForTimeout(800);}
  await p.waitForTimeout(500);await p.screenshot({path:`${OUT}/${n}-table.jpg`,type:'jpeg',quality:88});
  const q=await p.evaluate(()=>{const r=document.querySelector('.zdraw .well').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];});await p.mouse.click(...q);
  for(let i=0;i<5;i++){await p.screenshot({path:`${OUT}/${n}-flip${i}.jpg`,type:'jpeg',quality:70,scale:'css'});}
  console.log(n,got,await p.evaluate(()=>[document.querySelectorAll('.t-face.back').length,getComputedStyle(document.querySelector('.t-face.back')).backgroundImage.slice(0,40)].join()));await ctx.close();};
 await Promise.all([one('ipad',1180,820,2),one('tall',820,1180,1),one('phone',402,874,2)]);await b.close();if(s)s.close();})();
