// The back of One More…'s cards (Patrick's pick of six, January 1, 2027: "Dot, dot, boom"): the name, and its three dots are two gems and a bomb.
// 250 by 350; node tools/covers.js --backs writes games/one-more/back.js from it.
const { S, at, p, st, g, cover, r1, INK } = require('../drawings/kit.js');
const COL = { teal: ['#b8fff0', '#25d9b8', '#0c8a80'], pink: ['#ffc4ee', '#f746b4', '#96186f'] };
const edge = (col, w) => `<rect x="${w / 2}" y="${w / 2}" width="${250 - w}" height="${350 - w}" rx="${25 - w / 2}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
const spark=(c,x,y,r)=>c.glow(x,y,r*2.6,'#ffb02e',.9)+p(S.star(x,y,r,.45,9),'#ff7a1d',`stroke="${INK}" stroke-width="3" stroke-linejoin="round"`)+p(S.star(x,y,r*.66,.45,9,-70),'#ffe45a')+p(S.el(x,y,r*.24),'#fff');
const bomb=(c,r)=>c.ink(S.el(0,0,r),c.radU([[0,'#5a6078'],[.5,'#262a3e'],[1,'#0d0f1c']],-r*.3,-r*.4,r*1.3),p(S.el(-r*.38,-r*.48,r*.24,r*.13),'#fff','opacity=".75"')+st(`M${-r*.5} ${r*.74}A${r*.9} ${r*.9} 0 0 0 ${r*.86} ${r*.1}`,'#ff8a1d',r1(r*.07),'opacity=".8"'),5)
 +p(S.el(-r*.32,0,r*.2,r*.24)+S.el(r*.32,0,r*.2,r*.24),'#ff8a1d')+p(S.el(-r*.27,r*.04,r*.085,r*.15)+S.el(r*.27,r*.04,r*.085,r*.15),INK)+st(`M${-r*.62} ${-r*.34}L${-r*.1} ${-r*.13}M${r*.62} ${-r*.34}L${r*.1} ${-r*.13}`,'#ff8a1d',r1(r*.12));
const neck=(c,r,a)=>{const t=`rotate(${a})`;return g(t,c.ink(S.rr(-r*.24,-r*1.18,r*.48,r*.3,4),'#4b5069',p(S.rr(-r*.24,-r*1.18,r*.18,r*.3,2),'#7c83a3'),4.5));};
module.exports = cover('omB', 'One More…', c => {
  let s=c.bg(c.radU([[0,'#5a2fd0'],[.55,'#2a1580'],[1,'#0d0636']],125,150,230))+c.rays(125,262,22,380,'#9a7bff',.16,3)+c.glow(200,262,90,'#ff8a1d',.5);
 s+=g('rotate(-6 125 120)',c.title([{t:'ONE',f:'fredoka',w:150,x:125,y:112,fill:c.linU([[0,'#8ff7e6'],[1,'#b8a2ff']],50,0,200,0)},{t:'MORE',f:'fredoka',w:196,x:125,y:186,fill:c.linU([[0,'#b8a2ff'],[.6,'#ff7fd0'],[1,'#ff9a2e']],27,0,223,0)}],{ink:'#0b0530',ow:12,dy:6}));
 s+=p(S.el(125,304,104,11),'#05031a','opacity=".5"')+c.gem(50,270,62,-6,COL.teal,5)+c.gem(118,270,62,5,COL.pink,5);
 s+=st('M206 232C216 212 232 222 224 204',INK,10)+st('M206 232C216 212 232 222 224 204','#e8b56a',4.5)+at(192,266,0,neck(c,32,26)+bomb(c,32))+spark(c,222,204,14)+c.sparks([[34,222,8],[150,232,6]],'#fff');
 return s + edge('#4a3a9e', 8);          // (the edge of the cards that lie under it on the deck: .under, theme.js)
}, [250, 350]);
