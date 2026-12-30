# Compara lo que deja repite.sh con lo guardado en resultados/, fila a fila. Ver repite.sh.
import gzip,sys
S=sys.argv[1]; R='experimentos/comprobaciones-1-a-6/resultados/'
for n,f in [('con','2-con-estaciones/s11'),('recambio','2-sin-estaciones-recambio/s11'),('abajo','3-fidelidad-desde-abajo/s11'),('bajada','3-bajada-inicial/s11'),('uniforme','4-uniforme-64x32/s301'),('grande','4-dia-noche-256x128/s281'),('ataque','6-con-ataque-g4/s11')]:
    a=[l.split(';') for l in open(S+'/'+n+'.csv').read().strip().split('\n')]
    b=[l.split(';') for l in gzip.open(R+f+'.csv.gz','rt').read().strip().split('\n')]
    k=(lambda r:(r[1],r[2])) if n in('uniforme','grande') else (lambda r:r[1])
    idx={k(r):r for r in b[1:]}
    comunes=[r for r in a[1:] if k(r) in idx]
    print(n,f,'filas comunes',len(comunes),'distintas',sum(idx[k(r)]!=r for r in comunes),'solo en la repetición (la del último día)',len(a)-1-len(comunes))
try:
    q=lambda f:[l for l in open(f).read().split('\n') if not l.startswith('# {')]
    print('desplazamiento, motor de la tanda frente al actual:','igual' if q(S+'/vida.txt')==q(S+'/vida-tanda.txt') else 'DISTINTO')
except FileNotFoundError as e: print('desplazamiento sin comparar:',e.filename)
