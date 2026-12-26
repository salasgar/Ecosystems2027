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

const pico = s1.formas[0], final = s1.formas[1];
const arb = arbol(s1, { alto: 520 });
const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Callejones con puerta trasera</title>
<meta name="claude:search" content="Artículo de divulgación sobre vida artificial, en español. Comprueba si en el simulador Ecosystems2027 hay callejones evolutivos: linajes de cazadores que siguen siendo cazadores y plantas atrapadas por el orden de sus genes. Incluye un árbol genealógico, gráficas, tablas, límites y cómo repetirlo.">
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
<p>En un mundo artificial, muchos descendientes de cazadores siguen cazando y muchas plantas siguen siendo como eran. Pero casi ningún callejón está cerrado del todo, y a veces la salida pasa por dejar de ser planta.</p>
<p class="firma">Un análisis de 18 mundos simulados con Ecosystems2027 · 26 de diciembre de 2026 · Simulador e hipótesis: el autor de Ecosystems2027 · Análisis y redacción: Claude</p>
<div class="clave"><span style="--c:var(--ori)">planta, con el gen de la fotosíntesis en su sitio original</span><span style="--c:var(--caz)">cazador</span><span style="--c:var(--nue)">planta, con el gen en un sitio nuevo</span></div>
<div class="scroll arbol">${arb.svg('', 'Árbol genealógico de 90 organismos vivos al final de un mundo: las plantas originales dan cazadores, y de los cazadores salen plantas con el gen de la fotosíntesis en otro sitio')}</div>
<p class="firma">Antepasados de 90 organismos elegidos al azar entre los vivos en el año 20 (archivo de las 02:57, semilla 1). Cada línea es un linaje; el tiempo va hacia la derecha.</p>
</div></header>

<main><div class="texto">
<h2>La pregunta</h2>
<p>El autor del simulador guardó varios mundos porque le parecía ver en ellos tres maneras de vivir que no se mezclaban: depredadores que evolucionan y dan variantes, pero siguen siendo depredadores; organismos que viven de la luz con pocas defensas, y otros que viven de la luz muy defendidos. Es decir, biodiversidad y callejones evolutivos. ¿Es así, o es una impresión?</p>
<p>La respuesta corta tiene tres partes:</p>
<ul>
<li><b>Los linajes duraderos de cazadores existen, pero no en todos los mundos.</b> Aparecen en 8 de los 18. En 5 de esos 8, al menos el 94 % de los descendientes de un cazador siguen cazando un año después.</li>
<li><b>Las tres formas de vida conviven de forma prolongada en un solo mundo,</b> justo el último que guardó el autor. En los demás, la convivencia es breve o no llega a darse.</li>
<li><b>Los callejones son reales, pero tienen salida.</b> El orden de los genes en el cromosoma impide a algunas plantas defenderse. En tres mundos, los que escaparon de ese límite descendían de cazadores que habían perdido la fotosíntesis y volvieron a adquirirla en otro sitio del cromosoma.</li>
</ul>

<h2>Cómo es este mundo</h2>
<p>En Ecosystems2027 cada organismo ocupa una casilla de un planeta con estaciones. Gasta energía por estar vivo y la consigue de la luz, de comerse a un vecino o de ambas cosas. Si reúne bastante, tiene una cría, que hereda su cromosoma con alguna errata.</p>
<p>El cromosoma es un anillo de letras del 0 al 4; en los mundos principales, de solo 30 o 40. Cada capacidad (fotosíntesis, ataque, defensa, reproducción…) tiene una clave de cuatro letras. Donde aparece la clave empieza el gen, y las trece letras siguientes deciden su nivel, de 0 a 14. Un ataque tiene éxito si supera la defensa del atacado.</p>
<p>Como cada gen ocupa 17 letras y el anillo tiene 30, <b>los genes se solapan</b>: una misma letra puede contar para dos capacidades a la vez, y no siempre conviene la misma letra a las dos. En un mundo así, subir la defensa puede estropear la fotosíntesis. Nadie ha programado qué combinaciones son posibles; dependen de dónde haya caído cada gen.</p>

