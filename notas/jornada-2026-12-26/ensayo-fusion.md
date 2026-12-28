# Ensayo general de la fusión (2026-12-26, noche)

Todo está fusionado y probado en la rama local `ensayo-fusion` (worktree `.claude/worktrees/ensayo-fusion`), sin subir y
sin tocar `main`. **No es para fusionarla tal cual**: hay experimentos sin acabar. Sirve de chuleta: cualquier archivo ya
resuelto se mira con `git show ensayo-fusion:RUTA`, y cada fusión es un commit («Ensayo de fusión: RAMA»).

## Estado

- Entran las 14 ramas de experimento (18, 20 a 31 y la réplica del 8) y las 7 del dueño (arreglo-clonar-vivos,
  correcciones-auditoria, enlaces-url, tests-herramientas y las tres de comprobaciones), sobre `origin/main` = `6a4b3d4`.
- Versiones ensayadas: 18 `3afbe0f`, 20 `830caaa`, 21 `4cc471a`, 22 `d789019`, 23 `d054aec`, 24 `c251da3`, 25 `cc53348`,
  26 `3195efd`, 27 `68282e3`, 28 `c17ef0f`, 29 `3e9d67b`, 30 `4b74564`, 31 `606f7bf`, réplica `010efb0`, clonar-vivos `cf463e5`,
  correcciones `3b1e7f9`, enlaces `e514bd9`, tests-herramientas `8b1a7ef`, comprobaciones `a896013`, `95e713c`, `09d32fc`.
- `npm test` entero: **955 de 955 en verde** en el último commit, `6884ee3` (con las 21 ramas y los arreglos de abajo). Tras cada fusión de experimento se pasaron, además, los de su mecanismo.
- **Apagado = igual que main:** 10 fichas anteriores × 3 semillas frente a `bc78870`, 0 campos distintos en las 30 (la semilla 9, en el
  último commit).
- **Con los cinco genes nuevos encendidos hay una diferencia con main, y es a propósito:** `testigoDistCria`, un testigo sin efecto. Antes de
  juntar arreglo-clonar-vivos, 7 de 7 comparaciones eran iguales; esa rama hace que los clones copien el testigo de distancia de su original, y
  desde ahí ese campo cambia en las 3 fichas probadas (8, 8 con capacidades y 19). Lo demás es igual, también los nacimientos y el azar.
- **Encendido = igual que en su rama:** 18 configuraciones de los 12 experimentos con motor (18 y 21 a 31), con las semillas 7 y 9
  (la 9, en el último commit), frente a la fusión con los arreglos de abajo: 36 de 36 sin diferencias, y guardar y cargar a mitad da lo mismo.
- Son simulaciones cortas (32×16, de 0,4 a 0,6 años).

## Qué tiene que cambiar cada agente

| Rama | Qué | Cuándo |
|---|---|---|
| 18 | Parche de los cinco genes leídos (G1) y sus reglas del panel (G4) | al fusionar |
| 23 | Secuencia del sexo (G2), ambiente (G3) y reglas del panel (G4). Borrar antes `herramientas/huellas.mjs`, que está sin seguimiento | al fusionar |
| 28 | Renombrar `luzDe` a `luzGanada` (G5) y copiar `carronero` en los clones (M1) | cuando acaben sus tandas |
| 21 | Reglas del panel (G4) | al fusionar |
| 31, 25 | Dos exclusiones en `validar` (M2) | al fusionar |
| 24 a 31 | Una línea en `visibles.js` (G4) | al fusionar |
| enlaces-url | Conflicto en `app.js` y un test (M3) | al fusionar |

**No juntar main en un worktree con tandas en cola:** los `lanza.sh` corren con el código vivo de la carpeta (el 18 es la excepción, copia el código a `/tmp`).

## Choques semánticos, por gravedad

### G1. 18 × main: los cinco genes nuevos no siguen la regla de copias (git no avisa)

`1c9abad` lee del cromosoma almacén, umbral, dote, distancia y longevidad con `nivelDe`; con `copiasGen = suma` sus copias no se
suman. **Los dos cambios van juntos.** Comprobado: solo con `nivelLeido`, dos copias dan un umbral de −138,6 y un riesgo de −0,67.
`fallosDeCromosoma` no lo detecta. El test falla sin el parche, y también con solo una de las dos mitades.

