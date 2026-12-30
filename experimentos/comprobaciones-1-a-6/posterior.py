# Las cifras marcadas «posterior» en RESULTADOS.md (miradas después de ver los datos; no deciden nada).
# Desde la raíz del repositorio: python3 experimentos/comprobaciones-1-a-6/posterior.py
import gzip,re,statistics as st,math
R='experimentos/comprobaciones-1-a-6/resultados/'
T={11:2.201,23:2.069,17:2.110,5:2.571}  # t de Student al 95 %, por grados de libertad
def ic(a):
    m=st.mean(a); e=T[len(a)-1]*st.stdev(a)/math.sqrt(len(a)); return f'{m:.3g} [{m-e:.3g}, {m+e:.3g}] n={len(a)}'
def f(x): return float(x.replace(',','.')) if x else float('nan')
def rows(serie,s): return [l.split(';') for l in gzip.open(R+serie+f'/s{s}.csv.gz','rt').read().strip().split('\n')]
print('12: cambio 5->17 (posterior)')
for se in ['2-con-estaciones','2-sin-estaciones','2-sin-estaciones-recambio']:
    c=[];p=[];ex=[]
    for s in range(11,23):
        r=rows(se,s)[1:]; d={int(x[1]):(f(x[3]),f(x[4])) for x in r}
        l=lambda y:math.log((d[y][0]+.5)/(d[y][1]+.5))
        c.append(l(17)-l(5)); p.append(100*d[17][0]/sum(d[17]))
        ex.append(min([y for y in d if d[y][0]==0],default=None))
    print(se,ic(c),'errantes % año 17',ic(p),'año sin errantes',[e for e in ex])
print('4.2 a 256')
for serie,S in [('4-dia-noche-256x128',range(281,293)),('4-uniforme-64x32',range(301,325))]:
    mins={'sin':[],'con':[]}; carn=[]; solosin=[]
    for s in S:
        t=rows(serie,s); h=t[0]; H=[i for i,k in enumerate(h) if re.match(r'H-\S+ n$',k)]; C=[i for i,k in enumerate(h) if re.match(r'C-\S+ n$',k)]
        for rama in mins:
            g=[x for x in t[1:] if x[1]==rama and int(x[2])>=30]
            mins[rama].append(min(sum(f(x[i]) for i in H) for x in g))
        g=[x for x in t[1:] if x[1]=='con']; last=g[-1]; carn.append(sum(f(last[i]) for i in C))
    for r in mins: print(serie,r,'mínimo de herbívoros: de',min(mins[r]),'a',max(mins[r]),'mediana',st.median(mins[r]))
    print(' carnívoros al final (con):',sorted(carn))
print('19: fidelidad por tramos')
for se in ['3-fidelidad-desde-arriba','3-fidelidad-desde-abajo']:
    for a,b in [(0,0),(1,10),(30,50),(80,100),(130,150)]:
        v=[st.mean([f(x[22]) for x in rows(se,s)[1:] if a<=int(x[1])<=b]) for s in range(11,23)]
        print(se,a,b,ic(v))
print('20: cambio de la fidelidad entre los años 0 y 10, las 6 semillas publicadas, las 12 nuevas y las 18')
def camino(path):
    return [l.split(';') for l in open(path).read().strip().split('\n')[1:]]
v=camino('experimentos/03-herencia-del-rumbo/resultados/solo-herederos.csv'); col=len(v[0])
# la columna de la fidelidad de los herederos se busca por la posición que tiene en las filas
F=22 if col==33 else open('experimentos/03-herencia-del-rumbo/resultados/solo-herederos.csv').readline().strip().split(';').index('fidelidad')
viejas=[]
for s in range(1,7):
    d={int(x[1]):f(x[F]) for x in v if int(x[0])==s}; viejas.append(d[10]-d[0])
nuevas=[]
for s in range(11,23):
    d={int(x[1]):f(x[22]) for x in rows('3-bajada-inicial',s)[1:]}; nuevas.append(d[10]-d[0])
for n,a in [('6 publicadas',viejas),('12 nuevas',nuevas),('las 18',viejas+nuevas)]:
    print(n,ic(a),'desviación',round(st.stdev(a),3))
