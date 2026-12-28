# Experimento 16: especialistas y generalistas (armas y talones de Aquiles)

**Característica:** 1, biodiversidad ([FILOSOFIA.md](../../FILOSOFIA.md)).

**Estado: cerrado el 2026-12-29 con resultado negativo, decidido por Juan Luis.** Hechas la fase 0 (piloto) y la 1
(barrido): **la selección no favorece a la vez a especialistas y generalistas** en ninguna de las diez combinaciones. Una
cuenta posterior dice que, con estas reglas, el criterio casi no se podía cumplir (ver «¿Se podía cumplir el criterio?»).
Las fases 2 a 4 no se corren. Hallazgos 16.1 a 16.6 en [HALLAZGOS.md](../HALLAZGOS.md).

Los textos de la fase 1 se corrigieron el 28-12-2026 con una auditoría y con 12 semillas nuevas para 3 armas y `γ` = 1 y 1,5
([RESULTADOS.md](../comprobaciones-16-19/RESULTADOS.md), C5); cambios aprobados por Juan Luis. Lo que esta ficha dice que
«pasará» son predicciones escritas antes de simular. El mecanismo está en `js/motor/armas.js` y sus tests en
`tests/armas-talones.test.js` (los 39 primeros, escritos a partir de esta ficha y no del código); con `armas = 0` los demás
experimentos dan lo mismo, número a número. La herramienta de medida es `herramientas/armas-talones.mjs`; hasta la fusión en
`main` se llamaba `armas.mjs`, y con ese nombre la citan las comprobaciones. Las reglas las propuso Claude a partir de la idea
de Juan Luis, que dio por buenas las decisiones el 2026-12-25 (ver «Decisiones»).

La idea es de Juan Luis (conversación del 2026-12-25):

> En los ecosistemas naturales hay herbívoros que se especializan en alimentarse de determinado
> tipo de vegetales. Esos vegetales, a su vez, intentan defenderse de esos herbívoros. Es una
> carrera armamentística. También pasa en el siguiente nivel trófico: los guepardos están
> especializados en cazar gacelas, pero no cebras. […] ¿Qué reglas tenemos que poner en el
> ecosistema para que haya organismos generalistas conviviendo con organismos especializados?
> Quiero que todos los organismos partan de las mismas reglas y las mismas restricciones y que,
> sin embargo, por selección natural, vayan surgiendo diferentes especies, unas más generalistas,
> otras más especializadas, otras intermedias. […] He pensado que haya diferentes armas y
> diferentes defensas. Desarrollar mucho un arma te impide desarrollar el resto. En cuanto a las
> defensas, quizás sea mejor al revés: ser muy vulnerable a un arma concreta te permite ser
> inexpugnable en el resto.

Tiene un antecedente en sus notas de 2004-2011, «n armas y n escudos» (en
[IDEAS.md](../IDEAS.md), «Armas y escudos»).

## Preguntas

1. Con varias armas y con una vulnerabilidad que no se puede eliminar, sino solo repartir,
   **¿aparecen organismos que viven de cazar?**
2. **¿Conviven especialistas y generalistas?** ¿Con qué valores del exponente `γ` (lo que se
   pierde por repartir el armamento entre varias armas)?
3. ¿Hay **persecución** entre armas y talones (las presas cambian de punto débil y los cazadores
   las siguen), y forma un mosaico en el tablero?
4. ¿Salen **niveles tróficos** sin una regla propia (cazadores que comen cazadores)?
5. Si además la defensa se puede comprar con energía (fase 3, idea de Juan Luis), ¿hay
   **escalada y relajación**, o se vuelve a la paz armada del experimento 6?

## Por qué no basta con lo que ya hay

El experimento 6 ya probó dos armas con sus dos defensas dentro del reparto de 100, y no salió
ningún especialista ([HALLAZGOS.md](../HALLAZGOS.md), 6.2 y 6.8). Tres causas, las dos primeras
medidas y la tercera deducida de la regla:

- **Las dos defensas quedan iguales** (6.8). A la presa la mata su defensa más floja, así que con
  un presupuesto lineal lo mejor es igualarlas.
- **Paz armada** (6.2). Defenderse de todo sale asequible; casi nadie puede comerse a su vecino
  y el ataque queda al nivel de una cifra que no sirve para nada. Sin caza no hay nada en que
  especializarse.
- **El combate `A > D′` no tiene pendiente.** Un poco más de ataque no vale nada hasta que supera
  la defensa del otro.

Este experimento cambia las tres cosas: la vulnerabilidad no se puede eliminar, el combate es una
probabilidad y repartir el armamento tiene un precio que se regula con un exponente.

## En qué cambia el modelo

