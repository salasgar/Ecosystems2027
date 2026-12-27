// Experimento 22: análisis hechos DESPUÉS de ver los datos (no deciden ningún criterio)
// y las gráficas de la descripción.
//
//   node herramientas/posterior-crias.mjs
//
// Escribe resultados/posterior.txt, imagenes/reserva.svg e imagenes/variedad.svg.

import { writeFileSync, mkdirSync } from 'node:fs';
import { leerCorridas, CONDICIONES } from './corridas-crias.mjs';

const E = 'experimentos/22-crias-baratas-o-caras';
const corridas = leerCorridas(`${E}/resultados`);
const de = (c) => corridas.filter((r) => r.condicion === c);
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const f = (x, d = 3) => x.toFixed(d).replace('.', ',');
const FRANJAS = ['0-22,5°', '22,5-45°', '45-67,5°', '67,5-90°'];
const muestras = (r, b, filtro) => r.muestras.filter((m) => m.banda === b && filtro(m));
/** Media de una medida en la franja b, equinoccio de otoño, entre los años dados (desde 0). */
const otonio = (r, b, fn, desde = 90, hasta = 120, extra = () => true) =>
  media(muestras(r, b, (m) => m.est === 2 && m.anio >= desde && m.anio < hasta && m.reserva && extra(m)).map(fn));

const t = [];
t.push('Análisis posteriores a ver los datos. 6 semillas por condición.', '');
t.push('1. D (ln reserva del polo − del ecuador, años 91-120) solo del gen, sin restar el testigo.');
t.push('   Con y sin estaciones como dos grupos independientes; permutación exacta (924 repartos).');
const D = (r) => otonio(r, 3, (m) => m.reserva[0]) - otonio(r, 0, (m) => m.reserva[0]);
/** Permutación exacta de dos grupos de 6: «repartos con una diferencia de medias tan grande / 924». */
function permutacion(x, y) {
  const todo = [...x, ...y];
  const obs = Math.abs(media(x) - media(y));
  let n = 0, total = 0;
  for (let mascara = 0; mascara < 4096; mascara++) {
    const g = [], h = [];
    for (let i = 0; i < 12; i++) ((mascara >> i) & 1 ? g : h).push(todo[i]);
    if (g.length !== 6) continue;
    total++;
    if (Math.abs(media(g) - media(h)) >= obs - 1e-12) n++;
  }
  return `${n}/${total}`;
}
for (const [a, b] of [['base', 'sinest'], ['diacorto', 'diacorto-sinest']]) {
  const x = de(a).map(D), y = de(b).map(D);
  t.push(`   ${a}: ${x.map((v) => f(v, 2)).join(' ')}   ${b}: ${y.map((v) => f(v, 2)).join(' ')}   p = ${permutacion(x, y)}`);
}

t.push('', '1b. La misma prueba con D − Dt (la medida que decidía el criterio 1).');
const DmenosDt = (r) => D(r) - (otonio(r, 3, (m) => m.testigoReserva[0]) - otonio(r, 0, (m) => m.testigoReserva[0]));
for (const [a, b] of [['base', 'sinest'], ['diacorto', 'diacorto-sinest']]) {
  t.push(`   ${a} frente a ${b}: p = ${permutacion(de(a).map(DmenosDt), de(b).map(DmenosDt))}`);
}

t.push('', '1c. Fracción de los nacidos en cada estación local (prim., ver., otoño, inv.) que llega a criar, franja del polo.');
for (const c of CONDICIONES) {
  t.push(`   ${c.padEnd(16)} ` + [0, 1, 2, 3].map((e) => {
    const v = de(c).map((r) => r.vidas[3].porEstacion[e]).filter((x) => x.nacidos > 100);
    return v.length ? f(media(v.map((x) => x.crian)), 4) : '—';
  }).join('  '));
}

t.push('', '2. Reserva (unidades) por década, equinoccio de otoño: ¿se había asentado?');
t.push('condición        franja     ' + Array.from({ length: 12 }, (_, d) => String(d * 10 + 1).padStart(5)).join(''));
for (const c of CONDICIONES) {
  for (const b of [0, 3]) {
    t.push(`${c.padEnd(16)} ${FRANJAS[b].padEnd(10)} ` + Array.from({ length: 12 }, (_, d) =>
      Math.exp(media(de(c).map((r) => otonio(r, b, (m) => m.reserva[0], d * 10, d * 10 + 10)))).toFixed(0).padStart(5)).join(''));
  }
}

t.push('', '3. Fracción de los nacidos que llega a criar, por quintil de reserva (reserva:fracción).');
t.push('   Mezcla el efecto del gen con el sitio y la fecha de nacimiento.');
for (const c of CONDICIONES) {
  for (let b = 0; b < 4; b++) {
    t.push(`${c.padEnd(16)} ${FRANJAS[b].padEnd(10)} ` + [0, 1, 2, 3, 4].map((q) =>
      `${f(media(de(c).map((r) => r.vidas[b].quintiles[q].reserva)), 0)}:${f(media(de(c).map((r) => r.vidas[b].quintiles[q].crian)))}`).join('  '));
  }
}

