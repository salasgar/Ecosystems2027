// Tabla única de parámetros del experimento. De aquí salen los valores por
// defecto, la validación, los avisos y el panel de la interfaz.
//
// `cambio` dice qué hay que hacer si el parámetro se toca con la simulación en marcha:
//   'nada'       se lee en cada ciclo; basta con cambiarlo
//   'luz'        hay que recalcular la luz del día
//   'derivados'  hay que recalcular los valores derivados de cada organismo
//   'mortalidad' hay que volver a sortear el próximo ciclo candidato de cada organismo
//   'reiniciar'  solo se aplica al crear un mundo nuevo

export const GRUPOS = [
  { clave: 'tablero', nombre: 'Tablero y calendario' },
  { clave: 'energia', nombre: 'Energía' },
  { clave: 'trueque', nombre: 'Minerales y trueque (experimento 26)' },
  { clave: 'movimiento', nombre: 'Desplazamiento' },
  { clave: 'reproduccion', nombre: 'Reproducción y mutación' },
  { clave: 'cuerpo', nombre: 'Tamaño del cuerpo (experimento 31)' },
  { clave: 'mortalidad', nombre: 'Mortalidad' },
  { clave: 'luz', nombre: 'Competencia por la luz (experimento 27)' },
  { clave: 'recursos', nombre: 'Recursos que se agotan (experimento 29)' },
  { clave: 'capacidades', nombre: 'Ataque, fotosíntesis y defensa' },
  { clave: 'uniones', nombre: 'Uniones entre madre e hija (experimento 25)' },
  { clave: 'cromosoma', nombre: 'Cromosoma circular (experimento 8)' },
  { clave: 'rutas', nombre: 'Rutas metabólicas al azar (experimento 17)' },
  { clave: 'parasitos', nombre: 'Parásitos con un hospedador modelo (experimento 24)' },
  { clave: 'suelo', nombre: 'Suelo que hacen los muertos (experimento 30)' },
  { clave: 'carrona', nombre: 'Carroña (experimento 28)' },
  { clave: 'siembra', nombre: 'Población inicial' },
  { clave: 'cadena', nombre: 'Cadena trófica (experimento 4)' },
  { clave: 'armas', nombre: 'Armas y talones de Aquiles (experimento 16)' },
];