Todo lo de [ESPECIFICACION.md](../../ESPECIFICACION.md) sigue igual. Lo nuevo se enciende con el
parámetro `armas` (número de tipos de arma, `n`, de 1 a 8); con `armas = 0`, su valor por defecto,
nada de esto interviene, no se gasta ni un número al azar y el motor hace lo mismo que antes. No
se puede encender a la vez que el reparto del experimento 6 ni que la cadena trófica del 4: con
`armas > 0`, `capacidades` y `cadenaTrofica` quedan en `no`. Desde la fusión en `main` (2026-12-29), también el
cromosoma, las rutas metabólicas y las uniones.

### Los genes

Cada organismo tiene dos repartos, los dos con cifras no negativas:

- **Fotosíntesis y armas:** `F + w₁ + … + wₙ = 100`. Llamamos `W = w₁ + … + wₙ` al armamento
  total y `sᵢ = wᵢ / W` a la parte de ese armamento que va al arma `i`.
- **Vulnerabilidades:** `v₁ + … + vₙ = 100`. Es la idea de Juan Luis para las defensas, puesta
  como restricción: se puede concentrar toda la vulnerabilidad en un arma (un talón de Aquiles) y
  ser inmune a las demás, o repartirla, pero no se puede ser invulnerable a todo.

### La luz

De la luz que le toque en ese ciclo recibe la parte `(F / 100)^γF`, sin pasar de su capacidad.
Con `γF = 1`, como en el experimento 6. (Con la luz uniforme de la base, lo que toca en cada ciclo
es `ganancia / 2`.)

### La eficacia de las armas

La eficacia del arma `i` es `eᵢ = (W / 100)^γF · sᵢ^γ`, un número entre 0 y 1.

- `γ` (parámetro `exponenteArmas`) es lo que cuesta repartir el armamento. Con `γ = 1` no cuesta
  nada: tres armas iguales valen un tercio cada una. Con `γ > 1` el reparto se castiga, y con
  `γ < 1` se premia:

  | `γ` | Eficacia de cada arma con tres armas iguales (`W = 100`) |
  |---|---|
  | 0,5 | 0,58 |
  | 1 | 0,33 |
  | 2 | 0,11 |

- `γF` (parámetro `exponenteFotosintesis`) hace lo mismo entre la fotosíntesis y el armamento
  total: con `γF > 1`, ser medio planta y medio cazador rinde menos que la media de los dos.

**Por qué el exponente `γ` se aplica al reparto entre armas y no a cada arma por separado.** La
primera versión de la idea era `eᵢ = (wᵢ / 100)^γ`. Tiene un fallo: con `γ > 1`, los primeros
puntos de armamento de una planta no valen casi nada (la curva es plana en 0) y en cambio le
quitan luz, así que por mutaciones pequeñas una población de plantas no podría dar cazadores
nunca. Con la fórmula de arriba y `γF = 1`, cada punto de armamento vale lo mismo, tenga la
planta muchos o pocos, y el castigo recae solo sobre cómo se reparte. Ese mismo problema
reaparece con `γF > 1`, y por eso el corte entre plantas y animales se deja para la fase 2.

### El ataque

Como el paso 6b del experimento 6: después del salto y antes de reproducirse, cada organismo con
`W > 0` prueba, con probabilidad `frecuenciaAtaque`, una de las 8 casillas vecinas al azar. Si
se sale por un polo o está vacía, no pasa nada. Si hay alguien (un «encuentro»), se lo come con
probabilidad

`p = (e₁ · v′₁ + … + eₙ · v′ₙ) / 100`

donde `v′` son las vulnerabilidades del otro. Si se lo come, la presa muere en el acto (muerte
por depredación), deja libre su casilla y el atacante gana `aprovechamientoPresa · E′` (`E′`, la
reserva de la presa), sin pasar de su capacidad; el resto se pierde. Atacar no cuesta nada, se
gane o se pierda, y el atacante no se cambia de casilla. Se ataca a cualquiera, también a las crías
propias, salvo que se encienda la opción siguiente.

**Opción: gen de parentesco** (`parentesco = si`; por defecto, `no`; pedida por Juan Luis el
2026-12-25). Es el del experimento 6: cada organismo lleva una cadena de 32 bits, a la que le cambia
uno en cada nacimiento, y un umbral que se hereda y muta. No se ataca a quien tenga un grado de
parentesco (bits distintos) menor que el umbral. Usa los parámetros que ya había (`parentesco`,
`sigmaUmbralParentesco`, `umbralParentescoInicialMin` y `Max`). Las corridas previstas van con la
opción apagada, para no mezclar dos mecanismos.

Ejemplos con `n = 3`, `W = 100` y `γ = 2`:

| Atacante | Presa con el talón en el arma 1 | Presa con el talón en otra | Presa con la vulnerabilidad repartida |
|---|---|---|---|
| Especialista del arma 1 | 1 | 0 | 0,33 |
| Generalista (tres armas iguales) | 0,11 | 0,11 | 0,11 |

Con las presas repartidas a partes iguales entre los tres talones, el especialista acierta de
media 1 de cada 3 ataques y el generalista `(1/3)^γ`: empatan con `γ = 1`.

