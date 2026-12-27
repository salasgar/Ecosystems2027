// Panel de parámetros, generado a partir de la tabla de js/motor/parametros.js.

import { DEFINICIONES, GRUPOS, valorValido } from '../motor/parametros.js';

const ABIERTOS = new Set(['energia', 'movimiento', 'mortalidad']);

/** Texto de un número para una casilla de entrada (sin perder precisión). */
function textoDe(valor) {
  return String(valor);
}

/**
 * Construye el formulario. `alCambiar(clave, valor)` se llama con el valor ya
 * validado cada vez que el usuario cambia un parámetro.
 */
export function construirFormulario(formulario, valores, alCambiar) {
  formulario.textContent = '';
  for (const grupo of GRUPOS) {
    const detalles = document.createElement('details');
    detalles.dataset.grupo = grupo.clave;
    detalles.open = ABIERTOS.has(grupo.clave);
    const resumen = document.createElement('summary');
    resumen.textContent = grupo.nombre;
    detalles.append(resumen);

    for (const d of DEFINICIONES.filter((x) => x.grupo === grupo.clave)) {
      const campo = document.createElement('label');
      campo.className = 'campo';
      campo.dataset.clave = d.clave;
      const nombre = document.createElement('span');
      nombre.textContent = d.nombre;
      let entrada;
      if (d.opciones) {
        campo.classList.add('ancho');
        entrada = document.createElement('select');
        for (const [valor, texto] of d.opciones) {
          const opcion = document.createElement('option');
          opcion.value = valor;
          opcion.textContent = texto;
          entrada.append(opcion);
        }
        entrada.value = valores[d.clave];
      } else {
        entrada = document.createElement('input');
        entrada.type = 'number';
        entrada.step = d.entero ? '1' : 'any';
        entrada.min = String(d.min);
        entrada.max = String(d.max);
        entrada.value = textoDe(valores[d.clave]);
      }
      entrada.name = d.clave;
      entrada.addEventListener('change', () => {
        const valor = valorValido(d.clave, entrada.value);
        entrada.value = d.opciones ? valor : textoDe(valor);
        alCambiar(d.clave, valor);
      });
      campo.append(nombre, entrada);
      if (d.cambio === 'reiniciar') {
        const pendiente = document.createElement('span');
        pendiente.className = 'pendiente';
        pendiente.textContent = 'Se aplicará al reiniciar.';
        pendiente.hidden = true;
        campo.append(pendiente);
      }
      if (d.ayuda) {
        const ayuda = document.createElement('small');
        ayuda.textContent = d.ayuda;
        campo.append(ayuda);
      }
      detalles.append(campo);
    }
    formulario.append(detalles);
  }
}

/** Despliega un grupo de parámetros. */
export function abrirGrupo(formulario, grupo) {
  const detalles = formulario.querySelector(`details[data-grupo="${grupo}"]`);
  if (detalles) detalles.open = true;
}

/** Vuelca unos valores en el formulario ya construido. */
export function rellenarFormulario(formulario, valores) {
  for (const d of DEFINICIONES) {
    const entrada = formulario.elements[d.clave];
    if (entrada) entrada.value = d.opciones ? valores[d.clave] : textoDe(valores[d.clave]);
  }
}

/** Enseña solo los parámetros de `visibles` (un Set de claves) y los grupos en los que queda alguno. */
export function mostrarParametros(formulario, visibles) {
  for (const detalles of formulario.querySelectorAll('details')) {
    let alguno = false;
    for (const campo of detalles.querySelectorAll('.campo')) {
      campo.hidden = !visibles.has(campo.dataset.clave);
      if (!campo.hidden) alguno = true;
    }
    detalles.hidden = !alguno;
  }
}

/**
 * Marca los parámetros que difieren de los del mundo en marcha y solo se
 * aplican al reiniciar. Devuelve cuántos hay.
 */
export function marcarPendientes(formulario, valores, enMarcha) {
  let pendientes = 0;
  for (const d of DEFINICIONES) {
    if (d.cambio !== 'reiniciar') continue;
    const marca = formulario.querySelector(`[data-clave="${d.clave}"] .pendiente`);
    if (!marca) continue;
    const difiere = enMarcha != null && valores[d.clave] !== enMarcha[d.clave];
    marca.hidden = !difiere;
    if (difiere) pendientes++;
  }
  return pendientes;
}
