// Lo corriente que es cada código en cada tabla: la cuenta de PLAN.md. No simula nada.
//   node experimentos/comprobaciones-8/codigos.mjs
import { tablaDeCodigo, probabilidadDelCodigo, textoDeLetras, FRECUENCIAS as F, LARGO_CODIGO as K } from '../../js/motor/cromosoma.js';

const MUTACION = 0.005;
const CAPS = ['fotosintesis', 'neutra', 'ataque', 'defensa', 'movilidad', 'reproduccion', 'toxico1', 'toxico2'];
const ordenadas = (v) => [...v].sort().join('');
const sitios = [...Array(K).keys()];
/** Veces que aparece el código por nacimiento, por cada letra al azar: a falta de una letra, y que mute a la buena. */
const porLetraLibre = (s) => sitios.reduce((a, j) => a + sitios.filter((i) => i !== j).reduce((r, i) => r * F[s[i]], 1) * (1 - F[s[j]]) * MUTACION * F[s[j]], 0);
/** Lo mismo, dentro de un gen que se conserva entero: trozos suyos a los que les falta una letra. */
const dentroDe = (gen, s) => {
  let a = 0;
  for (let i = 0; i + K <= gen.length; i++) {
    const faltan = sitios.filter((j) => gen[i + j] !== s[j]);
    if (faltan.length === 1) a += MUTACION * F[s[faltan[0]]];
  }
  return a;
};
const e = (x) => x.toExponential(1).replace('.', ',');
for (let t = 0; t <= 12; t++) {
  const T = tablaDeCodigo(t);
  const foto = T.fotosintesis;
  const distintas = CAPS.filter((c) => ordenadas(T[c].slice(0, K)) !== ordenadas(foto.slice(0, K)) || ordenadas(T[c].slice(K)) !== ordenadas(foto.slice(K)));
  console.log(`tabla ${t}: ${distintas.length ? `con otras letras que la fotosíntesis: ${distintas.join(', ')}` : 'todas con las mismas letras'}`);
  if (t > 2) continue;
  for (const c of CAPS) {
    const s = T[c], p = probabilidadDelCodigo(s);
    console.log(`  ${c.padEnd(13)}${textoDeLetras(s, 0, K)} ${textoDeLetras(s, K)} · p ${e(p)} · lo trae al azar con 34/75/150: ${[34, 75, 150].map((L) => `${(100 * (1 - (1 - p) ** L)).toFixed(1).replace('.', ',')} %`).join(', ')}`
      + ` · aparece por nacimiento, todo al azar, 34/75/150: ${[34, 75, 150].map((L) => e(L * porLetraLibre(s))).join(', ')}`
      + ` · 34 con la fotosíntesis fija: ${e(17 * porLetraLibre(s) + dentroDe(foto, s))}`
      + ` · 150 con fotosíntesis, defensa y reproducción fijas: ${e(99 * porLetraLibre(s) + ['fotosintesis', 'defensa', 'reproduccion'].reduce((a, g) => a + dentroDe(T[g], s), 0))}`);
  }
}
