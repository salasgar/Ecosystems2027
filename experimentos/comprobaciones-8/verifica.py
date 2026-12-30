# Segunda cuenta de las medidas de por-simulacion.csv, que escribe analiza.mjs. Del mismo autor (Claude), pero hecha a partir del texto de
# PLAN.md y sin usar medidas.mjs. Solo las medidas de cada simulación: los intervalos no los calcula.
#
#   python3 experimentos/comprobaciones-8/verifica.py
import csv,math,os,re
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'resultados','')
def n(x):
    try: return float(x.replace(',','.'))
    except: return x if x else math.nan
def lee(p): return [{k:n(v) for k,v in f.items()} for f in csv.DictReader(open(p),delimiter=';')]
P=lee(R+'por-simulacion.csv'); mal=0; cmp=0
def ig(a,b,q):
    global mal,cmp; cmp+=1
    a=math.nan if a in('',None) else a; b=math.nan if b in('',None) else b
    if math.isnan(a) and math.isnan(b): return
    if math.isnan(a) or math.isnan(b) or abs(a-b)>1e-5*max(1,abs(a),abs(b)): mal+=1; print('DISTINTO',q,a,b)
for p in P:
    f=lee(R+f"{p['serie']}-s{int(p['semilla'])}.csv"); q=(p['serie'],p['semilla'],p['desde'])
    v=[x for x in f if p['desde']<x['anio']<=p['hasta'] and x['organismos']>0]
    ex=re.search(r'extinguen después: (\d+)',open(R+f"{p['serie']}-s{int(p['semilla'])}.txt").read()).group(1)!='0'
    # extinción, mirada también en la serie
    corta=f[-1]['anio']<(100 if 'uniforme' not in p['serie'] else 60)-1 if 'sust' in p['serie'] else f[-1]['anio']<39
    assert ex==corta or (ex and f[-1]['organismos']==0) , q
    assert (p['fracasa']=='si')==ex,q
    u,w=v[0],v[-1]; D=lambda c:w[c]-u[c]
    T=D('total_depredacion')+D('total_inanicion')+D('total_azar')
    ig(D('total_depredacion')/T if T else math.nan,p['depredacion'],q+('dep',))
    if 'sust' in p['serie']:
        ig(sum(x['nicho_solo_toxico1']>=.1 and x['nicho_solo_toxico2']>=.1 for x in v)/len(v),p['ambos'],q+('ambos',))
        # la columna exacta contra los tres nichos con nombre
        for x in f:
            for k in '123':
                if x['nicho_'+k]=='NO+NE' and abs(x['fraccion_nicho_'+k]-x['nicho_solo_toxico1'])>1e-3: print('NICHO',q,x['anio'])
                if x['nicho_'+k]=='NO+SO' and abs(x['fraccion_nicho_'+k]-x['nicho_solo_toxico2'])>1e-3: print('NICHO',q,x['anio'])
        def z(c,zz):
            o=sum(x['organismos_'+zz] for x in v)
            return sum(x['organismos_'+zz]*x[f'nivel_{c}_{zz}'] for x in v if x['organismos_'+zz]>0)/o if o else math.nan
        ig((z('toxico1','noreste')-z('toxico1','suroeste')+z('toxico2','suroeste')-z('toxico2','noreste'))/2,p['especializacion'],q+('esp',))
        ig(z('neutra','noreste')-z('neutra','suroeste'),p['neutra'],q+('neutra',))
        for a,b in(('NO','noroeste'),('NE','noreste'),('SO','suroeste'),('SE','sureste')): ig(sum(x['organismos_'+b] for x in v)/len(v)/512,p[a],q+(a,))
        def nic(x):
            t=x['nicho_ninguna']; return (1-t)**2/(1/x['nichos_efectivos']-t*t) if t<1 else math.nan
        m=[nic(x) for x in v]; m=[y for y in m if not math.isnan(y)]
        ig(sum(m)/len(m) if m else math.nan,p['nichosEfectivos'],q+('nichos',))
        assert max(sum(x['organismos_'+b] for b in('noroeste','noreste','suroeste','sureste'))-x['organismos'] for x in f)<1.5,q
    else:
        for a,b in(('suma','suma_niveles'),('defensa','nivel_defensa'),('reproduccion','nivel_reproduccion'),('fotosintesis','nivel_fotosintesis'),('tipos','tipos_efectivos'),('cazadores','cazadores')): ig(sum(x[b] for x in v)/len(v),p[a],q+(a,))
        ig(sum(x['cazadores']>=.1 for x in v)/len(v),p['cazan'],q+('cazan',))
print('comparadas',cmp,'distintas',mal)
