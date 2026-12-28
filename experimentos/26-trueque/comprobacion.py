# Segunda cuenta del experimento 26, escrita desde la ficha y no desde el programa de análisis, para comprobarlo.
# No simula nada. Las cifras tienen que coincidir con las de resultados/informe.txt y resultados/posterior.txt.
#   python3 experimentos/26-trueque/comprobacion.py CARPETA_CRUDOS     (los JSON de crudos.tar.gz)
import json,glob,math,os,sys
from collections import defaultdict
D=os.path.join(sys.argv[1],'')
S=defaultdict(dict)
for f in glob.glob(D+'*.json'):
    j=json.load(open(f)); S[j['serie']][j['semilla']]=j
T={5:2.571,11:2.201}
def ic(v):
    m=sum(v)/len(v); s=math.sqrt(sum((x-m)**2 for x in v)/(len(v)-1)); return m,m-T[len(v)-1]*s/math.sqrt(len(v)),m+T[len(v)-1]*s/math.sqrt(len(v))
def welch(a,b):
    ma,mb=sum(a)/len(a),sum(b)/len(b); va=sum((x-ma)**2 for x in a)/(len(a)-1)/len(a); vb=sum((x-mb)**2 for x in b)/(len(b)-1)/len(b)
    return ma-mb,math.sqrt(va+vb)
def w(j,c,z0,z1,y0=8):
    s=n=0
    for r in j['registros']:
        if r['anio']<y0: continue
        for z in range(z0-1,z1):
            if r['n'][z]: s+=r[c][z]*r['n'][z]; n+=r['n'][z]
    return s/n
def crias(j,a,b):
    R=[r for r in j['registros'] if r['anio']>=8]
    return sum(sum(r['criasEn'][a-1:b]) for r in R)/sum(sum(r['n'][a-1:b]) for r in R)
def pend(j,c):
    R=[r for r in j['registros'] if r['anio']>=4]
    return sum(r[c][z][0] for r in R for z in (0,1))/sum(r[c][z][1] for r in R for z in (0,1))
v=lambda s,f:[f(S[s][k]) for k in sorted(S[s])]
for s in ['c0.4','c0.6','c0.7','c0.8','c0.9','c0','neutro','sin-efecto','desde1-c0.8','desde1-c0.6']:
    print(s,'exc F %.4f [%.4f; %.4f]'%ic(v(s,lambda j:w(j,'disposicion',1,2)-w(j,'testigo',1,2))),'disp F %.4f'%ic(v(s,lambda j:w(j,'disposicion',1,2)))[0],'frente a sin-efecto %.4f ±ee %.4f'%welch(v(s,lambda j:w(j,'disposicion',1,2)),v('sin-efecto',lambda j:w(j,'disposicion',1,2))))
for s in ['huecos','huecos-c0.4','huecos-nada']: print(s,'T exc %.4f [%.4f; %.4f]'%ic(v(s,lambda j:w(j,'disposicion',1,16)-w(j,'testigo',1,16))))
print('vel huecos-ralo %.4f'%welch(v('huecos',lambda j:w(j,'vel',1,16)),v('huecos-ralo',lambda j:w(j,'vel',1,16)))[0])
print('7 %.4f [%.4f; %.4f]'%ic(v('c0.8',lambda j:crias(j,1,2)/crias(j,9,16)-1)))
print('6 pend %.4f [%.4f; %.4f]'%ic(v('c0.8',lambda j:pend(j,'pendiente'))),'se %.4f [%.4f; %.4f]'%ic(v('sin-efecto',lambda j:pend(j,'pendiente'))))
print('10 N', [round(ic(v(s,lambda j:sum(sum(r['n']) for r in j['registros'] if r['anio']>=8)/5))[0],1) for s in ('huecos','huecos-nada')])
for k in (1,5,9):
    j=S['c0.8'][k]; print('semilla',k,round(w(j,'disposicion',1,2),5),round(w(j,'testigo',1,2),5))
