// Parásitos con un hospedador modelo (experimento 24).
//
// Con el parámetro `parasitos` en «no» (por defecto), nada de este archivo
// interviene, no se gasta ni un número al azar y el motor hace lo mismo que antes.
//
// Un parásito no ocupa casilla: vive dentro de un organismo, su hospedador. Lleva
//   - un MODELO: una cadena de letras como un cromosoma. Solo puede entrar en un
//     organismo cuyo cromosoma se diferencie de su modelo en menos de la fracción
//     `umbralInfeccion` de las letras, comparadas posición a posición;
//   - sus genes: el `robo`, la parte de la energía del hospedador que le quita en
//     cada ciclo (o la cantidad, con `tipoRobo` = «cantidad»), y un testigo del robo,
//     que muta igual y no hace nada;
//   - una reserva, donde junta lo robado.
//
// En cada ciclo, antes de los turnos de los organismos (`vivirParasitos`), cada
// parásito roba. Si su reserva llega a `energiaCriaParasito`, gasta esa energía en
// una cría: el modelo y los genes con sus mutaciones. La cría intenta entrar en un
// organismo del cuadrado de radio `radioContagio` que tenga sitio y encaje con SU
// modelo; si hay varios, en uno al azar; si no hay ninguno, se pierde y la energía
// se ha gastado igual. La que entra no hace nada hasta el ciclo siguiente, como las
// crías de los organismos. El parásito muere con su hospedador. Las crías del
// hospedador nacen sin parásitos (salvo con `transmisionVertical` mayor que 0).
//
// Los primeros aparecen al empezar el año `anioParasitos`, o cuando acabe la fase
// de arranque si es más tarde: `parasitosIniciales` hospedadores al azar reciben
// uno, con el cromosoma de ese mismo hospedador de modelo.
//
// Todo el estado va en `mundo.parasitos` (null si está apagado). El organismo i
// tiene `hay[i]` parásitos, en los sitios i·M … i·M + hay[i] − 1 (M = parasitosPorHospedador).
// Enganches: ciclo.js (una llamada por ciclo, el nacimiento, los muertos y la
// compactación), mundo.js (crear, colocar, comprobar) y serializar.js.

import { entero32, uniforme } from './azar.js';
import { mutarCromosoma } from './cromosoma.js';

const DOS32 = 4294967296;
/** El robo no baja de aquí (muta multiplicándose: nunca llegaría a 0). */
export const ROBO_MINIMO = 1e-7;

/** El valor más alto que puede tener el robo: toda la energía, o sin tope si es una cantidad. */
export function roboMaximo(p) {
  return p.tipoRobo === 'cantidad' ? 1e6 : 1;
}

/** Reserva el sitio de los parásitos. Se llama al crear el mundo, solo con `parasitos` = «si». */
export function prepararParasitos(mundo) {
  const M = mundo.p.parasitosPorHospedador;
  const L = mundo.largoCromosoma;
  const sitios = mundo.capacidad * M;
  mundo.parasitos = {
    M, L,
    vivos: 0,                                 // cuántos parásitos hay
    sembrados: false,                         // si ya han aparecido los primeros
    hay: new Uint8Array(mundo.capacidad),     // parásitos de cada organismo
    generacion: new Int32Array(mundo.capacidad), // de cada organismo: nacimientos desde su organismo sembrado
    modelo: new Uint8Array(sitios * L),
    letrasModelo: new Int32Array(sitios),     // letras del modelo (distintas de L solo si la longitud cambia)
    reserva: new Float64Array(sitios),
    robo: new Float64Array(sitios),
    testigoRobo: new Float64Array(sitios),
    generacionPar: new Int32Array(sitios),    // nacimientos desde su parásito sembrado
    marca: new Int32Array(sitios),            // etiqueta que heredan las crías; solo para las herramientas
    llegada: new Float64Array(sitios),        // ciclo en que entró: en ese ciclo no hace nada
    nuevo: new Uint8Array(L),                 // modelo de la cría que está buscando hospedador
    vecinos: new Int32Array((2 * mundo.p.radioContagio + 1) ** 2),
  };
}

