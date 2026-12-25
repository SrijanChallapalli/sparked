import {Sim} from '../sim.js';
const rng=s=>()=>((s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),((s^s>>>14)>>>0)/4294967296));
let hu={},at={};
function play(per,err,dodge,seed){const r=rng(seed*7919+1),s=new Sim(rng(seed*104729+3));let wait=0,seen=new Set(),n=0,real=0,c0=null,esc=0,fr=0,first=0;
 while(s.mode!='lost'&&n++<60*900){s.step(1/60);for(const e of s.drain()){if(e.type=='escaped')esc++;if(e.type=='fight')fr++;if(e.type=='hurt')hu[e.kind]=(hu[e.kind]||0)+1;if(e.type=='attack')at[e.kind]=(at[e.kind]||0)+1;if(e.type=='caught'&&!first)first=n/60}
  if(s.fight?.duck){const d=s.fight.duck;if(!d.p)d.p=r()<Math.min(.5,err*2.2)?9:.3+per*(.7+.6*r());if(d.full-d.left>d.p)s.move(d.dir)}
  for(const a of s.attacks){if(!a.p)a.p=r()<Math.max(.4,1-err*2.4)*(dodge?1:0)?.3+per*.6*(.7+.6*r()):99;a.age=(a.age||0)+1/60;if(a.age>a.p&&s.mode=='run'){const bad=i=>(a.lanes?a.lanes[i]&&a.z<2&&a.z>-60:a.lane==i)||s.rows.some(o=>!o.done&&o.lanes[i]&&o.z>-14);if(bad(s.lane)){const f=[s.lane-1,s.lane+1].filter(i=>i>=0&&i<3);const g=f.find(i=>!bad(i))??f[0];s.move(g-s.lane)}}}
  if(s.combo){if(c0!==s.combo){c0=s.combo;wait=.35+per}wait-=1/60;if(wait<=0){const extra=s.rules.set.length>4?1.15:1;wait=per*extra*(.7+.6*r());const k=s.combo.keys[s.combo.i];s.key(r()<err?(k=='W'?'S':'W'):k)}}
  else if(s.mode=='run')for(const o of s.rows)if(!o.wall&&!o.done&&o.z>-45&&o.z<-26&&!seen.has(o.id)){seen.add(o.id);if(o.lanes[s.lane]&&r()<dodge){const f=[0,1,2].filter(i=>!o.lanes[i]).sort((a,b)=>Math.abs(a-s.lane)-Math.abs(b-s.lane))[0];while(s.lane!=f){const q=s.lane;s.move(Math.sign(f-s.lane));if(q==s.lane)break}}}}
 return[n/60,s.dist,s.caught,s.score,fr,esc,first]}
const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const[n,...a]of[['expert',.2,.02,.6],['good',.28,.05,.85],['average',.36,.08,.85],['beginner',.5,.15,.7],['idle',9,0,0],['dodge only',9,0,1],['masher',.05,.75,.5]]){hu={};at={};const R=[];for(let i=0;i<150;i++)R.push(play(...a,i+1));
console.log(n.padEnd(11),'secs',med(R.map(x=>x[0])).toFixed(0),'dist',med(R.map(x=>x[1])).toFixed(0),'caught',med(R.map(x=>x[2])),'0-catch%',(R.filter(x=>!x[2]).length/1.5).toFixed(0),'score',med(R.map(x=>x[3])),'fights/run',(R.reduce((q,x)=>q+x[4],0)/150).toFixed(1),'p25/p75 caught',R.map(x=>x[2]).sort((a,b)=>a-b)[37]+'/'+R.map(x=>x[2]).sort((a,b)=>a-b)[112],'escapes',(R.reduce((q,x)=>q+x[5],0)/150).toFixed(1),'firstcatch',med(R.map(x=>x[6]).filter(x=>x))?.toFixed(0),'\n   hurt/run',Object.entries(hu).map(([k,x])=>k+' '+(x/150).toFixed(1)).join(', '),'| attacks/run',Object.entries(at).map(([k,x])=>k+' '+(x/150).toFixed(1)).join(', '))}
