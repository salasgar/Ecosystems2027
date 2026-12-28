"""Gráfica gasto por letra → longitud (último cuarto, generaciones 6000 a 8000).   python3 grafica.py
Escribe longitud-segun-gasto.svg. Paleta: las tres primeras de la paleta de referencia de la skill dataviz (validadas con daltonismo)."""
import glob, json, math, os, statistics as st
os.chdir(os.path.dirname(os.path.abspath(__file__)))
S = {}
for f in sorted(glob.glob('resultados/c*.json')):
    x = json.load(open(f))
    if x['fin'] != 'completa': continue
    n, L, s = os.path.basename(f)[:-5].rsplit('-', 2)
    q = [r for r in x['filas'] if r['gen'] > 0.75 * x['generaciones']]
    S.setdefault(float(n[1:]), []).append((int(L[1:]), s, st.mean(r['letras'] for r in q), st.mean(r['utiles'] for r in q)))
G = sorted(S)
et = lambda v: st.stdev(v) / math.sqrt(len(v))
# Ajuste log-log con los gastos en que desde 20 y desde 80 se juntan (0,01 en adelante): es un ajuste, no una ley
P = [(math.log(c), math.log(l)) for c in G if c >= 0.01 for _, _, l, _ in S[c]]
mx = st.mean(a for a, _ in P); my = st.mean(b for _, b in P)
B = sum((a - mx) * (b - my) for a, b in P) / sum((a - mx) ** 2 for a, _ in P); A = math.exp(my - B * mx)

W, H, x0, x1, y0, y1 = 720, 420, 58, 600, 360, 62
X = lambda c: x0 + (x1 - x0) * (math.log2(c / G[0]) + 0.5) / (len(G))
Y = lambda v: y0 - (y0 - y1) * math.log(v / 20) / math.log(600 / 20)
coma = lambda v, d=1: f'{v:.{d}f}'.replace('.', ',')
o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="Longitud del cromosoma según el gasto por letra">',
     '<title>Longitud del cromosoma según el gasto por letra (generaciones 6000 a 8000)</title>', '''<style>
  text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 12px; fill: #1f2328; }
  .suave { fill: #5d646d; } .titulo { font-size: 13px; font-weight: 600; }
  .rejilla { stroke: #dcd8ce; } .eje { stroke: #8f949b; } .zona { fill: #ece9e2; } .media { stroke: #1f2328; fill: none; stroke-width: 2; }
  .ajuste { stroke: #5d646d; stroke-width: 1.5; stroke-dasharray: 5 4; fill: none; } .error { stroke: #1f2328; stroke-width: 1.5; }
  .d20 { fill: #2a78d6; } .d80 { fill: #eb6834; } .util { stroke: #1baf7a; fill: none; stroke-width: 2; } .putil { fill: #1baf7a; }
  .p { stroke: #fcfcfb; stroke-width: 1; } .pm { fill: #1f2328; stroke: #fcfcfb; stroke-width: 2; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e6e3dc; } .suave { fill: #a0a6ae; } .rejilla { stroke: #333941; } .eje { stroke: #6b7179; } .zona { fill: #26282b; }
    .media, .error { stroke: #e6e3dc; } .ajuste { stroke: #a0a6ae; }
    .d20 { fill: #3987e5; } .d80 { fill: #d95926; } .util { stroke: #199e70; } .putil { fill: #199e70; }
    .p { stroke: #1a1a19; } .pm { fill: #e6e3dc; stroke: #1a1a19; }
  }</style>''',
     '<text x="10" y="20" class="titulo">Longitud del cromosoma según lo que cuesta cada letra (media de las generaciones 6000 a 8000)</text>',
     '<text x="10" y="38" class="suave">Seguir vivo cuesta 1 por ciclo. Mortalidad 0,001, luz 12, mutación de longitud 0,02. Escalas logarítmicas.</text>']
zx = (X(0.005) + X(0.01)) / 2
o.append(f'<rect x="{x0}" y="{y1}" width="{zx - x0:.1f}" height="{y0 - y1}" class="zona"/>')
o.append(f'<text x="{x0 + 8}" y="{y0 - 26}" class="suave">Sin óptimo: desde 20 y desde 80</text><text x="{x0 + 8}" y="{y0 - 11}" class="suave">no se juntan y siguen creciendo</text>')
for v in (20, 30, 50, 100, 200, 500):
    o.append(f'<line x1="{x0}" x2="{x1}" y1="{Y(v):.1f}" y2="{Y(v):.1f}" class="rejilla"/><text x="{x0 - 6}" y="{Y(v) + 4:.1f}" text-anchor="end" class="suave">{v}</text>')