Se aplica con `patch -p1` después de juntar main en el 18 (probado sobre esa fusión; `git apply` puede protestar por el contexto):

```diff
diff --git a/js/motor/cromosoma.js b/js/motor/cromosoma.js
index 17d7452..f2ac60c 100644
--- a/js/motor/cromosoma.js
+++ b/js/motor/cromosoma.js
@@ -533,9 +533,14 @@ export function nivelSumado(letras, desde, L, secuencia, tope = NIVEL_MAXIMO) {
 
 // Capacidades cuyo nivel no pasa de 14 aunque las copias se sumen: la fotosíntesis es
 // la parte de la luz que se aprovecha, la reproducción, una probabilidad, y las de las
-// sustancias, la parte del tóxico que se resiste o del nutriente que se absorbe. La que no
-// hace nada va igual que la fotosíntesis, para que siga siendo su vara de medir.
-const CON_TOPE = new Set(['fotosintesis', 'neutra', 'reproduccion', 'toxico1', 'toxico2', 'nutriente1', 'nutriente2']);
+// sustancias, la parte del tóxico que se resiste o del nutriente que se absorbe. Las cinco de
+// GENES_LEIDOS van de un valor a otro: más allá del nivel 14, el riesgo de morir o el umbral
+// acabarían siendo negativos. La que no hace nada va igual que la fotosíntesis, para que
+// siga siendo su vara de medir.
+const CON_TOPE = new Set([
+  'fotosintesis', 'neutra', 'reproduccion', 'toxico1', 'toxico2', 'nutriente1', 'nutriente2',
+  'almacen', 'umbral', 'reserva', 'distancia', 'longevidad',
+]);
 
 /** Nivel de la capacidad `nombre` del organismo `i`, leído de su cromosoma con la regla de copias del mundo. */
 function nivelLeido(mundo, i, nombre) {
@@ -671,7 +676,7 @@ export function prepararCromosomas(mundo) {
 
 /** Valor que da un gen leído del cromosoma (uno de `mundo.genesLeidos`) al organismo `i`. */
 function valorDeGen(mundo, i, gen) {
-  const nivel = nivelDe(mundo.cromosoma, i * mundo.largoCromosoma, mundo.letras[i], gen.secuencia);
+  const nivel = nivelLeido(mundo, i, gen.nombre);
   return gen.sin + (gen.salto * nivel) / NIVEL_MAXIMO;
 }
 
@@ -682,7 +687,7 @@ function valorDeGen(mundo, i, gen) {
  */
 export function cifraDeGen(mundo, i, gen) {
   if (gen.salto !== 0) return (100 * (gen.valores[i] - gen.sin)) / gen.salto;
-  return CIFRA_POR_NIVEL * nivelDe(mundo.cromosoma, i * mundo.largoCromosoma, mundo.letras[i], gen.secuencia);
+  return CIFRA_POR_NIVEL * nivelLeido(mundo, i, gen.nombre);
 }
 
 /** Lee del cromosoma del organismo `i` el ataque y la defensa de los tipos desde el número `desde` (0 es el primero). */
@@ -1096,7 +1101,7 @@ export function nivelesDe(mundo, i) {
   }
   if (mundo.probSexo !== null) niveles.sexo = mundo.probSexo[i] * NIVEL_MAXIMO;
   for (const gen of mundo.genesLeidos) {
-    niveles[gen.nombre] = nivelDe(mundo.cromosoma, i * mundo.largoCromosoma, mundo.letras[i], gen.secuencia);
+    niveles[gen.nombre] = nivelLeido(mundo, i, gen.nombre);
   }
   return niveles;
 }
diff --git a/tests/cromosoma-copias.test.js b/tests/cromosoma-copias.test.js
index 47353c8..4aeccb8 100644
--- a/tests/cromosoma-copias.test.js
+++ b/tests/cromosoma-copias.test.js
@@ -11,7 +11,7 @@ import { avanzar } from '../js/motor/ciclo.js';
 import { guardarSimulacion, cargarSimulacion } from '../js/motor/serializar.js';
 import { DEFINICIONES, porDefecto } from '../js/motor/parametros.js';
 import { cromosomasDePartida } from '../herramientas/callejones.mjs';
-import { colocar } from './ayudas.js';
+import { colocar, genes } from './ayudas.js';
 
 const BASE = JSON.parse(readFileSync(new URL('../experimentos/18-callejones/parametros.json', import.meta.url))).parametros;
 const TABLA = tablaDeCodigo(0);
@@ -145,3 +145,42 @@ test('cromosomas de partida: mismos niveles, el gen pegado a la distancia pedida
     }
   }
 });
+
+// Genes que se leen del cromosoma con su propia opción (almacenamiento, umbral, dote,
+// distancia y longevidad): también siguen la regla de copias, y también se paran en el nivel 14.
+const LEIDOS = {
+  almacen: ['almacenCromosoma', 'cap'], umbral: ['umbralCromosoma', 'umbral'], reserva: ['reservaCromosoma', 'reserva'],
+  distancia: ['distanciaCromosoma', 'distCria'], longevidad: ['longevidadCromosoma', 'riesgo'],
+};
+for (const [gen, [opcion, campo]] of Object.entries(LEIDOS)) {
+  test(`${gen} leído del cromosoma: sus copias también se suman, y su valor no pasa del que da el nivel 14`, () => {
+    const s = textoDeLetras(TABLA[gen]);
+    // Relleno que no está en el código: no hace copias por su cuenta.
+    const relleno = s.slice(0, 4).includes('4') ? '3' : '4';
+    const v = (...cuantas) => {
+      const letras = Array(150).fill(relleno);
+      cuantas.forEach((n, k) => { for (let q = 0; q < n; q++) letras[10 + 50 * k + q] = s[q]; });
+      return letrasDeTexto(letras.join(''));
+    };
+    const valor = (copiasGen, letras) => {
+      const m = crearMundo({ ...BASE, longitudCromosoma: 150, copiasGen, [opcion]: 'si' }, 1);
+      const i = colocar(m, 5, 5, genes({ cromosoma: letras }), 50);
+      assert.deepEqual(comprobarInvariantes(m), []);
+      return m[campo][i];
+    };
+    const una = v(9), dos = v(9, 9), muchas = v(16, 16);
+    const niveles = copiasDe(dos, 0, 150, TABLA[gen]).map((c) => c.nivel);
+    assert.equal(niveles.length, 2);
+    assert.ok(niveles[0] + niveles[1] <= 14);
+    assert.ok(copiasDe(muchas, 0, 150, TABLA[gen]).reduce((x, c) => x + c.nivel, 0) > 14);
+    const nada = valor('mejor', v()), tope = valor('mejor', v(17));
+    // En línea recta del valor sin el código al del nivel 14.
+    const recta = (nivel) => nada + ((tope - nada) * nivel) / 14;
+    const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
+    assert.notEqual(nada, tope);
+    cerca(valor('suma', una), recta(niveles[0]));
+    cerca(valor('mejor', dos), recta(Math.max(...niveles)));
+    cerca(valor('suma', dos), recta(niveles[0] + niveles[1]));
+    cerca(valor('suma', muchas), tope);
+  });
+}
```