/** Si el modelo (n letras de `modelo` desde `desde`) se diferencia del cromosoma del organismo `h` en menos del umbral. */
function encaja(mundo, modelo, desde, n, h) {
  const L = mundo.largoCromosoma;
  const crom = mundo.cromosoma;
  const base = h * L;
  const otro = mundo.letras[h];
  const largo = n > otro ? n : otro;
  const comun = n > otro ? otro : n;
  // Encaja si distintas / largo < umbral: se para en cuanto se llega.
  const tope = mundo.p.umbralInfeccion * largo;
  let distintas = largo - comun; // las letras que le sobran al más largo no tienen con quién compararse
  if (distintas >= tope) return false;
  for (let k = 0; k < comun; k++) {
    if (modelo[desde + k] !== crom[base + k] && ++distintas >= tope) return false;
  }
  return true;
}

/** Fracción de letras distintas entre el modelo del parásito del sitio `s` y el cromosoma del organismo `h`. */
export function distanciaAlModelo(mundo, s, h) {
  const { modelo, letrasModelo, L } = mundo.parasitos;
  const n = letrasModelo[s];
  const otro = mundo.letras[h];
  const comun = Math.min(n, otro);
  const largo = Math.max(n, otro);
  let distintas = largo - comun;
  for (let k = 0; k < comun; k++) if (modelo[s * L + k] !== mundo.cromosoma[h * L + k]) distintas++;
  return distintas / largo;
}

/** Si el parásito del sitio `s` podría entrar en el organismo `h` por su parecido (sin mirar si tiene sitio). */
export function podriaInfectar(mundo, s, h) {
  const { modelo, letrasModelo, L } = mundo.parasitos;
  return encaja(mundo, modelo, s * L, letrasModelo[s], h);
}

/**
 * Mete un parásito en el organismo `h` (que tiene que tener sitio). `datos`:
 * { modelo (texto o array; sin él, el cromosoma de `h`), robo, testigoRobo, reserva }.
 * Devuelve su sitio, o −1 si no cabe. Para la siembra, los tests y las herramientas.
 */
export function infectar(mundo, h, datos) {
  const par = mundo.parasitos;
  const { M, L } = par;
  if (par.hay[h] >= M) return -1;
  const s = h * M + par.hay[h]++;
  if (datos.modelo === undefined) {
    par.modelo.set(mundo.cromosoma.subarray(h * L, h * L + mundo.letras[h]), s * L);
    par.letrasModelo[s] = mundo.letras[h];
  } else {
    const n = datos.modelo.length;
    for (let k = 0; k < n; k++) par.modelo[s * L + k] = Number(datos.modelo[k]);
    par.letrasModelo[s] = n;
  }
  par.reserva[s] = datos.reserva ?? 0;
  par.robo[s] = datos.robo;
  par.testigoRobo[s] = datos.testigoRobo ?? datos.robo;
  par.generacionPar[s] = 0;
  par.llegada[s] = -1;
  par.marca[s] = -1;
  par.vivos++;
  mundo.cont.energiaParasitosSembrados += par.reserva[s];
  return s;
}

/**
 * Los primeros parásitos: `parasitosIniciales` organismos al azar (o todos, si hay
 * menos) reciben uno, con su propio cromosoma de modelo y el robo sorteado en su
 * rango, uniforme en escala logarítmica. Devuelve cuántos.
 */
export function sembrarParasitos(mundo, N = mundo.N) {
  const p = mundo.p;
  const par = mundo.parasitos;
  const s = mundo.azar;
  const a = Math.log(p.roboInicialMin);
  const b = Math.log(p.roboInicialMax);
  // Los N organismos, barajados hasta donde haga falta.
  const orden = Int32Array.from({ length: N }, (_, i) => i);
  const cuantos = Math.min(p.parasitosIniciales, N);
  for (let k = 0; k < cuantos; k++) {
    const q = k + Math.floor(uniforme(s) * (N - k));
    const h = orden[q];
    orden[q] = orden[k];
    orden[k] = h;
    infectar(mundo, h, { robo: Math.exp(a + (b - a) * uniforme(s)), testigoRobo: Math.exp(a + (b - a) * uniforme(s)) });
  }
  par.sembrados = true;
  mundo.cont.parasitosSembrados += cuantos;
  return cuantos;
}