<h2>Qué se midió</h2>
<p>Se repitieron los mundos desde sus archivos de parámetros, guardando cada 40 días el cromosoma de todos los organismos y quién era hijo de quién. Las definiciones se escribieron antes de simular las semillas de comprobación:</p>
<ul>
<li><b>Cazador:</b> tiene ataque, y la luz sola no le cubre los gastos.</li>
<li><b>Planta protegida o expuesta:</b> vive de la luz, y su defensa resiste, o no, a la mitad de los cazadores que hay en ese momento.</li>
<li><b>Conviven</b> las tres si cada una es al menos el 5 % de la población.</li>
<li><b>Linaje duradero de cazadores:</b> dura dos años o más y llega al 1 % de la población.</li>
</ul>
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
<div class="scroll tabla"><table><thead><tr><th class="name">Mundo</th><th>Máximo de cazadores</th><th>Tiempo en que conviven las tres</th><th>Cazadores que siguen a 1 año</th><th>Cazadores que siguen a 4 años</th><th>Expuestas que siguen a 1 año</th><th>Protegidas que siguen a 1 año</th></tr></thead><tbody>${filas}</tbody></table></div></figure></div>
<div class="texto">
<p>El mundo de las 03:32 es el que mejor da la razón al autor. En el tramo que él vio, hasta el año 10,6, los cazadores acababan de asentarse y ya eran cerca de un tercio de la población. Al continuar la simulación, las tres formas convivieron el ${p100(t332.convivencia, 0)} del tiempo entre los años 10 y 20, el único caso que supera el listón de la mitad. El 97 % de los descendientes de cazadores cazaba un año después, y el 78 %, a los cuatro años. Pero tampoco ahí fue para siempre: desde el año 17 los cazadores se desploman, y en el 20 quedan 115 en una población de 56 000.</p>
<p>También hay variantes dentro de un linaje. En la semilla 3 de las 02:57, un único linaje de cazadores nació en el año 6,3 y seguía vivo casi catorce años después. En su mejor momento sumaba 3 968 individuos con 510 cromosomas distintos, que diferían de media en 7 letras de 30. Su ataque había subido de 4 a 8. Había cambiado mucho sin dejar de cazar.</p>
<p>Pero hay excepciones. En la semilla 4 de ese mismo archivo, solo el 9 % de los descendientes de cazadores cazaba un año después: el resto eran plantas protegidas. En la semilla 1 pasó lo mismo, más despacio: a los cuatro años quedaba el 0,3 %. Ahí cazar no fue un destino, sino una etapa.</p>
<p>¿Y viven de verdad de la caza? Casi siempre: en las semillas 4, 6 y 8 de las 02:57, al menos el 98 % de su energía viene de las presas, y en el mundo de las 03:32, el 89 %. La excepción es la semilla 1 de las 02:23, cuyos cazadores conservaban una fotosíntesis débil: ahí solo se puede asegurar el 43 %.</p>
<p>De las tres formas, <b>las plantas muy defendidas son la menos estable</b>: según el mundo, al cabo de un año sigue protegida entre el 5 % y el 97 % de su descendencia, mientras que en las expuestas nunca baja del 67 %. Parte de eso no es culpa suya. Si los cazadores mejoran, una planta deja de contar como protegida sin haber cambiado.</p>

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
<li>02:57, semilla 4: 3,1, apenas por encima del ataque típico de sus cazadores, que era 3.</li>
<li>02:23, semilla 1: 6,5. Los cazadores atacaban con 7.</li>
</ul>
<p>Mejorar letra a letra no sirve de nada contra un techo así. Hay que cambiar un gen de sitio, y para una planta eso es peligroso, porque mientras tanto puede quedarse sin fotosíntesis. Un cazador no tiene ese problema: ya vive sin ella.</p>
<p>Eso es lo que muestra el árbol del principio. Unas plantas perdieron el gen de la fotosíntesis y vivieron de la caza, de media, algo más de un año. Mientras cazaban podían acumular cambios en el trozo de cromosoma donde había estado el gen. Después una sola letra creó la clave en otro sitio, y sus descendientes volvieron a la luz con un techo de defensa de 14.</p>
<figure><figcaption><b>Tres cromosomas del mismo mundo</b> (02:57, semilla 1, año 15), los más comunes de cada grupo. Cada fila marca las letras que ocupa un gen: en color, las que suman; en gris, las que no encajan.</figcaption>
<h3>Planta original</h3>${cromosoma(pico.original.comun[0])}
<h3>Cazador</h3>${cromosoma(pico.cazador.comun[0])}
<h3>Planta con el gen en un sitio nuevo</h3>${cromosoma(pico.nuevo.comun[0])}</figure>
<p>En los tres mundos con techo bajo, esas nuevas plantas acabaron siendo mayoría en algún momento: el 93 %, el 99 % y el 61 % de la población. En los tres, prácticamente todas descendían de cazadores.</p>
</div>

