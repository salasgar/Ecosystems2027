# Repaso independiente de analiza.mjs, sin enseñar resultados: rehace las cuentas por otro camino y dice si coinciden.
#   node …/analiza.mjs > informe && python3 …/repaso.py informe      (desde la raíz del repositorio)
import glob,os,sys,gzip,re,math,statistics as st
R='experimentos/comprobaciones-1-a-6/resultados/'; inf=open(sys.argv[1]).read()
N=lambda s: float('nan') if s in('','—') else float(s.replace(',','.'))
def csv(n,s): 
    F=[l.split(';') for l in gzip.open(f'{R}{n}/s{s}.csv.gz','rt').read().strip().split('\n')]; return F[0],F[1:]
txt=lambda n,s: open(f'{R}{n}/s{s}.txt').read()
log=lambda n,s: open(f'{R}{n}/s{s}.log').read()
def bi(x,a,b): # beta incompleta regularizada
    if x<=0: return 0.
    if x>=1: return 1.
    if x>(a+1)/(a+b+2): return 1-bi(1-x,b,a)
    f=c=1.; d=0.
    for i in range(400):
        m=i//2
        k=1. if i==0 else m*(b-m)*x/((a+2*m-1)*(a+2*m)) if i%2==0 else -(a+m)*(a+b+m)*x/((a+2*m)*(a+2*m+1))
        d=1/(1+k*d); c=1+k/c; f*=c*d
    return math.exp(math.lgamma(a+b)-math.lgamma(a)-math.lgamma(b)+a*math.log(x)+b*math.log(1-x))/a*(f-1)
def tc(v):
    lo,hi=0,100
    for _ in range(100):
        t=(lo+hi)/2
        if bi(v/(v+t*t),v/2,.5)>.05: lo=t
        else: hi=t
    return lo
def comb(l):
    m=sum(p*st.mean(x) for x,p in l); u=[(p*st.stdev(x))**2/len(x) for x,p in l]; g=sum(u)**2/sum(a*a/(len(x)-1) for a,(x,p) in zip(u,l)); e=tc(g)*math.sqrt(sum(u)); return m,m-e,m+e
una=lambda x: comb([(x,1)]); dos=lambda x,y: comb([(x,1),(y,-1)])
sec=lambda t: inf[inf.index('## '+t):].split('\n## ')[0]
def lee(s,ant): # tres cifras «m [a, b]» tras un texto
    i=s.index(ant)+len(ant); m=re.search(r'(-?[\d,.e-]+) \[(-?[\d,.e-]+), (-?[\d,.e-]+)\]',s[i:]); return tuple(N(x) for x in m.groups())
ig=lambda a,b: all((x!=x and y!=y) or abs(x-y)<=max(6e-3*abs(x),1e-9)*1.01 for x,y in zip(a,b))
def di(q,ok): print(('COINCIDE  ' if ok else 'NO COINCIDE  ')+q)
S12=range(11,23)
# a) columnas de especies.mjs contra la tabla con nombres del seguimiento
mal=0;tot=0;ult={}
for n in('2-con-estaciones','2-sin-estaciones','2-sin-estaciones-recambio','3-bajada-inicial','3-fidelidad-desde-arriba'):
    for s in S12:
        L={int(l.split()[1]):l.split() for l in log(n,s).split('\n') if re.match(rf'\s+{s}\s+\d+\s',l)}; C=csv(n,s)[1]; ult[n,s]=int(C[-1][1])
        for r in C:
            a=L[int(r[1])]; tot+=1
            if [a[2],a[3],a[4]]!=r[3:6] or (a[12]!='—' and abs(float(a[12])-N(r[22]))>6e-3): mal+=1
