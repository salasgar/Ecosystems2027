// Oscilación en ventana común a las dos ramas: del día 100 a 100 días antes de la primera extinción de herbívoros (o al final).
// exceso = desviación típica de ln(H) · raíz(media de H); vale ≈1 si solo hay azar de contar individuos.
import {readFileSync,readdirSync} from 'node:fs';const D=process.argv[2]+'/';const num=s=>s===''?NaN:Number(s.replace(',','.'));
const med=a=>{a=[...a].sort((x,y)=>x-y);const k=a.length>>1;return a.length?(a.length%2?a[k]:(a[k-1]+a[k])/2):NaN};const M=['err','her','tra','giro'];
console.log('punto | parejas con ventana ≥ 20 censos | exceso sin | exceso con | parejas con > sin | mínimo H sin | mínimo H con');
for(const a of readdirSync(D).filter(x=>x.endsWith('.csv')).sort()){const [c,...l]=readFileSync(D+a,'utf8').trim().split('\n');const k=c.split(';');const s={};
for(const x of l){const v=x.split(';');if(v[1]==='comun')continue;const o={};k.forEach((n,i)=>o[n]=i===1?v[1]:num(v[i]));o.H=M.reduce((t,m)=>t+o[`H-${m} n`],0);((s[o.semilla]??={sin:[],con:[]})[v[1]]).push(o);}
const S=[],C=[],mS=[],mC=[];for(const p of Object.values(s)){const fin=r=>{const e=r.find(x=>x.dia>=30&&x.H===0);return e?e.dia-100:r.at(-1).dia};const h=Math.min(fin(p.sin),fin(p.con));
const w=r=>r.filter(x=>x.dia>=100&&x.dia<=h).map(x=>x.H);const A=w(p.sin),B=w(p.con);if(A.length<20)continue;
const ex=v=>{const q=v.map(Math.log),m=q.reduce((a,b)=>a+b)/q.length;return Math.sqrt(q.reduce((a,b)=>a+(b-m)**2,0)/q.length)*Math.sqrt(v.reduce((a,b)=>a+b)/v.length)};S.push(ex(A));C.push(ex(B));mS.push(Math.min(...A));mC.push(Math.min(...B));}
console.log([a.replace('.csv',''),S.length,med(S).toFixed(2),med(C).toFixed(2),S.filter((x,i)=>C[i]>x).length,med(mS),med(mC)].join(' | '));}