t.push('', '4. Ocupación media por franja y estación local (primavera, verano, otoño, invierno), años 91-120.');
for (const c of CONDICIONES) {
  t.push(`${c.padEnd(16)} ` + [0, 1, 2, 3].map((b) => `${FRANJAS[b]}: ` +
    [0, 1, 2, 3].map((e) => f(media(de(c).flatMap((r) => muestras(r, b, (m) => m.est === e && m.anio >= 90).map((m) => m.ocupacion))), 2)).join(' ')).join(' | '));
}
writeFileSync(`${E}/resultados/posterior.txt`, t.join('\n') + '\n');
console.log(t.join('\n'));

// --- Gráficas -------------------------------------------------------------
const estilo = `<style>
  text { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 12px; fill: #1f2328; }
  .suave { fill: #5d646d; } .titulo { font-size: 13px; font-weight: 600; }
  .rejilla { stroke: #dcd8ce; } .eje { stroke: #8f949b; }
  .linea { fill: none; stroke-width: 2; stroke-linejoin: round; }
  .p0 { stroke: #257de0; } .p1 { stroke: #f47230; } .f0 { fill: #257de0; } .f1 { fill: #f47230; }
  .testigo { stroke: #8f949b; stroke-width: 1.5; stroke-dasharray: 4 3; }
  @media (prefers-color-scheme: dark) {
    text { fill: #e6e3dc; } .suave { fill: #a0a6ae; } .rejilla { stroke: #333941; } .eje { stroke: #6b7179; }
    .p0 { stroke: #338ced; } .p1 { stroke: #e76624; } .f0 { fill: #338ced; } .f1 { fill: #e76624; }
  }</style>`;

/** Dos paneles (noches largas y cortas), valor por franja de latitud, con y sin estaciones. */
function grafica(archivo, titulo, maximo, paso, medida, conTestigo) {
  const ancho = 720, alto = 320, x0 = [44, 404], w = 290, y0 = 270, h = 190;
  const y = (v) => y0 - (h * v) / maximo;
  const x = (p, b) => x0[p] + 25 + (b * (w - 50)) / 3;
  const s = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" role="img" aria-label="${titulo}">`,
    `<title>${titulo}</title>`, estilo, `<text x="10" y="18" class="titulo">${titulo}</text>`,
    '<rect x="10" y="30" width="14" height="3" class="f0"/><text x="28" y="36">con estaciones</text>',
    '<rect x="140" y="30" width="14" height="3" class="f1"/><text x="158" y="36">sin estaciones</text>'];
  if (conTestigo) s.push('<line x1="270" x2="290" y1="32" y2="32" class="testigo"/><text x="296" y="36">gen testigo (con estaciones)</text>');
  [['base', 'sinest', 'Noches de 50 ciclos'], ['diacorto', 'diacorto-sinest', 'Noches de 5 ciclos']].forEach(([con, sin, nombre], p) => {
    s.push(`<text x="${x0[p]}" y="66" class="titulo">${nombre}</text>`);
    for (let v = 0; v <= maximo + 1e-9; v += paso) {
      s.push(`<line x1="${x0[p]}" x2="${x0[p] + w}" y1="${y(v)}" y2="${y(v)}" class="${v === 0 ? 'eje' : 'rejilla'}"/>`,
        `<text x="${x0[p] - 6}" y="${y(v) + 4}" text-anchor="end" class="suave">${String(v).replace('.', ',')}</text>`);
    }
    FRANJAS.forEach((n, b) => s.push(`<text x="${x(p, b)}" y="${y0 + 18}" text-anchor="middle" class="suave">${n}</text>`));
    s.push(`<text x="${x0[p] + w / 2}" y="${y0 + 36}" text-anchor="middle" class="suave">latitud (ecuador → polo)</text>`);
    if (conTestigo) {
      const v = [0, 1, 2, 3].map((b) => medida(de(con), b, 'testigoReserva'));
      s.push(`<polyline class="linea testigo" points="${v.map((q, b) => `${x(p, b)},${y(q)}`).join(' ')}"/>`);
    }
    [sin, con].forEach((c, k) => {
      const clase = k === 1 ? 0 : 1;
      const v = [0, 1, 2, 3].map((b) => medida(de(c), b, 'reserva'));
      s.push(`<polyline class="linea p${clase}" points="${v.map((q, b) => `${x(p, b)},${y(q)}`).join(' ')}"/>`);
      v.forEach((q, b) => s.push(`<circle cx="${x(p, b)}" cy="${y(q)}" r="4" class="f${clase}"><title>${FRANJAS[b]}: ${f(q, 1)}</title></circle>`));
    });
  });
  s.push('</svg>');
  writeFileSync(`${E}/imagenes/${archivo}`, s.join('\n') + '\n');
}

mkdirSync(`${E}/imagenes`, { recursive: true });
grafica('reserva.svg', 'Reserva que se da a cada cría (años 91-120, equinoccio de otoño)', 140, 20,
  (rs, b, gen) => Math.exp(media(rs.map((r) => otonio(r, b, (m) => m[gen][0])))), true);
grafica('variedad.svg', 'Linajes distintos en 100 organismos, nueve años después de marcarlos', 60, 10,
  (rs, b) => media(rs.map((r) => otonio(r, b, (m) => m.marcas100, 90, 120, (m) => m.anio % 10 === 9))), false);