<div class="campo"><div class="texto"><h2>Lo que no salió como se esperaba</h2>
<ul>
<li><b>Cazar no es la única salida.</b> La hipótesis escrita de antemano decía que un gen de la fotosíntesis en un sitio nuevo vendría siempre de un antepasado cazador, y que un solo caso en contra la desmentía. Hubo cuatro. De los doce sitios nuevos que llegaron al 5 % de la población, ocho vinieron de cazadores y cuatro de plantas que pasaron de un sitio a otro sin dejar de vivir de la luz.</li>
<li><b>El desvío no siempre mejora el techo.</b> De los ocho sitios que vinieron de cazadores, solo cuatro, en tres mundos, permitían más defensa que el anterior. Que las tres mayorías salieran de cazadores se vio después de mirar los datos: es una pista, no una confirmación.</li>
<li><b>La convivencia es la excepción.</b> El criterio era que las tres formas fueran abundantes en más de la mitad de las muestras. Lo cumplió un mundo de 18, y ninguno de los diez de comprobación.</li>
<li><b>El mundo de las 02:23 no se repite.</b> Lo que se ve en la semilla guardada no apareció en ninguna de las cinco de comprobación.</li>
</ul></div></div>

<div class="texto">
<h2>Qué se puede concluir</h2>
<p>La impresión del autor es correcta para el mundo que tenía delante y para varios más: hay linajes que se diversifican sin dejar de cazar, y plantas expuestas cuyos descendientes siguen expuestos. No es una propiedad garantizada de esas reglas. Depende del azar de cada semilla y suele durar años, no toda la simulación.</p>
<p>Sobre los callejones conviene separar dos cosas. Una es seguir igual porque los genes no dejan otra opción; la otra, seguir igual porque cambiar no compensa. En las plantas con techo bajo se ha encontrado lo primero. En los cazadores del mundo de las 03:32, con la vuelta genéticamente abierta, parece lo segundo.</p>
<p>La biología tiene preguntas parecidas. Bridgham, Ortlund y Thornton encontraron una proteína que ya no podía recuperar fácilmente su función antigua porque habían cambiado otras piezas a su alrededor. Y en Avida, otro mundo artificial, se ha visto que mutaciones perjudiciales pueden servir de paso hacia algo mejor. Perder la fotosíntesis y acabar siendo una planta mejor defendida se parece a esto último. Es una semejanza, no una prueba de que ocurra por las mismas causas.</p>

<h2>Límites</h2>
<ul>
<li>Son pocas semillas: ocho, seis y una de cada uno de los demás archivos. Los tres mundos de 75 letras solo se siguieron entre 5 y 8 años.</li>
<li>Las semillas 1 a 3 de las 02:57, la 1 de las 02:23 y las de los otros cuatro archivos sirvieron para explorar. Como comprobación solo cuentan las semillas 2 a 6 de las 02:23 y 4 a 8 de las 02:57.</li>
<li>Con una foto cada 40 días se pierden los cambios más breves.</li>
<li>En cromosomas tan cortos los genes chocan casi por fuerza. El único mundo de 75 letras con un cambio de sitio no tenía un techo bajo, así que el callejón de las plantas puede ser propio de los cromosomas cortos.</li>
</ul>

<h2>Cómo repetirlo</h2>
<p>Los programas, el protocolo y los resultados de cada mundo están en el repositorio, en <code>articulos/callejones-evolutivos</code>. Para un mundo:</p>
<pre>node herramientas/genealogia-cromosoma.mjs --parametros experimentos/parametros-20261226-0257.json \\
     --semilla 1 --anios 20 --muestra 40 --salida /tmp/mundo
node herramientas/analizar-genealogia.mjs --entrada /tmp/mundo --desde 10 --json /tmp/mundo.json</pre>
<p>Las medidas de la tabla son de los años 10 a 20, salvo en el de las 01:24 (años 1 a 4,8). El tramo del mundo de las 03:32 que vio el autor está analizado aparte, en <code>datos/0332-s1-exportado.txt</code>.</p>
</div></main>
<footer><div class="texto"><h2>Referencias</h2><ul>
<li>Bridgham, J. T., Ortlund, E. A. y Thornton, J. W. (2009). <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6141187">An epistatic ratchet constrains the direction of glucocorticoid receptor evolution</a>. <i>Nature</i> 461, 515-519.</li>
<li>Lenski, R. E., Ofria, C., Pennock, R. T. y Adami, C. (2003). <a href="https://www.nature.com/articles/nature01568">The evolutionary origin of complex features</a>. <i>Nature</i> 423, 139-144.</li>
<li>Covert, A. W., Lenski, R. E., Wilke, C. O. y Ofria, C. (2013). <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3752215">Experiments on the role of deleterious mutations as stepping stones in adaptive evolution</a>. <i>PNAS</i> 110, E3171-E3178.</li>
</ul></div></footer>
</body></html>
`;
writeFileSync(new URL('./index.html', import.meta.url), html.replace(/>[^<]+/g, (texto) => texto.replace(/(\d) (?=%|\d{3}\b)/g, '$1\u00a0')));
console.log(`index.html: ${(html.length / 1024).toFixed(0)} KB · duraderos: ${[...m0257, ...m0223, ...m0332, ...cortos].filter((x) => x.d.duradero).map((x) => x.d.entrada).join(', ')}`);
