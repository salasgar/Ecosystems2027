// Grupos de organismos según su reparto entre recursos (experimento 29). Sin tipos fijados de
// antemano: un grupo es un montón de organismos parecidos, separado de los demás por un hueco.
//
//   - La distancia entre dos repartos es la parte de la unidad que habría que cambiar de sitio
//     para pasar de uno a otro: ½ · Σ |a_k − b_k|. Va de 0 (iguales) a 1 (no comparten nada).
//   - Un organismo está en zona densa si a distancia `hueco` o menos hay al menos la parte
//     `nucleo` de la población (él incluido).
//   - Dos organismos en zona densa son del mismo grupo si hay entre ellos una cadena de
//     organismos en zona densa con pasos de `hueco` como mucho.
//   - Los demás van con el organismo en zona densa más cercano si está a `hueco` o menos, y si
//     no, quedan sueltos (−1).
// Así, unos pocos mutantes a medio camino no juntan dos grupos.

export const HUECO = 0.1;
export const NUCLEO = 0.02;

/** ½ · Σ |a − b| entre el reparto que empieza en `i` de `v` y el que empieza en `j` de `w`. */
export function distancia(v, i, w, j, K) {
  let s = 0;
  for (let k = 0; k < K; k++) s += Math.abs(v[i + k] - w[j + k]);
  return s / 2;
}

/**
 * Grupos de los N repartos de K cifras guardados seguidos en `v`. Devuelve { de, lista }: `de[i]`
 * es el grupo de cada uno (−1 si va suelto) y `lista`, los grupos de mayor a menor, cada uno con
 * `n` y su reparto medio `centro`.
 */
export function buscarGrupos(v, N, K, hueco = HUECO, nucleo = NUCLEO) {
  const de = new Int16Array(N).fill(-1);
  if (N === 0) return { de, lista: [] };
  const vecinos = new Int32Array(N).fill(1);
  const h = hueco + 1e-12;
  const cerca = (i, j) => distancia(v, i * K, v, j * K, K) <= h;
  for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) if (cerca(i, j)) { vecinos[i]++; vecinos[j]++; }
  const minimo = Math.max(2, nucleo * N);
  const padre = Int32Array.from({ length: N }, (_, i) => i);
  const raiz = (i) => { while (padre[i] !== i) { padre[i] = padre[padre[i]]; i = padre[i]; } return i; };
  const densos = [];
  for (let i = 0; i < N; i++) if (vecinos[i] >= minimo) densos.push(i);
  for (let a = 0; a < densos.length; a++) {
    for (let b = 0; b < a; b++) {
      const ra = raiz(densos[a]);
      const rb = raiz(densos[b]);
      if (ra !== rb && cerca(densos[a], densos[b])) padre[ra] = rb;
    }
  }
  const suyo = new Int32Array(N).fill(-1);
  for (const i of densos) suyo[i] = raiz(i);
  for (let i = 0; i < N; i++) {
    if (vecinos[i] >= minimo) continue;
    let mejor = h;
    for (const j of densos) {
      const d = distancia(v, i * K, v, j * K, K);
      if (d <= mejor) { mejor = d; suyo[i] = raiz(j); }
    }
  }
  const grupos = new Map();
  for (let i = 0; i < N; i++) {
    if (suyo[i] < 0) continue;
    let g = grupos.get(suyo[i]);
    if (!g) { g = { raiz: suyo[i], n: 0, centro: new Array(K).fill(0) }; grupos.set(suyo[i], g); }
    g.n++;
    for (let k = 0; k < K; k++) g.centro[k] += v[i * K + k];
  }
  const lista = [...grupos.values()].sort((a, b) => b.n - a.n || a.raiz - b.raiz);
  const indice = new Map(lista.map((g, k) => [g.raiz, k]));
  for (let i = 0; i < N; i++) if (suyo[i] >= 0) de[i] = indice.get(suyo[i]);
  return { de, lista: lista.map((g) => ({ n: g.n, centro: g.centro.map((x) => x / g.n) })) };
}

/** Para cada uno de los N repartos, el centro más cercano de `centros`. */
export function masCercano(v, N, K, centros) {
  return Int16Array.from({ length: N }, (_, i) => {
    let mejor = 0;
    for (let g = 1; g < centros.length; g++) {
      if (distancia(v, i * K, centros[g], 0, K) < distancia(v, i * K, centros[mejor], 0, K)) mejor = g;
    }
    return mejor;
  });
}

/**
 * Sigue cada grupo de una muestra a la siguiente. `muestras`: lista de listas de grupos
 * ({ parte, centro }). Un grupo es el mismo si su centro no se ha movido más de `salto` y es el
 * más cercano (en los dos sentidos). Solo cuentan los grupos con al menos la parte `corte`.
 * Devuelve cuántas muestras seguidas ha durado cada uno: [{ desde, hasta, centro }].
 */
export function seguirGrupos(muestras, corte, salto = 0.2) {
  const cerrados = [];
  let abiertos = [];
  muestras.forEach((grupos, s) => {
    const ahora = grupos.filter((g) => g.parte >= corte);
    const cual = (de, lista) => {
      let mejor = -1;
      lista.forEach((g, k) => { if (mejor < 0 || distancia(de.centro, 0, g.centro, 0, de.centro.length) < distancia(de.centro, 0, lista[mejor].centro, 0, de.centro.length)) mejor = k; });
      return mejor;
    };
    const siguen = [];
    ahora.forEach((g, k) => {
      const a = cual(g, abiertos);
      if (a >= 0 && cual(abiertos[a], ahora) === k && distancia(g.centro, 0, abiertos[a].centro, 0, g.centro.length) <= salto) {
        siguen.push({ ...abiertos[a], hasta: s, centro: g.centro });
        abiertos[a].sigue = true;
      } else siguen.push({ desde: s, hasta: s, centro: g.centro });
    });
    for (const a of abiertos) if (!a.sigue) cerrados.push(a);
    abiertos = siguen;
  });
  return [...cerrados, ...abiertos].map(({ desde, hasta, centro }) => ({ desde, hasta, centro }));
}