### Mutación

Al nacer una cría:

- En el reparto de fotosíntesis y armas se elige al azar una pareja de las `n + 1` cifras y se
  pasan `sigmaCapacidades · N(0,1)` unidades de una a la otra; las demás no cambian. Si una de las
  dos fuera a quedar por debajo de 0, rebota hacia dentro, igual que en el experimento 6.
- En el de vulnerabilidades, lo mismo con una pareja de las `n` y `sigmaVulnerabilidad · N(0,1)`
  (con una sola arma no hay nada que mutar: la vulnerabilidad es siempre 100).

Sin selección, los dos repartos acabarían uniformes sobre todas las combinaciones posibles.

### Los repartos testigo

Con `testigosArmas = si`, cada organismo lleva además dos repartos de `n` cifras que suman 100 y
no hacen nada: uno es la vara de medir del reparto entre armas (`sᵢ`) y el otro, la de las
vulnerabilidades. Al nacer, en cada uno se pasan unidades entre una pareja de sus `n` cifras,
elegida al azar: `sigmaCapacidades · N(0,1)` en el primero y `sigmaVulnerabilidad · N(0,1)` en el
segundo. Los sembrados los reciben uniformes sobre todas las combinaciones. Como cada cría sortea
más números, la simulación no es la misma con testigos que sin ellos.

**Límite de esta vara de medir.** Sin selección, el testigo de las armas y el reparto de verdad
(`sᵢ`) acaban con la misma distribución, pero no se mueven al mismo ritmo: el testigo da pasos de
`σ / 100` en sus proporciones, y `sᵢ` los da de `σ / W` (hasta el doble en un cazador con
`W = 50`), además de moverse cuando la mutación cae entre la fotosíntesis y un arma. La
comparación vale en el equilibrio; en linajes jóvenes o tras un cambio brusco, el testigo va por
detrás. Hay que tenerlo en cuenta al leer el criterio de convivencia (visto al escribir los tests,
2026-12-25).

### Población inicial

Los dos repartos de cada organismo sembrado, uniformes sobre todas las combinaciones posibles.
Con `siembraArmas = plantas` todos empiezan sin armas (`F = 100`), y las vulnerabilidades siguen
saliendo al azar: sirve para ver si los cazadores aparecen por mutación. Fase de arranque con
reposición, como en el experimento 6.

### Fase 3: la defensa de pago (idea de Juan Luis, 2026-12-25)

> Podemos imponer un coste adicional a la defensa, por ejemplo que, para hacer efectiva la
> defensa, haya que haber invertido suficiente energía en mantener dicha defensa. Cuánta energía
> invierte en mantenerla, eso lo decide un gen de cada individuo. Si mantener las defensas tiene
> un coste energético, los organismos tenderán a ir relajando sus defensas y eso originará
> oportunidades a los carnívoros.

Con `defensaDePago = si`:

- Cada organismo tiene un gen más, `gastoDefensa` (`m ≥ 0`): la energía que gasta **en cada
  ciclo** en mantener su defensa. Se paga con el gasto fijo (paso 2 del turno).
- Su vulnerabilidad total deja de ser 1 y pasa a ser `V = 1 / (1 + m / k)`, con `k` el parámetro
  `costeDefensaMitad`: la energía por ciclo que la reduce a la mitad. Nunca llega a 0.
- La probabilidad de ser comido se multiplica por ella: `p = V′ · (e₁ · v′₁ + … + eₙ · v′ₙ) / 100`.
- `m` muta sumándole `sigmaGastoDefensa · N(0,1)`; si sale negativo, rebota en 0 (−0,01 queda en
  0,01). Los sembrados empiezan con `m = 0`.
- En la contabilidad, lo gastado va al gasto fijo y, aparte, a la partida `gastoDefensa`.

La defensa se paga en energía y no en puntos del reparto para que le cueste lo mismo a una planta
que a un cazador. La forma es suave, sin umbral, porque un umbral no deja pendiente (es lo que
pasó con `A > D′` en el experimento 6).

**Qué arregla y qué no.** En este experimento la defensa nunca es completa, así que si nadie vive
de cazar no será porque las presas se defiendan demasiado: encarecer la defensa no lo arreglaría
(ver «Si nadie vive de cazar»). Lo que la defensa de pago añade es la carrera de «más arma, más
escudo», que las fases 1 y 2 no tienen: allí solo hay persecución entre tipos.

### Los parámetros nuevos

| Parámetro | Por defecto | Qué es |
|---|---|---|
| `armas` | 0 | Tipos de arma, `n`. Con 0, todo esto apagado |
| `exponenteArmas` | 1 | `γ` |
| `exponenteFotosintesis` | 1 | `γF` |
| `sigmaVulnerabilidad` | 2 | Mutación de las vulnerabilidades, en unidades |
| `siembraArmas` | `uniforme` | `uniforme` o `plantas` |
| `testigosArmas` | `no` | Los dos repartos testigo |
| `defensaDePago` | `no` | Fase 3 |
| `costeDefensaMitad` | 0,2 | `k` |
| `sigmaGastoDefensa` | 0,02 | Mutación de `m` |