di(f'especies: columnas leídas frente al seguimiento ({tot} filas)',mal==0)
n='2-sin-estaciones-recambio'; print('  recambio: último año, mínimo y máximo:',min(ult[n,s] for s in S12),max(ult[n,s] for s in S12),'· con estaciones, mínimo',min(ult['2-con-estaciones',s] for s in S12))
# 12
d={};oc=[]
for n in('2-con-estaciones','2-sin-estaciones','2-sin-estaciones-recambio'):
    d[n]=[]
    for s in S12:
        C=csv(n,s)[1]; l=lambda r: math.log((N(r[3])+.5)/(N(r[4])+.5)); d[n].append(l(C[min(60,len(C)-1)])-l(C[min(5,len(C)-1)]))
        k=len(re.findall(r'° [NS]\s+\S+ %',txt(n,s))); oc.append(k)
    di('12 '+n, ig(una(d[n]),lee(sec('Hallazgo 12'),f'  {n}: errantes en el año 60'.replace('errantes en el año 60','') + 'errantes en el año 60')) or ig(una(d[n]),lee(sec('Hallazgo 12').split(f'  {n}: errantes')[1],'años 5 a 60: ')))
print('  franjas leídas por semilla (32 = 8 por 4 estaciones):',sorted(set(oc)))
di('12 con − sin',ig(dos(d['2-con-estaciones'],d['2-sin-estaciones']),lee(sec('Hallazgo 12'),'con − sin estaciones: ')))
# 14
v={}
for n in('2-vida-juntos','2-vida-solo-errantes','2-vida-solo-con-rumbo'):
    for s in S12:
        b=re.split(r'\n\n',txt(n,s))
        for x in b:
            t=x.strip().split(':')[0] if not x.strip().startswith('Especie') else ':'.join(x.strip().split(':')[:2]); m=re.search(r'media (\S+)',x)
            if t=='TODOS' or t.startswith('Especie'): v.setdefault((n,t),[]).append(float(m.group(1)))
j=[c-e for c,e in zip(v['2-vida-juntos','Especie: Con rumbo'],v['2-vida-juntos','Especie: Errantes'])]
c,e=v['2-vida-solo-con-rumbo','TODOS'],v['2-vida-solo-errantes','TODOS']; q=sec('Hallazgo 14')
di('14 juntos',ig(una(j),lee(q,'errantes: juntos '))); di('14 solas',ig(dos(c,e),lee(q,'cada una sola '))); di('14 solas − mitad',ig(comb([(c,1),(e,-1),(j,-.5)]),lee(q,'la mitad de juntas: ')))
# 4.2: día de extinción según la tabla del informe de cadena.mjs
for n,ss,t in(('4-dia-noche-256x128',range(281,293),'Hallazgo 4.2 (a)'),('4-uniforme-64x32',range(301,325),'Hallazgo 4.2 (b)')):
    D={}
    for s in ss:
        for l in txt(n,s).split('\n'):
            p=l.split('\t')
            if len(p)>8 and p[0]==str(s):
                h=p[3:7]; viv=[x for x in h if x!='—' and not x.startswith('†')]; dd=[float(x[1:]) for x in h if x.startswith('†')]; D[s,p[1]]=None if viv else max(dd)
        h,C=csv(n,s); ix=[i for i,k in enumerate(h) if re.match(r'H-\S+ n$',k)]
        for rama in('sin','con'):
            z=[float(r[2]) for r in C if r[1]==rama and float(r[2])>=30 and all(r[i]=='0' for i in ix)]
            if (z[0] if z else None)!=D[s,rama]: print('   distinto',n,s,rama)
    con=sum(D[s,'con'] is not None for s in ss); sin=sum(D[s,'sin'] is not None for s in ss); sc=sum(D[s,'con'] is not None and D[s,'sin'] is None for s in ss)
    tar=[s for s in ss if not any(D[s,r] is not None and D[s,r]<356 for r in('sin','con'))]; tc_=sum(D[s,'con'] is not None for s in tar)
    q=sec(t); di(n+' recuentos',f'con carnívoros {con} de {len(ss)} ' in q and f'sin ellos {sin} de {len(ss)} ' in q and f'solo con, {sc};' in q)
    di(n+' sin el primer año',(f'primer año: con {tc_} de {len(tar)} ' in q) if tar else 'primer año' not in q)
