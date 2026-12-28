# ¿Están enteras las simulaciones? No enseña resultados: solo recuentos y fallos.
import glob,gzip,os,re,collections
R='experimentos/comprobaciones-1-a-6/resultados/'
plan={ # filas esperadas, último año o día
 '2-con-estaciones':60,'2-sin-estaciones':60,'2-sin-estaciones-recambio':60,'3-bajada-inicial':10,'3-fidelidad-desde-arriba':150,'3-fidelidad-desde-abajo':150}
tot=0; raros=[]
for d in sorted(glob.glob(R+'*/')):
    n=os.path.basename(d[:-1]); ts=sorted(glob.glob(d+'s*.txt')); c=collections.Counter()
    for t in ts:
        tot+=1; s=os.path.basename(t)[1:-4]; x=open(t).read(); log=open(t[:-4]+'.log').read()
        cab=re.search(r'^# (\{.*\})',x,re.M)
        if re.search(r'Error|error',log): raros.append((n,s,'error en el log'))
        if 'desplazamiento' not in n and not n.startswith('2-vida'):
            f=gzip.open(t[:-4]+'.csv.gz','rt').read().strip().split('\n'); F=[l.split(';') for l in f]
            if len(set(len(l) for l in F[1:]))!=1: raros.append((n,s,'filas de distinto ancho'))
            if set(l[0] for l in F[1:])!={s}: raros.append((n,s,'semilla que no es'))
            if n in plan:
                an=[int(l[1]) for l in F[1:]]; ok= an==list(range(len(an)))
                if not ok: raros.append((n,s,'años que no van seguidos'))
                if an[-1]!=plan[n]:
                    u=F[-1]; viv=[float(u[k]) for k in range(3,8)]
                    c['acaba antes: queda una sola especie' if sum(v>0 for v in viv)==1 else 'ACABA ANTES SIN MOTIVO']+=1
                else: c['llega al final']+=1
            elif n.startswith('4-'):
                h=F[0]; fin=(10 if '256' in n else 25)*356
                for rama in ('sin','con'):
                    g=[l for l in F[1:] if l[1]==rama]; dd=[float(l[2]) for l in g]
                    an=[i for i,k in enumerate(h) if re.match(r'[HC]-\S+ n$',k)]
                    vac=all(float(g[-1][i])==0 for i in an)
                    if any(b-a>10 for a,b in zip(dd,dd[1:])): raros.append((n,s,rama+': falta algún censo'))
                    c[rama+(': llega al final' if dd[-1]>=fin else ': para sin animales' if vac else ': ACABA ANTES SIN MOTIVO')]+=1
            else:
                h=F[0]; iN=h.index('N'); ia=h.index('anio'); iq=h.index('arranque_activo'); u=F[-1]
                c['llega al año 40' if float(u[ia].replace(',','.'))>=39.99 else 'ACABA ANTES']+=1
                if any(int(l[iN])==0 for l in F[1:]): raros.append((n,s,'población 0 en alguna muestra'))
                if any(l[iq]=='1' and float(l[ia].replace(',','.'))>30 for l in F[1:]): raros.append((n,s,'arranque activo tras el año 30'))
        else:
            c['informe completo' if x.count('desplazamiento neto (casillas')>=3 and 'Total:' in log else 'INFORME CORTADO']+=1
            if 'juntos' in n and not ('Especie: Errantes' in x and 'Especie: Con rumbo' in x): raros.append((n,s,'falta una de las dos especies'))
    print(n,len(ts),dict(c))
print('total',tot); print('raros:',raros or 'ninguno')