/** El robo de la cría: el del padre multiplicado por exp(σ·normal), sin salirse de su rango. */
function mutarRobo(v, z, p) {
  const nuevo = v * Math.exp(p.sigmaRobo * z);
  const maximo = roboMaximo(p);
  return nuevo > maximo ? maximo : nuevo < ROBO_MINIMO ? ROBO_MINIMO : nuevo;
}

/** Copia el modelo del sitio `s` a `par.nuevo` con sus mutaciones. */
function modeloDeCria(mundo, s, est) {
  const par = mundo.parasitos;
  const n = par.letrasModelo[s];
  const base = s * par.L;
  for (let k = 0; k < n; k++) par.nuevo[k] = par.modelo[base + k];
  mutarCromosoma(par.nuevo, 0, n, mundo.p.mutacionModelo, est);
}

/** Pone en el organismo `h` a la cría del parásito del sitio `s`, con el modelo que hay en `par.nuevo`. */
function entrar(mundo, s, h, t, est) {
  const par = mundo.parasitos;
  const p = mundo.p;
  const d = h * par.M + par.hay[h]++;
  const n = par.letrasModelo[s];
  const base = d * par.L;
  for (let k = 0; k < n; k++) par.modelo[base + k] = par.nuevo[k];
  par.letrasModelo[d] = n;
  let z0 = 0;
  let z1 = 0;
  if (p.sigmaRobo > 0) {
    const radio = Math.sqrt(-2 * Math.log((entero32(est) + 1) / (DOS32 + 1)));
    const angulo = 2 * Math.PI * (entero32(est) / DOS32);
    z0 = radio * Math.cos(angulo);
    z1 = radio * Math.sin(angulo);
  }
  par.robo[d] = mutarRobo(par.robo[s], z0, p);
  par.testigoRobo[d] = mutarRobo(par.testigoRobo[s], z1, p);
  par.reserva[d] = 0;
  par.llegada[d] = t;
  par.generacionPar[d] = par.generacionPar[s] + 1;
  par.marca[d] = par.marca[s];
  par.vivos++;
}

/** La cría del parásito del sitio `s`, que vive en `i`, busca hospedador. Devuelve si lo encuentra. */
function contagiar(mundo, s, i, t, est) {
  const par = mundo.parasitos;
  const { n, m, rejilla } = mundo;
  const R = mundo.p.radioContagio;
  const f = mundo.fila[i];
  const c = mundo.col[i];
  const { hay, M, vecinos } = par;
  // Organismos del cuadrado con sitio para un parásito más. Si no hay, no hace falta ni mutar el modelo.
  const f0 = f - R < 0 ? 0 : f - R;
  const f1 = f + R > m - 1 ? m - 1 : f + R;
  const ancho = 2 * R + 1 > n ? n : 2 * R + 1; // si el cuadrado da la vuelta al tablero, cada columna una vez
  let cuantos = 0;
  for (let ff = f0; ff <= f1; ff++) {
    for (let k = 0; k < ancho; k++) {
      let cc = c - R + k;
      while (cc < 0) cc += n;
      while (cc >= n) cc -= n;
      const h = rejilla[ff * n + cc];
      if (h >= 0 && h !== i && hay[h] < M) vecinos[cuantos++] = h;
    }
  }
  if (cuantos === 0) return false;
  modeloDeCria(mundo, s, est);
  let valen = 0;
  for (let k = 0; k < cuantos; k++) {
    if (encaja(mundo, par.nuevo, 0, par.letrasModelo[s], vecinos[k])) vecinos[valen++] = vecinos[k];
  }
  if (valen === 0) return false;
  entrar(mundo, s, valen === 1 ? vecinos[0] : vecinos[Math.floor((entero32(est) / DOS32) * valen)], t, est);
  return true;
}

/**
 * Un ciclo de todos los parásitos, antes de los turnos de los N0 organismos: robar
 * y, si llega, criar. Se recorren los organismos desde uno al azar. Sin parásitos
 * vivos ni por sembrar no hace nada ni gasta azar. `est` es el generador del mundo.
 */