Además usa tres que ya existían: `frecuenciaAtaque`, `aprovechamientoPresa` y `sigmaCapacidades`.
Los dos exponentes y `k` se pueden cambiar con la simulación en marcha.

## Predicciones (sin comprobar)

Son razonamientos, no resultados. Se escriben antes de simular para poder compararlos después.

1. **Persecución en vez de paz.** A una presa le conviene poner el talón en el arma menos
   frecuente a su alrededor. Esa arma pasa entonces a ser rentable, los cazadores se pasan a ella
   y las presas vuelven a cambiar. En el tablero daría un mosaico de zonas en fases distintas.
2. **Sitio para los dos tipos, con `γ` algo mayor que 1.** El especialista rinde más que el
   generalista dentro de una mancha de presas con su talón, y nada fuera de ella. Los
   especialistas vivirían dentro de las manchas estables, y los generalistas en las fronteras y
   en los relevos. Con `γ ≤ 1` solo habría generalistas; con `γ` grande, solo especialistas.
3. **Nadie tiene el talón en su propia arma.** Los linajes cuyo talón coincide con el arma que
   llevan se comen entre ellos.
4. **Niveles tróficos.** Un cazador también tiene talón, así que quien lleve el arma de ese talón
   se lo come.
5. **Fase 3: el gasto en defensa sigue a la depredación.** Más cazadores, más gasto; con más
   gasto, menos cazadores, y el gasto vuelve a relajarse. Puede dar ciclos. Si `k` es pequeño
   (defensa barata), vuelve la paz armada.

## Si nadie vive de cazar

Es el riesgo principal: si la caza no da de comer, no hay nada en que especializarse. Con los
valores de la base (`mantenimiento = 1`, `frecuenciaAtaque = 0,05`, `aprovechamientoPresa = 0,5`),
un cazador puro rodeado de vecinos cubre su mantenimiento si `p · E′ > 40`, sin contar el coste de
la capacidad ni las casillas vacías (`0,05 · p · 0,5 · E′ > 1`).

Primero, el diagnóstico, con dos cifras: la fracción de ataques que acaban en presa y la energía
que da cada presa frente a lo que da la luz. Después, por este orden:

1. **Que la caza rinda más**, con parámetros que ya existen: `aprovechamientoPresa` de 0,5 a 1 y
   `frecuenciaAtaque` de 0,05 a 0,2.
2. **Más luz** (`ganancia` 10): las presas acumulan más reserva. En el experimento 6, solo con
   mucha luz el ataque quedaba por encima de la cifra sin efecto (hallazgo 6.3).
3. Si sigue sin haber cazadores, hace falta una regla nueva y no un ajuste: que quien lleve más
   armamento ataque más a menudo, o que el cazador ocupe la casilla de su presa. Sería otro
   experimento; tiene relación con el 13 (la velocidad dentro del reparto).

La defensa de pago no está en esta lista por lo dicho arriba.

## Corridas

Base: el [parametros.json](parametros.json) de la carpeta, que es el del experimento 6 (sin ciclos
de luz, `ganancia = 4`) con el tablero de 64 × 32 y `poblacionArranque = 125`, `capacidades = no`, `armas = 3`, `γ = 1`,
`γF = 1` y `testigosArmas = si`. Mismas semillas en todas las variantes de una fase.

| Fase | Qué se cambia | Semillas y años | Para qué |
|---|---|---|---|
| 0. Piloto | `γ = 1`; `ganancia` 4 y 10 × `aprovechamientoPresa` 0,5 y 1 × `frecuenciaAtaque` 0,05 y 0,2 (8 combinaciones) | 3 semillas, 20 años | Pregunta 1. Elegir la combinación con que se hace el resto: la más cercana a la base que pase el criterio |
| 1. Barrido | `γ` = 0,5 / 1 / 1,5 / 2 / 3 × `armas` = 3 y 5 (10 combinaciones) | 6 semillas, 40 años | Preguntas 2, 3 y 4 |
| 2. Plantas y animales | `γF` = 1,5 y 2, con los `γ` de la fase 1 en que haya convivencia (o `γ` = 1,5 y 2 si no la hay) | 6 semillas, 40 años | ¿Se separan plantas y cazadores? ¿Sobreviven los cazadores sembrados? |
| 3. Defensa de pago | `defensaDePago = si`, `k` = 0,05 / 0,2 / 1, sobre la mejor combinación de la fase 1 | 6 semillas, 40 años | Pregunta 5 |
| 4. Robustez | Tablero de 128 × 64; `sigmaCapacidades` a la mitad y al doble; 200 años en una combinación | 6 semillas | ¿Aguanta el resultado? |