Leve, del mismo origen: `letrasUtiles` y el nuevo `js/motor/genoma.js` (ADN basura) solo cuentan la mejor copia. Con
`copiasGen = suma`, las otras copias que sí suman salen como basura. No está arreglado; basta con decirlo en la ficha del 18.

### G2. 23 × main: cambia la secuencia del gen del sexo

`secuenciaDelSexo` busca una secuencia que no se estorbe con ninguna de la tabla, y la tabla tiene ahora cinco más. Con la tabla 0 pasa
de `21040013310121002` a `41200001113122300`, que además se estorba con `ataque2`: **las corridas con `sexo = gen` no se podrían repetir**, y
falla un test. Arreglo: no contar esas cinco. La secuencia vuelve a ser la de la rama; solo se estorba con `umbral`, así que
conviene no encender a la vez `sexo = gen` y `umbralCromosoma`.

En `js/motor/sexo.js`, importar `GENES_LEIDOS` de `./cromosoma.js` y cambiar `const todas = Object.values(tabla);` por:

```js
  // Las cinco de GENES_LEIDOS no cuentan: no quedan códigos libres para esquivarlas a todas, y
  // así la secuencia es la misma que antes de que existieran.
  const nuevas = new Set(GENES_LEIDOS.map((g) => g.nombre));
  const todas = Object.keys(tabla).filter((nombre) => !nuevas.has(nombre)).map((nombre) => tabla[nombre]);
```

