// resume.mjs [filtro]: una línea por punto y rama
import {readFileSync,readdirSync} from 'node:fs';
const D='/private/tmp/claude-501/s/147833436171/scratchpad/cal/';
const re=new RegExp(process.argv[2]??'.');
const num=s=>s===''||s===undefined?NaN:Number(s.replace(',','.'));
const med=a=>{a=a.filter(Number.isFinite).sort((x,y)=>x-y);const k=a.length>>1;return a.length?(a.length%2?a[k]:(a[k-1]+a[k])/2):NaN};
const M=['err','her','tra','giro'];
console.log(['punto','rama','n','sinH','dias sinH','sinC','dias sinC','H fin (med)','H min tras día 60 (por semilla)','C fin','plantas fin','osc H'].join(' | '));
for(const a of readdirSync(D).filter(x=>x.endsWith('.csv')&&re.test(x)).sort()){
 const [c,...l]=readFileSync(D+a,'utf8').trim().split('\n');const col=c.split(';');const s=new Map();
 for(const x of l){const v=x.split(';');const o={};col.forEach((k,i)=>o[k]=i===1?v[i]:num(v[i]));o.H=M.reduce((t,m)=>t+o[`H-${m} n`],0);o.C=M.reduce((t,m)=>t+o[`C-${m} n`],0);
  if(o.rama==='comun')continue;const k=o.rama+o.semilla;if(!s.has(k))s.set(k,[]);s.get(k).push(o);}
 for(const r of ['sin','con']){const g=[...s].filter(([k])=>k.startsWith(r)).map(([,f])=>f);
  const dH=[],dC=[],Hf=[],Cf=[],P=[],mn=[],os=[];
  for(const f of g){const u=f.at(-1);const d=f.find(x=>x.dia>=30&&x.H===0);if(d)dH.push(d.dia);const e=f.find(x=>x.dia>=30&&x.C===0);if(r==='con'&&e)dC.push(e.dia);
   Hf.push(u.H);Cf.push(u.C);P.push(u['plantas n']);const w=f.filter(x=>x.dia>=60);mn.push(w.length?Math.min(...w.map(x=>x.H)):0);
   if(!d){const q=f.slice(-Math.floor(f.length/2)).map(x=>Math.log(x.H));const m=q.reduce((a,b)=>a+b)/q.length;os.push(Math.sqrt(q.reduce((a,b)=>a+(b-m)**2,0)/q.length)/m);}}
  console.log([a.replace('.csv',''),r,g.length,dH.length,dH.sort((x,y)=>x-y).join(','),r==='con'?dC.length:'',dC.sort((x,y)=>x-y).join(','),med(Hf),mn.join(','),r==='con'?med(Cf):'',med(P),med(os).toFixed(3)].join(' | '));}}