export const DEFINICIONES = [
  // --- Tablero y calendario
  { clave: 'columnas', grupo: 'tablero', nombre: 'Columnas (longitud)', defecto: 128, min: 8, max: 1024, entero: true, cambio: 'reiniciar',
    ayuda: 'La longitud da la vuelta: la última columna es vecina de la primera.' },
  { clave: 'filas', grupo: 'tablero', nombre: 'Filas (latitud)', defecto: 64, min: 8, max: 512, entero: true, cambio: 'reiniciar',
    ayuda: 'De polo a polo. La fila de arriba es la más al norte.' },
  { clave: 'ciclosPorDia', grupo: 'tablero', nombre: 'Ciclos de reloj por día', defecto: 100, min: 4, max: 10000, entero: true, cambio: 'luz',
    ayuda: 'Duración de un ciclo día-noche.' },
  { clave: 'diasPorAnio', grupo: 'tablero', nombre: 'Días por año', defecto: 356, min: 4, max: 10000, entero: true, cambio: 'luz',
    ayuda: 'Duración del año.' },
  { clave: 'inclinacion', grupo: 'tablero', nombre: 'Inclinación del eje (°)', defecto: 23.44, min: 0, max: 89, cambio: 'luz',
    ayuda: 'Con 0 no hay estaciones. Los círculos polares quedan a 90° menos este valor.' },

  // --- Energía
  { clave: 'modoLuz', grupo: 'energia', nombre: 'Luz', defecto: 'binaria', cambio: 'luz',
    opciones: [['binaria', 'Todo o nada'], ['elevacion', 'Según la altura del sol'], ['uniforme', 'Uniforme: sin día ni noche']],
    ayuda: 'Todo o nada: cada ciclo con luz da la misma energía. Según la altura del sol: más energía a mediodía y cerca del trópico. Uniforme: g/2 en cada ciclo y en cada casilla, lo mismo al día que en el ecuador con todo o nada; sin noche ni estaciones.' },
  { clave: 'ganancia', grupo: 'energia', nombre: 'Energía por ciclo de luz (g)', defecto: 2.4, min: 0, max: 1000, cambio: 'nada',
    ayuda: 'Con luz todo o nada, cada latitud tiene luz la mitad del año: un sedentario necesita g/2 mayor que su gasto por ciclo.' },
  // Luz que cambia poco a poco (experimento 6). Con 0 años de cambio, la luz es siempre g.
  { clave: 'aniosCambioLuz', grupo: 'energia', nombre: 'Cambio de luz: años que dura', defecto: 0, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Con 0, la luz no cambia. Con otro valor, la energía por ciclo de luz pasa en línea recta de g al valor final a lo largo de estos años, y luego se queda en el valor final.' },
  { clave: 'inicioCambioLuz', grupo: 'energia', nombre: 'Cambio de luz: año en que empieza', defecto: 0, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Años simulados que pasan con la luz en g antes de que empiece a cambiar.' },
  { clave: 'gananciaFinal', grupo: 'energia', nombre: 'Cambio de luz: energía por ciclo al acabar', defecto: 2.4, min: 0, max: 1000, cambio: 'nada',
    ayuda: 'Solo cuenta si el cambio de luz dura más de 0 años.' },
  { clave: 'mantenimiento', grupo: 'energia', nombre: 'Gasto por seguir vivo', defecto: 1, min: 0, max: 1000, cambio: 'derivados',
    ayuda: 'Unidades de energía por ciclo de reloj.' },
  { clave: 'costeCapacidad', grupo: 'energia', nombre: 'Gasto por unidad de capacidad (b)', defecto: 2e-5, min: 0, max: 10, cambio: 'derivados',
    ayuda: 'Gasto extra por ciclo, proporcional a la capacidad de almacenamiento.' },

  // Genes testigo. Con «uno» (por defecto) el motor hace lo de los experimentos 1-6.
  { clave: 'testigos', grupo: 'energia', nombre: 'Genes testigo', defecto: 'uno', cambio: 'reiniciar',
    opciones: [['uno', 'Uno: el de la velocidad, gratis'], ['cinco', 'Uno por gen: velocidad, capacidad, umbral, reserva y fidelidad']],
    ayuda: 'Un testigo muta igual que su gen y no hace nada: si un gen se mueve igual que su testigo, es deriva y no selección. Con uno por gen, cada cría sortea más números al azar, así que la simulación ya no es la misma que con uno aunque los testigos sean gratis.' },
  { clave: 'costeTestigos', grupo: 'energia', nombre: 'Coste de los genes testigo', defecto: 'si', cambio: 'derivados',
    opciones: [['si', 'Pagan lo mismo que su gen'], ['no', 'Gratis']],
    ayuda: 'Solo con un testigo por gen. Con coste, lo que un gen se separe de su testigo se debe a lo que el gen hace, no a lo que cuesta. Gratis, los testigos solo derivan y no le quitan energía a nadie.' },

  // --- Dos minerales y trueque (experimento 26). Con «No», nada de este grupo interviene.
  { clave: 'trueque', grupo: 'trueque', nombre: 'Dos minerales y trueque entre vecinos', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No'], ['si', 'Sí: hacen falta los dos para criar y se pueden cambiar con un vecino']],
    ayuda: 'En unas zonas del tablero abunda el mineral A y en las otras el B. Cada organismo lleva el gen de disposición al trueque: la probabilidad de ofrecer y la de aceptar. Un trato solo se cierra si los dos quieren y a cada uno le sobra lo que da. No funciona con la cadena trófica.' },
  { clave: 'contrasteMinerales', grupo: 'trueque', nombre: 'Contraste entre zonas', defecto: 0.8, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Con 0, todas las casillas dan lo mismo de los dos. Con 0,8, cada zona da 1,8 partes del suyo y 0,2 del otro. La suma de los dos es siempre la misma. Con 1, en cada zona falta del todo uno de los dos.' },
  { clave: 'franjasMinerales', grupo: 'trueque', nombre: 'Parejas de zonas', defecto: 1, min: 1, max: 512, entero: true, cambio: 'reiniciar',
    ayuda: 'Con 1, medio tablero para cada mineral (y dos fronteras, porque el tablero da la vuelta). Con más, zonas más estrechas que se alternan. Conviene que el doble de este número divida a las columnas.' },
  { clave: 'aporteMineral', grupo: 'trueque', nombre: 'Lo que da una casilla de cada mineral por ciclo, de media', defecto: 0.1, min: 0, max: 1e6, cambio: 'reiniciar' },
  { clave: 'mineralPorCria', grupo: 'trueque', nombre: 'Lo que gasta una cría de cada mineral', defecto: 10, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Sin esa cantidad de los dos no se puede criar. La cría nace sin nada guardado.' },
  { clave: 'reservaMineral', grupo: 'trueque', nombre: 'Lo que se puede guardar de cada mineral', defecto: 40, min: 0, max: 1e6, cambio: 'reiniciar' },
  { clave: 'frecuenciaTrueque', grupo: 'trueque', nombre: 'Ofertas por ciclo con disposición 1', defecto: 0.1, min: 0, max: 1, cambio: 'nada',
    ayuda: 'En cada ciclo, un organismo ofrece a un vecino con esta probabilidad multiplicada por su disposición.' },
  { clave: 'loteTrueque', grupo: 'trueque', nombre: 'Lo que se cambia en cada trato', defecto: 2, min: 1e-6, max: 1e6, cambio: 'nada' },
  { clave: 'turnoTrueque', grupo: 'trueque', nombre: 'Ofrecer cuesta el turno', defecto: 'si', cambio: 'nada',
    opciones: [['si', 'Sí: quien ofrece no puede criar en ese ciclo'], ['no', 'No: ofrecer es gratis']] },
  { clave: 'truequeMueve', grupo: 'trueque', nombre: 'Los tratos mueven los minerales', defecto: 'si', cambio: 'nada',
    opciones: [['si', 'Sí'], ['no', 'No: control, se hacen los tratos pero no cambia nada de manos']] },
  { clave: 'tipoCambio', grupo: 'trueque', nombre: 'Tipo de cambio', defecto: 'fijo', cambio: 'reiniciar',
    opciones: [['fijo', 'Uno por uno'], ['heredable', 'Un gen: cuánto pide cada uno por unidad']],
    ayuda: 'Con el gen, hay trato si el producto de lo que piden los dos no pasa de 1, y se cierra en el punto medio. Muta con la σ logarítmica de los otros genes.' },
  { clave: 'precioInicial', grupo: 'trueque', nombre: 'Precio que pide cada uno al empezar', defecto: 0.5, min: 1e-3, max: 1e3, cambio: 'reiniciar' },
  { clave: 'sigmaTrueque', grupo: 'trueque', nombre: 'Mutación de la disposición (σ)', defecto: 0.05, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Se suma una normal de esta desviación; lo que se salga de 0 o de 1 rebota hacia dentro. Su testigo muta igual y no hace nada.' },
  { clave: 'truequeInicialMin', grupo: 'trueque', nombre: 'Disposición al empezar: mínimo', defecto: 0, min: 0, max: 1, cambio: 'reiniciar' },
  { clave: 'truequeInicialMax', grupo: 'trueque', nombre: 'Disposición al empezar: máximo', defecto: 0, min: 0, max: 1, cambio: 'reiniciar' },

  // --- Desplazamiento
  { clave: 'costeMovimiento', grupo: 'movimiento', nombre: 'Coste del salto (k)', defecto: 5e-4, min: 0, max: 1000, cambio: 'derivados',
    ayuda: 'Cada salto cuesta k · peso^β · velocidad^α (α = 3 y β = 2 si no se cambian).' },
  { clave: 'expVelocidad', grupo: 'movimiento', nombre: 'Exponente de la velocidad en el coste (α)', defecto: 3, min: 0.5, max: 6, cambio: 'derivados',
    ayuda: 'Con α > 1 hay una velocidad óptima intermedia; con α = 1 el coste por casilla recorrida no depende de la velocidad.' },
  { clave: 'expPeso', grupo: 'movimiento', nombre: 'Exponente del peso en el coste (β)', defecto: 2, min: 0, max: 4, cambio: 'nada',
    ayuda: 'Cuánto castiga el peso al moverse.' },
  { clave: 'rebotePolos', grupo: 'movimiento', nombre: 'Rebote en los polos', defecto: 'no', cambio: 'nada',
    opciones: [['no', 'No: se quedan pegados'], ['si', 'Sí: el rumbo se refleja']],
    ayuda: 'Para los que tienen rumbo. Si el paso se sale por un polo, se invierte la componente norte-sur del rumbo y lo da con el rumbo nuevo.' },
  { clave: 'pesoCapacidad', grupo: 'movimiento', nombre: 'Peso por unidad de capacidad (a)', defecto: 0.1, min: 0, max: 1000, cambio: 'derivados',
    ayuda: 'peso = energía + a · capacidad + c.' },
  { clave: 'pesoBase', grupo: 'movimiento', nombre: 'Peso base (c)', defecto: 10, min: 0, max: 1e6, cambio: 'derivados',
    ayuda: 'peso = energía + a · capacidad + c.' },
  { clave: 'saltarBarreras', grupo: 'movimiento', nombre: 'Saltar por encima de las barreras', defecto: 'no', cambio: 'nada',
    opciones: [['no', 'No: una barrera en el camino corta el salto'], ['si', 'Sí: solo cuenta la casilla de llegada']],
    ayuda: 'Con «No», un salto que atraviesa una casilla de barrera (aunque solo la roce) se revierte. Con «Sí», un organismo rápido puede pasar por encima de una barrera fina si la casilla de llegada está libre.' },

  // --- Reproducción y mutación
  { clave: 'costeCriaFijo', grupo: 'reproduccion', nombre: 'Coste fijo de reproducirse', defecto: 30, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Se paga además de la reserva que recibe la cría.' },
  { clave: 'costeCriaProporcional', grupo: 'reproduccion', nombre: 'Coste proporcional a la reserva dada', defecto: 0.1, min: 0, max: 100, cambio: 'nada',
    ayuda: 'Coste total = reserva dada + fijo + proporcional · reserva dada.' },
  { clave: 'radioCria', grupo: 'reproduccion', nombre: 'Radio de nacimiento (casillas)', defecto: 1, min: 1, max: 50, entero: true, cambio: 'nada',
    ayuda: 'La cría nace en una casilla libre a esta distancia como mucho. Con 1 son las 8 vecinas.' },
  { clave: 'criasTrasBarrera', grupo: 'reproduccion', nombre: 'Crías al otro lado de una barrera', defecto: 'no', cambio: 'nada',
    opciones: [['no', 'No: la cría no nace si hay una barrera en medio'], ['si', 'Sí: solo cuenta la casilla donde nace']],
    ayuda: 'Con «No», la cría no nace si el segmento entre su progenitor y la casilla sorteada toca una barrera. Con «Sí», solo importa que la casilla donde nace no sea barrera.' },
  { clave: 'sigmaVelocidad', grupo: 'reproduccion', nombre: 'Mutación de la velocidad (σ)', defecto: 0.03, min: 0, max: 10, cambio: 'nada',
    ayuda: 'Se suma una normal de esta desviación; si sale negativa, queda en 0. Su gen testigo muta igual.' },
  { clave: 'sigmaFidelidad', grupo: 'reproduccion', nombre: 'Mutación de la fidelidad al rumbo (σ)', defecto: 0.03, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Solo en los herederos. Se suma una normal de esta desviación; lo que se salga de 0 o de 1 rebota hacia dentro.' },
  { clave: 'sigmaLog', grupo: 'reproduccion', nombre: 'Mutación de los otros genes (σ logarítmica)', defecto: 0.1, min: 0, max: 5, cambio: 'nada',
    ayuda: 'Capacidad, umbral y reserva al nacer se multiplican por e elevado a una normal de esta desviación.' },
  { clave: 'distanciaHeredable', grupo: 'reproduccion', nombre: 'Distancia de nacimiento como gen', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: vale el radio de nacimiento'], ['si', 'Sí: cada uno hereda la suya']],
    ayuda: 'La cría nace a la distancia que diga el gen de su progenitor, en una dirección al azar; si esa casilla está ocupada o cae fuera por un polo, no nace. Sustituye al radio de nacimiento. El gen muta como los otros (σ logarítmica), no baja de 1 casilla, no cuesta energía y tiene un testigo. No actúa con la cadena trófica.' },
  { clave: 'distanciaCriaInicialMin', grupo: 'reproduccion', nombre: 'Distancia de nacimiento inicial, mínimo', defecto: 1, min: 1, max: 1000, cambio: 'reiniciar' },
  { clave: 'distanciaCriaInicialMax', grupo: 'reproduccion', nombre: 'Distancia de nacimiento inicial, máximo', defecto: 8, min: 1, max: 1000, cambio: 'reiniciar' },

  // --- Tamaño del cuerpo (experimento 31; ver tamano.js). Con «No», nada de esto interviene.
  { clave: 'tamano', grupo: 'cuerpo', nombre: 'Tamaño del cuerpo como gen', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No'], ['si', 'Sí: de él salen la captación, el gasto y lo que cuesta una cría']],
    ayuda: 'Cada organismo hereda, con mutación, un tamaño s. La capacidad, el umbral y la reserva dejan de ser genes: los fija el tamaño. Lleva un testigo. No actúa con la cadena trófica ni con las rutas metabólicas.' },
  { clave: 'expCaptacion', grupo: 'cuerpo', nombre: 'Exponente de la captación de luz', defecto: 2, min: 0, max: 6, cambio: 'derivados',
    ayuda: 'La luz que se recibe se multiplica por s elevado a este número. 2: como la superficie.' },
  { clave: 'expMantenimiento', grupo: 'cuerpo', nombre: 'Exponente del mantenimiento', defecto: 3, min: 0, max: 6, cambio: 'derivados',
    ayuda: 'El gasto por seguir vivo se multiplica por s elevado a este número. 3: como el volumen.' },
  { clave: 'expCria', grupo: 'cuerpo', nombre: 'Exponente del coste de la cría', defecto: 3, min: 0, max: 6, cambio: 'derivados',
    ayuda: 'La reserva que recibe la cría, y con ella el coste proporcional, van como s elevado a este número. Con 0, todas las crías cuestan lo mismo.' },
  { clave: 'expFuerza', grupo: 'cuerpo', nombre: 'Exponente de la fuerza', defecto: 3, min: 0, max: 6, cambio: 'derivados',
    ayuda: 'Con ataque y defensa, las dos cifras se multiplican por s elevado a este número. Con 0, el tamaño no cuenta en una pelea.' },
  { clave: 'reservaCriaTamano', grupo: 'cuerpo', nombre: 'Reserva de una cría de tamaño 1', defecto: 50, min: 0.001, max: 1e6, cambio: 'derivados',
    ayuda: 'La madre paga además el coste fijo y el proporcional.' },
  { clave: 'almacenTamano', grupo: 'cuerpo', nombre: 'Crías que caben en el almacén', defecto: 1.2, min: 1, max: 1e6, cambio: 'derivados',
    ayuda: 'Capacidad = este número por lo que cuesta una cría. Con números grandes casi todos tienen la reserva llena y la energía deja de decidir quién cría. Con números cercanos a 1, los que gastan mucho por ciclo no llegan nunca a juntar lo de una cría: la capacidad se llena antes de pagar el gasto.' },
  { clave: 'sigmaTamano', grupo: 'cuerpo', nombre: 'Mutación del tamaño (σ logarítmica)', defecto: 0.05, min: 0, max: 5, cambio: 'nada',
    ayuda: 'El tamaño al nacer es el de la madre por e elevado a una normal de esta desviación. Lo mismo su testigo.' },
  { clave: 'tamanoInicialMin', grupo: 'cuerpo', nombre: 'Tamaño inicial, mínimo', defecto: 0.5, min: 0.001, max: 1000, cambio: 'reiniciar' },
  { clave: 'tamanoInicialMax', grupo: 'cuerpo', nombre: 'Tamaño inicial, máximo', defecto: 2, min: 0.001, max: 1000, cambio: 'reiniciar' },

  // --- Mortalidad
  { clave: 'mortalidad', grupo: 'mortalidad', nombre: 'Muerte al azar por vecino (μ)', defecto: 3.5e-6, min: 0, max: 0.1, cambio: 'mortalidad',
    ayuda: 'Probabilidad de morir en cada ciclo = μ · número de casillas ocupadas de las 8 de alrededor. Aislado, no muere por azar.' },
  { clave: 'vecinasMinimas', grupo: 'mortalidad', nombre: 'Vecinas que se cuentan como mínimo', defecto: 0, min: 0, max: 8, entero: true, cambio: 'nada',
    ayuda: 'Con 0, cada organismo muere según las vecinas que tenga de verdad, y uno aislado no muere nunca por azar. Con 8, todos mueren con la misma probabilidad (8 · μ por ciclo), estén rodeados o solos.' },

  // --- Competencia por la luz (experimento 27). Con «No», nada de este grupo interviene.
  { clave: 'zonasLuz', grupo: 'luz', nombre: 'La luz se reparte por zonas', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: cada casilla recibe la suya'], ['si', 'Sí: los de la misma zona se la quitan unos a otros']],
    ayuda: 'El tablero se parte en zonas cuadradas. A cada zona llega la luz de todas sus casillas, y los que viven en ella la toman por orden: cada uno captura una fracción de la que han dejado los anteriores. Esa fracción (la captura) y la altura son dos genes. No funciona con las rutas metabólicas; en la cadena trófica solo cuenta para las plantas.' },
  { clave: 'ladoZona', grupo: 'luz', nombre: 'Lado de la zona (casillas)', defecto: 4, min: 1, max: 64, entero: true, cambio: 'reiniciar',
    ayuda: 'Con 4, zonas de 4 × 4 = 16 casillas. Con 1, cada organismo está solo en su zona y no compite con nadie por la luz. Si el lado no divide al del tablero, las últimas zonas son más pequeñas.' },
  { clave: 'ordenLuz', grupo: 'luz', nombre: 'Quién toma la luz primero', defecto: 'altura', cambio: 'nada',
    opciones: [['altura', 'El más alto'], ['edad', 'El más viejo'], ['sorteo', 'Lo decide un sorteo al nacer, para toda la vida']],
    ayuda: 'Solo la altura se hereda. Con los otros dos órdenes el gen de la altura no hace nada (pero sigue costando lo que diga su coste).' },
  { clave: 'suerteAltura', grupo: 'luz', nombre: 'Suerte en el orden (unidades de altura)', defecto: 0, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Solo si va primero el más alto. Con 0, el más alto va siempre delante. Con otro valor, a la altura de cada uno se le suma esta cantidad multiplicada por un número entre 0 y 1 que se saca al nacer y dura toda la vida, como si unos nacieran en mejor sitio que otros: cuanto mayor, menos vale ganar altura.' },
  { clave: 'aprovechamientoLuz', grupo: 'luz', nombre: 'Luz que se aprovecha como mucho por ciclo', defecto: 4, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Unidades de energía por ciclo y organismo. Lo que se captura de más no le sirve a quien lo captura.' },
  { clave: 'excesoLuz', grupo: 'luz', nombre: 'Qué pasa con la luz capturada de más', defecto: 'pierde', cambio: 'nada',
    opciones: [['pierde', 'Se pierde: es sombra para los de detrás'], ['vuelve', 'Vuelve a la zona, para los siguientes (control)']],
    ayuda: 'Control: con «Vuelve», lo que se captura de más no hace sombra a los de detrás. Comparar las dos opciones no basta para saber por qué se captura más o menos, porque también cambia lo que cada uno gana para sí; está explicado en la ficha del experimento 27.' },
  { clave: 'costeAltura', grupo: 'luz', nombre: 'Coste de la altura por ciclo', defecto: 0.1, min: 0, max: 1000, cambio: 'derivados',
    ayuda: 'Energía por ciclo y por unidad de altura.' },
  { clave: 'costeCaptura', grupo: 'luz', nombre: 'Coste de la captura por ciclo', defecto: 0, min: 0, max: 1000, cambio: 'derivados',
    ayuda: 'Energía por ciclo de quien captura toda la luz que le llega; con menos captura, en proporción.' },
  { clave: 'capturaFija', grupo: 'luz', nombre: 'Captura igual para todos (0 = la del gen)', defecto: 0, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Con 0, cada uno captura lo que diga su gen. Con otro valor, todos capturan esa fracción y el gen no hace nada (pero sigue costando lo que diga su coste).' },
  { clave: 'sigmaCaptura', grupo: 'luz', nombre: 'Mutación de la captura (σ)', defecto: 0.05, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Se suma una normal de esta desviación; lo que se salga de 0 o de 1 rebota hacia dentro. Su testigo muta igual, no hace nada y es gratis.' },
  { clave: 'sigmaAltura', grupo: 'luz', nombre: 'Mutación de la altura (σ)', defecto: 0.1, min: 0, max: 1000, cambio: 'nada',
    ayuda: 'Se suma una normal de esta desviación; si sale negativa, se le cambia el signo. Su testigo muta igual, no hace nada y es gratis.' },
  { clave: 'capturaInicialMin', grupo: 'luz', nombre: 'Captura al empezar: mínimo', defecto: 0, min: 0, max: 1, cambio: 'reiniciar' },
  { clave: 'capturaInicialMax', grupo: 'luz', nombre: 'Captura al empezar: máximo', defecto: 1, min: 0, max: 1, cambio: 'reiniciar' },
  { clave: 'alturaInicialMin', grupo: 'luz', nombre: 'Altura al empezar: mínimo', defecto: 0, min: 0, max: 1e6, cambio: 'reiniciar' },
  { clave: 'alturaInicialMax', grupo: 'luz', nombre: 'Altura al empezar: máximo', defecto: 0, min: 0, max: 1e6, cambio: 'reiniciar' },

  // --- Recursos que se agotan (experimento 29). Con 0 recursos, nada de este grupo interviene.
  { clave: 'recursos', grupo: 'recursos', nombre: 'Número de recursos', defecto: 0, min: 0, max: 4, entero: true, cambio: 'reiniciar',
    ayuda: 'Con 0, no hay. Todas las casillas tienen existencias de todos los recursos, por igual. Cada organismo reparte una unidad entre ellos (sus aptitudes, que se heredan) y come una vez por ciclo en una casilla al azar de su vecindario. Se suma a la luz: para que solo se viva de los recursos, la energía por ciclo de luz tiene que ser 0. No funciona con la cadena trófica.' },
  { clave: 'agotamientoRecursos', grupo: 'recursos', nombre: 'Los recursos se agotan', defecto: 'si', cambio: 'reiniciar',
    opciones: [['si', 'Sí: comer baja las existencias'], ['comun', 'Control: lo comido se descuenta por igual de todos'], ['no', 'No: están siempre en el tope']] },
  { clave: 'reposicionRecurso', grupo: 'recursos', nombre: 'Reposición de cada recurso por casilla y ciclo', defecto: 0.2, min: 0, max: 1e6, cambio: 'reiniciar',
    ayuda: 'En unidades de energía. Entre todos los recursos, es lo que puede mantener el tablero: con menos que el gasto por seguir vivo, no puede haber un organismo en cada casilla.' },
  { clave: 'topeRecurso', grupo: 'recursos', nombre: 'Existencias máximas de cada recurso por casilla', defecto: 20, min: 0, max: 1e9, cambio: 'reiniciar' },
  { clave: 'voracidadRecurso', grupo: 'recursos', nombre: 'Parte de las existencias que se come con toda la aptitud', defecto: 0.25, min: 0, max: 1, cambio: 'reiniciar' },
  { clave: 'exponenteRecursos', grupo: 'recursos', nombre: 'Coste de ser generalista (exponente)', defecto: 1.5, min: 0.1, max: 10, cambio: 'reiniciar',
    ayuda: 'De cada recurso se come la aptitud elevada a este exponente. Con 1, repartirse entre varios recursos no cuesta nada; con 2, quien se reparte por igual entre dos come la mitad que un especialista si hay lo mismo de los dos.' },
  { clave: 'radioRecurso', grupo: 'recursos', nombre: 'Radio en el que se come (casillas)', defecto: 1, min: 0, max: 50, entero: true, cambio: 'reiniciar',
    ayuda: 'Con 0, cada uno come solo de su casilla y nadie compite por los recursos.' },
  { clave: 'sigmaRecursos', grupo: 'recursos', nombre: 'Mutación de las aptitudes (σ)', defecto: 0.05, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Al nacer, se pasa una cantidad normal de esta desviación de un recurso a otro, elegidos al azar; lo que se salga rebota. La suma sigue siendo 1. Un reparto testigo muta igual y no hace nada.' },
  { clave: 'efectoRecursos', grupo: 'recursos', nombre: 'Las aptitudes sirven para algo', defecto: 'si', cambio: 'reiniciar',
    opciones: [['si', 'Sí'], ['no', 'No: control, todos comen por igual de todo']] },
  { clave: 'aptitudInicial', grupo: 'recursos', nombre: 'Aptitudes al empezar', defecto: 'generalista', cambio: 'reiniciar',
    opciones: [['generalista', 'Todos iguales: repartidas por igual'], ['especialista', 'Todos iguales: solo el primer recurso'], ['azar', 'Cada uno las suyas, al azar']] },

  // --- Ataque, fotosíntesis y defensa (experimento 6). Con «No», nada de este grupo interviene.
  { clave: 'capacidades', grupo: 'capacidades', nombre: 'Reparto en ataque, fotosíntesis y defensa', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: todos viven solo de la luz'], ['absolutas', 'Sí: las tres cifras valen tal cual'], ['proporcionales', 'Sí: las tres cifras se multiplican por la reserva']],
    ayuda: 'Cada organismo reparte 100 unidades entre ataque, fotosíntesis y defensa. Recibe de la luz la parte que diga su fotosíntesis y se come a un vecino si su ataque supera la defensa del otro. Con «se multiplican por la reserva», las tres capacidades son proporcionales a la energía que tiene cada uno: los pequeños son más vulnerables y producen menos.' },
  { clave: 'frecuenciaAtaque', grupo: 'capacidades', nombre: 'Intentos de ataque por ciclo', defecto: 0.05, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Probabilidad de que, en un ciclo, un organismo con ataque mayor que 0 pruebe una de las 8 casillas vecinas, al azar. Si hay alguien y su ataque supera la defensa del otro, se lo come.' },
  { clave: 'aprovechamientoPresa', grupo: 'capacidades', nombre: 'Parte de la presa que se aprovecha', defecto: 0.5, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Fracción de la energía de la presa que pasa a quien se la come (sin pasar de su capacidad). El resto se pierde.' },
  { clave: 'reservaReferencia', grupo: 'capacidades', nombre: 'Reserva de referencia (E₀)', defecto: 100, min: 1e-3, max: 1e9, cambio: 'nada',
    ayuda: 'Solo con las cifras multiplicadas por la reserva: un organismo con esta energía recibe de la luz lo mismo que con las cifras tal cual; con el doble, el doble.' },
  { clave: 'costeReserva', grupo: 'capacidades', nombre: 'Gasto por el tamaño de la reserva (q)', defecto: 0, min: 0, max: 100, cambio: 'nada',
    ayuda: 'Solo con las cifras multiplicadas por la reserva: seguir vivo cuesta además, en cada ciclo, q · (E/E₀)². Con el doble de reserva se paga cuatro veces más, mientras que la luz solo da el doble: así el tamaño tiene un techo. Con 0 no lo hay.' },
  { clave: 'sigmaCapacidades', grupo: 'capacidades', nombre: 'Mutación del reparto (σ, en unidades)', defecto: 2, min: 0, max: 100, cambio: 'nada',
    ayuda: 'Al nacer, se pasa una cantidad normal de esta desviación de una de las capacidades a otra, elegidas al azar. La suma sigue siendo 100.' },
  { clave: 'parentesco', grupo: 'capacidades', nombre: 'Gen de parentesco', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: se ataca a cualquiera'], ['si', 'Sí: no se ataca a los parientes cercanos']],
    ayuda: 'Cada organismo lleva una cadena de 32 bits; a cada cría le cambia un bit. El grado de parentesco entre dos es el número de bits distintos (1 entre progenitor y cría, 2 entre hermanos, unos 16 entre extraños). Nadie ataca a otro cuyo grado esté por debajo de su umbral, que es un gen. Con el cromosoma circular (experimento 8) también vale, si están encendidos su ataque y su defensa: la cadena y el umbral se heredan aparte y no ocupan sitio en el cromosoma. Vale también con las armas del experimento 16.' },
  { clave: 'sigmaUmbralParentesco', grupo: 'capacidades', nombre: 'Mutación del umbral de parentesco (σ)', defecto: 0.5, min: 0, max: 33, cambio: 'nada',
    ayuda: 'Se suma una normal de esta desviación; lo que se salga de 0 o de 33 rebota hacia dentro.' },
  { clave: 'combate', grupo: 'capacidades', nombre: 'Resultado de un ataque', defecto: 'determinista', cambio: 'nada',
    opciones: [['determinista', 'Gana siempre la cifra mayor'], ['azar', 'Se sortea: cada uno saca un número entre 0 y su cifra']],
    ayuda: 'Con sorteo, el atacante saca un número al azar (uniforme) entre 0 y su ataque, y el atacado otro entre 0 y su defensa: gana el atacante si su número es mayor. Con ataque A y defensa D, gana con probabilidad A/(2D) si A es menor que D, y 1 − D/(2A) si es mayor.' },
  { clave: 'tiposAtaque', grupo: 'capacidades', nombre: 'Tipos de ataque', defecto: 'uno', cambio: 'reiniciar',
    opciones: [['uno', 'Uno'], ['dos', 'Dos, cada uno con su defensa']],
    ayuda: 'Con dos, las 100 unidades se reparten entre cinco cifras: ataque 1, defensa 1, ataque 2, defensa 2 y fotosíntesis. La defensa 1 solo sirve contra el ataque 1, y la 2 contra el 2. En cada ataque se usa uno de los dos tipos.' },
  { clave: 'eleccionAtaque', grupo: 'capacidades', nombre: 'Quién decide el tipo de ataque', defecto: 'fija', cambio: 'reiniciar',
    opciones: [['fija', 'La misma probabilidad para todos'], ['hereditaria', 'Un gen de cada organismo']],
    ayuda: 'Solo con dos tipos de ataque. Con «un gen», cada organismo lleva su propia probabilidad de usar el ataque 1, que hereda con mutación; al empezar se sortea entre 0 y 1.' },
  { clave: 'probAtaque1', grupo: 'capacidades', nombre: 'Probabilidad de usar el ataque 1', defecto: 2 / 3, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Solo con dos tipos de ataque y la misma probabilidad para todos. Con 2/3, el ataque 1 se usa el doble de veces que el 2.' },
  { clave: 'sigmaProbAtaque1', grupo: 'capacidades', nombre: 'Mutación de la probabilidad de usar el ataque 1 (σ)', defecto: 0.05, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Solo si la decide un gen. Se suma una normal de esta desviación; lo que se salga de 0 o de 1 rebota hacia dentro.' },
  { clave: 'caracteristicaNeutra', grupo: 'capacidades', nombre: 'Característica sin efecto', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No'], ['si', 'Sí: una cifra más que no sirve para nada']],
    ayuda: 'Añade al reparto de las 100 unidades una cifra que no hace nada. Muta igual que las demás: el valor que alcanza dice cuánto puede mantener la mutación sola una cifra inútil, y sirve para comparar con el ataque.' },
  { clave: 'ataqueInicialMin', grupo: 'capacidades', nombre: 'Ataque al empezar: mínimo', defecto: 0, min: 0, max: 100, cambio: 'reiniciar' },
  { clave: 'ataqueInicialMax', grupo: 'capacidades', nombre: 'Ataque al empezar: máximo', defecto: 100, min: 0, max: 100, cambio: 'reiniciar',
    ayuda: 'Ataque y defensa se sortean en sus rangos (repitiendo si suman más de 100) y la fotosíntesis es el resto. Con los dos máximos a 0, todos empiezan como plantas puras.' },
  { clave: 'defensaInicialMin', grupo: 'capacidades', nombre: 'Defensa al empezar: mínimo', defecto: 0, min: 0, max: 100, cambio: 'reiniciar' },
  { clave: 'defensaInicialMax', grupo: 'capacidades', nombre: 'Defensa al empezar: máximo', defecto: 100, min: 0, max: 100, cambio: 'reiniciar' },
  { clave: 'umbralParentescoInicialMin', grupo: 'capacidades', nombre: 'Umbral de parentesco al empezar: mínimo', defecto: 0, min: 0, max: 33, cambio: 'reiniciar' },
  { clave: 'umbralParentescoInicialMax', grupo: 'capacidades', nombre: 'Umbral de parentesco al empezar: máximo', defecto: 33, min: 0, max: 33, cambio: 'reiniciar',
    ayuda: 'Con umbral 0 se ataca a todos; con más de 32, a nadie.' },

  // --- Uniones entre madre e hija (experimento 25). Con «No», nada de este grupo interviene.
  { clave: 'uniones', grupo: 'uniones', nombre: 'Las hijas pueden nacer unidas a su madre', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No'], ['si', 'Sí, según el gen de apego de la madre']],
    ayuda: 'Cada organismo lleva el gen de apego: la probabilidad de que cada hija suya nazca unida a él, en una de las 8 casillas vecinas. Una colonia es un grupo conectado por uniones. La unión se deshace al morir uno de los dos o al cambiar de casilla. Por sí sola no da ni quita nada: lo que hace va en las dos opciones siguientes. No funciona con la cadena trófica ni con la distancia de nacimiento heredable.' },
  { clave: 'defensaUnida', grupo: 'uniones', nombre: 'Los unidos se defienden', defecto: 'no', cambio: 'nada',
    opciones: [['no', 'No'], ['si', 'Sí: hay que ganar a la presa y a cada uno de los unidos a ella']],
    ayuda: 'Quien ataca a un organismo tiene que ganarle a él y también, uno por uno, a los que estén unidos directamente a él (menos a sí mismo, si es uno de ellos). Cuenta la mayor de las defensas, no la suma.' },
  { clave: 'probDefensaUnida', grupo: 'uniones', nombre: 'Probabilidad de que cada unido defienda', defecto: 1, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Solo si los unidos se defienden. En cada ataque se sortea, para cada unido a la presa, si la defiende. Con 1 defienden siempre; cuanto menor, menos vale estar unido.' },
  { clave: 'anclaUnida', grupo: 'uniones', nombre: 'Los unidos no se mueven', defecto: 'no', cambio: 'nada',
    opciones: [['no', 'No: se mueven, y al cambiar de casilla se sueltan'], ['si', 'Sí: ni saltan ni pagan el salto']],
    ayuda: 'Con «sí», quien está unido a alguien se queda en su casilla hasta que el otro muere.' },
  { clave: 'sigmaApego', grupo: 'uniones', nombre: 'Mutación del apego (σ)', defecto: 0.05, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Se suma una normal de esta desviación; lo que se salga de 0 o de 1 rebota hacia dentro. El testigo del apego muta igual y no hace nada.' },
  { clave: 'apegoInicialMin', grupo: 'uniones', nombre: 'Apego al empezar: mínimo', defecto: 0, min: 0, max: 1, cambio: 'reiniciar' },
  { clave: 'apegoInicialMax', grupo: 'uniones', nombre: 'Apego al empezar: máximo', defecto: 0, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Con los dos a 0, todos empiezan siendo solitarios.' },

  // --- Cromosoma circular (experimento 8). Con «No», nada de este grupo interviene.
  { clave: 'cromosoma', grupo: 'cromosoma', nombre: 'Cromosoma circular', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No'], ['si', 'Sí: las capacidades se leen de un cromosoma de letras']],
    ayuda: 'Cada organismo lleva un cromosoma circular de letras (0 a 4; el 0 sale el 40 % de las veces, el 1 el 30 %, el 2 el 20 %, el 3 el 9 % y el 4 el 1 %). Tiene una capacidad si en su cromosoma aparece el código de 4 letras de esa capacidad, y con más nivel cuantas más de las 13 letras siguientes coincidan (de 1 a 14). Siempre hay dos capacidades: la fotosíntesis (de la luz recibe nivel/14; sin el código, nada) y una sin efecto, que sirve de vara de medir. Más abajo se pueden encender el ataque y la defensa (hasta cuatro tipos), la movilidad, la reproducción, el almacenamiento, el umbral de reproducción, la energía que se da a la cría, la distancia de nacimiento y la longevidad. Lo que se hereda y muta son las letras. Con «Sí», el reparto de arriba pasa a «las cifras valen tal cual» con la característica sin efecto.' },
  { clave: 'longitudCromosoma', grupo: 'cromosoma', nombre: 'Letras del cromosoma (al empezar, si la longitud cambia)', defecto: 150, min: 5, max: 2000, entero: true, cambio: 'reiniciar',
    ayuda: 'Con más letras hay más sitios donde puede aparecer un código por azar. Cada capacidad completa ocupa 17: con pocas letras no caben todas enteras y tienen que competir por el sitio.' },
  { clave: 'mutacionLetra', grupo: 'cromosoma', nombre: 'Mutación: probabilidad por letra', defecto: 0.002, min: 0, max: 1, cambio: 'nada',
    ayuda: 'En cada nacimiento (y en cada clon), cada letra del cromosoma cambia con esta probabilidad. La letra nueva se sortea con las frecuencias de las letras, así que puede salir la misma.' },
  { clave: 'mutacionLongitudCiclo', grupo: 'cromosoma', nombre: 'Mutación: insertar o borrar una letra, probabilidad por individuo y ciclo', defecto: 0, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'En cada ciclo, cada organismo vivo tiene esta probabilidad de que su cromosoma cambie en una letra: la mitad de las veces se inserta una nueva al azar, en cualquier sitio, y la otra mitad se borra una de las que tiene. Da igual cuántas letras tenga. El cambio le afecta a él desde ese momento y lo heredan las crías que tenga después. Con 0,0002, a cada uno le toca una vez cada 5000 ciclos, de media. Con 0, la longitud no cambia.' },
  { clave: 'mutacionLongitud', grupo: 'cromosoma', nombre: 'Regla antigua: insertar o borrar al nacer, probabilidad por letra', defecto: 0, min: 0, max: 0.5, cambio: 'reiniciar',
    ayuda: 'La regla con la que se hicieron las primeras corridas del experimento 19; se conserva para poder repetirlas. Con 0, apagada. Con otro valor, en cada nacimiento (y en cada clon) cada letra tiene esta probabilidad de provocar un cambio de longitud: la mitad de las veces se borra y la otra mitad se inserta delante de ella una letra nueva al azar. Así la longitud se hereda y evoluciona.' },
  { clave: 'costeLetra', grupo: 'cromosoma', nombre: 'Gasto por letra del cromosoma', defecto: 0, min: 0, max: 10, cambio: 'derivados',
    ayuda: 'Energía que cuesta en cada ciclo cada letra del cromosoma, haga algo o no. Con 0,001, un cromosoma de 150 letras cuesta 0,15 por ciclo, además del gasto por seguir vivo.' },
  { clave: 'longitudMaxima', grupo: 'cromosoma', nombre: 'Letras como máximo, si la longitud cambia', defecto: 1000, min: 20, max: 5000, entero: true, cambio: 'reiniciar',
    ayuda: 'Solo si se insertan y borran letras. Es el sitio que se reserva en memoria para cada cromosoma: al que ha llegado a este tope no se le insertan más. Si es menor que las letras al empezar, se sube hasta ellas.' },
  { clave: 'herenciaCromosoma', grupo: 'cromosoma', nombre: 'Herencia del cromosoma', defecto: 'si', cambio: 'nada',
    opciones: [['si', 'Sí: la cría lleva el del progenitor, con mutaciones'], ['no', 'No (control): cada cría lleva uno nuevo al azar']],
    ayuda: 'El control sin herencia: si la vida se enciende igual cuando las crías no heredan nada, no era selección.' },
  { clave: 'semillaCodigo', grupo: 'cromosoma', nombre: 'Tabla del código (0 = la de la nota)', defecto: 0, min: 0, max: 4294967295, entero: true, cambio: 'reiniciar',
    ayuda: 'Con 0, la fotosíntesis es la secuencia 1024 1023100201103 de la nota. Con otro número, las secuencias se sortean con él: sirve para comprobar que el resultado no depende de una secuencia concreta.' },
  // Reproducción sexual y ambiente que cambia (experimento 23; ver sexo.js y ambiente.js).
  { clave: 'sexo', grupo: 'cromosoma', nombre: 'Reproducción sexual', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: la cría copia a su progenitor'], ['siempre', 'Siempre que haya pareja'], ['gen', 'Según un gen: es una capacidad más del cromosoma']],
    ayuda: 'Una cría sexual lleva un trozo del cromosoma de otro organismo: se hacen dos cortes al azar, y de la pareja lleva el arco que queda entre los dos y del progenitor, el resto. La pareja es un vecino al azar (no hay sexos) y no pone energía. Si no hay vecino, la cría es asexual. Con «según un gen», cada organismo lo intenta con probabilidad nivel/14.' },
  { clave: 'parejaSexo', grupo: 'cromosoma', nombre: 'Sexo según un gen: quién puede ser pareja', defecto: 'cualquiera', cambio: 'nada',
    opciones: [['cualquiera', 'Cualquier vecino'], ['dispuesta', 'Solo quien también quiera, según su gen']],
    ayuda: 'Solo con el sexo según un gen. Con «cualquier vecino», quien cría con sexo entrega medio cromosoma a genes de otro que quizá no haga nunca lo mismo por él. Con «solo quien también quiera», el vecino acepta con la probabilidad que le dé su propio nivel; si no acepta, la cría es asexual.' },
  { clave: 'radioPareja', grupo: 'cromosoma', nombre: 'Sexo: hasta qué distancia se busca pareja (casillas)', defecto: 1, min: 1, max: 50, entero: true, cambio: 'nada',
    ayuda: 'La pareja se elige al azar entre los organismos del cuadrado de este radio alrededor del que cría.' },
  { clave: 'costeSexo', grupo: 'cromosoma', nombre: 'Sexo: coste de cada cría sexual', defecto: 0, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Energía que paga quien se reproduce por cada cría sexual, además de lo que cuesta cualquier cría. Si no le llega, no cría en ese ciclo.' },
  { clave: 'mezclaSexo', grupo: 'cromosoma', nombre: 'Sexo: qué lleva la cría de cada uno', defecto: 'arco', cambio: 'nada',
    opciones: [['arco', 'Un arco del cromosoma de la pareja y el resto del progenitor'], ['entero', 'El cromosoma entero de uno de los dos, a cara o cruz (control)']],
    ayuda: 'El control sin mezcla: hay pareja y cada uno pone lo mismo de media, pero ninguna cría combina genes de los dos. Lo que cambie entre una opción y la otra se debe a la recombinación.' },
  { clave: 'aniosAmbiente', grupo: 'cromosoma', nombre: 'Ambiente: años entre un cambio y el siguiente', defecto: 0, min: 0, max: 1e6, cambio: 'reiniciar',
    ayuda: 'Con 0, el ambiente no cambia. Con otro valor, cada tantos años cambian algunas letras de la secuencia de cada capacidad útil: las que daban nivel dejan de darlo y hay que dar con las nuevas. No cambian los códigos, ni la movilidad, el sexo y la capacidad sin efecto.' },
  { clave: 'letrasAmbiente', grupo: 'cromosoma', nombre: 'Ambiente: letras que cambian cada vez, por capacidad', defecto: 1, min: 1, max: 13, entero: true, cambio: 'reiniciar',
    ayuda: 'Cuántas de las 13 letras de nivel de cada capacidad útil cambian en cada cambio de ambiente.' },
  // Más capacidades leídas del cromosoma. Con «No» en las tres, todo va como con la fotosíntesis sola.
  { clave: 'ataqueCromosoma', grupo: 'cromosoma', nombre: 'Capacidades: ataque y defensa', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: nadie ataca a nadie'], ['si', 'Sí: se leen del cromosoma']],
    ayuda: 'El ataque y la defensa son dos capacidades más, cada una con su secuencia de 17 letras y su nivel de 0 a 14. Se pelea como en el experimento 6: quien tiene ataque prueba de vez en cuando una casilla vecina y, si hay alguien y su ataque supera la defensa del otro, se lo come. Tenerlas no cuesta energía: cuesta el sitio que ocupan en el cromosoma. Para que no se coman a su propia familia, enciende además el «Gen de parentesco» (grupo «Ataque, fotosíntesis y defensa»).' },
  { clave: 'tiposAtaqueCromosoma', grupo: 'cromosoma', nombre: 'Tipos de ataque, cada uno con su defensa', defecto: 1, min: 1, max: 4, entero: true, cambio: 'reiniciar',
    ayuda: 'Solo con el ataque y la defensa leídos del cromosoma. Cada tipo son dos capacidades más, un ataque y su defensa, cada una con su secuencia de 17 letras y su nivel de 0 a 14. Una defensa solo sirve contra el ataque de su mismo tipo: para estar a salvo de todos hay que tener sitio en el cromosoma para todas las defensas.' },
  { clave: 'usoAtaques', grupo: 'cromosoma', nombre: 'Con qué ataque ataca quien tiene varios', defecto: 'azar', cambio: 'nada',
    opciones: [['azar', 'Con uno de los que tiene, al azar'], ['mejor', 'Con el que más ventaja le da contra esa presa']],
    ayuda: 'Solo con dos tipos de ataque o más. Quien tiene un solo ataque usa siempre ese. «El que más ventaja le da» es el de mayor diferencia entre su nivel y el de la defensa de la presa contra ese tipo: así, basta con que a la presa le falte una defensa.' },
  { clave: 'movilidadCromosoma', grupo: 'cromosoma', nombre: 'Capacidades: movilidad', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: la velocidad es el gen de siempre'], ['si', 'Sí: la velocidad se lee del cromosoma']],
    ayuda: 'La velocidad de cada organismo es la de abajo multiplicada por nivel/14. Sin el código, no se mueve. Moverse cuesta lo de siempre (grupo «Desplazamiento»).' },
  { clave: 'velocidadCromosoma', grupo: 'cromosoma', nombre: 'Movilidad: velocidad con el nivel máximo', defecto: 0.5, min: 0, max: 100, cambio: 'reiniciar',
    ayuda: 'Velocidad (casillas por ciclo, en cada eje) de un organismo con las 17 letras de la movilidad. Con menos nivel, en proporción.' },
  // Genes que pasan a leerse del cromosoma (cromosoma.js, GENES_LEIDOS). Apagados, son los de siempre.
  { clave: 'almacenCromosoma', grupo: 'cromosoma', nombre: 'Capacidades: almacenamiento', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: la capacidad es el gen de siempre'], ['si', 'Sí: la capacidad se lee del cromosoma']],
    ayuda: 'La capacidad es la energía que un organismo puede guardar como mucho. Va en línea recta de la primera cifra de abajo, sin el código, a la segunda, con las 17 letras. Tener más cuesta lo de siempre: «Gasto por unidad de capacidad» y, si se mueve, más peso.' },
  { clave: 'almacenSinCodigo', grupo: 'cromosoma', nombre: 'Almacenamiento: capacidad sin el código', defecto: 500, min: 1e-3, max: 1e9, cambio: 'reiniciar',
    ayuda: 'Si es menor que el umbral de reproducción, quien no tenga el código no puede criar nunca.' },
  { clave: 'almacenNivelMaximo', grupo: 'cromosoma', nombre: 'Almacenamiento: capacidad con el nivel máximo', defecto: 3000, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'umbralCromosoma', grupo: 'cromosoma', nombre: 'Capacidades: umbral de reproducción', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: el umbral es el gen de siempre'], ['si', 'Sí: el umbral se lee del cromosoma']],
    ayuda: 'El umbral es la energía que hay que juntar para criar. Va en línea recta de la primera cifra de abajo, sin el código, a la segunda, con las 17 letras: con las cifras por defecto, quien tiene más nivel cría antes. No es lo mismo que «Capacidades: reproducción», que es la probabilidad de intentarlo una vez pasado el umbral.' },
  { clave: 'umbralSinCodigo', grupo: 'cromosoma', nombre: 'Umbral: energía sin el código', defecto: 400, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'umbralNivelMaximo', grupo: 'cromosoma', nombre: 'Umbral: energía con el nivel máximo', defecto: 110, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'reservaCromosoma', grupo: 'cromosoma', nombre: 'Capacidades: energía que se da a la cría', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: la reserva al nacer es el gen de siempre'], ['si', 'Sí: se lee del cromosoma']],
    ayuda: 'Energía con la que nace cada cría, que pone su progenitor. Va en línea recta de la primera cifra de abajo, sin el código, a la segunda, con las 17 letras. Más energía para la cría es más coste para el progenitor.' },
  { clave: 'reservaSinCodigo', grupo: 'cromosoma', nombre: 'Energía para la cría: sin el código', defecto: 30, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'reservaNivelMaximo', grupo: 'cromosoma', nombre: 'Energía para la cría: con el nivel máximo', defecto: 150, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'distanciaCromosoma', grupo: 'cromosoma', nombre: 'Capacidades: distancia de nacimiento', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No'], ['si', 'Sí: se lee del cromosoma']],
    ayuda: 'A cuántas casillas de su progenitor nace cada cría, en una dirección al azar; si esa casilla está ocupada o cae fuera por un polo, no nace. Va en línea recta de la primera cifra de abajo, sin el código, a la segunda, con las 17 letras. Sustituye al radio de nacimiento y a la «Distancia de nacimiento como gen» (grupo «Reproducción y mutación»). No cuesta energía.' },
  { clave: 'distanciaSinCodigo', grupo: 'cromosoma', nombre: 'Distancia de nacimiento: casillas sin el código', defecto: 1, min: 1, max: 1000, cambio: 'reiniciar' },
  { clave: 'distanciaNivelMaximo', grupo: 'cromosoma', nombre: 'Distancia de nacimiento: casillas con el nivel máximo', defecto: 8, min: 1, max: 1000, cambio: 'reiniciar' },
  { clave: 'longevidadCromosoma', grupo: 'cromosoma', nombre: 'Capacidades: longevidad', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: el mismo riesgo para todos'], ['si', 'Sí: el riesgo de morir al azar se lee del cromosoma']],
    ayuda: 'La probabilidad de morir al azar (grupo «Mortalidad») se multiplica por un número que va en línea recta de 1, sin el código, al de abajo, con las 17 letras. No protege del hambre ni de los ataques.' },
  { clave: 'riesgoNivelMaximo', grupo: 'cromosoma', nombre: 'Longevidad: riesgo con el nivel máximo', defecto: 0.1, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Parte del riesgo de morir al azar que le queda a quien tiene las 17 letras. Con 0,1, la décima parte; con 0, no muere nunca al azar.' },
  { clave: 'reproduccionCromosoma', grupo: 'cromosoma', nombre: 'Capacidades: reproducción', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: cría quien junta energía, como siempre'], ['si', 'Sí: la probabilidad de criar se lee del cromosoma']],
    ayuda: 'Un organismo que pasa de su umbral de reproducción no lo intenta en todos los ciclos, sino con una probabilidad que crece con el nivel de esta capacidad: la de abajo sin el código y 1 con las 17 letras, en línea recta.' },
  { clave: 'probCriaSinCodigo', grupo: 'cromosoma', nombre: 'Reproducción: probabilidad por ciclo sin el código', defecto: 0.002, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Probabilidad de intentar criar en un ciclo, pasado el umbral, para quien no tiene el código de la reproducción. Con 0, sin el código no se cría nunca: quien haga la fotosíntesis y no críe no muere ni deja descendencia, y puede bloquear el arranque.' },
  // Qué pasa si un gen está repetido (experimento 18).
  { clave: 'copiasGen', grupo: 'cromosoma', nombre: 'Copias repetidas de un gen', defecto: 'mejor', cambio: 'reiniciar',
    opciones: [['mejor', 'Cuenta solo la mejor'], ['suma', 'Se suman']],
    ayuda: 'Qué nivel tiene una capacidad cuyo código aparece en varios sitios del cromosoma. Con «se suman», una segunda copia ayuda desde que tiene el código, aunque sea peor que la primera; dos copias de la misma capacidad no pueden compartir letras. No pasan de 14, salvo el ataque, la defensa y la movilidad.' },
  // Un tablero que no es igual en todas partes: sustancias que solo están en media parte. Con 0 y 0, no hay.
  { clave: 'toxicos', grupo: 'cromosoma', nombre: 'Sustancias tóxicas', defecto: 0, min: 0, max: 2, entero: true, cambio: 'reiniciar',
    ayuda: 'El tóxico 1 está en la mitad este del tablero y el 2, en la mitad sur: con los dos, el tablero queda en cuatro cuartos (sin tóxico, con el 1, con el 2 y con los dos). Resistir cada uno es una capacidad más del cromosoma, con su secuencia de 17 letras y su nivel de 0 a 14.' },
  { clave: 'costeToxico', grupo: 'cromosoma', nombre: 'Tóxicos: coste por ciclo sin resistencia', defecto: 1, min: 0, max: 100, cambio: 'reiniciar',
    ayuda: 'Energía que pierde en cada ciclo un organismo que está en una casilla con un tóxico y no tiene el código de su resistencia. Con resistencia, pierde esa cantidad multiplicada por 1 − nivel/14: nada con las 17 letras.' },
  { clave: 'inicioToxicos', grupo: 'cromosoma', nombre: 'Tóxicos: año en que aparecen', defecto: 0, min: 0, max: 100000, cambio: 'reiniciar',
    ayuda: 'Los tóxicos no cuestan nada hasta que empieza este año, y desde entonces actúan siempre. Con 0 están desde el principio. Las capacidades de resistirlos existen en el cromosoma desde el principio, pero antes de ese año no sirven para nada.' },
  { clave: 'aniosSubidaToxicos', grupo: 'cromosoma', nombre: 'Tóxicos: años que tardan en llegar a su coste', defecto: 0, min: 0, max: 100000, cambio: 'reiniciar',
    ayuda: 'Con 0, los tóxicos aparecen de golpe con todo su coste. Con otro valor, su coste sube en línea recta, día a día, desde 0 en el año en que aparecen hasta el coste entero al cabo de esos años.' },
  { clave: 'nutrientes', grupo: 'cromosoma', nombre: 'Nutrientes', defecto: 0, min: 0, max: 2, entero: true, cambio: 'reiniciar',
    ayuda: 'El nutriente 1 está en la mitad oeste del tablero y el 2, en la mitad norte. Absorber cada uno es una capacidad más del cromosoma, con su secuencia de 17 letras y su nivel de 0 a 14.' },
  { clave: 'gananciaNutriente', grupo: 'cromosoma', nombre: 'Nutrientes: energía por ciclo con el nivel máximo', defecto: 1, min: 0, max: 100, cambio: 'reiniciar',
    ayuda: 'Energía que gana en cada ciclo un organismo que está en una casilla con un nutriente y tiene las 17 letras de su absorción. Con menos nivel, en proporción; sin el código, nada. Se suma a la de la luz.' },
  { clave: 'repartoSustancias', grupo: 'cromosoma', nombre: 'Reparto de tóxicos y nutrientes', defecto: 'zonas', cambio: 'reiniciar',
    opciones: [['zonas', 'Por mitades del tablero'], ['uniforme', 'Por igual en todas las casillas, a la mitad']],
    ayuda: 'Con «por igual», todas las casillas tienen la mitad de cada tóxico y de cada nutriente: en el tablero entero hay lo mismo que con las mitades, pero ningún sitio es distinto de otro. Sirve de control para saber qué se debe a que el tablero no sea igual en todas partes.' },

  // --- Rutas metabólicas al azar (experimento 17). Con «No», nada de este grupo interviene.
  { clave: 'rutas', grupo: 'rutas', nombre: 'Rutas metabólicas', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No'], ['si', 'Sí: la luz la transforman las rutas de cada organismo']],
    ayuda: 'El mundo tiene una tabla de rutas sorteada al azar. Cada ruta transforma una sustancia en otra con un rendimiento entre 0 y 1; las sustancias son la luz, la energía (la reserva de siempre) y varias intermedias. La luz ya no va directa a la reserva: solo llega la que las rutas del organismo consigan llevar hasta la energía. Lo que se hereda es qué rutas se tienen. Para el experimento, organismos inmóviles e iguales en todo lo demás, y fase de arranque (en «Población inicial»).' },
  { clave: 'semillaRutas', grupo: 'rutas', nombre: 'Tabla de rutas', defecto: 1, min: 0, max: 4294967295, entero: true, cambio: 'reiniciar',
    ayuda: 'Cada número da una tabla distinta. Unas no admiten vida, otras tienen una ruta directa de la luz a la energía y otras solo admiten cadenas de varias rutas.' },
  { clave: 'sustancias', grupo: 'rutas', nombre: 'Sustancias', defecto: 6, min: 2, max: 26, entero: true, cambio: 'reiniciar',
    ayuda: 'Contando la luz y la energía. Las demás son intermedias: A, B, C…' },
  { clave: 'numeroRutas', grupo: 'rutas', nombre: 'Rutas de la tabla', defecto: 24, min: 1, max: 32, entero: true, cambio: 'reiniciar',
    ayuda: 'De cada una se sortean el reactivo, el producto (otra sustancia) y el rendimiento.' },
  { clave: 'rutasTestigo', grupo: 'rutas', nombre: 'Rutas testigo', defecto: 4, min: 0, max: 16, entero: true, cambio: 'reiniciar',
    ayuda: 'Rutas que cuestan lo mismo que las demás y no hacen nada: la vara de medir. Entre rutas y testigos no pueden pasar de 32.' },
  { clave: 'capacidadRuta', grupo: 'rutas', nombre: 'Lo que transforma cada ruta por ciclo, como mucho', defecto: 4, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Unidades de su reactivo. Si varias rutas del organismo piden la misma sustancia y no hay para todas, se la reparten a partes iguales.' },
  { clave: 'costeRuta', grupo: 'rutas', nombre: 'Gasto por cada ruta que se tiene', defecto: 0.1, min: 0, max: 1000, cambio: 'derivados',
    ayuda: 'Unidades de energía por ciclo, por cada ruta y por cada testigo. Se suma al gasto por seguir vivo.' },
  { clave: 'mutacionRuta', grupo: 'rutas', nombre: 'Mutación: probabilidad por ruta', defecto: 0.01, min: 0, max: 1, cambio: 'nada',
    ayuda: 'En cada nacimiento (y en cada clon), cada ruta se gana o se pierde con esta probabilidad.' },
  { clave: 'herenciaRutas', grupo: 'rutas', nombre: 'Herencia de las rutas', defecto: 'si', cambio: 'nada',
    opciones: [['si', 'Sí: la cría lleva las del progenitor, con mutaciones'], ['no', 'No (control): cada cría lleva un subconjunto nuevo al azar']],
    ayuda: 'El control sin herencia: si la vida se enciende igual cuando las crías no heredan nada, no era selección.' },
  { clave: 'probRutaInicial', grupo: 'rutas', nombre: 'Al sembrar, probabilidad de tener cada ruta', defecto: 0.5, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Vale para cada ruta y cada testigo de un organismo al azar. Con 0,5, todos los subconjuntos son igual de probables, pero un organismo lleva la mitad de las rutas de la tabla: si cada una cuesta mucho, casi ninguno pasa del primer día.' },
  // Sustancias en el medio (experimento 32). Con «No», del medio solo se toma luz.
  { clave: 'medio', grupo: 'rutas', nombre: 'Sustancias en el medio', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: solo llega luz'], ['zonas', 'Por zonas: A al oeste, B al este y, además, C en la mitad sur'], ['uniforme', 'Por igual (control): en todas las casillas, la mitad de cada una']],
    ayuda: 'En cada ciclo entran en el organismo las sustancias que haya en su casilla, quiera o no: se traga lo que hay. Lo que no le cabe se pierde. A y B son nutrientes; C es tóxica si se acumula, pero alimenta a quien tenga rutas que la lleven hasta la energía. Con «por igual», en el tablero entero hay lo mismo que por zonas, pero ningún sitio es distinto de otro.' },
  { clave: 'aporteNutriente', grupo: 'rutas', nombre: 'Nutrientes A y B: lo que entra por ciclo', defecto: 2, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Unidades por ciclo de A en el oeste y de B en el este (o la mitad de cada una en todas partes).' },
  { clave: 'aporteToxico', grupo: 'rutas', nombre: 'Tóxico C: lo que entra por ciclo', defecto: 1, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Unidades por ciclo de C en la mitad sur (o la mitad en todas partes).' },
  { clave: 'toxicidad', grupo: 'rutas', nombre: 'Tóxico C: daño por unidad acumulada', defecto: 0.02, min: 0, max: 1000, cambio: 'nada',
    ayuda: 'Energía que cuesta en cada ciclo cada unidad de C que se lleva dentro, venga del medio o de las propias rutas. Con 0,02 y una unidad de C por ciclo, quien no la gasta paga a los 50 ciclos tanto como por seguir vivo; quien tiene una ruta que la gasta casi no lo nota.' },

  // --- Parásitos con un hospedador modelo (experimento 24). Con «No», nada de este grupo interviene.
  { clave: 'parasitos', grupo: 'parasitos', nombre: 'Parásitos', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No'], ['si', 'Sí: viven dentro de los organismos y les roban energía']],
    ayuda: 'Solo con el cromosoma circular. Un parásito no ocupa casilla: vive dentro de un organismo. Lleva un modelo, que es una cadena de letras como un cromosoma, y solo puede entrar en organismos que se parezcan a su modelo. En cada ciclo roba energía a su hospedador; cuando junta bastante, tiene una cría que intenta entrar en un organismo vecino. Muere con su hospedador. El modelo se hereda y muta.' },
  { clave: 'umbralInfeccion', grupo: 'parasitos', nombre: 'Diferencia máxima con el modelo para poder infectar', defecto: 0.1, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Fracción de letras distintas, comparando el modelo del parásito y el cromosoma del organismo posición a posición. Con 0,1 y 150 letras, puede entrar si difieren en menos de 15. Con 1, los parásitos infectan a cualquiera: es el control sin especialización. Dos cromosomas al azar se diferencian en un 70 %.' },
  { clave: 'energiaCriaParasito', grupo: 'parasitos', nombre: 'Energía que gasta el parásito en cada cría', defecto: 50, min: 1e-3, max: 1e6, cambio: 'nada',
    ayuda: 'En cuanto ha robado esta cantidad, la gasta en una cría. Si la cría no encuentra un vecino en el que entrar, se pierde y la energía también.' },
  { clave: 'radioContagio', grupo: 'parasitos', nombre: 'Radio de contagio (casillas)', defecto: 1, min: 1, max: 50, entero: true, cambio: 'reiniciar',
    ayuda: 'La cría del parásito busca hospedador en el cuadrado de este radio. Con 1, en las 8 casillas vecinas.' },
  { clave: 'parasitosPorHospedador', grupo: 'parasitos', nombre: 'Parásitos que caben en un organismo', defecto: 1, min: 1, max: 8, entero: true, cambio: 'reiniciar' },
  { clave: 'tipoRobo', grupo: 'parasitos', nombre: 'Qué dice el gen del robo', defecto: 'fraccion', cambio: 'reiniciar',
    opciones: [['fraccion', 'La parte de la energía del hospedador que roba por ciclo'], ['cantidad', 'La cantidad de energía que roba por ciclo']],
    ayuda: 'Con una parte, cuanto menos le queda al hospedador menos se le quita. Con una cantidad fija, el que robe más de lo que el hospedador gana acaba con él.' },
  { clave: 'roboInicialMin', grupo: 'parasitos', nombre: 'Robo al empezar: mínimo', defecto: 0.0003, min: 1e-7, max: 1e6, cambio: 'reiniciar' },
  { clave: 'roboInicialMax', grupo: 'parasitos', nombre: 'Robo al empezar: máximo', defecto: 0.03, min: 1e-7, max: 1e6, cambio: 'reiniciar',
    ayuda: 'El de cada parásito inicial se sortea entre los dos (uniforme en escala logarítmica). Con 0,01, roba en cada ciclo el 1 % de la energía que tenga su hospedador.' },
  { clave: 'sigmaRobo', grupo: 'parasitos', nombre: 'Mutación del robo (σ, en escala logarítmica)', defecto: 0.1, min: 0, max: 10, cambio: 'nada' },
  { clave: 'mutacionModelo', grupo: 'parasitos', nombre: 'Mutación del modelo: probabilidad por letra', defecto: 0.002, min: 0, max: 1, cambio: 'nada',
    ayuda: 'En cada cría del parásito, cada letra de su modelo cambia con esta probabilidad, igual que las del cromosoma de los organismos.' },
  { clave: 'anioParasitos', grupo: 'parasitos', nombre: 'Año en que aparecen', defecto: 5, min: 0, max: 1e6, cambio: 'reiniciar',
    ayuda: 'Si la fase de arranque no ha acabado todavía, aparecen en cuanto acabe.' },
  { clave: 'parasitosIniciales', grupo: 'parasitos', nombre: 'Cuántos aparecen', defecto: 100, min: 0, max: 1000000, entero: true, cambio: 'reiniciar',
    ayuda: 'Cada uno, en un organismo elegido al azar, con el cromosoma de ese organismo de modelo.' },
  { clave: 'transmisionVertical', grupo: 'parasitos', nombre: 'Probabilidad de pasar a las crías del hospedador', defecto: 0, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Con 0, los organismos nacen sin parásitos. Con otro valor, cada parásito del progenitor mete en la cría, con esta probabilidad y sin gastar energía, una cría suya, si encaja con su modelo.' },

  // --- Suelo que hacen los muertos (experimento 30). Con «No», nada de este grupo interviene.
  { clave: 'suelo', grupo: 'suelo', nombre: 'Suelo que hacen los muertos', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No'], ['si', 'Sí: cada casilla tiene suelo, y aprovechar la luz depende de él']],
    ayuda: 'Cada organismo hereda cuánto suelo pide a su casilla en cada ciclo. Lo que coge le deja aprovechar más luz; lo que pide le cuesta, lo encuentre o no. Al morir deja en la casilla parte de lo que cogió.' },
  { clave: 'rocaPorCiclo', grupo: 'suelo', nombre: 'Lo que suelta la roca por casilla y ciclo', defecto: 0.1, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Lo coge quien ocupa la casilla. Lo que no se coge en el mismo ciclo se lo lleva la lluvia.' },
  { clave: 'restosSuelo', grupo: 'suelo', nombre: 'Parte de lo cogido que queda en el suelo al morir', defecto: 0.9, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Con 0, los muertos no dejan nada y solo se vive de lo que suelta la roca.' },
  { clave: 'rendimientoSuelo', grupo: 'suelo', nombre: 'Luz de más que permite cada unidad de suelo', defecto: 1, min: 0, max: 1000, cambio: 'nada',
    ayuda: 'Hasta aprovechar toda la que llega. Con 0, pedir cuesta lo mismo y no sirve de nada (control).' },
  { clave: 'luzSinSuelo', grupo: 'suelo', nombre: 'Parte de la luz que se aprovecha sin suelo', defecto: 0.4, min: 0, max: 1, cambio: 'nada' },
  { clave: 'costePedir', grupo: 'suelo', nombre: 'Gasto por ciclo por cada unidad que se pide', defecto: 0.5, min: 0, max: 1000, cambio: 'derivados' },
  { clave: 'sigmaPedir', grupo: 'suelo', nombre: 'Mutación de lo que se pide (σ)', defecto: 0.05, min: 0, max: 100, cambio: 'nada',
    ayuda: 'Un gen testigo muta igual, no cuesta y no hace nada.' },
  { clave: 'pedirInicialMin', grupo: 'suelo', nombre: 'Lo que se pide al empezar: mínimo', defecto: 0, min: 0, max: 1e6, cambio: 'reiniciar' },
  { clave: 'pedirInicialMax', grupo: 'suelo', nombre: 'Lo que se pide al empezar: máximo', defecto: 1.8, min: 0, max: 1e6, cambio: 'reiniciar' },
  { clave: 'tierraNueva', grupo: 'suelo', nombre: 'Tierra nueva (parte de las columnas)', defecto: 0, min: 0, max: 0.95, cambio: 'reiniciar',
    ayuda: 'Son las últimas columnas del tablero. Ahí no se siembra a nadie.' },
  { clave: 'restosTierraNueva', grupo: 'suelo', nombre: 'Parte de lo cogido que queda al morir, en la tierra nueva', defecto: 0.9, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Lo mismo que la parte que queda en el resto del tablero, pero para los que mueren en la tierra nueva.' },
  { clave: 'restosDesde', grupo: 'suelo', nombre: 'Quien pide menos que esto no deja nada al morir', defecto: 0, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Con 0, todos dejan. Es un control: quita el suelo que harían los que piden poco sin quitarlos a ellos.' },
  { clave: 'sueloInicial', grupo: 'suelo', nombre: 'Suelo por casilla al empezar', defecto: 0, min: 0, max: 1e9, cambio: 'reiniciar' },
  { clave: 'sueloTierraNueva', grupo: 'suelo', nombre: 'Suelo por casilla al empezar en la tierra nueva', defecto: 0, min: 0, max: 1e9, cambio: 'reiniciar' },

  // --- Carroña (experimento 28). Con «No», nada de este grupo interviene.
  { clave: 'carrona', grupo: 'carrona', nombre: 'Los muertos quedan en el tablero', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: su energía se pierde'], ['si', 'Sí: como carroña, que se puede comer']],
    ayuda: 'Al morir alguien, la energía que nadie ha aprovechado queda en su casilla y se va descomponiendo. Quien se come a otro gana lo mismo que sin esta opción; lo que queda es lo que antes se perdía. Comer carroña es una cifra más del reparto de 100 unidades, junto al ataque, la fotosíntesis y la defensa. Solo funciona con ese reparto, y no con el cromosoma ni con la cadena trófica.' },
  { clave: 'fraccionCarrona', grupo: 'carrona', nombre: 'Parte de la energía del muerto que queda', defecto: 1, min: 0, max: 1, cambio: 'nada',
    ayuda: 'De la que nadie ha aprovechado, más el cuerpo. Con 0 no queda nada, y la cifra de comer carroña no sirve para nada: es el control.' },
  { clave: 'cuerpoCarrona', grupo: 'carrona', nombre: 'Energía del cuerpo', defecto: 0, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Lo que deja cualquier muerto además de su reserva, también el que muere de hambre. Hacer el cuerpo es parte del coste fijo de reproducirse: con un valor mayor que ese coste, la carroña crearía energía de la nada.' },
  { clave: 'descomposicion', grupo: 'carrona', nombre: 'Descomposición por ciclo', defecto: 0.01, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Parte de la carroña de cada casilla que se pierde en cada ciclo. Con 0,01 queda la mitad a los 69 ciclos; con 0,1, a los 7.' },
  { clave: 'exponenteCarronero', grupo: 'carrona', nombre: 'Exponente de la capacidad de comer carroña', defecto: 1, min: 0.1, max: 10, cambio: 'nada',
    ayuda: 'En cada ciclo se prueba una casilla (la propia o una de las 8 vecinas) y se come la parte (G/100)^s de su carroña, con G la cifra de cada uno y s este valor. Con 1, el doble de G da el doble, como la fotosíntesis con la luz. Con más de 1, un poco de G casi no sirve y mucha sirve de verdad: compensa especializarse.' },

  // --- Población inicial
  { clave: 'densidadInicial', grupo: 'siembra', nombre: 'Casillas ocupadas al empezar', defecto: 0.3, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Fracción del tablero.' },
  { clave: 'fraccionConRumbo', grupo: 'siembra', nombre: 'Organismos con rumbo al empezar', defecto: 0.33, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Fracción de la población inicial que es de la especie con rumbo. Los que no son de esta ni de los herederos son errantes.' },
  { clave: 'fraccionHerederos', grupo: 'siembra', nombre: 'Herederos del rumbo al empezar', defecto: 0.33, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Fracción de la población inicial que es de la especie que puede heredar el rumbo. Con las dos fracciones a 0 solo hay errantes: es el experimento 1.' },
  { clave: 'diaInicial', grupo: 'siembra', nombre: 'Día del año al empezar', defecto: 0, min: 0, max: 10000, entero: true, cambio: 'reiniciar',
    ayuda: 'El día 0 es el equinoccio de marzo.' },
  { clave: 'velocidadInicialMin', grupo: 'siembra', nombre: 'Velocidad: mínimo', defecto: 0, min: 0, max: 100, cambio: 'reiniciar' },
  { clave: 'velocidadInicialMax', grupo: 'siembra', nombre: 'Velocidad: máximo', defecto: 0.5, min: 0, max: 100, cambio: 'reiniciar' },
  { clave: 'capacidadInicialMin', grupo: 'siembra', nombre: 'Capacidad: mínimo', defecto: 80, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'capacidadInicialMax', grupo: 'siembra', nombre: 'Capacidad: máximo', defecto: 3000, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'umbralInicialMin', grupo: 'siembra', nombre: 'Umbral de reproducción: mínimo', defecto: 80, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'umbralInicialMax', grupo: 'siembra', nombre: 'Umbral de reproducción: máximo', defecto: 400, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'reservaInicialMin', grupo: 'siembra', nombre: 'Reserva al nacer: mínimo', defecto: 30, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'reservaInicialMax', grupo: 'siembra', nombre: 'Reserva al nacer: máximo', defecto: 150, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'fidelidadInicialMin', grupo: 'siembra', nombre: 'Fidelidad al rumbo: mínimo', defecto: 0, min: 0, max: 1, cambio: 'reiniciar' },
  { clave: 'fidelidadInicialMax', grupo: 'siembra', nombre: 'Fidelidad al rumbo: máximo', defecto: 1, min: 0, max: 1, cambio: 'reiniciar' },
  // Fase de arranque con reposición (experimento 6). Con 0 no hay arranque.
  { clave: 'poblacionArranque', grupo: 'siembra', nombre: 'Arranque: población que se mantiene', defecto: 0, min: 0, max: 1000000, entero: true, cambio: 'reiniciar',
    ayuda: 'Con 0 no hay fase de arranque. Con otro valor, al empezar se completa la población hasta ese número con organismos al azar (como los de la siembra) y, al principio de cada día, se vuelve a completar si ha bajado de él. El arranque acaba cuando la población se mantiene sola. Con plantas, herbívoros y carnívoros solo añade plantas: para reponer cada especie está «Arranque: días con reposición».' },
  { clave: 'diasEstablesArranque', grupo: 'siembra', nombre: 'Arranque: días seguidos sin reponer para darlo por acabado', defecto: 30, min: 1, max: 100000, entero: true, cambio: 'nada',
    ayuda: 'El arranque termina cuando pasan estos días seguidos sin que haya hecho falta añadir a nadie. Después ya no se crean organismos nuevos.' },
  { clave: 'clonesArranque', grupo: 'siembra', nombre: 'Arranque: clonar a los vivos', defecto: 'si', cambio: 'nada',
    opciones: [['si', 'Sí: por cada organismo al azar, un clon de uno vivo'], ['no', 'No: solo organismos al azar']],
    ayuda: 'Solo con cromosoma o con rutas metabólicas, y fase de arranque. Cada día, si faltan n organismos para la población de arranque, además de n al azar se añaden n clones de organismos vivos elegidos al azar, con sus mutaciones. Así, quien tarda más en morir deja más copias.' },
  // --- Cadena trófica (experimento 4). Con «No», nada de esto se usa.
  { clave: 'cadenaTrofica', grupo: 'cadena', nombre: 'Plantas, herbívoros y carnívoros', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: todos son autótrofos'], ['si', 'Sí']],
    ayuda: 'Con «Sí», los organismos sembrados con la densidad inicial son plantas (no se mueven y lanzan semillas) y se añaden herbívoros y carnívoros en una segunda capa. El mantenimiento y el peso base de arriba son los de las plantas.' },
  { clave: 'costeSemilla', grupo: 'cadena', nombre: 'Plantas: coste de lanzar la semilla (c)', defecto: 1, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Cada semilla cuesta, además de lo de una cría, c · d^k, con d la distancia. Se paga aunque la semilla se pierda.' },
  { clave: 'expSemilla', grupo: 'cadena', nombre: 'Plantas: exponente de la distancia (k)', defecto: 2, min: 0, max: 6, cambio: 'nada',
    ayuda: 'Con k < 1 lanzar lejos sale relativamente barato; con k > 1, cada vez más caro.' },
  { clave: 'mantenimientoHerbivoro', grupo: 'cadena', nombre: 'Herbívoros: gasto por seguir vivo', defecto: 1, min: 0, max: 1000, cambio: 'derivados' },
  { clave: 'pesoBaseHerbivoro', grupo: 'cadena', nombre: 'Herbívoros: peso base', defecto: 10, min: 0, max: 1e6, cambio: 'derivados' },
  { clave: 'eficienciaHerbivoro', grupo: 'cadena', nombre: 'Herbívoros: fracción aprovechada de la planta', defecto: 0.5, min: 0, max: 1, cambio: 'nada',
    ayuda: 'Al comerse una planta gana esta fracción de la energía de la planta, sin pasar de su capacidad.' },
  { clave: 'mantenimientoCarnivoro', grupo: 'cadena', nombre: 'Carnívoros: gasto por seguir vivo', defecto: 1, min: 0, max: 1000, cambio: 'derivados' },
  { clave: 'pesoBaseCarnivoro', grupo: 'cadena', nombre: 'Carnívoros: peso base', defecto: 10, min: 0, max: 1e6, cambio: 'derivados' },
  { clave: 'eficienciaCarnivoro', grupo: 'cadena', nombre: 'Carnívoros: fracción aprovechada de la presa', defecto: 0.8, min: 0, max: 1, cambio: 'nada' },
  { clave: 'pesoMusculo', grupo: 'cadena', nombre: 'Carnívoros: peso por unidad de fuerza', defecto: 20, min: 0, max: 1e6, cambio: 'derivados',
    ayuda: 'peso = energía + a · capacidad + peso base + este valor · fuerza.' },
  { clave: 'costeAtaque', grupo: 'cadena', nombre: 'Carnívoros: coste de cada intento de caza', defecto: 1, min: 0, max: 1e6, cambio: 'nada',
    ayuda: 'Se paga en cada intento, con éxito o sin él. La probabilidad de éxito es F/(1+F), con F la fuerza.' },
  { clave: 'sigmaFuerza', grupo: 'cadena', nombre: 'Carnívoros: mutación de la fuerza (σ)', defecto: 0.1, min: 0, max: 10, cambio: 'nada',
    ayuda: 'Se suma una normal de esta desviación; si sale negativa, queda en 0.' },
  { clave: 'densidadHerbivoros', grupo: 'cadena', nombre: 'Herbívoros al empezar', defecto: 0.02, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Fracción de las casillas. Pocos: si se sueltan muchos sobre un campo lleno de plantas, la población explota y se hunde.' },
  { clave: 'densidadCarnivoros', grupo: 'cadena', nombre: 'Carnívoros al empezar', defecto: 0, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Fracción de las casillas que quedan libres en la capa animal. También se pueden añadir con la simulación en marcha.' },
  { clave: 'fraccionHerederosAnimales', grupo: 'cadena', nombre: 'Herederos entre los animales al empezar', defecto: 0.5, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Herederos: rumbo fijo, que heredan con probabilidad igual a su fidelidad. Vale para herbívoros y carnívoros.' },
  { clave: 'fraccionTramosAnimales', grupo: 'cadena', nombre: 'Animales «por tramos» al empezar', defecto: 0, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Siguen un rumbo al azar durante n ciclos (n es el gen «tramo») y luego sortean otro.' },
  { clave: 'fraccionGiroAnimales', grupo: 'cadena', nombre: 'Animales «con giro» al empezar', defecto: 0, min: 0, max: 1, cambio: 'reiniciar',
    ayuda: 'Su rumbo gira en cada ciclo un ángulo normal de desviación igual a su gen «giro». El resto de los animales son errantes.' },
  { clave: 'sigmaGiro', grupo: 'cadena', nombre: 'Animales: mutación del giro (σ)', defecto: 0.02, min: 0, max: 10, cambio: 'nada',
    ayuda: 'Se suma una normal de esta desviación; si sale negativo, queda en 0. El tramo muta como la capacidad (σ logarítmica).' },
  { clave: 'distanciaInicialMin', grupo: 'cadena', nombre: 'Plantas: distancia de la semilla, mínimo', defecto: 1, min: 0, max: 1000, cambio: 'reiniciar' },
  { clave: 'distanciaInicialMax', grupo: 'cadena', nombre: 'Plantas: distancia de la semilla, máximo', defecto: 8, min: 0, max: 1000, cambio: 'reiniciar' },
  { clave: 'velocidadAnimalInicialMin', grupo: 'cadena', nombre: 'Animales: velocidad, mínimo', defecto: 0, min: 0, max: 100, cambio: 'reiniciar' },
  { clave: 'velocidadAnimalInicialMax', grupo: 'cadena', nombre: 'Animales: velocidad, máximo', defecto: 1, min: 0, max: 100, cambio: 'reiniciar' },
  { clave: 'tramoInicialMin', grupo: 'cadena', nombre: 'Animales: tramo (ciclos), mínimo', defecto: 10, min: 1, max: 1e7, cambio: 'reiniciar' },
  { clave: 'tramoInicialMax', grupo: 'cadena', nombre: 'Animales: tramo (ciclos), máximo', defecto: 1000, min: 1, max: 1e7, cambio: 'reiniciar' },
  { clave: 'giroInicialMin', grupo: 'cadena', nombre: 'Animales: giro (radianes por ciclo), mínimo', defecto: 0, min: 0, max: 10, cambio: 'reiniciar' },
  { clave: 'giroInicialMax', grupo: 'cadena', nombre: 'Animales: giro (radianes por ciclo), máximo', defecto: 0.5, min: 0, max: 10, cambio: 'reiniciar' },
  { clave: 'capacidadAnimalInicialMin', grupo: 'cadena', nombre: 'Animales: capacidad, mínimo', defecto: 80, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'capacidadAnimalInicialMax', grupo: 'cadena', nombre: 'Animales: capacidad, máximo', defecto: 3000, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'umbralAnimalInicialMin', grupo: 'cadena', nombre: 'Animales: umbral de reproducción, mínimo', defecto: 80, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'umbralAnimalInicialMax', grupo: 'cadena', nombre: 'Animales: umbral de reproducción, máximo', defecto: 400, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'reservaAnimalInicialMin', grupo: 'cadena', nombre: 'Animales: reserva al nacer, mínimo', defecto: 30, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'reservaAnimalInicialMax', grupo: 'cadena', nombre: 'Animales: reserva al nacer, máximo', defecto: 150, min: 1e-3, max: 1e9, cambio: 'reiniciar' },
  { clave: 'fuerzaInicialMin', grupo: 'cadena', nombre: 'Carnívoros: fuerza, mínimo', defecto: 0, min: 0, max: 1000, cambio: 'reiniciar' },
  { clave: 'fuerzaInicialMax', grupo: 'cadena', nombre: 'Carnívoros: fuerza, máximo', defecto: 3, min: 0, max: 1000, cambio: 'reiniciar' },
  { clave: 'diasArranque', grupo: 'cadena', nombre: 'Arranque: días con reposición', defecto: 0, min: 0, max: 100000, entero: true, cambio: 'reiniciar',
    ayuda: 'Durante estos días, al empezar cada día, cada especie (las plantas, y cada nivel y modalidad de movimiento de los animales) que tenga menos individuos que el mínimo de abajo se repone hasta ese mínimo, con genes nuevos de los rangos iniciales. Solo se reponen las que se han sembrado. Cuenta desde la siembra (desde que se introducen, para los animales añadidos en marcha). Con 0, no se repone nunca.' },
  { clave: 'minimoArranque', grupo: 'cadena', nombre: 'Arranque: mínimo de cada especie', defecto: 10, min: 0, max: 100000, entero: true, cambio: 'nada',
    ayuda: 'Hasta cuántos individuos se repone, durante el arranque, una especie que se haya quedado por debajo, sea de plantas o de animales.' },

  // --- Armas y talones de Aquiles (experimento 16). Con 0 armas, nada de este grupo interviene.
  { clave: 'armas', grupo: 'armas', nombre: 'Tipos de arma', defecto: 0, min: 0, max: 8, entero: true, cambio: 'reiniciar',
    ayuda: 'Con 0, no hay armas. Con n, cada organismo reparte 100 unidades entre la fotosíntesis y n armas, y otras 100 entre sus n vulnerabilidades, una por arma: puede concentrarlas en un arma (un talón de Aquiles) o repartirlas, pero no ser invulnerable a todo. Se come a un vecino con probabilidad igual a la suma, arma por arma, de la eficacia de su arma por la vulnerabilidad del otro. Usa los intentos de ataque por ciclo, la parte de la presa que se aprovecha y la mutación del reparto del grupo anterior, y apaga el reparto en ataque, fotosíntesis y defensa, la cadena trófica, el cromosoma, las rutas metabólicas y las uniones.' },
  { clave: 'exponenteArmas', grupo: 'armas', nombre: 'Lo que cuesta repartir el armamento (γ)', defecto: 1, min: 0.1, max: 10, cambio: 'derivados',
    ayuda: 'La eficacia de un arma es la parte del armamento que va a ella, elevada a γ. Con γ = 1, tres armas iguales valen un tercio cada una; con γ = 2, un noveno (gana el especialista); con γ = 0,5, 0,58 (gana el generalista).' },
  { clave: 'exponenteFotosintesis', grupo: 'armas', nombre: 'Lo que cuesta ser planta y cazador a la vez (γF)', defecto: 1, min: 0.1, max: 10, cambio: 'derivados',
    ayuda: 'De la luz se recibe (F/100) elevado a γF, y la eficacia de todas las armas se multiplica por (armamento total/100) elevado a γF. Con 1, cada unidad vale lo mismo; con más de 1, ser medio planta y medio cazador rinde menos que la media de los dos.' },
  { clave: 'sigmaVulnerabilidad', grupo: 'armas', nombre: 'Mutación de las vulnerabilidades (σ, en unidades)', defecto: 2, min: 0, max: 100, cambio: 'nada',
    ayuda: 'Al nacer, se pasa una cantidad normal de esta desviación de una vulnerabilidad a otra, elegidas al azar. La suma sigue siendo 100. La fotosíntesis y las armas mutan igual, con la mutación del reparto.' },
  { clave: 'siembraArmas', grupo: 'armas', nombre: 'Armas al empezar', defecto: 'uniforme', cambio: 'reiniciar',
    opciones: [['uniforme', 'Al azar: fotosíntesis y armas, todas las combinaciones'], ['plantas', 'Ninguna: todos empiezan como plantas']],
    ayuda: 'Las vulnerabilidades se sortean siempre al azar entre todas las combinaciones. Empezar solo con plantas sirve para ver si los cazadores aparecen por mutación.' },
  { clave: 'testigosArmas', grupo: 'armas', nombre: 'Repartos testigo', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No'], ['si', 'Sí: dos repartos más que no sirven para nada']],
    ayuda: 'Cada organismo lleva además dos repartos que suman 100, mutan igual que el reparto entre armas y que las vulnerabilidades, y no hacen nada: lo que los de verdad se aparten de ellos es selección. Cada cría sortea más números al azar, así que la simulación no es la misma que sin ellos.' },
  { clave: 'defensaDePago', grupo: 'armas', nombre: 'Defensa de pago', defecto: 'no', cambio: 'reiniciar',
    opciones: [['no', 'No: la vulnerabilidad total es siempre 1'], ['si', 'Sí: un gen decide cuánta energía se gasta en defensa']],
    ayuda: 'Con «Sí», cada organismo gasta en cada ciclo la energía m que diga su gen, y la probabilidad de que se lo coman se multiplica por 1/(1 + m/k). Nunca llega a 0. Todos empiezan con m = 0.' },
  { clave: 'costeDefensaMitad', grupo: 'armas', nombre: 'Defensa de pago: energía por ciclo que reduce la vulnerabilidad a la mitad (k)', defecto: 0.2, min: 1e-6, max: 1000, cambio: 'derivados',
    ayuda: 'Con k pequeño la defensa sale barata.' },
  { clave: 'sigmaGastoDefensa', grupo: 'armas', nombre: 'Defensa de pago: mutación del gasto (σ)', defecto: 0.02, min: 0, max: 100, cambio: 'nada',
    ayuda: 'Se suma una normal de esta desviación; si sale negativo, rebota en 0.' },
];

const POR_CLAVE = new Map(DEFINICIONES.map((d) => [d.clave, d]));

/** Definición de un parámetro por su clave. */
export function definicion(clave) {
  return POR_CLAVE.get(clave);
}

/** Objeto con todos los parámetros en su valor por defecto. */
export function porDefecto() {
  const p = {};
  for (const d of DEFINICIONES) p[d.clave] = d.defecto;
  return p;
}

/** Valor válido más cercano para un parámetro (o su valor por defecto). */
export function valorValido(clave, valor) {
  const d = POR_CLAVE.get(clave);
  if (!d) return undefined;
  if (d.opciones) {
    return d.opciones.some(([v]) => v === valor) ? valor : d.defecto;
  }
  let v = Number(valor);
  if (!Number.isFinite(v)) return d.defecto;
  if (d.entero) v = Math.round(v);
  if (v < d.min) v = d.min;
  if (v > d.max) v = d.max;
  return v;
}

/**
 * Devuelve una copia completa y válida: lo que falta se rellena con el valor por
 * defecto, lo que sobra se descarta y lo que se sale del rango se recorta.
 */
export function validar(entrada = {}) {
  const p = {};
  for (const d of DEFINICIONES) {
    p[d.clave] = d.clave in entrada ? valorValido(d.clave, entrada[d.clave]) : d.defecto;
  }
  for (const gen of ['velocidad', 'capacidad', 'umbral', 'reserva', 'fidelidad', 'distancia', 'tamano', 'velocidadAnimal', 'fuerza', 'tramo', 'giro',
    'capacidadAnimal', 'umbralAnimal', 'reservaAnimal', 'robo']) {
    const a = `${gen}InicialMin`;
    const b = `${gen}InicialMax`;
    if (p[a] > p[b]) [p[a], p[b]] = [p[b], p[a]];
  }
  // Capacidades (experimento 6): rangos ordenados y mínimos que quepan en las 100 unidades.
  for (const gen of ['ataque', 'defensa', 'umbralParentesco']) {
    const a = `${gen}InicialMin`;
    const b = `${gen}InicialMax`;
    if (p[a] > p[b]) [p[a], p[b]] = [p[b], p[a]];
  }
  if (p.pedirInicialMin > p.pedirInicialMax) [p.pedirInicialMin, p.pedirInicialMax] = [p.pedirInicialMax, p.pedirInicialMin];
  if (p.ataqueInicialMin + p.defensaInicialMin > 100) p.defensaInicialMin = 100 - p.ataqueInicialMin;
  // Armas (experimento 16): sustituyen al reparto del experimento 6 y no hay capa de animales. Tampoco
  // están pensadas para el cromosoma, las rutas ni las uniones. Va antes que lo demás, que mira si están.
  if (p.armas > 0) {
    p.capacidades = 'no';
    p.cadenaTrofica = 'no';
    p.cromosoma = 'no';
    p.rutas = 'no';
    p.uniones = 'no';
  }
  // Cromosoma (experimento 8): las cifras del reparto se leen del cromosoma. Valen tal
  // cual, con la característica sin efecto, y no hay nada de lo que el cromosoma no codifica.
  if (p.cromosoma === 'si') {
    p.capacidades = 'absolutas';
    p.caracteristicaNeutra = 'si';
    // El parentesco solo decide a quién se ataca: sin ataque en el cromosoma no pinta nada.
    if (p.ataqueCromosoma !== 'si') p.parentesco = 'no';
    p.tiposAtaque = 'uno';
    p.eleccionAtaque = 'fija';
    p.cadenaTrofica = 'no';
  }
  // Uniones (experimento 25): no están pensadas para dos capas de organismos ni para crías lanzadas lejos.
  if (p.cadenaTrofica === 'si' || p.distanciaHeredable === 'si' || (p.cromosoma === 'si' && p.distanciaCromosoma === 'si')) p.uniones = 'no';
  if (p.apegoInicialMin > p.apegoInicialMax) [p.apegoInicialMin, p.apegoInicialMax] = [p.apegoInicialMax, p.apegoInicialMin];
  // Parásitos (experimento 24): su modelo se compara con el cromosoma del hospedador; sin cromosoma no puede haberlos.
  if (p.cromosoma !== 'si') p.parasitos = 'no';
  if (p.tipoRobo === 'fraccion' && p.roboInicialMax > 1) p.roboInicialMax = 1;
  if (p.roboInicialMin > p.roboInicialMax) p.roboInicialMin = p.roboInicialMax;
  // Luz por zonas (experimento 27): con rutas metabólicas la luz la reparte el metabolismo.
  if (p.rutas === 'si') p.zonasLuz = 'no';
  for (const gen of ['captura', 'altura']) {
    const a = `${gen}InicialMin`;
    const b = `${gen}InicialMax`;
    if (p[a] > p[b]) [p[a], p[b]] = [p[b], p[a]];
  }
  // Tamaño (experimento 31): la capacidad, el umbral y la reserva salen de él; no pueden salir también del cromosoma.
  if (p.tamano === 'si' && p.cadenaTrofica !== 'si' && p.rutas !== 'si') {
    p.almacenCromosoma = 'no';
    p.umbralCromosoma = 'no';
    p.reservaCromosoma = 'no';
  }
  // Carroña (experimento 28): comerla es una cifra del reparto, y solo hay una capa de organismos.
  if (p.capacidades === 'no' || p.cromosoma === 'si' || p.cadenaTrofica === 'si') p.carrona = 'no';
  // Rutas metabólicas (experimento 17): el genoma cabe en 32 bits. Ceden los testigos.
  if (p.numeroRutas + p.rutasTestigo > 32) p.rutasTestigo = 32 - p.numeroRutas;
  // Con sustancias en el medio (experimento 32) hacen falta la luz, la energía, A, B y C.
  if (p.rutas === 'si' && p.medio !== 'no' && p.sustancias < 5) p.sustancias = 5;
  if (p.longitudMaxima < p.longitudCromosoma) p.longitudMaxima = p.longitudCromosoma;
  // Las dos fracciones no pueden sumar más de 1: cede la de los herederos.
  if (p.fraccionConRumbo + p.fraccionHerederos > 1) p.fraccionHerederos = 1 - p.fraccionConRumbo;
  // Lo mismo entre los animales: ceden las últimas.
  if (p.fraccionHerederosAnimales + p.fraccionTramosAnimales > 1) p.fraccionTramosAnimales = 1 - p.fraccionHerederosAnimales;
  if (p.fraccionHerederosAnimales + p.fraccionTramosAnimales + p.fraccionGiroAnimales > 1) {
    p.fraccionGiroAnimales = 1 - p.fraccionHerederosAnimales - p.fraccionTramosAnimales;
  }
  if (p.cadenaTrofica === 'si') p.recursos = 0; // experimento 29: una sola capa de organismos
  // Minerales y trueque (experimento 26): no están pensados para dos capas de organismos.
  if (p.cadenaTrofica === 'si') p.trueque = 'no';
  if (p.truequeInicialMin > p.truequeInicialMax) [p.truequeInicialMin, p.truequeInicialMax] = [p.truequeInicialMax, p.truequeInicialMin];
  p.diaInicial = p.diaInicial % p.diasPorAnio;
  return p;
}

/**
 * Claves de la entrada que esta versión no conoce: las que validar descarta sin decir
 * nada. Sirve para avisar al importar un archivo hecho con otra versión.
 */
export function desconocidas(entrada = {}) {
  return Object.keys(entrada).filter((clave) => !POR_CLAVE.has(clave));
}

/** Avisos sobre combinaciones de parámetros que suelen acabar mal. */
export function avisos(parametros) {
  const lista = [];
  // De los genes que se lean del cromosoma cuentan sus valores extremos, no los de la siembra.
  const p = { ...parametros };
  for (const [gen, inicial] of [['almacen', 'capacidad'], ['umbral', 'umbral'], ['reserva', 'reserva']]) {
    if (p.cromosoma !== 'si' || p[`${gen}Cromosoma`] !== 'si') continue;
    const extremos = [p[`${gen}SinCodigo`], p[`${gen}NivelMaximo`]];
    p[`${inicial}InicialMin`] = Math.min(...extremos);
    p[`${inicial}InicialMax`] = Math.max(...extremos);
  }
  const noche = p.ciclosPorDia / 2;
  const gastoMin = p.mantenimiento + p.costeCapacidad * p.capacidadInicialMin;
  // Con recursos (experimento 29) se vive de ellos y no de la luz.
  if (!(p.recursos > 0) && p.modoLuz !== 'elevacion' && p.ganancia <= 2 * p.mantenimiento) {
    lista.push('Con g ≤ 2 × el gasto por seguir vivo, ningún organismo inmóvil cubre su año: solo aguantan los que siguen al verano.');
  }
  if (p.capacidadInicialMax < noche * gastoMin) {
    lista.push(`Ninguna capacidad inicial alcanza para pasar una noche en el ecuador (hacen falta unas ${Math.ceil(noche * gastoMin)} unidades).`);
  }
  const costeMin = p.reservaInicialMin * (1 + p.costeCriaProporcional) + p.costeCriaFijo;
  if (costeMin > p.capacidadInicialMax) {
    lista.push('Reproducirse cuesta más que la mayor capacidad inicial: la población inicial es estéril.');
  }
  if (p.umbralInicialMin > p.capacidadInicialMax) {
    lista.push('El umbral de reproducción mínimo supera la mayor capacidad inicial: la población inicial es estéril.');
  }
  if (p.cromosoma === 'si' && (p.almacenCromosoma === 'si' || p.umbralCromosoma === 'si')) {
    const capacidad = p.almacenCromosoma === 'si' ? p.almacenSinCodigo : p.capacidadInicialMax;
    const umbral = p.umbralCromosoma === 'si' ? p.umbralSinCodigo : p.umbralInicialMin;
    if (umbral >= capacidad) {
      lista.push('Quien no tenga el código del almacenamiento ni el del umbral no puede juntar la energía que hace falta para criar: los que vivan sin criar pueden bloquear el arranque.');
    }
  }
  if (p.costeCapacidad > 0 && p.modoLuz === 'binaria') {
    const cMax = (p.ganancia / 2 - p.mantenimiento) / p.costeCapacidad;
    if (cMax > 0 && cMax < noche) {
      lista.push('El gasto por capacidad es tan alto que no se puede mantener ni la reserva de una noche.');
    }
  }
  if (p.mortalidad === 0) {
    lista.push('Sin muerte al azar, donde nunca falta la luz el tablero se llena y deja de haber nacimientos.');
  }
  return lista;
}
