// Escribe index.html a partir de datos/ (salida de herramientas/analizar-genealogia.mjs).
//   node articulos/callejones-evolutivos/generar.mjs
import { writeFileSync } from 'node:fs';
import { arbol, areas, cromosoma, puerta, maximos, leer, es } from './figuras.mjs';

const lista = (f, n) => Array.from({ length: n }, (_, i) => ({ s: i + 1, d: leer(`${f}-s${i + 1}`) }));
const m0257 = lista('0257', 8), m0223 = lista('0223', 6), m0332 = lista('0332', 1);
const cortos = ['0045', '0102', '0124'].map((f) => ({ f, d: leer(`${f}-s1`) }));
// Linaje duradero (protocolo, H1): 2 años o más y al menos el 1 % de la población.
const poblacion = (d) => Math.max(...d.serie.map((m) => m.N));
for (const { d } of [...m0257, ...m0223, ...m0332, ...cortos]) d.duradero = d.linajes.grandes.some((l) => l.dura >= 2 && l.maximo >= 0.01 * poblacion(d));
const p100 = (v, c = 1) => `${es(100 * v, c)} %`;
const sigue = (d, a, i) => {
  const c = d.consistencia[a], n = c ? c.M[i].reduce((x, y) => x + y, 0) : 0;
  return n < 200 ? '—' : `${es(100 * c.M[i][i] / n, 0)} % <small>(${es(100 * c.azar[i], 0)})</small>`;
};
const s = (f, k) => leer(`${f}-s${k}`);
const s1 = s('0257', 1), t332 = m0332[0].d;
const filas = [
  ['03:32, semilla 1', t332],
  ['02:57, semilla 1', s1], ['02:57, semilla 3', s('0257', 3)], ['02:57, semilla 4 *', s('0257', 4)],
  ['02:57, semilla 6 *', s('0257', 6)], ['02:57, semilla 8 *', s('0257', 8)],
  ['02:23, semilla 1', s('0223', 1)], ['01:24, semilla 1', s('0124', 1)],
].map(([n, d]) => `<tr><th scope="row" class="name">${n}</th><td>${p100(d.maximoCazadores, 0)}</td><td>${p100(d.convivencia, 0)}</td><td>${sigue(d, 1, 0)}</td><td>${sigue(d, 4, 0)}</td><td>${sigue(d, 1, 1)}</td><td>${sigue(d, 1, 2)}</td></tr>`).join('');