Las fases 2 a 4 solo tienen sentido si la fase 1 da algo; si no, se anota el resultado negativo y
se replantean.

### Órdenes

Todas con `herramientas/armas-talones.mjs`, que saca el informe con las medidas y los criterios de abajo
(por la salida estándar; el seguimiento año a año va por la de errores). Hace falta crear antes la
carpeta `resultados/`.

```
P=experimentos/16-especialistas-y-generalistas/parametros.json
R=experimentos/16-especialistas-y-generalistas/resultados

# Fase 0 (piloto): 8 combinaciones, 3 semillas, 20 años
for g in 4 10; do for a in 0.5 1; do for fr in 0.05 0.2; do
  node herramientas/armas-talones.mjs --parametros $P --semillas 1,2,3 --anios 20 --persecucion 20 \
       ganancia=$g aprovechamientoPresa=$a frecuenciaAtaque=$fr > $R/piloto-g$g-a$a-f$fr.txt
done; done; done

# Fase 1 (barrido): 10 combinaciones, 6 semillas, 40 años. ELEGIDA = la combinación que salga de la fase 0
for n in 3 5; do for gm in 0.5 1 1.5 2 3; do
  node herramientas/armas-talones.mjs --parametros $P $ELEGIDA armas=$n exponenteArmas=$gm \
       --salida $R/barrido-n$n-g$gm.csv --mapas $R/barrido-n$n-g$gm-mapas.txt > $R/barrido-n$n-g$gm.txt
done; done
```

Por defecto la herramienta usa las semillas 1 a 6, 40 años, una muestra cada 10 días, medias sobre
los últimos 10 años y los cambios del arma más eficaz en los últimos 30. `--salida` guarda la
serie anual por semilla y `--mapas`, el talón dominante de cada casilla al final de cada año.

## Medidas, fijadas antes de mirar resultados

Sobre los últimos 10 años de cada corrida, por semilla y después la media de las semillas. Las
series anuales y el criterio de persecución usan los últimos 30 años.

**Definiciones.**

- **Cazador:** organismo con `W ≥ 50`. **Planta:** con `F > 50`.
- **Número efectivo de armas** de un organismo: `1 / (s₁² + … + sₙ²)`. Vale 1 en el especialista
  puro y `n` en el generalista perfecto. El **número efectivo de talones** es lo mismo con las
  vulnerabilidades.
- **Especialista:** cazador con `sᵢ ≥ 0,8` en alguna arma. **Generalista:** cazador con número
  efectivo de armas `≥ 0,8 · n`. Los demás, intermedios. Las mismas definiciones se aplican al
  reparto testigo de cada cazador.

**Medidas.**

1. *¿Viven de cazar?* Parte del ingreso total de energía que viene de las presas; fracción de
   cazadores en la población; histograma de `F`.
2. *Especialistas y generalistas.* Fracción de especialistas, de intermedios y de generalistas
   entre los cazadores, y las mismas fracciones en su reparto testigo. Histograma del número
   efectivo de armas, el de verdad y el testigo. Parte de las presas que se come cada grupo.
3. *Persecución.* Serie anual, por tipo, de la eficacia media de cada arma y de la
   vulnerabilidad media a ella; mapa del talón dominante por casilla a final de cada año.
4. *Talón y arma propia.* Entre los cazadores, correlación entre `sᵢ` y `vᵢ`.
5. *Niveles tróficos.* Fracción de las presas comidas que eran cazadores.
6. *Fase 3.* Serie anual del gasto medio en defensa, de la vulnerabilidad total media y de las
   muertes por depredación.

**Criterios.**

- **Hay quien vive de cazar** si, en todas las semillas, al menos el 10 % del ingreso total de
  energía viene de las presas.
- **Conviven especialistas y generalistas** si, en al menos 5 de las 6 semillas, los dos grupos
  son cada uno al menos el 10 % de los cazadores **y** los dos están por encima de su fracción en
  el reparto testigo. Que el histograma sea ancho no basta: sin selección ya lo es, porque el
  reparto uniforme contiene de todo.
- **Hay persecución** si el arma más eficaz de media cambia al menos dos veces en los últimos 30
  años en al menos 5 de las 6 semillas.
- Las predicciones 3 y 4 se dan por cumplidas si la correlación de la medida 4 es negativa en
  todas las semillas, y si al menos el 5 % de las presas comidas eran cazadores.

**Dos medidas añadidas al escribir la herramienta** (2026-12-25), que no cambian los criterios:

- **Los «armados»** (`W ≥ 10`). En las pruebas de humo del motor (2 o 3 años, una semilla) casi
  nadie llegaba a `W ≥ 50`: todos eran plantas con algo de armamento. Para que el informe no se
  quede vacío en ese caso, las medidas 2 y 4 se dan también para los armados. El criterio de
  convivencia sigue siendo el de los cazadores; si hay que cambiarlo, lo decide Juan Luis.