o.append(f'<line x1="{x0}" x2="{x1}" y1="{y0}" y2="{y0}" class="eje"/>')
for c in G:
    o.append(f'<text x="{X(c):.1f}" y="{y0 + 18}" text-anchor="middle" class="suave">{coma(c, 5).rstrip("0")}</text>')
o.append(f'<text x="{(x0 + x1) / 2}" y="{y0 + 40}" text-anchor="middle" class="suave">Gasto por letra y por ciclo</text>')
o.append(f'<text x="14" y="{(y0 + y1) / 2}" text-anchor="middle" class="suave" transform="rotate(-90 14 {(y0 + y1) / 2})">Letras</text>')
# ajuste, solo donde se ha hecho
o.append(f'<path class="ajuste" d="M{X(0.01):.1f},{Y(A * 0.01 ** B):.1f} L{X(0.08):.1f},{Y(A * 0.08 ** B):.1f}"/>')
# útiles
ut = [(c, st.mean(u for *_, u in S[c])) for c in G]
o.append('<path class="util" d="' + ' '.join(f'{"M" if i == 0 else "L"}{X(c):.1f},{Y(u):.1f}' for i, (c, u) in enumerate(ut)) + '"/>')
for c, u in ut:
    o.append(f'<path class="putil p" d="M{X(c):.1f},{Y(u) - 5:.1f} l5,5 l-5,5 l-5,-5 z"><title>Gasto {coma(c, 5).rstrip("0")}: {coma(u)} letras útiles</title></path>')
# media de las seis con su error, y cada simulación
md = [(c, st.mean(l for _, _, l, _ in S[c]), et([l for _, _, l, _ in S[c]])) for c in G]
o.append('<path class="media" d="' + ' '.join(f'{"M" if i == 0 else "L"}{X(c):.1f},{Y(m):.1f}' for i, (c, m, _) in enumerate(md)) + '"/>')
for c in G:
    for L, s, l, _ in S[c]:
        dx = -9 if L == 20 else 9
        t = f'<title>Gasto {coma(c, 5).rstrip("0")}, desde {L} letras, semilla {s[1:]}: {coma(l)} letras</title>'
        if L == 20: o.append(f'<circle cx="{X(c) + dx:.1f}" cy="{Y(l):.1f}" r="4" class="d20 p">{t}</circle>')
        else: o.append(f'<rect x="{X(c) + dx - 4:.1f}" y="{Y(l) - 4:.1f}" width="8" height="8" rx="1" class="d80 p">{t}</rect>')
for c, m, e in md:
    o.append(f'<line x1="{X(c):.1f}" x2="{X(c):.1f}" y1="{Y(m - e):.1f}" y2="{Y(m + e):.1f}" class="error"/>'
             f'<circle cx="{X(c):.1f}" cy="{Y(m):.1f}" r="4.5" class="pm"><title>Gasto {coma(c, 5).rstrip("0")}: {coma(m)} ± {coma(e)} letras (las seis)</title></circle>')
# etiquetas directas a la derecha
c = G[-1]
o.append(f'<text x="{X(c) + 16:.1f}" y="{Y(md[-1][1]) - 8:.1f}" class="suave">todas: {coma(md[-1][1], 0)}</text>')
o.append(f'<text x="{X(c) + 16:.1f}" y="{Y(ut[-1][1]) + 16:.1f}" class="suave">útiles: {coma(ut[-1][1], 0)}</text>')
lx = X(0.02) + 30
o.append(f'<text x="{lx:.1f}" y="{Y(A * 0.025 ** B) - 14:.1f}" class="suave">ajuste: {coma(A)} × gasto<tspan dy="-5" font-size="10">{coma(B, 2).replace("-", "−")}</tspan></text>')
# leyenda
ly = 52; lx = 300
o.append(f'<circle cx="{lx}" cy="{ly - 4}" r="4" class="d20"/><text x="{lx + 8}" y="{ly}">desde 20 letras</text>')
o.append(f'<rect x="{lx + 110}" y="{ly - 8}" width="8" height="8" rx="1" class="d80"/><text x="{lx + 122}" y="{ly}">desde 80</text>')
o.append(f'<circle cx="{lx + 196}" cy="{ly - 4}" r="4.5" class="pm"/><text x="{lx + 205}" y="{ly}">media ± error típico</text>')
o.append(f'<path class="putil" d="M{lx + 330},{ly - 9} l5,5 l-5,5 l-5,-5 z"/><text x="{lx + 339}" y="{ly}">útiles</text>')
o.append('</svg>')
open('longitud-segun-gasto.svg', 'w').write('\n'.join(o) + '\n')
print(f'ajuste con {len(P)} simulaciones: letras = {A:.2f} × gasto^{B:.3f}')
