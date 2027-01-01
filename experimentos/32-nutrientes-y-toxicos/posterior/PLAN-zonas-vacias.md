# ¿Por qué se quedan zonas vacías? Prueba posterior a la tanda

Escrito el 2026-12-31, después de ver la tanda y antes de simular nada de esto. Las dos explicaciones son de Claude; sin revisar por Juan Luis.

En las cinco tablas de especialistas queda siempre vacía alguna zona. Dos explicaciones:

- **La zona es pobre.** Un organismo nace con 70 de reserva, cría al pasar de 180 y cada cría le cuesta 107. Si le sobra *m* por ciclo, tarda 110/*m* ciclos en tener
  la primera y 107/*m* en cada una de las siguientes, y en cada ciclo muere con probabilidad 0,002. Las crías que espera dejar son e^(−0,22/m) / (1 − e^(−0,214/m)), sin
  contar mutaciones ni falta de sitio. Son una justa con *m* ≈ 0,31. Por debajo, la zona no se puede poblar aunque se llegue a ella.
- **Nadie puede cruzar.** El conjunto de rutas que sirve allí está a varios cambios de los vecinos.

**Lo que se simula:** las cinco tablas de especialistas, mundo `completo`, semillas 11 a 18 (nuevas).

1. `mortalidad`: 5 años con mortalidad 0,0005 en vez de 0,002. El límite baja a *m* ≈ 0,08, menos que el margen de todas las zonas.
2. `largo`: 25 años con la mortalidad de la tanda.

**Se miran** las seis zonas con margen de 0,31 o menos: B en la 23, A en la 60, A y A+C en la 87, B en la 168 y A en la 203. Son 48 casos en cada serie. Ocupada: 20 organismos o más al acabar, como en la tanda, donde lo estaban 0 de 48.

- **Es la pobreza** si con menos mortalidad se ocupan 24 o más de los 48 y con 25 años, 5 o menos.
- **Es el cruce** si con menos mortalidad siguen vacías (5 o menos) y con 25 años se ocupan 24 o más.
- Cualquier otra cosa es no concluyente. Con menos mortalidad también hay menos huecos y menos nacimientos por año: si no se ocupan, no quedará descartada la pobreza.

**Lo que espero:** la pobreza, en las dos series.

---

**Corrección, escrita después de simular.** La cuenta de arriba está mal en un punto: la probabilidad de morir no es 0,002 por ciclo, sino 0,002 por cada casilla vecina ocupada, y un organismo aislado no muere por azar. El límite de 0,31 vale con una vecina; con dos es 0,63 (y 0,08 y 0,16 con
mortalidad 0,0005). Ni las zonas elegidas ni los criterios cambian: 0,0005 deja el límite cuatro veces más bajo en cualquier caso.

**Resultado:** 41 de 48 con menos mortalidad y 0 de 48 con 25 años. Según el criterio, es la pobreza. Detalle en `zonas-vacias.txt`.