- **El mosaico del reparto testigo.** Los vecinos se parecen también por ser parientes, sin que
  haya persecución. Por eso el informe da la fracción de parejas de vecinos con el mismo talón
  dominante de tres formas: la vista, la que saldría con los mismos talones repartidos al azar y
  la del reparto testigo de las vulnerabilidades. Solo lo que la vista supere a la del testigo se
  puede atribuir a la selección.

## Resultados

### Fase 0 (piloto), 2026-12-25

Ocho combinaciones, semillas 1, 2 y 3, 20 años, `γ = 1`, con el código del commit `a81c4ed`. Medias de
los últimos 10 años y de las tres semillas. Los informes están en `resultados/piloto-*.txt`. Las tres
semillas de las ocho combinaciones acaban vivas y con el tablero casi lleno (de 1 948 a 2 043
organismos de 2 048).

| `ganancia` | `aprovechamientoPresa` | `frecuenciaAtaque` | Ingreso que viene de presas | ¿≥ 10 % en las tres? | Cazadores (`W ≥ 50`) | Armamento medio `W` |
|---|---|---|---|---|---|---|
| 4 | 0,5 | 0,05 (la base) | 7,6 % | no | 0,0002 % | 27 |
| 4 | 0,5 | 0,2 | 11,0 % | **sí** | 0 | 19 |
| 4 | 1 | 0,05 | 13,6 % | **sí** | 0,02 % | 27 |
| 4 | 1 | 0,2 | 24,4 % | **sí** | 0,005 % | 22 |
| 10 | 0,5 | 0,05 | 7,0 % | no | 44 % | 48 |
| 10 | 0,5 | 0,2 | 15,0 % | **sí** | 14 % | 39 |
| 10 | 1 | 0,05 | 13,2 % (9,1 % en la semilla 3) | no | 46 % | 49 |
| 10 | 1 | 0,2 | 28,4 % | **sí** | 22 % | 41 |

- **Cinco de las ocho pasan el criterio** «hay quien vive de cazar».
- **El criterio no garantiza que haya cazadores.** Con luz 4 casi nadie llega a `W ≥ 50`: las presas las
  comen plantas con algo de armamento. Con luz 10 los hay en las cuatro combinaciones.
- **Convivencia: no, en las ocho.** En las cuatro de luz 10, los especialistas son del 15 al 26 % de los
  cazadores y los generalistas del 14 al 23 %, pero estos quedan por debajo de su reparto testigo en
  todas las semillas. Es lo que decía la predicción 2 solo a medias: con `γ ≤ 1` esperaba únicamente
  generalistas. A los 20 años el testigo puede ir por detrás (ver «Límite de esta vara de medir»).
- **Persecución: sí, en las ocho** (el arma más eficaz cambia de 9 a 18 veces en 20 años). No se ha
  comprobado cuántos de esos cambios daría el azar solo: con las tres armas casi igual de eficaces de
  media, bastan diferencias pequeñas. El mosaico de talones apenas supera al del testigo, y en algunas
  semillas queda por debajo.
- **Nadie tiene el talón en su propia arma: sí con luz 10** (correlación de −0,56 a −0,59). Con luz 4 hay
  tan pocos cazadores que esa cifra no dice nada; entre los armados es de −0,32 a −0,45.
- **Niveles tróficos: sí con luz 10, no con luz 4.**

Las ocho tardaron 14 minutos con 6 hilos: unos 10 s de hilo por año y semilla. A ese ritmo, la fase 1
(2 400 años-semilla) son unos 70 minutos con 6 hilos; con 5 armas puede ser más.

**Qué combinación pasa a la fase 1.** Juan Luis eligió el 2026-12-25 la propuesta de abajo. El criterio de la ficha es «la más cercana
a la base que pase». Empatan dos, a un solo cambio de la base (luz 4 con `frecuenciaAtaque` 0,2, y luz 4
con `aprovechamientoPresa` 1), y en ninguna hay cazadores entre los que medir la convivencia, que es la
pregunta de la fase 1. Propuesta de Claude: **`ganancia=10 aprovechamientoPresa=0.5
frecuenciaAtaque=0.2`**, la más cercana a la base que pasa y tiene cazadores (dos cambios; un 14 %, unos
280 por muestra). La alternativa es quedarse en luz 4 y medir la convivencia entre los armados (`W ≥ 10`),
que es cambiar el criterio.

### Fase 1 (barrido), 2026-12-25 y 26

`γ` × número de armas, con `ganancia=10 aprovechamientoPresa=0.5 frecuenciaAtaque=0.2`, semillas 1 a 6, 40
años, motor del commit `0e4a79d`. Medias de los últimos 10 años y de las seis semillas. Las diez corridas
terminaron sin fallos, en 2 h 32 min con 6 hilos. Informes, series y mapas en `resultados/barrido-*`.