// Convivencia del 03:32 si se pide otro mínimo a cada forma. Como en el informe, sin la muestra del día en que empieza el año 10.
const muestras = t332.serie.filter((m) => m.a > 10);
const conCorte = (c) => muestras.filter((m) => [0, 1, 2].every((k) => m.c[k] >= c * m.N)).length / muestras.length;
if (Math.abs(conCorte(0.05) - t332.convivencia) > 1e-6) throw new Error('El recuento con el 5 % no coincide con el del informe.');
const cortes = [0.03, 0.07, 0.1].map((c) => p100(conCorte(c), 0));
const pico = s1.formas[0], final = s1.formas[1];
const arb = arbol(s1, { alto: 520 });
const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Callejones con puerta trasera</title>
<meta name="author" content="Juan Luis Salas García">
<meta name="claude:search" content="Artículo de divulgación sobre vida artificial, en español. Comprueba si en el simulador Ecosystems2027 hay callejones evolutivos: linajes de cazadores que siguen siendo cazadores y plantas con un tope de defensa por el orden de sus genes. Lo explorado en 18 mundos se comprueba después en 49 mundos nuevos. Incluye un árbol genealógico, gráficas, tablas, límites y cómo repetirlo.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=swap">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#10161c);--ink:light-dark(#14202b,#e6ebef);--gris:light-dark(#586673,#9dabb7);--raya:light-dark(#d9dfe4,#2b3640);--campo:light-dark(#eef3ef,#17212a);--caz:light-dark(#d8412f,#ef5b4c);--ori:light-dark(#00a07c,#17b08c);--nue:light-dark(#2f6fd6,#4a8cf0)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 'Source Serif 4',Georgia,serif;overflow-x:clip}
h1,h2,h3,table,figcaption,svg text,.crom,.clave,nav{font-family:'Familjen Grotesk',system-ui,sans-serif}
header{color-scheme:dark;background:#10161c;color:#e6ebef;padding:44px 0 20px}
.ancho{max-width:1160px;margin:auto;padding:0 20px}.texto{max-width:690px;margin:auto;padding:0 20px}
h1{font-size:clamp(34px,6vw,54px);line-height:1.05;margin:0 0 14px;letter-spacing:-.01em;text-wrap:balance}
header p{max-width:680px;margin:0 0 12px;font-size:18px}header .firma{color:#9dabb7;font-size:15px}
h2{font-size:28px;line-height:1.15;margin:56px 0 12px;text-wrap:balance}h3{font-size:19px;margin:28px 0 6px}
p{margin:0 0 16px}a{color:var(--nue)}small{font-size:13px;color:var(--gris)}
svg{display:block;width:100%;height:auto}svg text{fill:var(--gris);font-size:14px}.ejes text{font-size:16px}
.scroll,pre{overflow-x:auto}.arbol svg{min-width:720px}.media svg{min-width:620px}
path{fill:none;stroke-width:1.6;stroke-linejoin:round}.r-caz,.caz .linea{stroke:var(--caz)}.r-ori{stroke:var(--ori)}.r-nue{stroke:var(--nue)}.r-nada{stroke:var(--gris);opacity:.5}
.a-caz,.a-ori,.a-nue{stroke:var(--bg);stroke-width:1}.a-caz{fill:var(--caz)}.a-ori{fill:var(--ori)}.a-nue{fill:var(--nue)}
.guia{stroke:var(--raya);stroke-width:1}.linea{stroke-width:2;stroke:var(--gris)}
svg text.halo{paint-order:stroke;stroke:var(--bg);stroke-width:5px}circle{stroke:var(--bg);stroke-width:2;fill:var(--gris)}.caz circle,circle.caz{fill:var(--caz)}circle.vacio{fill:var(--bg);stroke:var(--gris)}
svg text.fuerte{fill:var(--ink);font-weight:700;font-size:16px}
figure{margin:28px 0}figcaption{font-size:15px;line-height:1.4;color:var(--gris);margin:0 0 8px}figcaption b{color:var(--ink)}
.clave{display:flex;flex-wrap:wrap;gap:6px 20px;font-size:15px;margin:8px 0}.clave span::before{content:'';display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:7px;background:var(--c)}
.cuatro{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:8px 32px}.cuatro figure{margin:14px 0}
.campo{background:var(--campo);padding:28px 0;margin:36px 0}.campo h2{margin-top:0}.campo p:last-child,.campo ul{margin-bottom:0}
li{margin-bottom:8px}ul,ol{padding-left:22px}
table{border-collapse:collapse;width:100%;font-size:15px;line-height:1.35}th,td{text-align:right;padding:9px 8px;border-bottom:1px solid var(--raya);vertical-align:top}thead th{color:var(--gris);font-weight:500;vertical-align:bottom}th:first-child{text-align:left}.tabla table{min-width:760px}.tabla tbody th{white-space:nowrap}
.crom{margin:0 0 22px;font-size:14px}.gen{display:grid;grid-template-columns:100px minmax(0,1fr) 96px;gap:10px;align-items:center;margin:3px 0}.gen b{font-weight:500}.gen em{font-style:normal;color:var(--gris)}
.tira{display:grid;grid-template-columns:repeat(var(--L),minmax(0,1fr));gap:1px}.tira i{height:14px;background:var(--campo);font-style:normal;text-align:center}.letras i{height:auto;background:none}
.tira .foto{background:var(--ori)}.tira .ata{background:var(--caz)}.tira .def{background:var(--nue)}.tira .rep{background:var(--gris)}.tira .falla{background:var(--raya)}
pre{background:var(--campo);padding:14px;font-size:13px;line-height:1.5}code{overflow-wrap:anywhere;font-size:.88em}
footer{padding:0 0 60px}
@media(max-width:600px){.arbol svg{min-width:0}.arbol path{stroke-width:3}.ejes text{font-size:36px}.menor{display:none}.tabla tbody th{white-space:normal}.media svg{min-width:560px}.scroll .name{position:sticky;left:0;width:34vw;background:var(--bg)}table{font-size:13px}.gen{grid-template-columns:84px minmax(0,1fr) 62px;font-size:12px;gap:6px}.letras i{font-size:9px}}
</style></head><body>
<header><div class="ancho">
<h1>Callejones con puerta trasera</h1>
<p>En un mundo artificial, algunos linajes de cazadores cambian durante años sin dejar de cazar, y algunas plantas tienen un tope de defensa por el orden de sus genes. A veces, la salida pasa por dejar de ser planta durante un tiempo.</p>
<p class="firma">Un análisis de 18 mundos simulados con Ecosystems2027, comprobado después con 49 mundos nuevos · 26 y 28 de diciembre de 2026 · Simulador e hipótesis: Juan Luis Salas García · Análisis y redacción: Claude · Tercera versión, <a href="#cambios">con la comprobación</a></p>
<div class="clave"><span style="--c:var(--ori)">planta, con el gen de la fotosíntesis en su sitio original</span><span style="--c:var(--caz)">cazador</span><span style="--c:var(--nue)">planta, con el gen en un sitio nuevo</span></div>
<div class="scroll arbol">${arb.svg('', 'Árbol genealógico de 90 organismos vivos al final de un mundo: las plantas originales dan cazadores, y de los cazadores salen plantas con el gen de la fotosíntesis en otro sitio')}</div>
<p class="firma">Antepasados de 90 organismos elegidos al azar entre los vivos en el año 20 (archivo de las 02:57, semilla 1). Cada línea es un linaje; el tiempo va hacia la derecha.</p>
</div></header>

<main><div class="texto">
<h2>La pregunta</h2>
<p>El autor del simulador guardó varios mundos porque le parecía ver en ellos tres maneras de vivir que no se mezclaban: depredadores que evolucionan y dan variantes, pero siguen siendo depredadores; organismos que viven de la luz con pocas defensas, y otros que viven de la luz muy defendidos. Es decir, biodiversidad y callejones evolutivos. ¿Es así, o es una impresión?</p>
<p>La respuesta corta tiene tres partes:</p>
<ul>
<li><b>Los linajes duraderos de cazadores existen, pero no en todos los mundos.</b> Aparecen en 8 de los 18, y en 3 de los 10 que se simularon para comprobarlo (los demás sirvieron para explorar, y varios se guardaron porque ya se veía algo en ellos). En 5 de los 8, al menos el 94 % de los descendientes de un cazador siguen cazando un año después. En 12 mundos nuevos con los parámetros de las 03:32 aparecen en 4.</li>
<li><b>Cazadores y plantas a los dos lados de su ataque típico conviven de forma prolongada en un solo mundo,</b> el último que guardó el autor, de los 15 que llegan al año 10. Repetido con otras 12 semillas, no vuelve a pasar en ninguna. Es un caso real, pero no lo típico ni con sus propios parámetros.</li>
<li><b>El orden de los genes pone un tope a la defensa de algunas plantas,</b> y ese tope dura mientras los genes no cambien de sitio. Se vio salir de él en cuatro mundos: en tres, pasando por la caza. Después se comprobó con 25 mundos nuevos y criterios escritos antes: <b>la puerta trasera existe y ayuda</b> (con ella abierta se salió en 15, en 10 de ellos pasando por la caza; al cerrarla, en 7), pero no se ha demostrado que sea la salida habitual ni que haga falta.</li>
</ul>
<p>Hay que distinguir lo que se exploró de lo que se comprobó. Casi todo lo que sigue sale de 18 mundos mirados primero, y muchas cosas se vieron después de mirar. Lo comprobado, con mundos nuevos y criterios fijados antes de simularlos, está en dos apartados: <a href="#comprobacion">la salida del techo</a> y <a href="#convivencia">la convivencia</a>.</p>

<h2>Cómo es este mundo</h2>
<p>En Ecosystems2027 cada organismo ocupa una casilla de un planeta con estaciones. Gasta energía por estar vivo y la consigue de la luz, de comerse a un vecino o de ambas cosas. Si reúne bastante, tiene una cría, que hereda su cromosoma con alguna errata.</p>
<p>El cromosoma es un anillo de letras del 0 al 4; en los mundos principales, de solo 30 o 40. Cada capacidad (fotosíntesis, ataque, defensa, reproducción…) tiene una clave de cuatro letras. Donde aparece la clave empieza el gen, y las trece letras siguientes deciden su nivel, de 0 a 14. Un ataque tiene éxito si supera la defensa del atacado.</p>
<p>Como cada gen ocupa 17 letras y el anillo tiene 30, <b>los genes se solapan</b>: una misma letra puede contar para dos capacidades a la vez, y no siempre conviene la misma letra a las dos. En un mundo así, subir la defensa puede estropear la fotosíntesis. Nadie ha programado qué combinaciones son posibles; dependen de dónde haya caído cada gen.</p>

<h2>Qué se midió</h2>
<p>Se repitieron los mundos desde sus archivos de parámetros, guardando cada 40 días el cromosoma de todos los organismos y quién era hijo de quién. Las definiciones se escribieron antes de simular las semillas de comprobación:</p>
<ul>
<li><b>Cazador:</b> tiene ataque, y la luz sola no le cubre los gastos.</li>
<li><b>Planta protegida o expuesta:</b> vive de la luz, y su defensa resiste, o no, a la mitad de los cazadores que hay en ese momento.</li>
<li><b>Conviven</b> los tres grupos (cazadores, plantas protegidas y expuestas) en un momento dado si cada uno es al menos el 5 % de la población.</li>
<li><b>Linaje duradero de cazadores:</b> dura dos años o más y llega al 1 % de la población.</li>
</ul>
<p>«Protegida» y «expuesta» son los dos lados de una raya: el ataque típico de los cazadores de ese momento. Si ellos cambian, la raya se mueve. No está demostrado que las plantas formen dos grupos separados.</p>
<p>Los mundos se nombran por la hora a la que se guardó su archivo. El de las 03:32 merece mención aparte: la repetición sigue la serie exportada por el autor hasta su último día (año 10,6), así que se trata del mismo mundo que él vio. El de las 02:57 no se pudo reproducir: la mortalidad de su serie no corresponde a la del archivo, probablemente porque se cambió con la simulación en marcha. Lo analizado es lo que sale de ese archivo.</p>

<h2>Los cazadores, si se asientan, suelen seguir cazando</h2>
<p>Primero, si se asientan. Los mismos parámetros con distinta semilla (es decir, con otro azar) dan historias muy diferentes. Con el archivo de las 02:23 los cazadores llegaron al 40 % de la población en la semilla 1, la guardada, y no pasaron del 0,6 % en ninguna de las otras cinco. Con el de las 02:57 hubo linajes duraderos en cinco de ocho.</p>
<figure><figcaption><b>Máximo de cazadores en cada mundo.</b> Cada punto es una semilla; en rojo, las que tuvieron un linaje duradero. La escala multiplica por diez en cada marca principal.</figcaption>
<div class="scroll media">${maximos([
  { nombre: '02:57', detalle: '30 letras · 8 semillas', puntos: m0257 },
  { nombre: '03:32', detalle: '30 letras · 1 semilla', puntos: m0332 },
  { nombre: '02:23', detalle: '40 letras · 6 semillas', puntos: m0223 },
  { nombre: '00:45, 01:02, 01:24', detalle: '75 letras · 1 de cada', puntos: cortos.map(({ d }) => ({ s: `1 (${d.entrada.slice(0, 2)}:${d.entrada.slice(2, 4)})`, d })) },
])}</div></figure>
</div>
<div class="ancho"><figure><figcaption><b>Cuatro mundos, cuatro historias.</b> Parte de la población que vive de cada cosa, año a año. Verde: plantas con el gen de la fotosíntesis en su sitio original. Azul: en otro sitio (en los primeros años, organismos sembrados al azar; después, sitios nuevos). Rojo: cazadores.</figcaption>
<div class="cuatro">${areas(t332, '<b>03:32, semilla 1</b> (el que vio el autor, continuado hasta el año 20)')}${areas(s1, '<b>02:57, semilla 1</b>')}${areas(s('0257', 3), '<b>02:57, semilla 3</b>')}${areas(s('0223', 1), '<b>02:23, semilla 1</b>')}</div></figure></div>
<div class="texto">
<p>Una vez asentados, el parecido con los padres es fuerte. La tabla mira a los descendientes vivos al cabo de uno y de cuatro años, y cuenta cuántos siguen en el grupo de su antepasado. Entre paréntesis, lo que saldría si el grupo no se heredara.</p>
</div><div class="ancho"><figure><figcaption><b>Los ocho mundos con linajes duraderos de cazadores.</b> Con asterisco, las semillas de comprobación. «—»: menos de 200 descendientes.</figcaption>
<div class="scroll tabla"><table><thead><tr><th class="name">Mundo</th><th>Máximo de cazadores</th><th>Tiempo en que conviven los tres grupos</th><th>Cazadores que siguen a 1 año</th><th>Cazadores que siguen a 4 años</th><th>Expuestas que siguen a 1 año</th><th>Protegidas que siguen a 1 año</th></tr></thead><tbody>${filas}</tbody></table></div></figure></div>
<div class="texto">
<p>El mundo de las 03:32 es el que mejor da la razón al autor. En el tramo que él vio, hasta el año 10,6, los cazadores acababan de asentarse y ya eran cerca de un tercio de la población. Al continuar la simulación, cazadores, plantas expuestas y plantas protegidas convivieron el ${p100(t332.convivencia, 0)} del tiempo entre los años 10 y 20, el único caso que supera el listón de la mitad. El 97 % de los descendientes de cazadores cazaba un año después, y el 78 %, a los cuatro años. Pero tampoco ahí fue para siempre: desde el año 17 los cazadores se desploman, y en el 20 quedan 115 en una población de 56 000.</p>
<p>Ese ${p100(t332.convivencia, 0)} depende de lo que se pida a cada forma. Con un mínimo del 3 % de la población sería el ${cortes[0]}; con el 7 %, el ${cortes[1]}, y con el 10 %, el ${cortes[2]}. El grupo que falla es casi siempre el de las plantas protegidas, que entre los años 11 y 16 son pocas. Y otros 12 mundos con los mismos parámetros no hicieron lo mismo: el que más, convivió el 4 % del tiempo (<a href="#convivencia">más abajo</a>).</p>
<p>También hay variantes dentro de un linaje. En la semilla 3 de las 02:57, un único linaje de cazadores nació en el año 6,3 y seguía vivo casi catorce años después. En su mejor momento sumaba 3 968 individuos con 510 cromosomas distintos, que diferían de media en 7 letras de 30. Su ataque había subido de 4 a 8. Había cambiado mucho sin dejar de cazar.</p>
<p>Pero hay excepciones. En la semilla 4 de ese mismo archivo, solo el 9 % de los descendientes de cazadores cazaba un año después: el resto eran plantas protegidas. En la semilla 1 pasó lo mismo, más despacio: a los cuatro años quedaba el 0,3 %. Ahí cazar no fue un destino, sino una etapa.</p>
<p>¿Y viven de verdad de la caza? En cuatro de los cinco mundos de la tabla en que se midió, sí: en las semillas 4, 6 y 8 de las 02:57, al menos el 97 % de su energía viene de las presas, y en el mundo de las 03:32, al menos el 88 %. La excepción es la semilla 1 de las 02:23, cuyos cazadores conservaban una fotosíntesis débil: ahí solo se puede asegurar el 42 %. En los otros tres mundos (las semillas 1 y 3 de las 02:57 y el de las 01:24) no se midió la energía, así que no se sabe.</p>
<p>¿Se heredan igual las dos formas de ser planta? En seis de los ocho mundos de la tabla, <b>estar protegida se hereda peor que estar expuesta</b>, una vez descontado lo que saldría por azar. En los otros dos, el de las 03:32 y la semilla 1 de las 02:57, se heredan prácticamente igual. Parte de la diferencia no es cosa de las plantas: si los cazadores mejoran, una planta deja de contar como protegida sin haber cambiado.</p>
<p>Fuera de la tabla, estar expuesta tampoco es siempre estable. Al cabo de un año seguía expuesto el 47 % de los descendientes en la semilla 2 de las 02:57, el 11 % en la semilla 5 y el 5 % en el mundo de las 01:02, aunque este último dato sale de solo 491 descendientes.</p>

<h2>¿Se les cierra la puerta a los cazadores?</h2>
<p>Que los hijos se parezcan a los padres no basta para hablar de callejón. Un callejón es un sitio del que cuesta salir. Para un cazador, salir es recuperar la fotosíntesis, y se puede calcular con exactitud la probabilidad de que una cría lo consiga cambiando una sola letra.</p>
<p>La idea era que, cuanto más tiempo lleva cazando un linaje, más se estropean los restos de su antiguo gen y más difícil es volver. Se cumple en unos mundos y en otros no.</p>
<figure><figcaption><b>Probabilidad de que una cría de cazador vuelva a vivir de la luz con una sola mutación,</b> según el tiempo que lleva cazando su linaje. En rojo, los mundos en que baja a menos de la mitad.</figcaption>
<div class="scroll media">${puerta([
  { d: s1, nombre: '02:57, s. 1', clase: 'caz' }, { d: s('0257', 3), nombre: '02:57, s. 3', clase: 'caz' }, { d: s('0257', 4), nombre: '02:57, s. 4', clase: 'caz' }, { d: s('0257', 8), nombre: '02:57, s. 8', clase: 'caz' }, { d: s('0124', 1), nombre: '01:24, s. 1', clase: 'caz' },
  { d: s('0257', 6), nombre: '02:57, s. 6', clase: 'no' }, { d: s('0223', 1), nombre: '02:23, s. 1', clase: 'no' }, { d: t332, nombre: '03:32, s. 1', clase: 'no' },
])}</div></figure>
<p>En la semilla 1 de las 02:57 la probabilidad cae a la octava parte en dos años; en la 3, a la séptima. En las tres semillas de comprobación con linajes duraderos, la predicción se cumplió en dos (la 4 y la 8) y falló en una (la 6).</p>
<p>El caso más llamativo es el mundo de las 03:32: <b>la puerta no se cierra</b>. Tras más de cuatro años cazando, volver a la luz es al menos tan fácil como al principio, y aun así la gran mayoría de los descendientes siguen siendo cazadores. No parece que se lo impidan sus genes. Una explicación posible es que los que vuelven a la luz compiten mal con las plantas que ya están allí, pero eso no se ha medido.</p>

<h2>El callejón de las plantas</h2>
<p>El límite más claro no estaba en los cazadores. Para cada disposición de los genes se puede calcular la defensa máxima que permite a una planta seguir viviendo de la luz, por muchas mutaciones que acumule sin mover los genes de sitio. En algunos mundos ese techo es bajo:</p>
<ul>
<li>02:57, semilla 1: defensa máxima 4,4 de 14.</li>
<li>02:57, semilla 4: 3,1 o 3,8, según dónde esté el gen de la defensa. El ataque típico de sus cazadores era 3.</li>
<li>02:57, semilla 8: 3,8.</li>
<li>02:23, semilla 1: 6,5. Los cazadores atacaban con 7.</li>
</ul>
<p>Mientras los genes sigan donde están, cambiar letras no permite pasar de ese techo. Para superarlo hay que mover un gen de sitio. Eso es lo calculado; no significa que ningún linaje pueda salir, y de hecho en estos cuatro mundos salieron.</p>
<h3>Tres salidas pasando por la caza</h3>
<p>El árbol del principio muestra una de ellas. Unas plantas perdieron el gen de la fotosíntesis y vivieron de la caza, de media, algo más de un año. Mientras cazaban podían acumular cambios en el trozo de cromosoma donde había estado el gen. Después una sola letra creó la clave en otro sitio, y sus descendientes volvieron a la luz con un techo de defensa de 14.</p>
<figure><figcaption><b>Tres cromosomas del mismo mundo</b> (02:57, semilla 1, año 15), los más comunes de cada grupo. Cada fila marca las letras que ocupa un gen: en color, las que suman; en gris, las que no encajan.</figcaption>
<h3>Planta original</h3>${cromosoma(pico.original.comun[0])}
<h3>Cazador</h3>${cromosoma(pico.cazador.comun[0])}
<h3>Planta con el gen en un sitio nuevo</h3>${cromosoma(pico.nuevo.comun[0])}</figure>
<p>En las semillas 1 y 4 de las 02:57 y en la 1 de las 02:23, las plantas con el gen en un sitio nuevo acabaron siendo mayoría en algún momento: el 93 %, el 99 % y el 61 % de la población. En los tres mundos, prácticamente todas descendían de cazadores. Pero tener un techo más alto no es lo mismo que aprovecharlo. Las que de verdad tenían más defensa de la que permitía el sitio anterior llegaron, como mucho, al 92,2 %, el 27,5 % y el 43,7 %.</p>
<p>¿Por qué cazando? Una explicación posible es que mover el gen de la fotosíntesis le sale caro a una planta, que mientras tanto puede quedarse sin luz, y no a un cazador, que ya vive sin ella. Es una interpretación, y no vale para todos los casos. La comprobación de abajo midió algo cercano, pero no esto: a la mayoría de los que pierden la fotosíntesis les va mal enseguida, y los linajes que salieron cazando ya cazaban casi siempre cuando aún eran plantas. Así que no se sabe si perderla les costó algo.</p>
<h3>Y una sin dejar de ser planta</h3>
<p>En la semilla 8 de las 02:57, el 95 % de la población tenía un techo de 3,8 hacia el año 4,5. Cuatro años después, el 93,5 % eran plantas con más defensa que ese techo, y lo habían conseguido sin pasar por la caza: habían movido el gen de la <b>defensa</b>, no el de la fotosíntesis. La primera versión de este artículo no lo vio porque solo seguía el de la fotosíntesis. Esas plantas tenían un poco de ataque, y no se guardó si comían algo. En la comprobación sí se guardó, y casi todas las que salieron así con la puerta abierta comían presas: contando cada camino abierto por lo que llegó a crecer, solo el 6 % se abrió sin sacar de las presas al menos el 5 % del gasto.</p>
<p>La cuenta es, por tanto, de tres salidas de cuatro pasando por la caza. En otros dos mundos (la semilla 5 de las 02:23 y la 6 de las 02:57) más de la mitad de la población llegó a tener un techo bajo (menos de 7 de 14), y no se vio ninguna salida de ese tipo que prosperase. Con tan pocos casos no se puede decir cuál es el camino habitual.</p>
<h3 id="comprobacion">La comprobación, con 25 mundos nuevos</h3>
<p>Todo lo anterior se vio después de mirar los datos. Para comprobarlo se escribieron antes las preguntas, las definiciones y los criterios, y se simularon mundos nuevos con los parámetros de las 02:57 hasta que la mitad de la población tenía un techo de defensa bajo (menos de 7 de 14). Pasó en 26 de 79 semillas; una se descartó porque ya había salidas. Cada uno de los 25 mundos restantes se copió en el momento de llegar ahí: en una copia todo siguió igual, y en la otra <b>la puerta trasera estaba tapiada</b>: moría quien volvía de la caza a ser planta con más techo. Las dos se siguieron 10 años como mucho. Contaba como salida que el 5 % de la población tuviera más defensa de la que permitía el techo de sus antepasadas.</p>
<ul>
<li><b>La puerta trasera existe en mundos nuevos.</b> Con ella abierta se salió en 15 de los 25: en 10 pasando por la caza (del 23 al 59 %, con un 95 % de confianza) y en 5 sin dejar de ser planta.</li>
<li><b>Tapiarla reduce las salidas.</b> Tapiada, se salió en 7. En 8 mundos solo se salió con la puerta abierta, y en ninguno solo con ella tapiada: es difícil que sea casualidad (p = 0,004). En diez años, los otros caminos no la sustituyen.</li>
<li><b>No se ha demostrado que sea el camino habitual.</b> Fueron 10 de los 15 escapes, una proporción que podría salir por azar (p = 0,15).</li>
<li><b>Ni que haga falta.</b> Con la puerta tapiada se salió en el 28 % de los mundos (del 14 al 48 %).</li>
<li>En 8 de los mundos se hizo una tercera copia sin ataques. No se salió en ninguna, frente a 6 de esos 8 con ataques. No dice por cuál de las dos cosas: sin ataques no hay puerta trasera, pero tampoco motivo para defenderse.</li>
</ul>
<p>Dos cosas, vistas después de mirar los resultados, rebajan lo anterior. La diferencia entre abierta y tapiada depende del listón: con el 5 % de la población, el fijado, es clara; si se pide el 10 % (6 mundos frente a 1) o el 20 % (4 frente a 1), ya no lo es. Y la mitad de las salidas por la caza son pequeñas: se quedan entre el 6 y el 13 % de la población.</p>
<p>¿Les cuesta a las plantas pasar por la caza? Contando a todas las que pierden la fotosíntesis, al principio les va mucho peor que a las plantas topadas: a los diez días dejan 0,23 organismos vivos, ellas incluidas, por cada uno que deja una topada. Las que se asientan como cazadoras quedan casi igual (0,99). Pero 60 de las 68 aperturas por la caza venían de plantas topadas que ya tenían un ataque de 2 o más, y casi todas comían presas: cazaban antes de perder la luz (también esto se vio después). No se ha medido qué les costó a esos linajes.</p>
<p>En esta comprobación, quién es planta se decide con la luz que llega a la latitud de cada organismo, no con la del ecuador como en el resto del artículo (ver «Límites»). Sus cifras solo existen así, y por eso no se comparan con las de los 18 mundos. Con los parámetros de las 02:23 no se ha repetido.</p>
</div>
<div class="texto">
<h2 id="convivencia">¿Se repite la convivencia?</h2>
<p>Para la convivencia se simularon, también con los criterios escritos antes, 12 mundos nuevos con los parámetros de las 03:32 y otras semillas, y otros 12 con tres tablas de claves distintas (cuatro semillas por tabla), 20 años cada uno. Con la semilla 1, el motor de hoy repite el mundo de este artículo muestra a muestra: el caso es real.</p>
<ul>
<li><b>Con los mismos parámetros, no se repite.</b> Ninguno de los 12 cumple el criterio de este artículo; el que más se acerca convive el 4 % del tiempo. Sale lo mismo pidiendo el 10 % a cada grupo y buscando dos años seguidos en cualquier momento. Con 12 mundos se puede decir que no pasa en más de uno de cada cuatro (el intervalo llega al 26 %), no que no pase nunca.</li>
<li><b>Con otras tablas de claves, tampoco:</b> ninguno de 12; el que más, el 37 % del tiempo.</li>
<li><b>Los linajes duraderos de cazadores sí se repiten:</b> en 4 de los 12 mundos con los mismos parámetros, y en 4 de los 12 con otras tablas.</li>
<li><b>Dos grupos de plantas, sin decidir.</b> La defensa forma dos montones, separados por el ataque típico de los cazadores, más de la mitad del tiempo en 1 de los 8 mundos con cazadores suficientes. Por eso aquí se habla de cazadores y plantas a los dos lados de su ataque típico, y no de tres formas de vida.</li>
</ul>
<p>El mundo de las 03:32 que vio el autor no es, por tanto, lo típico ni con sus propios parámetros. El de las 02:57, que solo se diferencia en los días que tiene el año, tampoco cumplía en ninguna de sus ocho semillas, pero eso ya se sabía y no se suma a la comprobación.</p>
</div>

<div class="campo"><div class="texto"><h2>Lo que no salió como se esperaba</h2>
<ul>
<li><b>Cazar no es la única salida.</b> La hipótesis escrita de antemano decía que un gen de la fotosíntesis en un sitio nuevo vendría siempre de un antepasado cazador, y que un solo caso en contra la desmentía. Hubo cuatro. En total, 17 sitios nuevos llegaron al 5 % de la población. Cinco no cuentan aquí, porque ya los traían organismos sembrados al azar al principio: no los produjo la evolución. De los otros doce, ocho vinieron de cazadores y cuatro de plantas que pasaron de un sitio a otro sin dejar de vivir de la luz.</li>
<li><b>El desvío no siempre mejora el techo.</b> De los ocho sitios que vinieron de cazadores, solo cuatro, en tres mundos, permitían más defensa que el anterior. Que tres de las cuatro salidas pasaran por la caza se vio después de mirar los datos: es una pista, no una confirmación.</li>
<li><b>La convivencia es la excepción.</b> El criterio era que los tres grupos fueran abundantes en más de la mitad de las muestras. Lo cumplió uno de los 15 mundos que llegaron al año 10, ninguno de los diez de comprobación y ninguno de los 24 simulados después para repetirlo.</li>
<li><b>La puerta trasera no resultó ser el camino obligado.</b> En la comprobación, con ella tapiada se siguió saliendo en 7 de 25 mundos, y de los 15 que salieron con ella abierta, 5 no pasaron por la caza. También falló una predicción: se esperaba que se topara la mitad de las semillas, y fue un tercio.</li>
<li><b>El mundo de las 02:23 no se repite.</b> Lo que se ve en la semilla guardada no apareció en ninguna de las cinco de comprobación.</li>
</ul></div></div>

<div class="texto">
<h2>Qué se puede concluir</h2>
<p>En el mundo que el autor tenía delante se ve lo que él decía: linajes de cazadores que se diversifican sin dejar de cazar, y plantas a los dos lados del ataque de esos cazadores, durante unos nueve años. Nada de eso está garantizado por las reglas: depende del azar de cada semilla y suele durar años, no toda la simulación.</p>
<p><b>Comprobado con mundos nuevos y criterios escritos antes:</b></p>
<ul>
<li>Los linajes duraderos de cazadores aparecen en otros mundos: en 3 de 5 semillas de comprobación de las 02:57 y en 4 de 12 mundos nuevos con los parámetros de las 03:32.</li>
<li>La convivencia prolongada de cazadores y plantas a los dos lados de su ataque no se repite: ninguno de 24 mundos nuevos.</li>
<li>Se sale del techo de defensa pasando por la caza, y cerrar ese camino reduce las salidas en diez años, aunque no las impide. Que sea el camino habitual no está demostrado.</li>
</ul>
<p><b>Visto al explorar, sin comprobar:</b> que la puerta de vuelta a la luz se cierre con el tiempo en unos mundos y no en otros, que estar protegida se herede peor que estar expuesta, y por qué se sale cazando. Tampoco se sabe si las plantas protegidas y las expuestas son dos grupos o los extremos de uno solo.</p>
<p>Sobre los callejones conviene separar dos cosas. Una es seguir igual porque los genes no dejan otra opción; la otra, seguir igual porque cambiar no compensa. En las plantas con techo bajo hay un límite de la primera clase, calculado, aunque solo dura hasta que un gen cambia de sitio. En los cazadores del mundo de las 03:32, con la vuelta genéticamente abierta, podría ser lo segundo, pero falta medirlo.</p>
<p>La biología tiene preguntas parecidas. Bridgham, Ortlund y Thornton encontraron una proteína que ya no podía recuperar fácilmente su función antigua porque habían cambiado otras piezas a su alrededor. Y en Avida, otro mundo artificial, se ha visto que mutaciones perjudiciales pueden servir de paso hacia algo mejor. Perder la fotosíntesis y acabar siendo una planta mejor defendida se parece a esto último. Es una semejanza, no una prueba de que ocurra por las mismas causas.</p>
<p>También se parece a lo que se ha visto con bacterias: cambiar durante un tiempo lo que se selecciona saca a un gen de un atasco del que no salía (Steinberg y Ostermeier; de Vos y otros). Allí el cambio lo impone el investigador desde fuera; aquí nadie cambia el ambiente, es el linaje el que cambia de oficio.</p>

<h2>Límites</h2>
<ul>
<li>Son pocas semillas: ocho, seis y una de cada uno de los demás archivos. Los tres mundos de 75 letras solo se siguieron entre 5 y 8 años. La comprobación usa un solo juego de parámetros para cada pregunta: el de las 02:57 para la salida del techo y el de las 03:32 para la convivencia. Los de las 02:23 no se han repetido.</li>
<li>Las semillas 1 a 3 de las 02:57, la 1 de las 02:23 y las de los otros cuatro archivos sirvieron para explorar. Como comprobación cuentan las semillas 2 a 6 de las 02:23 y 4 a 8 de las 02:57, y los 49 mundos nuevos.</li>
<li>El protocolo se escribió antes de simular las semillas de comprobación, pero en el repositorio entró a la vez que los datos, así que otra persona no puede comprobarlo. En los 49 mundos nuevos, en cambio, el plan y los criterios están en el repositorio con fecha anterior a las simulaciones.</li>
<li>Los 18 mundos y la comprobación de la salida del techo usan la misma tabla de claves para los genes. Con otras tres, en 12 mundos con los parámetros de las 03:32, la convivencia no llegó al listón en ninguno; el que más, el 37 % del tiempo. Los linajes duraderos de cazadores salen en 4 de esos 12. Lo demás no se ha mirado con otras tablas.</li>
<li>La luz disminuye hacia los polos, y aquí se decide quién «vive de la luz» con lo que hace falta en el ecuador. Algunas plantas con algo de ataque no cubrirían gastos donde están. Si se cuentan como cazadores, la convivencia del mundo de las 03:32 baja del 63 al 47 %, por debajo del listón de la mitad, y la de la semilla 1 de las 02:57 sube del 15 al 46 %. Con ese criterio, ningún mundo llegaría al listón; de los nuevos, tampoco ninguno de los 12 con los mismos parámetros (el que más, el 24 %), y con otras tablas, 1 de 12 y por poco (el 51 %). Con él, la defensa de las plantas forma dos montones en 2 de 11 mundos nuevos: tampoco decide. Las cuatro salidas del techo de los 18 mundos son las mismas con los dos.</li>
<li>La comprobación de la salida del techo decide quién es planta con la luz de cada latitud, y el techo, con la de la fila con más luz. Sus cifras no existen con el umbral del ecuador.</li>
<li>Con una foto cada 40 días se pierden los cambios más breves.</li>
<li>En cromosomas tan cortos los genes chocan casi por fuerza. El único mundo de 75 letras con un cambio de sitio no tenía un techo bajo, así que el callejón de las plantas puede ser propio de los cromosomas cortos.</li>
</ul>

<h2 id="cambios">Qué ha cambiado en esta versión</h2>
<p>Una revisión de la primera versión encontró que las cifras coincidían con los datos, pero que varias frases decían más de lo que los datos permiten. Se ha añadido el cuarto mundo que salió del techo, se ha corregido lo que se decía de la estabilidad de las plantas y se han separado mejor los cálculos de las interpretaciones.</p>
<p>Esta tercera versión, del 28 de diciembre, añade la comprobación con mundos nuevos y criterios escritos antes de simularlos: 25 mundos para la salida del techo por la caza, que se repite, y 24 para la convivencia, que no. Cambian con ella la respuesta corta, las conclusiones, «Lo que no salió» y «Límites», y el artículo deja de hablar de «tres formas de vida», porque no está demostrado que las plantas formen dos grupos.</p>

<h2>Cómo repetirlo</h2>
<p>Los programas, el protocolo y los resultados de cada mundo están en el repositorio, en <code>articulos/callejones-evolutivos</code>. Para un mundo:</p>
<pre>node herramientas/genealogia-cromosoma.mjs --parametros experimentos/parametros-20261226-0257.json \\
     --semilla 1 --anios 20 --muestra 40 --salida /tmp/mundo
node herramientas/analizar-genealogia.mjs --entrada /tmp/mundo --desde 10 --json /tmp/mundo.json</pre>
<p>Las medidas de la tabla son de los años 10 a 20, salvo en el de las 01:24 (años 1 a 4,8). El tramo del mundo de las 03:32 que vio el autor está analizado aparte, en <code>datos/0332-s1-exportado.txt</code>. Las salidas del techo están en <code>datos/salidas-del-techo.txt</code> (con <code>herramientas/puerta-trasera-genealogia.mjs</code>), y la convivencia con el umbral de luz de cada latitud, en <code>datos/umbral-por-latitud.txt</code>; esta última medida se hizo con una versión de <code>analizar-genealogia.mjs</code> que todavía no está en la rama principal.</p>
<p>La comprobación tiene su plan, sus programas y sus resultados en <code>experimentos/08-cromosoma-circular/replica-puerta-trasera</code> (la salida del techo) y en <code>experimentos/comprobaciones-16-19</code> (la convivencia; son sus apartados C2 y C3). Sus informes están copiados en <code>datos/replica-puerta-trasera.txt</code> y <code>datos/convivencia-repetida.txt</code>, y las cuentas hechas después de ver los datos, en los dos ficheros terminados en <code>-posterior.txt</code>.</p>
</div></main>
<footer><div class="texto"><h2>Referencias</h2><ul>
<li>Bridgham, J. T., Ortlund, E. A. y Thornton, J. W. (2009). <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6141187">An epistatic ratchet constrains the direction of glucocorticoid receptor evolution</a>. <i>Nature</i> 461, 515-519.</li>
<li>Lenski, R. E., Ofria, C., Pennock, R. T. y Adami, C. (2003). <a href="https://www.nature.com/articles/nature01568">The evolutionary origin of complex features</a>. <i>Nature</i> 423, 139-144.</li>
<li>Covert, A. W., Lenski, R. E., Wilke, C. O. y Ofria, C. (2013). <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3752215">Experiments on the role of deleterious mutations as stepping stones in adaptive evolution</a>. <i>PNAS</i> 110, E3171-E3178.</li>
<li>de Vos, M. G. J., Dawid, A., Sunderlikova, V. y Tans, S. J. (2015). <a href="https://doi.org/10.1073/pnas.1510282112">Breaking evolutionary constraint with a tradeoff ratchet</a>. <i>PNAS</i> 112, 14906-14911.</li>
<li>Steinberg, B. y Ostermeier, M. (2016). <a href="https://doi.org/10.1126/sciadv.1500921">Environmental changes bridge evolutionary valleys</a>. <i>Science Advances</i> 2, e1500921.</li>
</ul></div></footer>
</body></html>
`;
writeFileSync(new URL('./index.html', import.meta.url), html.replace(/>[^<]+/g, (texto) => texto.replace(/(\d) (?=%|\d{3}\b)/g, '$1\u00a0')));
console.log(`index.html: ${(html.length / 1024).toFixed(0)} KB · duraderos: ${[...m0257, ...m0223, ...m0332, ...cortos].filter((x) => x.d.duradero).map((x) => x.d.entrada).join(', ')}`);
