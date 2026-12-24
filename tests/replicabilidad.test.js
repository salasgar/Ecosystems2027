// Los experimentos guardados tienen que seguir dando lo mismo aunque el motor
// crezca. Cada uno se ejecuta un rato en un tablero pequeño y se compara su
// estado con el que se apuntó al guardarlo. Si un cambio en el motor rompe
// esto, ese cambio altera experimentos ya hechos: o se hace de modo que no los
// altere, o hay que repetirlos y actualizar sus fichas (y estas huellas).
//
// La huella del experimento 1 se calculó con el motor anterior a las especies
// (commit fc3ee28): que el motor actual la reproduzca demuestra que con las dos
// fracciones a 0 hace exactamente lo mismo que entonces.
//
// Obtenidas con Node 26.5.0. En un motor de JavaScript cuyas funciones
// matemáticas redondeen distinto el último decimal podrían no coincidir sin que
// haya ningún fallo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearMundo, sembrar } from '../js/motor/mundo.js';
import { avanzar } from '../js/motor/ciclo.js';

const HUELLAS = {
  '01-coste-de-moverse': { N: 368, azar: [-137010378, 178047273, -133456265, 2524760], nacimientos: 819, muertes: 611, saltos: 1733717, logrados: 69853 },
  '02-dos-especies': { N: 357, azar: [895238939, 1060101292, 788830771, 1637940], nacimientos: 747, muertes: 557, saltos: 1664143, logrados: 36483 },
  '03-herencia-del-rumbo': { N: 359, azar: [-94434582, 482356889, 244171342, 1410900], nacimientos: 616, muertes: 438, saltos: 1614657, logrados: 24313 },
};

for (const [carpeta, esperada] of Object.entries(HUELLAS)) {
  test(`replicabilidad: ${carpeta} da lo mismo que cuando se guardó`, () => {
    const ficha = new URL(`../experimentos/${carpeta}/parametros.json`, import.meta.url);
    const p = JSON.parse(readFileSync(ficha, 'utf8')).parametros;
    const m = crearMundo({ ...p, columnas: 32, filas: 16 }, 7);
    sembrar(m);
    avanzar(m, 6000);
    assert.deepEqual({
      N: m.N,
      azar: Array.from(m.azar),
      nacimientos: m.cont.nacimientos,
      muertes: m.cont.muertesInanicion + m.cont.muertesAzar,
      saltos: m.cont.saltos,
      logrados: m.cont.cambiosLogrados,
    }, esperada);
  });
}