En `tests/cromosoma-sexo.test.js`, saltarse esas cinco en el bucle y fijar la secuencia con un `assert.equal`.

### G3. 23 × main: al cambiar el ambiente, la capacidad cambia y lo demás no

Con `aniosAmbiente` y `almacenCromosoma`, al bajar la capacidad quedaba energía por encima de ella y el gasto fijo antiguo (en 93 a 311
organismos de cada prueba). Necesita también G1: sin `nivelLeido`, esos genes ni se enteran del cambio. Al final de `ambienteAlDia`
(`js/motor/ambiente.js`, con `import { derivar } from './mundo.js';`):

```js
  if (mundo.genesLeidos.length === 0) return;
  for (let i = 0; i < mundo.N; i++) {
    const antes = mundo.energia[i];
    mundo.energia[i] = Math.min(antes, mundo.cap[i]);
    mundo.cont.recorteCria += antes - mundo.energia[i];
    derivar(mundo, i);
  }
```

### G4. Todas × main: el panel nuevo no conoce los parámetros nuevos

`js/ui/visibles.js` esconde lo que no hace nada, pero lo que no tiene regla se ve siempre: en cada experimento saldrían unos cien
parámetros de más. Con el 18, el 21 y el 23 además falla `tests/visibles.test.js`. Las reglas están hechas en `ensayo-fusion`
(commit `578f230`) y comprobadas: con cada mecanismo encendido, cambiar cualquiera de los escondidos no cambia la simulación.

- En `REGLAS`, junto a `repartoSustancias`: `copiasGen: conCromosoma` (18); `inicioToxicos` y `aniosSubidaToxicos: (p) => conCromosoma(p) && p.toxicos > 0`
  (21); `sexo`, `aniosAmbiente: conCromosoma`, `parejaSexo: (p) => conCromosoma(p) && p.sexo === 'gen'`, `radioPareja`, `costeSexo`,
  `mezclaSexo: conSexo`, `letrasAmbiente: (p) => conCromosoma(p) && p.aniosAmbiente > 0` (23), con
  `export const conSexo = (p) => conCromosoma(p) && p.sexo !== 'no';`.
- Del 24 al 31, una línea por experimento. La primera que entre pone el bloque, detrás de `if (d.grupo === 'cadena')…`:

```js
// Por grupo, su interruptor (que se ve siempre) y cuándo está encendido.
const MECANISMOS = {
  parasitos: ['parasitos', (p) => p.parasitos === 'si'],   // experimento 24
  uniones: ['uniones', (p) => p.uniones === 'si'],         // experimento 25
  trueque: ['trueque', (p) => p.trueque === 'si'],         // experimento 26
  luz: ['zonasLuz', (p) => p.zonasLuz === 'si'],           // experimento 27
  carrona: ['carrona', (p) => p.carrona === 'si'],         // experimento 28
  recursos: ['recursos', (p) => p.recursos > 0],           // experimento 29
  suelo: ['suelo', (p) => p.suelo === 'si'],               // experimento 30
  cuerpo: ['tamano', (p) => p.tamano === 'si'],            // experimento 31
};
for (const d of DEFINICIONES) {
  const [interruptor, encendido] = MECANISMOS[d.grupo] ?? [];
  if (encendido && d.clave !== interruptor) REGLAS[d.clave] ??= encendido;
}
```

### G5. 27 × 28: `luzDe` es dos cosas