| Armas | `γ` | Ingreso de presas | ¿≥ 10 % en las seis? | Cazadores | Especialistas (testigo) | Intermedios | Generalistas (testigo) |
|---|---|---|---|---|---|---|---|
| 3 | 0,5 | 18,7 % | sí | 1,8 % | 6 % (11) | 60 % | **34 %** (31) |
| 3 | 1 | 15,3 % | sí | 13 % | **18 %** (12) | 62 % | 20 % (31) |
| 3 | 1,5 | 12,3 % | no (5) | 28 % | **31 %** (12) | 57 % | 12 % (30) |
| 3 | 2 | 8,5 % | no (1) | 35 % | **42 %** (16) | 50 % | 8 % (22) |
| 3 | 3 | 2,8 % | no (0) | 40 % | **56 %** (8) | 41 % | 3 % (30) |
| 5 | 0,5 | 18,0 % | sí | 2,2 % | 0,4 % (1,1) | 84 % | **16 %** (13) |
| 5 | 1 | 14,0 % | sí | 22 % | **0,8 %** (0,5) | 90 % | 9 % (14) |
| 5 | 1,5 | 7,6 % | no (0) | 46 % | **2,4 %** (0,6) | 92 % | 6 % (13) |
| 5 | 2 | 4,7 % | no (0) | 64 % | **4,3 %** (1,1) | 92 % | 3 % (11) |
| 5 | 3 | 0,9 % | no (0) | 84 % | **11 %** (0,9) | 88 % | 0,7 % (6) |

Los porcentajes de especialistas, intermedios y generalistas son entre los cazadores; en negrita, el grupo
que supera a su testigo.

**Según los criterios de la ficha:**

- **Convivencia: no, en las diez (0 de 6 semillas en todas).** En ninguna superan los dos grupos a la vez
  a su testigo. Con `γ = 0,5` solo lo superan los generalistas; de `γ = 1` en adelante, solo los especialistas
  (con 5 armas y `γ` = 1 o 2, la diferencia con el testigo no se distingue de cero: +0,3 [−0,2, 0,8] y +3,2
  [−0,3, 6,7] puntos). Con 3 armas y `γ` de 1 a 1,5 los dos están presentes (más del 10 % de los cazadores cada
  uno en casi todas las semillas), pero hay menos generalistas de los que habría sin selección.
- **Persecución: confirmada con 3 armas y `γ` de 1 y 1,5** (giro de 0,70 y 0,69; en los testigos, −0,01 y 0,00).
  Los cambios anuales no la demuestran: son los de un sorteo. En las otras ocho no está comprobada. El
  mosaico de talones supera de media al del testigo en las diez, por poco (de 0,6 a 6 puntos), y no en
  todas las semillas.
- **Nadie tiene el talón en su propia arma: sí, en las diez** (correlación de −0,36 a −0,69 entre los cazadores).
- **No hay señal de niveles tróficos:** a los cazadores se los comen en proporción a los que hay, con razones de
  0,81 a 1,16; en 12 semillas nuevas por `γ`, 1,00 [0,99, 1,01] con 1 y 0,94 [0,92, 0,95] con 1,5.
- **La caza aporta más del 10 % de la energía en todas las semillas solo con `γ ≤ 1`;** con `γ = 0,5` la hacen
  casi toda plantas armadas. Al subir `γ` las armas pierden eficacia y la caza da menos,
  pero el número de cazadores sube (no se ha comprobado por qué).

**Frente a las predicciones:** la 2 no se cumple. No sale «solo generalistas» con `γ ≤ 1` ni «solo
especialistas» con `γ` grande: `γ` desplaza la población hacia un lado u otro, y los intermedios son el
grupo mayor salvo con 3 armas y `γ = 3`. La 1 (persecución) se ha comprobado solo en dos de las diez, y ahí se cumple. La 3 (el talón no coincide con el arma propia) se cumple en las diez. La 4 no: no hay señal de niveles tróficos. Con 5 armas
casi no hay especialistas.

**Lectura (de Claude, sin comprobar):** `γ` parece decidir solo hacia dónde empuja la selección, igual
para todos; para que los dos extremos ganen a la vez haría falta algo que premie ser distinto del vecino o
del conjunto, que este montaje no da con fuerza suficiente. El ancho del histograma no sirve de prueba.

### ¿Se podía cumplir el criterio? (cuenta posterior a los datos, 2026-12-29)

El criterio no se cambia: se fijó antes de simular y el resultado sigue siendo negativo. Esto ayuda a leerlo. Sale de
`herramientas/armas-talones-criterio.mjs`, que no simula nada ([salida](resultados/criterio-alcanzable.txt)).

**Lo que es cuenta.** Sin selección, con 3 armas hay un 12 % de especialistas y un 30 % de generalistas; con 5, un 0,8 % y un
13 %. Con 5 armas, llegar al 10 % de especialistas pedía multiplicarlos por 12.

**Lo que sale de un modelo sencillo.** Supone que la ventaja de un arma es solo lo que caza.

