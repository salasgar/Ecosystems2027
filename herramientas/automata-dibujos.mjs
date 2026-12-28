// Imágenes PNG del autómata de presa y depredador (experimento 20).
//
//   node herramientas/automata-dibujos.mjs --salida F.png --reglas "B3/S23/a1/b1/h0,…" \
//        [--pasos 1000] [--lado 128] [--escala 2] [--columnas 4] [--semilla 1] [--dp 0.3] [--dd 0.05]
//        [--figura "PP/PP"]     en vez de la sopa, una figura en el centro
//        [--fechas 0,100,1000]  una regla en varios pasos, en vez de varias reglas
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { leerRegla } from '../js/automatas/regla.js';
import { crearTablero, dar, ponerFigura, sembrarSopa } from '../js/automatas/tablero.js';
import { colorDe } from '../js/automatas/colores.js';

const o = { salida: 'automata.png', reglas: '', pasos: '1000', lado: '128', escala: '2', columnas: '4', semilla: '1', dp: '0.3', dd: '0.05', figura: '', fechas: '' };
const argumentos = process.argv.slice(2);
for (let i = 0; i < argumentos.length; i += 2) {
  const n = argumentos[i].slice(2);
  if (!(n in o)) { console.error(`Argumento no reconocido: ${argumentos[i]}`); process.exit(1); }
  o[n] = argumentos[i + 1];
}
const lado = Number(o.lado), escala = Number(o.escala), columnas = Number(o.columnas), MARGEN = 6;

const cuadros = [];
for (const texto of o.reglas.split(',')) {
  const t = crearTablero(leerRegla(texto), lado, lado);
  if (o.figura) ponerFigura(t, o.figura); else sembrarSopa(t, Number(o.semilla), Number(o.dp), Number(o.dd));
  for (const fecha of (o.fechas || o.pasos).split(',').map(Number)) {
    while (t.paso < fecha) dar(t);
    cuadros.push(t.casillas.slice());
    console.log(`${cuadros.length}\t${texto}\tpaso ${t.paso}\tpresas ${t.presas}\tdepredadores ${t.depredadores}`);
  }
}
const filas = Math.ceil(cuadros.length / columnas), celda = lado * escala + MARGEN;
const ancho = Math.min(columnas, cuadros.length) * celda - MARGEN, alto = filas * celda - MARGEN;
const crudo = Buffer.alloc((ancho * 3 + 1) * alto, 255);
for (let y = 0; y < alto; y++) crudo[y * (ancho * 3 + 1)] = 0;
cuadros.forEach((c, k) => {
  const x0 = (k % columnas) * celda, y0 = Math.floor(k / columnas) * celda;
  for (let y = 0; y < lado * escala; y++) for (let x = 0; x < lado * escala; x++) {
    const rgb = colorDe(c[Math.floor(y / escala) * lado + Math.floor(x / escala)]);
    crudo.set(rgb, (y0 + y) * (ancho * 3 + 1) + 1 + (x0 + x) * 3);
  }
});
const trozo = (tipo, datos) => {
  const cuerpo = Buffer.concat([Buffer.from(tipo, 'ascii'), datos]);
  const largo = Buffer.alloc(4), crc = Buffer.alloc(4);
  largo.writeUInt32BE(datos.length); crc.writeUInt32BE(crc32(cuerpo));
  return Buffer.concat([largo, cuerpo, crc]);
};
const cabecera = Buffer.alloc(13);
cabecera.writeUInt32BE(ancho, 0); cabecera.writeUInt32BE(alto, 4);
cabecera.set([8, 2, 0, 0, 0], 8);
writeFileSync(o.salida, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo('IHDR', cabecera), trozo('IDAT', deflateSync(crudo, { level: 9 })), trozo('IEND', Buffer.alloc(0))]));