# 6.11: contra las medias que calcula capacidades.mjs por su cuenta
U={};mal=0
S6=range(11,29) if all(len(glob.glob(f'{R}6-{w}-ataque-g{g}/s*.txt'))==18 for w in('con','sin') for g in(10,4)) else S12
for g in(10,4):
    for w in('con','sin'):
        n=f'6-{w}-ataque-g{g}'; U[w,g]=[]
        for s in S6:
            h,C=csv(n,s); iu,ia,ic=(h.index(k) for k in('umbral_parentesco_medio','anio','parejas_comestibles')); V=[r for r in C if N(r[ia])>30]
            m=st.mean(N(r[iu]) for r in V); k=st.mean(N(r[ic]) for r in V); U[w,g].append(m)
            l=re.search(rf'^\s+{s}\s+(\S+)\s+(\S+) %\s+(\S+)\s+(\S+)',txt(n,s).split('## Depredación y paz')[1],re.M)
            if abs(float(l.group(3))-m)>6e-3*m or (w=='con' and abs(float(l.group(2))-100*k)>6e-3*100*k+1e-12): mal+=1
di('6.11 umbral y parejas comestibles, semilla a semilla, con el informe de la herramienta',mal==0)
q=sec('Hallazgo 6.11')
for g in(10,4): di(f'6.11 luz {g}',ig(dos(U['con',g],U['sin',g]),lee(q[q.index(f'  luz {g}:'):],'diferencia ')))
di('6.11 las dos luces',ig(comb([(U['con',10],.5),(U['con',4],.5),(U['sin',10],-.5),(U['sin',4],-.5)]),lee(q,'con − sin ataque: ')))
# 19 y 20
F=[];Q=[];T=[];mal=0
for s in S12:
    C=csv('3-fidelidad-desde-arriba',s)[1]; a={int(r[1]):r for r in C}; F.append(st.mean(N(a[y][22]) for y in range(131,151))); Q.append(2*(F[-1]-st.mean(N(a[y][22]) for y in range(81,101)))); T.append(100*st.mean(N(a[y][32]) for y in range(131,151)))
    for r in C: mal+= abs(sum(N(x) for x in r[23:33])-1)>1e-3 or not sum(k/10*N(x) for k,x in enumerate(r[23:33]))-1e-3<=N(r[22])<=sum((k+1)/10*N(x) for k,x in enumerate(r[23:33]))+1e-3
di('19 décimas: suman 1 y cuadran con la media',mal==0)
q=sec('Hallazgo 19: dónde'); di('19 nivel',ig(una(F),lee(q,'años 131-150: '))); di('19 ritmo',ig(una(Q),lee(q,'81-100: '))); di('19 décima alta',ig(una(T),lee(q,'en la más alta, ')))
B=[]
for s in S12: C=csv('3-bajada-inicial',s)[1]; B.append(N(C[10][22])-N(C[0][22]))
di('20',ig(una(B),lee(sec('Hallazgo 20'),'años 0 y 10: ')))
if len(glob.glob(R+'3-fidelidad-desde-abajo/s*.txt'))==12:
    A=[]
    for s in S12: a={int(r[1]):r for r in csv('3-fidelidad-desde-abajo',s)[1]}; A.append(st.mean(N(a[y][22]) for y in range(131,151)))
    q=sec('Hallazgo 19: y desde abajo'); di('19 desde abajo',ig(una(A),lee(q,'desde abajo: '))); di('19 arriba − abajo',ig(dos(F,A),lee(q,'desde arriba − desde abajo: ')))
print('veredictos impresos:',inf.count('VEREDICTO:'),'· sin veredicto:',inf.count('Sin veredicto'),'· NaN o raya:',len(re.findall(r'NaN|—',inf)))