En el 27 es la luz que toca en el ciclo (y su centinela); en el 28, la energía acumulada de la luz. En `ciclo.js` salta un `SyntaxError`, pero
en `mundo.js` la clave repetida pasa en silencio. Renombrar en el 28 a `luzGanada`: `carrona.js` (`INGRESOS`), `ciclo.js` (2),
`mundo.js` (`crearMundo` y `organismoEn`), `herramientas/carrona.mjs` y `tests/carrona.test.js`. No hay más nombres repetidos entre ramas.

### M1. 28 × arreglo-clonar-vivos

Los clones no copian `carronero`: esa parte del reparto pasaría a fotosíntesis. Solo ocurre con rutas, capacidades, carroña y clones a la vez.
En `clonarVivos`, antes de `colocar`: `if (mundo.carrona !== null) genes.carronero = mundo.carronero[o];`. Los demás mecanismos copian lo suyo
(24: los clones nacen sin parásitos, a propósito).

### M2. 31 y 25 × main: exclusiones que faltan en `validar`

- **31:** el tamaño fija capacidad, umbral y reserva, y main los puede leer del cromosoma. Con los dos encendidos, guardar y cargar cambia la simulación
  y fallan los invariantes. Arreglo: con el tamaño activo (`tamano = si`, sin cadena trófica ni rutas), poner a `'no'`
  `almacenCromosoma`, `umbralCromosoma` y `reservaCromosoma`.
- **25:** las uniones se apagan con `distanciaHeredable`, pero no con la distancia leída del cromosoma. Añadir a la condición
  `|| (p.cromosoma === 'si' && p.distanciaCromosoma === 'si')`.

### M3. 22 × enlaces-url

La ficha del 22 tiene los mismos parámetros que la del 1 y, por tanto, la misma huella. Falla `tests/enlaces.test.js` («la huella de una ficha…»). No afecta
a los enlaces, que llevan también el número. En el test, comparar con el número de fichas distintas en vez de con `carpetas.length`.

### Leves, solo combinando reglas (sin arreglar)

- 30 con 31, o 30 con `costeLetra`: la partida `gastoCapacidad` sale negativa. El total de energía cuadra. En main ya pasa con rutas y `costeLetra`.
- 25 con 31: la defensa de los unidos no se multiplica por la fuerza del cuerpo.
- 18 con 23: el nivel del sexo usa `nivelDe` y no suma copias. 30 con 31: la captación se multiplica después de coger del suelo.

De dos en dos (15 mecanismos, 105 parejas): sin errores, la energía cuadra y guardar y cargar da lo mismo. No conviven, por diseño: 28 con
cromosoma, 25 con distancia, 27 y 31 con rutas.

## Orden recomendado

1. **Las limpias del dueño, cuando se quiera:** arreglo-clonar-vivos, tests-herramientas y las tres de comprobaciones.
2. **18 y luego correcciones-auditoria.** El 18 trae `nivelLeido`, del que depende el arreglo del 23.
3. **23, y después 21** (chocan entre sí en dos sitios de `ciclo.js`), 22, 20 y la réplica.
4. **24, 25, 27, 28, 29, 26, 30 y 31.** El orden entre ellas casi da igual, porque son inserciones en los mismos sitios: que entre la que acabe antes. Solo
   importa que el 28 llegue ya renombrado.
5. **enlaces-url al final o ya mismo:** solo choca con main.

### Receta para cada fusión

1. `git -c merge.conflictStyle=zdiff3 merge --no-commit --no-ff RAMA`. Casi todo son inserciones en el mismo punto: si la zona central (`|||||||`) está
   vacía, se dejan las dos partes, main primero.
2. **`node herramientas/completar-parametros.mjs`**, que está en `ensayo-fusion` (`git show ensayo-fusion:herramientas/completar-parametros.mjs`). Quita las marcas de los
   `parametros.json` y les añade lo que falte, apagado. Sin esto, `experimentos.test.js` falla en **todas** las fusiones, porque cada una deja incompletas
   las fichas nuevas ya fusionadas y la propia. Con `--mira`, solo informa. Conviene que entre en main con la primera fusión.
3. Tests del mecanismo, `experimentos`, `visibles` y replicabilidad.