export function vivirParasitos(mundo, N0, t) {
  const par = mundo.parasitos;
  const p = mundo.p;
  if (!par.sembrados) {
    if (p.parasitosIniciales === 0 || mundo.arranque.activo || t < p.anioParasitos * p.diasPorAnio * p.ciclosPorDia) return;
    sembrarParasitos(mundo, N0);
  }
  if (par.vivos === 0) return;
  const est = mundo.azar;
  const { energia } = mundo;
  const { hay, M, reserva, robo, llegada } = par;
  const porCantidad = p.tipoRobo === 'cantidad';
  const precio = p.energiaCriaParasito;
  let cRobado = 0, cCrias = 0, cPerdidas = 0;
  let i = Math.floor((entero32(est) / DOS32) * N0);
  for (let q = 0; q < N0; q++) {
    const cuantos = hay[i];
    for (let k = 0; k < cuantos; k++) {
      const s = i * M + k;
      if (llegada[s] === t) continue; // acaba de entrar: empieza en el ciclo siguiente
      const E = energia[i];
      let botin = porCantidad ? robo[s] : robo[s] * E;
      if (botin > E) botin = E;
      energia[i] = E - botin;
      cRobado += botin;
      reserva[s] += botin;
      if (reserva[s] >= precio) {
        reserva[s] -= precio;
        if (contagiar(mundo, s, i, t, est)) cCrias++;
        else cPerdidas++;
      }
    }
    if (++i === N0) i = 0;
  }
  const cont = mundo.cont;
  cont.robado += cRobado;
  cont.criasParasitos += cCrias;
  cont.criasParasitosPerdidas += cPerdidas;
  cont.gastoCriasParasitos += (cCrias + cPerdidas) * precio;
}

/** Los parásitos mueren con su hospedador: se llama con los muertos del ciclo, antes de compactar. */
export function enterrarParasitos(mundo, muertos, nMuertos) {
  const { hay, M, reserva } = mundo.parasitos;
  for (let q = 0; q < nMuertos; q++) {
    const i = muertos[q];
    const cuantos = hay[i];
    if (cuantos === 0) continue;
    for (let k = 0; k < cuantos; k++) mundo.cont.energiaParasitosMuertos += reserva[i * M + k];
    mundo.cont.muertesParasitos += cuantos;
    mundo.cont.muertesInfectados++;
    mundo.parasitos.vivos -= cuantos;
    hay[i] = 0;
  }
}

/**
 * Nace el organismo `j`, cría de `i`: sin parásitos. Con `transmisionVertical` mayor
 * que 0, cada parásito del progenitor mete en ella, con esa probabilidad y sin gastar
 * energía, una cría suya, si encaja y queda sitio.
 */
export function nacerConParasitos(mundo, i, j, est) {
  const par = mundo.parasitos;
  par.hay[j] = 0;
  par.generacion[j] = par.generacion[i] + 1;
  const prob = mundo.p.transmisionVertical;
  if (!(prob > 0)) return;
  for (let k = 0; k < par.hay[i] && par.hay[j] < par.M; k++) {
    if (entero32(est) >= prob * DOS32) continue;
    const s = i * par.M + k;
    modeloDeCria(mundo, s, est);
    if (!encaja(mundo, par.nuevo, 0, par.letrasModelo[s], j)) continue;
    entrar(mundo, s, j, -1, est); // cuando actúe por primera vez, el ciclo ya será otro
    mundo.cont.criasParasitos++;
  }
}

/** Un organismo recién colocado (sembrado, clonado o puesto a mano) no tiene parásitos. */
export function ponerSinParasitos(mundo, i) {
  mundo.parasitos.hay[i] = 0;
  mundo.parasitos.generacion[i] = 0;
}

const POR_SITIO = ['letrasModelo', 'reserva', 'robo', 'testigoRobo', 'generacionPar', 'marca', 'llegada'];

/** Copia los parásitos del organismo `u` en el hueco `h` (compactación, en ciclo.js). */
export function moverParasitos(mundo, h, u) {
  const par = mundo.parasitos;
  const { M, L } = par;
  par.hay[h] = par.hay[u];
  par.generacion[h] = par.generacion[u];
  for (let k = 0; k < par.hay[u]; k++) {
    const d = h * M + k;
    const s = u * M + k;
    par.modelo.copyWithin(d * L, s * L, s * L + par.letrasModelo[s]);
    par.letrasModelo[d] = par.letrasModelo[s];
    par.reserva[d] = par.reserva[s];
    par.robo[d] = par.robo[s];
    par.testigoRobo[d] = par.testigoRobo[s];
    par.generacionPar[d] = par.generacionPar[s];
    par.marca[d] = par.marca[s];
    par.llegada[d] = par.llegada[s];
  }
}

