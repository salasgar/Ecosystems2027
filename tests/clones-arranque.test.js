// Clones de la reposición del arranque (clonesArranque = si): copian todos los genes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { colocar, reponerArranque, PLANTA, HERBIVORO, CARNIVORO, POR_TRAMOS, CON_GIRO } from '../js/motor/mundo.js';
import { mundoMudo, genes, verificarEstado } from './ayudas.js';

/**
 * Coloca los `originales`, repone el arranque y comprueba que cada clon (el que
 * tiene el fundador de un original) lleva en `campos` lo mismo que él.
 */
function comprobarClones(extra, originales, campos) {
  const m = mundoMudo({ poblacionArranque: 40, ...extra }, 3);
  originales.forEach((g, c) => assert.equal(colocar(m, 2, c, genes(g), 500), c));
  const F = m.nFundadores;
  reponerArranque(m);
  let clones = 0;
  for (let i = originales.length; i < m.N; i++) {
    const o = m.fundador[i];
    if (o >= F) continue; // organismo al azar
    clones++;
    for (const c of campos) assert.equal(m[c][i], m[c][o], `${c} del clon ${i} de ${o}`);
  }
  assert.ok(clones > 0 && clones === m.cont.clonados);
  verificarEstado(m);
}

test('clones del arranque: con cromosoma, heredan la distancia de nacimiento y su testigo', () => {
  comprobarClones({ cromosoma: 'si', distanciaHeredable: 'si' },
    [{ distCria: 7, testigoDistCria: 9 }],
    ['distCria', 'testigoDistCria']);
});

test('clones del arranque: con rutas y sin cromosoma, heredan la distancia de nacimiento y su testigo', () => {
  comprobarClones({ rutas: 'si', distanciaHeredable: 'si' },
    [{ distCria: 7, testigoDistCria: 9 }],
    ['distCria', 'testigoDistCria']);
});

test('clones del arranque: con rutas y capacidades, heredan el reparto y la preferencia de ataque', () => {
  comprobarClones({
    rutas: 'si', capacidades: 'absolutas', tiposAtaque: 'dos', eleccionAtaque: 'hereditaria', caracteristicaNeutra: 'si',
  }, [{ ataque: 10, defensa: 20, ataque2: 15, defensa2: 5, neutra: 8, preferenciaAtaque1: 0.9 }],
  ['ataque', 'defensa', 'ataque2', 'defensa2', 'neutra', 'fotosintesis', 'preferenciaAtaque1']);
});

test('clones del arranque: con rutas y cadena trófica, heredan el nivel y sus genes', () => {
  comprobarClones({ rutas: 'si', cadenaTrofica: 'si' }, [
    { nivel: PLANTA, distSemilla: 6 },
    { nivel: HERBIVORO, especie: POR_TRAMOS, tramo: 30 },
    { nivel: CARNIVORO, especie: CON_GIRO, giro: 0.4, fuerza: 2.5 },
  ], ['nivel', 'especie', 'fuerza', 'distSemilla', 'tramo', 'giro']);
});

test('reposición del arranque con cadena trófica: los repuestos al azar son plantas inmóviles que lanzan semillas', () => {
  for (const extra of [{}, { rutas: 'si' }]) {
    const m = mundoMudo({
      poblacionArranque: 40, cadenaTrofica: 'si', clonesArranque: 'no',
      velocidadInicialMin: 0.1, velocidadInicialMax: 0.2, distanciaInicialMin: 2, distanciaInicialMax: 5, ...extra,
    }, 3);
    assert.equal(reponerArranque(m), 40);
    for (let i = 0; i < m.N; i++) {
      assert.equal(m.nivel[i], PLANTA);
      assert.equal(m.vel[i], 0);
      assert.ok(m.distSemilla[i] >= 2 && m.distSemilla[i] <= 5, `distancia de semilla ${m.distSemilla[i]}`);
    }
    verificarEstado(m);
  }
});