print('---- posterior')
f3='%.4f [%.4f; %.4f]'
Y=lambda j:[r for r in j['registros'] if r['anio']>=8]
cd=lambda j,d:crias(j,d,d)/crias(j,9,16)-1
for s in ['c0.8','sin-efecto','c0.9']: print(s,'crias d1/D-1',f3%ic(v(s,lambda j:cd(j,1))),'d2',f3%ic(v(s,lambda j:cd(j,2))))
for s in ['c0.7','c0.8','c0.9','huecos','huecos-quietos','franjas8']:
    print(s,'parte de tratos a dist 1',f3%ic(v(s,lambda j:sum(r['tratosEn'][0] for r in Y(j))/sum(sum(r['tratosEn']) for r in Y(j)))),'dist>2: %.5f'%ic(v(s,lambda j:sum(sum(r['tratosEn'][2:]) for r in Y(j))/sum(sum(r['tratosEn']) for r in Y(j))))[0])
for s in S: 
    print(s,'exceso T',f3%ic(v(s,lambda j:w(j,'disposicion',1,len(j['columnasEn']))-w(j,'testigo',1,len(j['columnasEn'])))),'vel',f3%ic(v(s,lambda j:w(j,'vel',1,len(j['columnasEn'])))),'nac/año',f3%ic(v(s,lambda j:sum(r['nacimientos'] for r in Y(j))/5)),'inan/org %.2f'%ic(v(s,lambda j:sum(r['muertesInanicion'] for r in Y(j))/sum(sum(r['n']) for r in Y(j))))[0])
print('exceso D c0.9',f3%ic(v('c0.9',lambda j:w(j,'disposicion',9,16)-w(j,'testigo',9,16))),'c0.8 D',f3%ic(v('c0.8',lambda j:w(j,'disposicion',9,16)-w(j,'testigo',9,16))))
print('nac/año huecos - nada %.1f ee %.1f'%welch(v('huecos',lambda j:sum(r['nacimientos'] for r in Y(j))/5),v('huecos-nada',lambda j:sum(r['nacimientos'] for r in Y(j))/5)))
print('vel huecos-testigo por semilla',[round(x,2) for x in v('huecos',lambda j:w(j,'vel',1,16)-w(j,'testigoVel',1,16))],'vel sola',[round(x,3) for x in v('huecos',lambda j:w(j,'vel',1,16))])
print('testigoVel por semilla',[round(x,2) for x in v('huecos',lambda j:w(j,'testigoVel',1,16))])
for s in ['c0.7','c0.8','c0.9','sin-efecto','c0','huecos','desde1-c0.8','desde1-c0.6','c0.6','neutro']:
    print(s,'disp F por año',[round(sum((r['disposicion'][0]*r['n'][0]+r['disposicion'][1]*r['n'][1])/(r['n'][0]+r['n'][1]) for j in S[s].values() for r in j['registros'] if r['anio']==y)/12,3) for y in range(1,13)])
print('dif desde1 excesos c0.8: signo por semilla',[round(x,2) for x in v('c0.8',lambda j:w(j,'disposicion',1,2)-w(j,'testigo',1,2))])
print('---- tras la revisión de las conclusiones')
tot=lambda j,c:sum(r[c] for r in Y(j))
for s in ['huecos','huecos-c0.4','c0.8']:
    print(s,'dentro de una zona',f3%ic(v(s,lambda j:1-tot(j,'tratosEntreZonas')/tot(j,'tratos'))),'aporte',f3%ic(v(s,lambda j:4*tot(j,'tratos')/10/tot(j,'nacimientos'))),
          'a pie/trueque',f3%ic(v(s,lambda j:(tot(j,'acarreoAhaciaB')+tot(j,'acarreoBhaciaA'))/(tot(j,'truequeAhaciaB')+tot(j,'truequeBhaciaA')))))
for n,a,b in [('d1',1,1),('d2',2,2),('F',1,2)]:
    m,e=welch(*[v(s,lambda j:crias(j,a,b)/crias(j,9,16)-1) for s in ('c0.8','sin-efecto')]); print('crías',n,'añadido por el trueque %.4f [%.4f; %.4f]'%(m,m-2.201*e,m+2.201*e))
m,e=welch(*[v(s,lambda j:w(j,'disposicion',1,2)-w(j,'testigo',1,2)) for s in ('desde1-c0.8','c0.8')]); print('exceso desde 1 menos desde 0 %.4f [%.4f; %.4f]'%(m,m-2.201*e,m+2.201*e))
