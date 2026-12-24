import fs from 'fs';
const vars = ['A','Av','B','C','Cv','C2v','BCv'];
const mean = a => a.reduce((p,q)=>p+q,0)/a.length;
const f = (x,d=2)=>x.toFixed(d);
const rng = a => `${f(mean(a))} [${f(Math.min(...a))}-${f(Math.max(...a))}]`;
for (const v of vars) {
  const files = fs.readdirSync('salida').filter(n=>n.startsWith(v+'.s'));
  const fin=[], tes=[], nn=[], nmean=[], extint=[], diff=[];
  const agg = Array.from({length:4},()=>[null,{n:0,vida:0,hijos:0},{n:0,vida:0,hijos:0}]);
  for (const fn of files) {
    const L = fs.readFileSync('salida/'+fn,'utf8').trim().split('\n');
    const st = L.filter(l=>l.startsWith('t='));
    const g = (l,k)=>+l.match(new RegExp(k+'=([0-9.]+)'))[1];
    const last = st[st.length-1];
    if (g(last,'t')<400000) { extint.push(fn); continue; }
    fin.push(g(last,'fid_med')); tes.push(g(last,'test_med')); nn.push(g(last,'n'));
    nmean.push(mean(st.slice(4).map(l=>g(l,'n'))));
    diff.push(g(last,'test_med')-g(last,'fid_med'));
    const S = JSON.parse(L.find(l=>l.startsWith('ST ')).slice(3));
    S.forEach((b,i)=>{ for (const c of [0,1]) for (const k of ['n','vida','hijos']) agg[i][c+1][k]+=b[c][k]; });
  }
  console.log(`\n== ${v}: ${fin.length} semillas OK, extintas: ${extint.length}`);
  console.log(` n final ${rng(nn)}  n medio(t>20%) ${rng(nmean)}`);
  console.log(` fid_med final ${rng(fin)}  test_med final ${rng(tes)}  test-fid ${rng(diff)}`);
  console.log(` fid finales: ${fin.map(x=>f(x)).join(' ')}  | test: ${tes.map(x=>f(x)).join(' ')}`);
  console.log(' banda fid | heredó: n vida hijos | sorteó: n vida hijos');
  agg.forEach((b,i)=>{ const h=b[1], s=b[2];
    console.log(`  [${i*.25},${(i+1)*.25}) | ${h.n} ${h.n?f(h.vida/h.n,0):'-'} ${h.n?f(h.hijos/h.n,3):'-'} | ${s.n} ${s.n?f(s.vida/s.n,0):'-'} ${s.n?f(s.hijos/s.n,3):'-'}`); });
  const tot=c=>{let n=0,vi=0,hi=0; agg.forEach(b=>{n+=b[c].n;vi+=b[c].vida;hi+=b[c].hijos}); return `${n} ${f(vi/n,0)} ${f(hi/n,3)}`};
  console.log(`  total | ${tot(1)} | ${tot(2)}`);
}
