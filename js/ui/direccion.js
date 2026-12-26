// La dirección de la página y las fichas que se cargan: qué enlace hay puesto, cuándo se abre y
// cuándo deja de valer. No conoce ni el panel ni el mundo: app.js le da lo que necesita, y así se
// puede probar sin navegador.

import { leerEnlace, buscarExperimento, configuracionDeEnlace, pideAlgo, avisoDeIgnorados, avisoDeExperimento } from './enlaces.js';

/**
 *   ventana           window (se usan location, history y addEventListener)
 *   carpetas          las de los experimentos que hay
 *   leerFicha         (carpeta) → promesa de { carpeta, semilla, parametros }
 *   fragmentoDelPanel () → el enlace a lo que hay ahora en el panel
 *   poner             (ficha o null, { parametros, semilla, aviso, auto, ritmo }): lo pone y reinicia
 *   avisar            (texto): el enlace no se ha podido abrir y no se ha cambiado nada
 *   alAcabar          (): ya no se está cargando nada, se haya abierto o no
 */
export function crearDireccion({ ventana, carpetas, leerFicha, fragmentoDelPanel, poner, avisar, alAcabar }) {
  // Las fichas tardan lo que tarden: si mientras llega una se pide otra cosa, vale la última.
  let ultima = 0;
  // Con un enlace en la dirección, el del panel al abrirlo: cuando dejan de coincidir, se quita.
  let alAbrir = null;

  function quitar() {
    alAbrir = null;
    if (leerEnlace(ventana.location.hash)) {
      ventana.history.replaceState(null, '', ventana.location.pathname + ventana.location.search);
    }
  }

  function noAbierto(aviso) {
    avisar(aviso);
    alAbrir = fragmentoDelPanel();
    alAcabar();
  }

  /** Abre la configuración que pide la dirección. Un ancla («#descripcion») no pide nada. */
  async function abrir() {
    const enlace = leerEnlace(ventana.location.hash);
    if (!enlace) return;
    const esta = ++ultima;
    alAbrir = null;
    const carpeta = enlace.experimento === null ? null : buscarExperimento(enlace.experimento, carpetas);
    if (enlace.experimento !== null && !carpeta) {
      noAbierto(avisoDeExperimento(enlace.experimento));
      return;
    }
    if (!pideAlgo(enlace)) {
      noAbierto(avisoDeIgnorados(enlace));
      return;
    }
    let ficha = null;
    if (carpeta) {
      try {
        ficha = await leerFicha(carpeta);
      } catch {
        if (esta === ultima) noAbierto('No se ha podido cargar el experimento del enlace. Recarga la página para volver a intentarlo.');
        return;
      }
      if (esta !== ultima) return;
    }
    poner(ficha, { ...configuracionDeEnlace(enlace, ficha), auto: enlace.auto, ritmo: enlace.ritmo });
    alAbrir = fragmentoDelPanel();
    alAcabar();
  }

  /** Carga un experimento elegido en la página. Devuelve false si no se ha podido. */
  async function cargar(carpeta) {
    const esta = ++ultima;
    quitar();
    let ficha;
    try {
      ficha = await leerFicha(carpeta);
    } catch {
      if (esta !== ultima) return true; // ya no importa
      alAcabar();
      return false;
    }
    if (esta === ultima) {
      poner(ficha, { parametros: ficha.parametros, semilla: ficha.semilla });
      alAcabar();
    }
    return true;
  }

  /** Se ha puesto otra cosa en el panel: lo que se estuviera cargando ya no se pone. */
  function cancelar() {
    ultima++;
    quitar();
    alAcabar();
  }

  /**
   * Quita el enlace de la dirección si el panel ya no es como él dice. Así, al recargar la página
   * se sigue con lo último y no se vuelve al enlace.
   */
  function revisar() {
    if (alAbrir !== null && alAbrir !== fragmentoDelPanel()) quitar();
  }

  // Otro enlace pegado en la misma pestaña cambia la dirección sin recargar la página.
  ventana.addEventListener('hashchange', abrir);

  return { abrir, cargar, cancelar, revisar };
}
