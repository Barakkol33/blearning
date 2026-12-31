import * as M from './model.js';
const D=M.DEFAULTS, f=(n,k=2)=>n.toFixed(k);
let bad=0; const ok=(c,m)=>{ if(!c){bad++;console.log('FAIL',m)} };
for (const [H,J,net] of [[1.65,.4,2.24],[1.65,.45,2.43],[1.7,.45,2.43],[1.75,.5,2.43],[1.8,.6,2.43],[1.9,.7,2.43]]) {
  const p={...D,height:H,jump:J,net}, b=M.BEST_OFF, r=M.shot({...p,off:b}); 
  let band=[];for(let o=0;o<=.62;o+=.02){const q=M.shot({...p,off:o});band.push({in:'#',net:'n',out:'o'}[q.result])}
  console.log(H,J,net,'contact',f(r.c[1]),'best',b,r.result,'clear',f(r.clear),'down',f(r.down,1),'land',f(r.land,1),'km/h',f(r.speed*3.6,0),band.join(''));
  ok(r.result==='in'&&r.clear>.05,'best spot must land in '+H);
}
for (const [n,o] of Object.entries({good:{},above:{off:0},far:{off:.55},early:{dt:.2},late:{dt:-.15},lateSwing:{ds:.06},hang:{ds:-.15},nospin:{spin:0}})) {
  const p={...D,off:M.BEST_OFF,...o}, r=M.shot(p); console.log(n.padEnd(10),r.result,'h',f(r.c[1]),'down',f(r.down,1),'v',f(r.speed*3.6,0),'clear',f(r.clear),'land',f(r.land,1));
}
// geometry: ball touches the palm at t=0, offset is what the slider says, no joint teleports, feet stay above floor
for (const o of [{},{off:0},{off:.55},{dt:.2},{dt:-.15},{ds:.06},{ds:-.15},{height:1.6},{height:1.95,jump:.8}]) {
  const p={...D,...o}, sh=M.shiftFor(p), c=M.contactPoint(p), q=M.pose(p,0,sh);
  const dist=Math.hypot(...q.palmR.map((v,i)=>v-c[i])); ok(Math.abs(dist-M.BALL_R)<.01,'palm-ball '+JSON.stringify(o)+dist);
  if(!(p.ds>0)) ok(Math.abs(c[0]-q.shR[0]-p.off)<.02,'offset '+JSON.stringify(o)+(c[0]-q.shR[0]));
  let prev=null,mx={};
  for(let t=-1.9;t<1.2;t+=.005){const a=M.pose(p,t,sh);for(const k in a){if(!Array.isArray(a[k]))continue;ok(a[k].every(Number.isFinite),'nan '+k);if(prev){const v=Math.hypot(...a[k].map((x,i)=>x-prev[k][i]))/.005;if(!(mx[k]?.[0]>v))mx[k]=[v,t]}}
    ok(a.anR[1]>.05&&a.anL[1]>.05,'foot under floor '+t);prev=a}
  const w=Object.entries(mx).sort((a,b)=>b[1][0]-a[1][0]);
  console.log(JSON.stringify(o),w.filter(e=>['tipR','wrR','elR','anL','anR','knR','tipL'].includes(e[0])).map(([k,v])=>k+' '+f(v[0],0)+'@'+f(v[1])).join('  '));
}
const c=M.contactPoint(D);console.log('apex',f(M.setApex(c,D.T)),'ball above contact at swing start(-.14):',f(M.setBall(c,D.T,-.14)[1]-c[1]),' height lost for .05/.1/.15/.2s:',[.05,.1,.15,.2].map(d=>f(4.905*d*d*100,0)).join('/'),'rise',f(M.riseTime(D)));
// every Hebrew text of the page has an English version, and en.json holds nothing else
{ const {readFileSync}=await import('node:fs'), rd=n=>readFileSync(n,'utf8'), HE=/[\u0590-\u05ff]/, EN=JSON.parse(rd('en.json'));
  const html=rd('template.html').replace(/<(style|script)[\s\S]*?<\/\1>/g,'<x>');
  const used=new Set([...html.split(/<[^>]*>/),...[...html.matchAll(/aria-label="([^"]*)"/g)].map(m=>m[1]),...JSON.parse(rd('videos.json')).flat()].map(x=>x.trim()).filter(x=>HE.test(x)));
  for(const x of used) ok(EN[x],'no English for: '+x);
  for(const [k,v] of Object.entries(EN)){ok(used.has(k),'unused in en.json: '+k);ok(!HE.test(v),'Hebrew left in: '+v)}
  rd('main.js').split('\n').forEach((l,i)=>ok(!HE.test(l)||l.includes('L('),'main.js:'+(i+1)+' Hebrew without L()')); }
console.log(bad?bad+' FAILED':'ALL OK'); process.exit(bad?1:0);
