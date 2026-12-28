"""Tabla y veredictos con los criterios de PLAN.md.   python3 analisis.py"""
import glob, json, math, os, statistics as st
from collections import defaultdict
os.chdir(os.path.dirname(os.path.abspath(__file__)))
S = defaultdict(lambda: defaultdict(list)); malas = []
for f in sorted(glob.glob('resultados/*.json')):
    x = json.load(open(f)); n, L, s = os.path.basename(f)[:-5].rsplit('-', 2)
    if x['fin'] != 'completa': malas.append(f"{f}: {x['fin']}"); continue
    G = x['generaciones']; q = [r for r in x['filas'] if r['gen'] > 0.75 * G]; t = [r for r in x['filas'] if 0.5 * G < r['gen'] <= 0.75 * G]
    d = {k: st.mean(r[k] for r in q) for k in q[0]}; d['deriva'] = d['letras'] - st.mean(r['letras'] for r in t); d['demas'] = d['letras'] - d['utiles']
    S[n][int(L[1:])].append(d)
et = lambda v: st.stdev(v) / math.sqrt(len(v)) if len(v) > 1 else float('nan')
me = lambda v: f"{st.mean(v):.1f} ± {et(v):.1f}"
orden = sorted((n for n in S if n[0] == 'c'), key=lambda n: float(n[1:])) + [n for n in ('mu005', 'mu05', 'luz6') if n in S]
print('serie | n | desde 20 | desde 80 | ¿se juntan? | todas | útiles | de más | en dos o más | deriva | fotosíntesis | defensa % | reproducción % | ataque % | N')
R = {}
for n in orden:
    a, b = S[n][20], S[n][80]; todas = a + b; A = [r['letras'] for r in a]; B = [r['letras'] for r in b]; T = [r['letras'] for r in todas]; R[n] = T
    v = '?'
    if len(A) > 1 and len(B) > 1:
        dif = abs(st.mean(A) - st.mean(B)); v = 'sí' if dif < 2 * math.hypot(et(A), et(B)) and dif < 0.15 * st.mean(T) else 'NO'
        v += f' ({dif:.1f})'
    g = lambda k: [r[k] for r in todas]
    print(n, len(T), me(A) if A else '-', me(B) if B else '-', v, me(T), me(g('utiles')), me(g('demas')), me(g('dobles')), me(g('deriva')), me(g('fotosintesis')),
          *(f"{100 * st.mean(g('con_' + k)):.0f}" for k in ('defensa', 'reproduccion', 'ataque')), f"{st.mean(g('N')):.0f}", sep=' | ')
if 'c0.01' in R:
    for n in ('mu005', 'mu05', 'luz6'):
        if n in R:
            d = st.mean(R[n]) - st.mean(R['c0.01']); e = math.hypot(et(R[n]), et(R['c0.01'])); print(f"{n} frente a la base con 0,01: {d:+.1f} letras ({abs(d) / e:.1f} errores típicos)", '→ depende' if abs(d) > 2 * e else '→ no se ve')
print('Sin contar:', malas or 'ninguna')
