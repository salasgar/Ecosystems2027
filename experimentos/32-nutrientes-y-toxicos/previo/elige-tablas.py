"""Elige las tablas del experimento 32 a partir de previo/detalle-*.txt (costeRuta 0,2).
   python3 experimentos/32-nutrientes-y-toxicos/previo/elige-tablas.py"""
import glob, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
num = lambda s: [float(x.replace(',', '.')) for x in s]
d = {}
for f in glob.glob(os.path.join(AQUI, 'detalle-*.txt')):
    for l in open(f):
        m = re.match(r'tabla (\d+) coste 0.2 ([^:]+): (.*) \| generalista (.*) \| ventaja (\S+)$', l.strip())
        if not m:
            continue
        esp = num(re.findall(r'margen (-?[\d,]+)', m[3]))
        g = re.match(r'\[[^\]]*\] (.*)$', m[4])
        gen = num(g[1].split(' / ')) if g else None
        pierde = [1 - b / a if a > 0 else 0 for a, b in zip(esp, gen)] if gen else None
        d.setdefault(int(m[1]), {})[m[2]] = (esp, pierde)
DOS, NUT = 'las dos cosas', 'nutrientes'
sobra = lambda t: DOS in d[t] and min(d[t][DOS][0]) >= 0.15
# De especialistas: el generalista no existe o pierde el 20 % o más en todas las zonas.
alta = lambda t, k: k in d[t] and (d[t][k][1] is None or min(d[t][k][1]) >= 0.2)
# De contraste: el generalista existe y no pierde ni el 5 % en ninguna.
baja = lambda t, k: k in d[t] and d[t][k][1] is not None and max(d[t][k][1]) < 0.05
print('con 0,15 o más de margen en las cuatro zonas:', sum(map(sobra, d)))
print('de especialistas:', [t for t in sorted(d) if sobra(t) and alta(t, NUT) and alta(t, DOS)])
c = [t for t in sorted(d) if sobra(t) and baja(t, DOS)]
print('de contraste:', len(c), c)
for t in c[:8]:
    print('  ', t, 'margen', d[t][DOS][0], 'pierde el generalista', [round(x, 3) for x in d[t][DOS][1]])
for lim in (0.1, 0.2):
    c = [t for t in sorted(d) if sobra(t) and d[t][DOS][1] is not None and max(d[t][DOS][1]) < lim]
    print(f'con menos del {100*lim:.0f} % en todas:', len(c), c[:12])