## Cada fusión: qué choca y cómo se resuelve

| Rama | Archivos en conflicto | Resolución |
|---|---|---|
| 18 | ninguno con main | G1 y G4. Con correcciones-auditoria chocan HALLAZGOS, IDEAS y README (abajo) |
| 20, 22, réplica | ninguno | completar parámetros (y `.gitignore`, unión, si el 24, 25, 27 o 28 entraron antes que el 20) |
| 23 | `cromosoma.js` | En `activas` y en `nivelesDe`, las dos cosas. Luego G2, G3 y G4 |
| 21 | `ciclo.js` | Una sola importación: `nacerConCromosoma, moverCromosoma, tieneOtroAtaque, parteDeToxicos`, más las de `sexo.js` y `ambiente.js`. Al empezar el día, las dos líneas |
| 24 | `ciclo.js`, `mundo.js`, `serializar.js`, `.gitignore` | Muerte al azar: primero `if (k < kMinimo) k = kMinimo;` y después la condición de main con `riesgo`. Lo demás, unión |
| 25 | `ciclo`, `mundo`, `parametros`, `serializar`, `.gitignore` | Unión |
| 27 | los mismos y ESPECIFICACION | Unión, y **repetir la llave `}`** que queda fuera de las marcas en `genesAlAzar` (`mundo.js`) y al guardar y al cargar (`serializar.js`) |
| 28 | los mismos y `capacidades.js` | Las importaciones de `ciclo.js`, a mano; lo demás, unión. G5 |
| 29 | `ciclo`, `mundo`, `parametros`, `serializar`, ESPECIFICACION | Unión |
| 26 | `ciclo`, `mundo`, `parametros`, ESPECIFICACION | Unión. En `comprobarInvariantes`, `fallos` empieza con las dos listas: `[...(mundo.recursos !== null ? fallosDeRecursos(mundo) : []), ...(mundo.trueque !== null ? fallosDeTrueque(mundo) : [])]` |
| 30 | `ciclo`, `mundo`, `parametros`, `serializar`, ESPECIFICACION | Unión |
| 31 | `ciclo`, `mundo`, `parametros` | Unión, y repetir la llave en `genesAlAzar`. En la lista de `validar`, `'tamano'` y `'robo'` |
| correcciones-auditoria | HALLAZGOS, IDEAS, README | HALLAZGOS: los dos puntos del 18 y la versión corregida del 19. IDEAS y README: la fila 12 del 18, con la mención al artículo |
| enlaces-url | README, `js/ui/app.js` | README, unión. En `app.js` se queda la versión de la rama; lo que main hacía con las rutas (elegir color, abrir el grupo y la condición `esColorDeRutas(...)`) pasa a `ponerConfiguracion`, con `nuevos` en vez de `experimento.parametros` |

En `mundo.js`, con todas desde el 24: en `colocar`, la línea de main `mundo.energia[i] = Math.min(energia, mundo.cap[i]);` va **después** de todos los `poner…` y justo
antes de `derivar(mundo, i)`.

Al cerrar, cada experimento insertará lo suyo en HALLAZGOS, IDEAS, README e `index.html`, en los mismos sitios: unión por número. `IDEAS.md` tiene cambios sin comitear
en el árbol principal.

## Mapa de choques entre ramas (`git merge-tree`)

Cada par, sobre la base que tenía. Los que no salen aquí no chocan. PJ = `parametros.json`; ESP = ESPECIFICACION.

