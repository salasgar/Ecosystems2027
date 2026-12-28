"""Cuenta aparte del análisis del experimento 31, sin usar nada de tamano-analisis.mjs.

    python3 experimentos/31-tamano-superficie-volumen/comprobacion.py CRUDOS

Lee los JSON de cada simulación, rehace el tamaño de la segunda mitad y los intervalos de cada
serie y arranque, y los compara con resultados/resumen.csv y resultados/informe.txt.
"""
import csv
import glob
import json
import math
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
T = {6: 2.446912, 7: 2.364624, 11: 2.200985}  # t de Student, 97,5 %, de las tablas
sims = [json.load(open(f)) for f in sorted(glob.glob(f'{sys.argv[1]}/*.json'))]
tabla = {(r['serie'], r['arranque'], int(r['semilla'])): r
         for r in csv.DictReader(open(AQUI / 'resultados/resumen.csv'), delimiter=';')}
print(len(sims), 'simulaciones; extinguidas:', [(d['serie'], d['arranque'], d['semilla']) for d in sims if d['extinta']])

peor, grupos = 0, {}
for d in sims:
    if d['extinta']:
        continue
    v = [m['ln'] for m in d['muestras'] if m['dia'] > d['dias'] / 2]
    ln = sum(v) / len(v)
    peor = max(peor, abs(ln - float(tabla[d['serie'], d['arranque'], d['semilla']]['ln'].replace(',', '.'))))
    grupos.setdefault((d['serie'], d['arranque']), []).append(ln)
print(f'{sum(map(len, grupos.values()))} vivas; mayor diferencia de ln s con resumen.csv: {peor:.1e}')

informe = {f[0]: f for f in (l.split(' | ') for l in open(AQUI / 'resultados/informe.txt')) if len(f) > 5}
distintos = 0
for (serie, arranque), v in sorted(grupos.items()):
    m = sum(v) / len(v)
    e = T[len(v) - 1] * math.sqrt(sum((x - m) ** 2 for x in v) / (len(v) - 1) / len(v))
    mio = '{:.3f} [{:.3f}; {:.3f}]'.format(*map(math.exp, (m, m - e, m + e))).replace('.', ',')
    suyo = informe[serie][3 if arranque == 'p' else 4]
    if mio != suyo:
        distintos += 1
        print('DISTINTO', serie, arranque, mio, '|', suyo)
print(f'{len(grupos)} intervalos, {distintos} distintos de los del informe')