/** Energía que guardan todos los parásitos en su reserva. */
export function energiaDeParasitos(mundo) {
  const { hay, M, reserva } = mundo.parasitos;
  let suma = 0;
  for (let i = 0; i < mundo.N; i++) for (let k = 0; k < hay[i]; k++) suma += reserva[i * M + k];
  return suma;
}

/** Organismos con algún parásito. */
export function infectados(mundo) {
  let cuantos = 0;
  for (let i = 0; i < mundo.N; i++) if (mundo.parasitos.hay[i] > 0) cuantos++;
  return cuantos;
}

/** Los parásitos del organismo `i`, para la ficha de la app: modelo, distancia a su hospedador, robo y reserva. */
export function parasitosDe(mundo, i) {
  const par = mundo.parasitos;
  return Array.from({ length: par.hay[i] }, (_, k) => {
    const s = i * par.M + k;
    return {
      modelo: Array.from(par.modelo.subarray(s * par.L, s * par.L + par.letrasModelo[s])).join(''),
      distancia: distanciaAlModelo(mundo, s, i),
      robo: par.robo[s], testigoRobo: par.testigoRobo[s], reserva: par.reserva[s],
    };
  });
}

/** Fallos de coherencia de los parásitos, para `comprobarInvariantes` (mundo.js). */
export function fallosDeParasitos(mundo) {
  const fallos = [];
  const par = mundo.parasitos;
  const maximo = roboMaximo(mundo.p);
  // Si se ha cambiado el umbral en marcha, los que ya estaban dentro pueden no encajar con el nuevo.
  const mismoUmbral = mundo.historial.cambios.every((c) => !('umbralInfeccion' in c.cambios));
  let total = 0;
  for (let i = 0; i < mundo.N && fallos.length < 20; i++) {
    total += par.hay[i];
    if (par.hay[i] > par.M) fallos.push(`organismo ${i}: ${par.hay[i]} parásitos y caben ${par.M}`);
    for (let k = 0; k < par.hay[i]; k++) {
      const s = i * par.M + k;
      if (!(par.reserva[s] >= 0)) fallos.push(`parásito ${k} del organismo ${i}: reserva ${par.reserva[s]}`);
      if (!(par.robo[s] > 0) || par.robo[s] > maximo) fallos.push(`parásito ${k} del organismo ${i}: robo ${par.robo[s]}`);
      if (!(par.testigoRobo[s] > 0) || par.testigoRobo[s] > maximo) fallos.push(`parásito ${k} del organismo ${i}: testigo ${par.testigoRobo[s]}`);
      if (mismoUmbral && !podriaInfectar(mundo, s, i)) fallos.push(`parásito ${k} del organismo ${i}: no encaja con su hospedador`);
    }
  }
  if (fallos.length === 0 && total !== par.vivos) fallos.push(`hay ${total} parásitos y la cuenta dice ${par.vivos}`);
  return fallos;
}

/** Estado de los parásitos para guardarlo con la simulación (serializar.js). */
export function estadoDeParasitos(mundo) {
  const par = mundo.parasitos;
  const sitios = mundo.N * par.M;
  const e = {
    vivos: par.vivos, sembrados: par.sembrados,
    hay: par.hay.slice(0, mundo.N), generacion: par.generacion.slice(0, mundo.N), modelo: par.modelo.slice(0, sitios * par.L),
  };
  for (const c of POR_SITIO) e[c] = par[c].slice(0, sitios);
  return e;
}

/** Restaura lo que dio `estadoDeParasitos` en un mundo recién creado con los mismos parámetros. */
export function restaurarParasitos(mundo, e) {
  const par = mundo.parasitos;
  par.vivos = e.vivos;
  par.sembrados = e.sembrados;
  for (const c of ['hay', 'generacion', 'modelo', ...POR_SITIO]) par[c].set(e[c]);
}