| | choca con |
|---|---|
| 18 | correcciones-auditoria (HALLAZGOS, IDEAS, README) |
| 20 | 24, 25, 27, 28 (`.gitignore`) |
| 21 | 23, 28 (ciclo) |
| 23 | 24, 27, 29, 30 (serializar); 28 (ciclo) |
| 24 | 25 (.gitignore, ciclo, mundo, parametros, serializar); 27 (lo mismo y PJ); 28 (.gitignore, PJ, mundo, parametros); 29 (PJ, ciclo, mundo, serializar); 30 (ciclo, mundo, parametros, serializar); 31 (ciclo, mundo, parametros) |
| 25 | 27 (.gitignore, ESP, ciclo, mundo, parametros, serializar); 28 (.gitignore, ESP, capacidades, ciclo, mundo, parametros); 29 (ESP, ciclo, mundo, serializar); 30 (ciclo, mundo, serializar); 31 (ciclo, mundo) |
| 26 | 28 (ciclo); 29 (ciclo, mundo, parametros); 30 (ESP, ciclo) |
| 27 | 28 (.gitignore, ESP, ciclo, mundo, parametros); 29 (ESP, PJ, ciclo, mundo, parametros, serializar); 30 (ciclo, mundo, serializar); 31 (ciclo, mundo) |
| 28 | 29 (ESP, mundo); 30 (mundo, parametros); 31 (ciclo, mundo) |
| 29 | 30 (ciclo, mundo, serializar); 31 (ciclo, mundo) |
| 30 | 31 (ciclo, mundo) |
| `origin/main` (`bc78870` o `6a4b3d4`) | 23 (cromosoma); 24 (ciclo, mundo); 25, 27, 29, 30, 31 (mundo); enlaces-url (README, app.js). El 18 choca sin que git avise |

## `origin/main` se ha movido durante el ensayo

- `869f43e` cambia el mínimo de `longitudCromosoma` de 20 a 5 (`parametros.js`), la escala de color (`mapa.js`) y un test. No choca con ninguna rama.
  **Las huellas comprobadas contra `3cd49dd` siguen valiendo:** 10 fichas, 1 año, 0 campos distintos.
- `4ace9fd`: colores del mapa y datos del artículo; no toca el motor.
- `1c9abad`: los cinco genes leídos y el panel que esconde. De aquí salen G1 a G4 y M2.
- `bc78870` (ADN basura) solo mide. `6a4b3d4`, solo el artículo.
- Última consulta con `git ls-remote`: `de85ccf` (firma del artículo; dos archivos de `articulos/`). **Se ha vuelto a mover y no está en el ensayo**, pero no toca el motor y no choca con `ensayo-fusion`.

**Lo que puede llegar después:** `mutacion-longitud-por-ciclo` (`c836f8e`), de otra sesión, choca con esta fusión en `ciclo`, `cromosoma`, `mundo`, `app.js`, `capacidades.js` y
un test. Por separado, choca en `ciclo.js` con todas del 24 al 31. Además no tiene los cinco genes: por lo que se lee en el código (sin probarlo), al
cambiar la longitud en vida puede bajar la capacidad sin recortar la energía, lo mismo que G3. `saltos-de-lectura` choca en `cromosoma.js` (con el 18) y en
`mundo.js` (con el 26 y el 28).

## Velocidad con las reglas apagadas

**No se ha podido medir.** Con el Mac cargado, dos copias del mismo motor dan entre sí un 16 % de diferencia, y la fusión sale entre un 5 % más rápida
(ficha 6) y un 9 % más lenta (ficha 8). No se descarta una lentitud del 10 %, y el criterio del proyecto es un 3 %. Hay que repetirlo con el Mac libre:
`node herramientas/ensayo-tiempo.mjs ÁRBOL_A ÁRBOL_B FICHA 4000 9`. `avanzar` pasa de 18 233 a 21 708 bytes de bytecode (medido antes de los últimos cambios de main), lejos del límite de 61 440 a partir del cual
V8 deja de optimizarla.

## Lo que no se ha comprobado

- La web en el navegador: solo tests y sintaxis. Tras fusionar enlaces-url conviene abrir un enlace del 17 (rutas).
- Corridas largas ni tableros grandes; tres semillas como mucho por ficha.
- Los commits que añadan los agentes después de las versiones de arriba, y los documentos finales de cada experimento.
- Las mezclas de tres o más mecanismos, salvo dos con casi todos a la vez.
- Los resultados del 22, que siguen sin comitear en su worktree, con su tanda en marcha.

Herramientas del ensayo, en `herramientas/` de la rama: `completar-parametros`, `ensayo-comparar` (dos motores, campo a campo), `ensayo-parejas`,
`ensayo-ambiente` y `ensayo-tiempo`. Solo la primera merece ir a main.