- **Con `γ ≥ 1` (8 de las 10 combinaciones) el criterio no se puede cumplir.** Lo que se caza, `Σ sᵢ^γ · vᵢ`, es entonces una
  función recta o curvada hacia arriba del reparto `s`. Haciendo la media de zonas con talones distintos, el reparto igualado es
  siempre el que menos gana, así que los generalistas no pueden superar a su testigo.
- **Con `γ` entre 0,5 y 0,9 es posible, pero con una selección fuerte y justo en las zonas adecuadas:** cumplen de 20 a 28
  casos de 594 con 3 armas, y de 5 a 19 con 5.
- **Con una selección como la de las corridas, no se ve margen.** Los casos del modelo que más se parecen a lo medido dan, hacia
  `γ` = 0,6, un 11-12 % de especialistas y un 31-32 % de generalistas: casi lo mismo que sin selección. El parecido con lo
  medido es solo aproximado.

**El ruido.** Las diferencias con el testigo varían mucho de una semilla a otra. Con 3 armas, para pasar en 5 de 6 semillas ocho
de cada diez veces harían falta unos 9 puntos de ventaja en los dos grupos a la vez; con 5 armas, unos 6.

**Lo que no está medido.** Que los dos estén presentes no prueba que sean dos grupos. El histograma del número efectivo de armas
tiene un solo montón, con la mayoría en medio, y no se ha mirado si un linaje de especialistas sigue siéndolo.

**Fases 2 a 4: no se corren.** La 2 cambia la relación entre plantas y cazadores, y la 3 cambia la defensa contra todas las armas
por igual: ninguna premia a los dos extremos a la vez. La 4 comprobaba la robustez de una convivencia que no ha salido.

## Decisiones

| Qué | Quién y cuándo |
|---|---|
| Varias armas y varias defensas; desarrollar mucho un arma impide desarrollar el resto; ser muy vulnerable a un arma permite ser inexpugnable al resto; reglas iguales para todos | Juan Luis, 2026-12-25 |
| Defensa de pago: mantenerla cuesta energía y cuánto se gasta lo decide un gen | Juan Luis, 2026-12-25 |
| Restricción (repartos que suman 100) en vez de función de costes | Claude, 2026-12-25; aprobado por Juan Luis ese día |
| Vulnerabilidades que suman 100 y combate por probabilidad `Σ eᵢ · v′ᵢ` | Claude, 2026-12-25; aprobado por Juan Luis |
| El exponente `γ` sobre el reparto entre armas (`sᵢ^γ`) y no sobre cada arma; `γF` aparte y con valor 1 en las fases 0 y 1 | Claude, 2026-12-25; aprobado por Juan Luis |
| La defensa de pago como fase 3 y no como remedio de «nadie vive de cazar»; forma `V = 1 / (1 + m / k)` | Claude, 2026-12-25; aprobado por Juan Luis |
| Corridas, definiciones, umbrales (50, 0,8, 10 %, 5 %) y criterios | Claude, 2026-12-25; aprobado por Juan Luis |
| Al escribir la herramienta: las medidas de los «armados» (`W ≥ 10`) y el mosaico del reparto testigo | Claude, 2026-12-25; **sin revisar por Juan Luis** |
| La opción `siembraArmas = plantas`; los valores por defecto `costeDefensaMitad = 0,2` y `sigmaGastoDefensa = 0,02` (en la fase 3 se prueban además `k` = 0,05 y 1); hasta 8 armas | Claude, 2026-12-25; propuesta aceptada por Juan Luis ese día (16.1, 16.2 y 16.3 de `notas/decisiones-pendientes-2026-12-25.txt`) |
| Gen de parentesco con su umbral, como opción apagada por defecto | Juan Luis, 2026-12-25 (16.4 del mismo archivo) |
| La fase 1 se hace con `ganancia=10 aprovechamientoPresa=0.5 frecuenciaAtaque=0.2`, sin cambiar el criterio de convivencia | Propuesta de Claude, elegida por Juan Luis el 2026-12-25 |
| Cerrar con el resultado negativo, sin correr las fases 2 a 4, y apuntar «premiar ser distinto» como idea para un experimento nuevo | Propuesta de Claude, aprobada por Juan Luis el 2026-12-29 |
| Al fusionar en `main`: las armas apagan también el cromosoma, las rutas y las uniones; herramienta y tests renombrados | Claude, 2026-12-29; **sin revisar por Juan Luis** |
| Número 16 | Claude, 2026-12-25: del 9 al 15 están reservados para el reparto EXP y el 7 quedó sin dueño claro al pasar el cromosoma circular al 8 |

## Lo que falta

- **La interfaz.** El experimento se abre desde el selector y sus parámetros salen en el panel, pero no hay modos del mapa ni
  gráficas para las armas y los talones.
- **La pregunta sigue abierta.** La continuación está en [IDEAS.md](../IDEAS.md#premiar-ser-distinto-especialistas-y-generalistas-segundo-intento).
