# Cosmos Colony. Documento de diseño

Nombre provisional, elegido por el autor. Icono: un planeta con mares, montañas y desiertos, imagen del autor (`iconos/`).

Los puntos marcados como **propuesta** aún no están confirmados.

## Decidido

- **Juego nuevo**, aparte de Fusion Fleet. No comparte partidas, guardado ni ranking.
- **Atacar a otro jugador apaga el escudo e impide encenderlo durante 4 horas**, se gane o se pierda. Cada ataque reinicia el plazo.
- **Dos modos:** libre, con progreso permanente (sin opción de empezar de cero), y online por temporadas de un mes, que empieza de cero cada vez. Se mantienen ligas y ranking.
- **Cazas:** nave principal para expediciones, ataque y defensa. Se montan con cinco piezas, como hasta ahora.
- **Cargueros, exploradores y acorazados:** 15 niveles, naves enteras (sin piezas), creadas con materias.
- **Astillero:** una bahía por tipo de nave. No tiene niveles: admite cualquier pieza y nave desde el principio.
- **🔝 Piezas punteras:** al abrir contenedores y en los informes de misión, señala las piezas nuevas que entran entre las 100 mejores de su tipo (sueltas y montadas en la flota principal), con la misma cuenta que Fusion Fleet.
- **🏭 Planta de procesamiento:** sustituye a los contenedores de materia. El jugador elige el tipo de nave; el nivel y las estrellas salen al azar con los pesos de Fusion Fleet. Se construyen de una en una, por orden de pedido, un minuto por nivel. Una vez montada, la nave espera a que el jugador la termine por 25 aleaciones por nivel; al instante, 100 por nivel, como en el taller. El nivel se ve desde el pedido y las estrellas, al montarla. Para compensar a los principiantes, la partida empieza con el almacén de aleaciones lleno (150.000). Mientras construye, sale humo de sus chimeneas.
- **Laboratorio:** se conserva y tendrá más bonificaciones.
- **🏗️ Planificación:** los edificios no tienen niveles ni obras. Los mejoran tus piezas de un tipo, y hacen falta 5 (ver «Edificios y piezas»).
- **Puesto de mando:** no necesita piezas y no limita las misiones a la vez.
- **Escudo planetario:** encendido, gasta 100 de plasma por hora y por nivel (mínimo 100), más 500 por nivel de cada flota que frena. Se puede encender solo al recibir un ataque. **Escudo automático** (se puede desactivar): si está apagado, cuenta como encendido desde que el jugador sale (5 segundos sin latido, o el juego oculto) y vuelve a apagarse al entrar; espera a que acaben las batallas y el bloqueo, y no se enciende sin plasma. El almacén es de 100.000 y se empieza con él lleno. Las alas refuerzan la vida y el ataque de las naves que defienden sin escudo: 5% de base y 1% por nivel.
- **Vegetación:** el suelo pasa de rojo a verde y brotan plantas según el nivel medio de los edificios.
- **Nombres:** cada nave lleva el número de su puesto por poder entre las de su tipo (cargueros, por carga; exploradores, por escaneo). Un nombre propio la acompaña siempre; uno por posición es del puesto.
- **Menú inferior:** tocar la sección en la que ya estás baja hasta el final, y otra vez sube al principio.
- **Órbitas:** tres planetas con anillos cruzan el cielo y pasan otro tanto ocultos: el grande, de izquierda a derecha en 132 minutos; el morado (mediano), de derecha a izquierda en 114, y el verde (algo mayor que la luna), de derecha a izquierda en 99. Los tres salieron a las 0:00 del 30 de diciembre de 2026 y siguen sin parar de un día al siguiente, en hora del dispositivo.
- **Luna:** es el sol de la noche. Sale cuando se pone el sol, hace su mismo camino y se oculta cuando él vuelve a salir.
- **Duración del día:** según la fecha del dispositivo, el sol sale a las 8:00 y se pone a las 18:00 en pleno invierno, 7:00 y 19:00 en los equinoccios y 6:00 y 20:00 en pleno verano; el mediodía cae siempre a las 13:00. Cambia un minuto al día como mucho. A los 35 minutos de ponerse ya es noche cerrada.
- **Estrellas:** de nueve colores. Se desplazan hacia la derecha 10 unidades por minuto; las que salen no vuelven y entran siempre nuevas. Cada una brilla con su color cada 5-10 minutos (en pantalla, una cada pocos segundos).
- **Eclipses:** la luz baja según la parte del sol que tapan los planetas y sus anillos, y es de noche si lo cubren entero. Caen a horas distintas cada día y el patrón tarda 209 días en encajar de nuevo: unos 7 al día en otoño e invierno (4 totales, unos 50 minutos a oscuras) y unos 9 en primavera y verano (5 totales, alrededor de una hora). No se anotan en el Diario: son para disfrutarlos. Solo es un efecto visual.
- **Misiones activas:** agrupadas por tipo; delante, los tipos con una flota rival que espera decisión.
- **Estaciones:** según la fecha del dispositivo: invierno (diciembre a febrero), primavera (marzo a mayo), verano (junio a agosto) y otoño (septiembre a noviembre). Las transiciones duran unas tres semanas, repartidas a ambos lados del cambio, y cada planta cambia a su turno; el otoño avanza a lo largo de sus tres meses. Invierno: nieve en montañas, suelo, tejados y pinos, y los demás árboles sin hojas. Primavera: brotes claros, árboles en flor y praderas de flores. Verano: el fondo se seca. Otoño: ocres, y los árboles se van quedando sin hojas. La nieve cuaja antes y se va después en las cumbres. El nivel de los edificios decide cuánta vegetación hay; la estación, su aspecto. Solo es un efecto visual.
- **Estanque:** entre el observatorio y el taller. Se llena con los primeros niveles, baja un poco en verano, lleva hojas en otoño, se hiela en invierno y se deshiela en placas flotantes.
- **Lluvia:** el día se divide en 4 tramos de 6 horas (desde las 0:00, 6:00, 12:00 y 18:00). En cada uno hay un 25% de probabilidades de lluvia: 50% suave, 25% fuerte y 25% fuerte con tormenta, con un rayo cada 30-120 segundos. Dura de 40 a 100 minutos. En invierno, la mitad son nevadas, con las mismas tres fuerzas (la tormenta de nieve también trae rayos). Las tormentas son ventiscas: el agua o la nieve cae más rápida y tumbada, con tres rachas de viento cada 13 segundos que la empujan y levantan un velo. El viento de cada lluvia viene de la izquierda o de la derecha; en el 40% de las tormentas cambia de lado cada 6-12 minutos, poco a poco, en minuto y medio; las hojas del otoño se posan cuando amaina y vuelan hacia el otro lado cuando arrecia. En otoño, la mitad traen viento que arrastra hojas: 15, 28 o 44 según la fuerza, siete de cada diez a ras de suelo. En primavera y verano, el 20% de las lluvias suaves que caen de día (desde hora y media tras el amanecer hasta una hora antes de la puesta) lo hacen con el cielo soleado y un arcoíris enfrente del sol, que aparece poco a poco y dura hasta 15 minutos después de escampar. Al llover, el estanque hace ondas si no está helado. El cielo se cubre y se vuelve gris en los 30 minutos anteriores, más cuanto más fuerte, y se despeja en los 20 siguientes; nunca coincide con el cambio de tramo. Depende de la fecha y la hora del dispositivo y de una semilla al azar que guarda cada partida (S.cl), así que cada planeta tiene su propio calendario, con las mismas probabilidades para todos; se conserva al guardar en archivo y al cambiar de temporada: al volver a entrar es la misma, y el botón «Pronóstico del tiempo» del Observatorio muestra el tiempo de hoy y los 6 días siguientes, con la hora redondeada. Solo es un efecto visual.
- **Nubes:** el viento las arrastra hacia la derecha, cada una a su ritmo (de 2,7 a 6,6 unidades por segundo: entre 1 minuto y medio y 4 en cruzar un móvil en vertical).
- **Estrellas fugaces:** una cada 10-20 minutos con el cielo oscuro, de noche o en un eclipse, a cualquier altura y en ambos sentidos. Cada una pasa a su hora: si toca de día o sin mirar el planeta, se pierde. Verla durante un eclipse es raro. Al apagarse deja un destello de color al azar, como los de las demás estrellas.
- **Vuelos:** cada 30 a 60 segundos, aunque sigan pasando las anteriores y sin límite de grupos, naves libres al azar cruzan el cielo a distintas alturas, por delante de los astros. Cada grupo pasa a una de 10 distancias, todas igual de probables: de 0,4 a 1,7 veces el tamaño de la silueta, con la velocidad aparente proporcional al tamaño (el doble de grande, la mitad de tiempo). Van en cuatro capas: las cinco lejanas, por detrás de las montañas; la 6 y la 7, por delante; la 8 y la 9, por delante también del puesto de mando; la 10, por delante además del escudo y de la planta. Las de las dos últimas capas pueden volar más bajo, para que lleguen a pasar por delante. También vale para carreras y cazas fugaces; no para misiones, ataques ni viajeros, que tienen su propia coreografía. Cuatro siluetas: caza, explorador (algo menor y con antena), carguero (mediana) y acorazado (grande). Un 25% de las veces coinciden dos o tres grupos, y un 8%, un acorazado con escolta de cazas. Si salen dos o más cazas (propios, rescatados o de élite), un 25% de las veces echan una carrera de hasta 8, por delante de cualquier otra nave y aunque haya tráfico, salvo durante un ataque: llamas más grandes, una estela fina y más vaivén. Se adelantan entre sí, pero gana siempre el de mayor velocidad. Cada propulsor vuela a la suya: a distancia media, el peor cruza el cielo en 22 segundos y el mejor, en 10; también marca el tamaño de la llama. Otro 25% de las veces que salen cazas, aunque sea uno solo, son fugaces: cruzan en línea recta en 1 a 3 segundos (cuanto más cerca, más rápidos), con una estela el doble de larga que la de la corredora más rápida; la mitad de los grupos en formación y el resto cada uno a su distancia y velocidad. El 50% restante son patrullas normales. El 80% de las carreras son entre naves de velocidad parecida y el 20%, al azar.
- **Formaciones, de 1 a 10 naves, dibujadas por el autor:** cazas y exploradores: dos, en paralelo; impares, en punta de flecha; pares, la flecha y una más por dentro (con cuatro, un rombo). Acorazados: alternan una y dos naves, como eslabones (cinco, en dado; ocho, con dos parejas al final). Cargueros: un guía, parejas en paralelo y, si son pares, otro que cierra (dos, en paralelo). Las usan los vuelos libres, las misiones, las flotas enemigas, las que defienden y los viajeros. **Tamaños:** cazas y exploradores, el original siempre; cargueros, el 90% del original; acorazados, el 75%. Solo los viajeros se reducen.
- **Viajeros:** cada 30 a 60 minutos, una nave o una formación ajena de 1 a 10 cruza a lo lejos lo alto del cielo, por detrás de las nubes. Tipo y cantidad al azar. Cada flotilla lleva su librea: casco, cristales y llamas salen al azar, cada uno por su lado y de todo el espectro (`librea()`). Los visitantes, igual. Tamaño: cazas y exploradores, un tercio del original; cargueros, un cuarto menos un 10%; acorazados, un quinto (del original). Pasan a su hora: si nadie mira el planeta, se pierden.
- **Llegada enemiga:** en los últimos 75 segundos la flota se acerca por el cielo (siluetas rojizas), tus cazas suben a su encuentro, quedan frente a frente y ambas cogen altura hasta perderse de vista, 5 segundos después de empezar la batalla: cada nave vira al llegar al punto donde viró su puntera y sube en vertical. Naves que se ven, en los dos bandos: un caza por flotilla completa, hasta 10; un acorazado por cada 20, hasta 5; siempre uno como mínimo. Si la frena el escudo, da media vuelta; si nadie defiende, pasa por encima.
- **Batalla en directo:** mientras dura una batalla en el planeta, «Visualizar» abre un plano del espacio con todas las naves de los dos bandos, muy pequeñas, en trayectorias al azar y disparándose láseres (los tuyos, del color elegido en Personalización; los rivales, rojos). Las bajas siguen las rondas de la batalla real. Las rivales estallan; las tuyas se apagan y se retiran al planeta. Al terminar se ve el resultado y las naves en pie, sean tuyas o rivales, bajan al planeta por turnos, acelerando con estela, y dejan un destello al llegar: de color al azar las tuyas, rojo las rivales.
- **Pista de visitantes:** en primer plano, a todo lo ancho, con 10 plazas en dos filas. Solo se ve si hay visitantes posados o de camino: aparece poco a poco al llegar los primeros y, al irse el último, vuelve el campo. Los visitantes que llegan mientras se mira el planeta bajan uno a uno en zigzag por el cielo y aterrizan en vertical, sobre chorros de aire; quedan posados hasta que se incorporan o se despiezan. Tocarla abre «Visitantes». La escena mide 640 × 650.
- **Despegues y regresos:** las naves de las misiones siguen el horario de su cuenta atrás, se mire o no el planeta: la última se posa 5 segundos antes de que acabe y la primera despega 5 segundos después de empezar la siguiente; entre medias, descargan. Quien entra a mitad de un vuelo lo ve por donde vaya. Las rutas se corren lo justo para que ninguna nave roce el borde de la pantalla. Hay cinco puntos de salida y llegada tras las montañas: cada oleada elige el del camino más despejado. A los lados de las colinas hay además una plataforma en cada llano, para naves de cualquier tamaño: una oleada de naves grandes la ocupa entera; de cazas o exploradores caben tres. Allí se posan a la vista, descargan 10 segundos y bajan en montacargas al hangar subterráneo, o vuelven a despegar desde el mismo sitio si la misión se repite. Las naves que usan las pistas de detrás de las colinas, más lejanas, se ven al acercarse al suelo algo más pequeñas que las de las plataformas. La mitad de las oleadas, al azar, se posan o despegan en formación; en la otra mitad, cada nave va por su cuenta, a su ritmo. En el modo observador se usan el centro y los llanos, con algo de preferencia por las plataformas en horizontal; fuera de él, donde no se ven, solo si el centro está ocupado. Si tampoco queda sitio en ellas, bajan tras el horizonte de los llanos. Pueden coincidir varias flotas, también unas que bajan con otras que suben. Si el viaje de vuelta dura menos que el aterrizaje (naves muy rápidas en sectores bajos), empiezan a bajar antes de que acabe la acción; al retirarse, aterrizan lo antes posible. Salen todas las naves, en oleadas de hasta 10 en formación (100 cazas en combate, unos 45 segundos; 100 acorazados, unos 4 minutos y medio): en combate, una tras otra; en exploración, en abanico; en hallazgo e investigación, serpenteando; en transporte, en caravanas; en asedio, despacio. Cada nave sigue el recorrido por su cuenta y gira al llegar a la curva, sin que la formación pivote sobre la puntera. Al volver faltan las averiadas. Los cazas de las bahías de rescate y hallazgos van en la misma formación, en la parte de atrás de las últimas oleadas, y nunca de capitán (la nave central en las formaciones pares, la punta en las demás) si queda alguno de la flota principal para serlo. Los rescatados llevan el casco amarillento y las luces de origen; los de élite, el casco rojizo de los enemigos y luces rojas; también en los vuelos libres. Al volver cuentan las que no están averiadas. En hallazgo e investigación, serpentean; en asedio, van despacio. Tras ganar una batalla, los cazas sanos bajan tras las montañas, y las misiones que habían acudido a defender vuelven a salir juntas, como una sola flota. Esperan a que los defensores se posen y descarguen.
- **Luces y humos de los edificios:** la planta echa humo solo mientras fabrica y el taller, por dos chimeneas diminutas, mientras repara. La luz del Mando es roja si vienen enemigos (y durante la batalla). La del astillero da un destello de un segundo por flotilla: azul marino al despegar, verde al aterrizar y amarillo por cada grupo que sale de patrulla, de carrera o como cazas fugaces, con un aro blanco para que se vea sobre cualquier fondo.
- **Villas (villas.js):** dos, bajo las plataformas de los llanos, con 16 casas distintas de una a tres plantas: piedra y madera a la izquierda y revestimientos de colores a la derecha. Siguen las estaciones (nieve, flores) y de noche encienden ventanas y farolas. Cada ventana tiene su horario, distinto cada noche: despiertan desde poco antes de la puesta de sol hasta unas dos horas y media después y se acuestan de 22:20 a 1:30; algunas trasnochan, unas pocas no se apagan y otras madrugan. A ratos se apagan unos segundos o se encienden de madrugada. Con los fuegos artificiales se encienden casi todas. Lo que crecía delante de una casa o en un sendero se aparta. Al derrotar a una flota enemiga en el planeta, 25 segundos de fuegos artificiales desde los tejados, la mitad hacia el centro para que se vean en vertical; empiezan cuando se mira el planeta y se pierden a los 10 minutos.
- **🎓 Tutorial (guia.js):** solo en la primera partida de un jugador. Siete pasos, uno cada vez, en una tarjeta sobre la barra de abajo y con el botón que toca iluminado: abrir contenedores, ensamblar 10 cazas, explorar o combatir, crear un carguero, traer siempre aleaciones y plasma, el escudo y la meta. Avanza al hacer cada cosa, en cualquier orden; no bloquea nada y se puede saltar. En ❓ se repasa con «Siguiente». Después salen **avisos sueltos**, una sola vez cada uno y al menos 40 segundos después del anterior, la primera vez que pasa algo: ataque y flota rival detectada (urgentes: salen aunque siga el tutorial), robo, averías, nave reparada, poco plasma, nave montada, 10 cargueros, almacén lleno, visitantes, radar, 10 exploradores, y 10 acorazados. Se silencian, se releen y se reactivan en ❓. A las partidas que ya tenían 50 cazas no les salen.
- **📡 Radar:** se abre al tocar el Mando (y desde Misiones). Espacio oscuro con el planeta del jugador, con el nombre que elija, y los 15 sectores en zigzag, de Alfa a Omega, con las nebulosas del autor: azul y verde (1-5), con naranja (6-10) y roja y púrpura (11-15). Un punto por misión, del color de las luces de las naves y mayor cuantas más flotillas lleve, en su sitio exacto según la cuenta atrás; los ataques, en rojo, salen de su sector. Se tocan sectores (flotas y envío de misiones), flotas y planeta. En horizontal, el planeta queda a la izquierda.
- **Escáner del radar:** un botón abre los escaneos. Cada tipo cuesta 1.000 de plasma, se repite a las 4 horas y encuentra de 1 a 3 puntos, en huecos del mapa fuera de los sectores, que duran de 90 a 120 minutos. Al enviar una flota, el punto ya no desaparece. No se puede enviar si fuera a desaparecer antes de llegar. El viaje dura siempre 5 minutos.
- **Convoyes abandonados (verde):** de 1 a 400 cargueros de niveles parecidos. Una flotilla de cazas cualquiera (con un toque, los 10 libres más flojos) lo trae todo sin combatir: 5 escombros por nivel de cada carguero y del 10 al 90% de su capacidad, a partes iguales solo en plasma, solo en aleaciones o repartido.
- **Flotas pirata (amarillo):** de 1 a 400 cazas de niveles parecidos (±2) y estrellas al azar, más a menudo pocos que muchos. Empieza la mitad y crece hasta el total justo al desaparecer; cuentan los que haya al llegar. Se les conoce del todo, así que el resultado se ve antes de salir (la ficha lo da con las mejores naves del jugador, estén libres o no, y con las libres) y el combate empieza solo al llegar. Bajo el semáforo se dice cuántos cazas y acorazados caerían y, si van los dos y los cazas solos lo harían mejor, también eso: los acorazados flojos van en primera línea y son los que caen. Ninguna es invencible: si 100 cazas de nivel 15 y 5★ con el potenciador al máximo no ganan a la flota completa, lleva menos naves. Victoria: escombros × 2 (5 por nivel) y 20% por flotilla completa de rescatar una de sus naves. Derrota: escombros de lo destruido.
- **Armadas pirata (naranja):** salen con el mismo escaneo que las amarillas. De 1 a 400 naves, completas desde el principio, con una parte de acorazados al azar entre 0 y la mitad. Se pueden enviar hasta 100 cazas y 100 acorazados, en flotillas de un solo tipo; 1 hora con acorazados, 20 minutos sin ellos. Vencibles siempre por los 100 mejores cazas y los 100 mejores acorazados posibles. Victoria: 10 escombros por nivel de caza y 100 por nivel de acorazado, y el mismo 20% de rescate por flotilla.
- **Agujeros de gusano (morado, «Escanear anomalías»):** 1 hora, riesgo de 1 a 5 al azar, 10 naves como mínimo y sin nivel mínimo. La mitad pide cargueros (plasma o aleaciones: carga de su propio nivel × 4, 5, 6, 7 u 8) y la otra mitad, exploradores (las mismas probabilidades de hallar que en la investigación, con su propio nivel como tope). Calidad: el peso de cada nivel y de cada estrella se multiplica por 1 + 5% × riesgo × escalones por encima del primero. Cada nave tiene un 15% por punto de riesgo de volver con averías leves, sin perder lo que trae. Las averías leves cuestan y tardan la quinta parte que una avería, para que siempre salga a cuenta.
- **Escaneo completo:** todos los que estén disponibles, a 1.000 de plasma cada uno.
- **Escanear ataques:** al detectar uno solo se conoce su sector. Escanearlo cuesta 100 de plasma por nivel, una vez por ataque, desde el aviso o el radar. El escudo decide igual, se escanee o no. Al empezar la batalla se ve todo.
- **Carga por sector:** los cargueros llegan hasta el sector de su nivel. Traen 5 por nivel del sector (Alfa, 5; Omega, 75), con el bonus de estrellas de siempre (de −50% a +20%).
- **Diario:** ventana con las 30 últimas novedades, junto al modo observador.
- **Modo observador:** botón encima de «Pendiente» que lleva el paisaje a pantalla completa, sin menús, rótulos ni avisos; un toque muestra «Salir» 3 segundos y dos seguidos salen. En vertical, el cielo se prolonga por arriba y se oscurece hasta el color del espacio, con estrellas también de día. La escena se desliza con el dedo, con inercia: en vertical, a los lados, para ver los llanos; en horizontal, hacia abajo, para ver el mismo cielo; en cada posición, solo en esa dirección. Un aviso lo cuenta hasta que se hace por primera vez. Al girar el móvil vuelve al centro. El juego sigue su curso y la pantalla no se apaga.
- **Cielo:** con ese mismo nivel desaparece el polvo, el aire se vuelve azul y el planeta anillado se ve más nítido. La luz sigue la hora del dispositivo: amanece y anochece según la época del año, y de noche salen las estrellas y se encienden las ventanas.
- **Bahías:** muestran siempre datos base; el potenciador solo se ve en las misiones y en el informe de escaneo.
- **Inicio:** un caza, un carguero, un explorador y un acorazado de nivel 1 y 3★, sin misiones en marcha.
- **Fusión de cargueros, exploradores y acorazados:** mismo tipo, nivel y estrellas dan una nave de un nivel más con las mismas estrellas. Nunca se mezclan estrellas. Se necesitan 2 en los niveles 1-5, 3 en los 6-10 y 4 en los 11-14; el 15 es el máximo.
- **Bahías:** 100 naves por tipo.
- **Visitantes:** cada 12 a 24 horas aterrizan de 1 a 10 pilotos sin rumbo (los primeros, a los 10 minutos de empezar). Se sortea qué tipos vienen, en cualquier combinación, y luego cada nave, con los pesos de nivel y estrellas de los contenedores; los cazas, pieza a pieza. Avisan en «Pendiente». Incorporar: si hay sitio en su bahía. Despiezar: los cazas dan sus 5 piezas; las demás, los escombros del desguace. Esperan sin límite; con la pista llena, los siguientes pasan de largo.
- **Taller:** las naves averiadas se reparan solas, de una en una: un minuto por nivel de la nave, empezando por la más fuerte. Cada nivel de chasis lo acorta un 2%. Al terminar, la nave espera hasta que el jugador la reincorpora por 25 aleaciones por nivel; mientras tanto no vuela ni defiende, y el taller sigue con la siguiente. Solo vuelve gratis si no se puede pagar y hay menos de 10 cargueros sanos: sin esa salida, en las simulaciones todas las partidas acababan paradas para siempre. Al instante, 100 aleaciones por nivel de la nave, una a una o con «Reparar todas». El almacén admite 150.000 aleaciones: justo las 100 naves de nivel 15.
- **Tiempos de misión:** los cazas, como en Fusion Fleet: ida de 5 minutos como máximo (5 × velocidad del sector / velocidad de la nave más lenta, con potenciador), 10 de acción y la vuelta. El transporte sigue los mismos tiempos. Investigación y asedio duran una hora: 5 + 50 + 5.
- **Plasma y aleaciones:** los traen los cargueros.

## Traído de Fusion Fleet

- Piezas: cinco tipos, 15 niveles, 5 estrellas, con las mismas tablas y pesos.
- Contenedores de piezas: 100 al empezar y 10 cada 4 horas (00:00, 04:00, 08:00… del dispositivo); también por 100 escombros.
- Fusión manual y automática, con sus escombros.
- Laboratorio: Proyecto Insignia (hasta 96 contenedores cada 4 horas) y Potenciador de flota. Aquí eligen solos tus mejores piezas, porque no se gastan.
- Ligas: mismos nombres, umbrales, imágenes y cálculo de poder (100 mejores cazas con potenciador).
- Tarjetas de nave, con una vista simplificada opcional, y selección directa de sector.
- Imágenes de piezas, cazas, contenedor, sectores, mundos y ligas.

## Botones de la cabecera

Como en Fusion Fleet (`menu.js`): ayuda de la pantalla actual (en secciones plegadas y con un índice de todos los temas), consejos, guardado, personalización y perfil.

- **Guardado:** archivo con sello que detecta cambios, también como texto, y 3 copias automáticas, una por hora. A los 3 días sin guardar un archivo aparece un aviso.
- **Personalización (🎨):** color de la interfaz, líneas de los bloques, tinte y colores de tus naves. Cada modo guarda los suyos.
- **Editor de naves:** casco, cristales y llamas por separado, con nueve colores a mano y tres barras (tono, intensidad y claridad) para cualquier otro; se ve cada nave de día, al ocaso y de noche. Las luces y sombras se calculan a partir del casco (`CAPAS` y `silueta()` en `escena.js`). Los cazas rescatados, los de élite y las demás flotas conservan sus colores.
- **Cuerpo con volumen (`cuerpo.js`):** las cuatro naves, cuando se dan la vuelta, dejan de ser una silueta y se dibujan con caras planas, con los mismos tonos: se les ven el morro, las alas y el motor, y se ladean hacia dentro de la curva. Lo usan los visitantes que bajan en zigzag, las plataformas, la flota que el escudo hace volver (solo atacan cazas y acorazados) y las misiones, al despegar y al aterrizar (`postura()`): enseñan el lomo en la subida y la bajada y se abren en tres cuartos sobre los chorros. Los chorros de todas las naves levantan polvo cerca del suelo. En vuelo recto sigue la silueta. El explorador es el mismo cuerpo con una antena en el lomo: un plato hueco que enseña el interior al inclinarse. La llama tiembla a lo largo, como en las siluetas. El carguero es, en palabras de Toni, un autobús volador, rectangular y robusto: cajas casi cuadradas en fila, cabina de morro plano con parabrisas y dos faros, y cuatro motores cuadrados; apenas se ladea (`PESO`). El acorazado es un barco de guerra volador: proa afilada, popa alta, puente de tres pisos con miradores, torretas de doble cañón y cuatro motores; es la que menos se ladea.
- **Vuelo:** las patrullas cruzan el cielo casi rectas; su vaivén es mínimo.
- **Acrobacias:** en una de cada seis patrullas de cazas, una sola nave hace un tonel o un rizo, con una estela blanca, y acelera para volver a su puesto. Hay pilotos novatos y veteranos: los cazas de élite y los de nivel 8 o más hacen la versión difícil (doble tonel; rizo con medio tonel en la cima) y los demás, la prudente. Con dos veteranos libres, una de cada doce salidas es un **cruce**: llegan de lados opuestos y se cruzan de canto; una de cada cinco, en espejo, con dos rizos a la vez.
- **Esquivas:** dos patrullas que van a tocarse, a 2 profundidades o menos, se apartan: la más alta sube y la más baja baja; la más cercana se acerca un poco y la otra se aleja. Entre naves del mismo peso ceden las dos; si no, la más ligera (los acorazados no se inmutan, y las formaciones ligeras los rodean). Los cargueros y los acorazados empiezan antes y apenas se inclinan. Entre los cazas, los veteranos apuran y los novatos se apartan antes. Si una no tiene sitio, se aparta más la otra; y si al salir ya se ve que no lo habrá, o van en el mismo sentido, salen a otra altura o a otra profundidad. No se aplica a carreras, cazas fugaces ni exhibiciones. Pendiente: despegues y aterrizajes.
- **Tonel de victoria:** al defender el planeta de los cazas o volver de vencer a los piratas, el capitán de la primera oleada hace un doble tonel con estela dorada; una de cada cinco veces, toda la oleada lo hace en cadena. Ganar con menos fuerza que el rival es casi imposible, así que la cadena va por sorteo. Las misiones de combate normales no se celebran: se repiten demasiado.
- **Perfil:** nombre, fecha de inicio, liga, poder y las 5 mejores insignias. Se comparte entre los dos modos.

## Observatorio

- Cada tanda trae 10 planetas con una calidad estimada; se escanea uno y los demás se pierden.
- El escáner es tu electrónica, como en Fusion Fleet, con la regla de las 5 piezas; no hace falta ninguna nave. Decide la fiabilidad del informe (exacto con 120%: nivel 15 y 5★) y la calidad de los planetas.
- Cada estrella da un 5% más de escombros en misiones durante 12 horas y 20 naves abandonadas, que se desmontan en piezas.
- La tanda siguiente llega al terminar el bonus. Si no se escanea ningún planeta en 12 horas, caducan y hay que pulsar «Restablecer hora de escaneo».

## Misiones

Cada una admite solo un tipo de nave, en flotillas de 10 y con 100 naves como máximo. Todas deben alcanzar la velocidad del sector; los exploradores y los acorazados, su nivel, sin importar las estrellas. Todas las misiones, en los dos modos, piden 10 naves como mínimo (la exploración, una flotilla completa). Una automatización con menos se detiene al volver.

| Misión | Nave | Rival | Recompensa |
|---|---|---|---|
| Exploración | Cazas, una flotilla completa | 6,6% por sector | Una pieza por flotilla según la insignia, materia, partes de hallazgo y rescates (30%) |
| Combate | Cazas, 10 | Siempre | Escombros, materia y rescates (20%) |
| Hallazgo | Cazas, 10, y partes | Flota de élite | Nave del nivel del sector, escombros y materia |
| Transporte | Cargueros | No | Plasma o aleaciones: 5 × nivel × estrellas por carguero, redondeado, en cualquier sector |
| Investigación | Exploradores | No | Por explorador: una pieza con probabilidad igual a su escaneo en exploración, y una nave abandonada igual a su escaneo en combate |
| Asedio | Acorazados | Flotas de acorazados: tantos como naves en un combate de ese sector, con la vida y el ataque × 10 | Como el combate, con los escombros × 10 si se gana |

- **Cazas:** enemigos, escombros y materia son los de Fusion Fleet. Escombros: 5 × nivel de cada rival destruido, +5% por sector (sin ese extra en exploración), también en la derrota. Materia: 10 × (sector − 1) más 0-20; 80 + 20 × (sector − 6) más 0-40; 400 + 100 × (sector − 11) más 0-200.
- **Acorazados:** las estadísticas de un caza con sus cinco piezas de ese nivel y estrellas, con la vida y el ataque × 10.
- **Fases:** ida, informe de escaneo (combatir o retirarse) si hay rival, acción y regreso. Los resultados se recogen solos y quedan en Informes, que se filtran por misiones de cazas, especiales (transporte, investigación y asedio) y defensa: 30 de cada.
- **Averías:** las naves vencidas vuelven averiadas en lugar de perderse.
- **Exploradores:** sus únicas estadísticas son los dos escaneos de Fusion Fleet según nivel y estrellas (exploración 52-100% y combate 4-100%, por el multiplicador de estrellas). Desde el 100% el hallazgo es seguro. No luchan ni defienden. El sector pide exploradores de su mismo nivel o superior.
- **Bahías de rescate y hallazgos llenas:** el caza nuevo sustituye al caza más débil de la bahía si es más fuerte (de los que no están en misión ni averiados); si no, se desmonta él. Las piezas van al inventario. Si el sustituido volaba en la misión automática que regresa, el nuevo ocupa su puesto siempre que alcance la velocidad del sector.
- **Naves abandonadas:** los cuatro tipos, a partes iguales, con los pesos de nivel y estrellas de Fusion Fleet y sin superar el nivel del sector; en los cazas se sortea cada pieza. Los cazas van a la bahía de rescate y las demás a la suya; si no caben, los cazas se convierten en piezas y las especiales van a la bahía de espera.
- **Bahía de espera:** 300 plazas para naves especiales, en total. No vuelan ni defienden. Al volver una misión de transporte, investigación o asedio, cada nave sana se fusiona con las idénticas que esperan (tipo, nivel y estrellas), sube de nivel conservando nombre y puesto, y la misión automática continúa. Si han llegado naves nuevas, también se fusionan las libres de la base. Las que ya no pueden encontrar pareja (en la flota no queda ninguna de su tipo y estrellas con su nivel o menos) se fusionan entre sí. Al llenarse se fusionan también las demás idénticas y, si no basta, las más flojas pasan a escombros. «Fusionar con iguales de flota» une a mano las que esperan con las idénticas libres, con una lista previa; en cada fusión hay una sola de la flota, para no dejar huecos. «Reforzar» lo aplica a las naves libres, completa bahías y cambia las flojas por las mejores. También enseña antes, por tipo, cuántas suben de nivel, entran o se cambian (`verReforzar`), y se apaga si no hay nada que mejorar.
- **Automatización:** repite la misión. Solo combate si no se prevén averías; se detiene si las hay, si falta algún requisito o a las 48 horas sin entrar. Se puede detener una a una o todas las de un tipo a la vez, con un solo resumen; las misiones en curso terminan.

## Edificios y piezas

Cada edificio usa tus mejores piezas de un tipo, sueltas o montadas, sin gastarlas. Hacen falta 5: cuenta la quinta mejor. Las estrellas cambian el rendimiento: 1★ −50%, 2★ −25%, 3★ sin cambios, 4★ +10%, 5★ +20%.

| Edificio | Piezas | Efecto |
|---|---|---|
| Escudo planetario | Alas | 5% de defensa y +1% por nivel |
| Taller | Chasis | −2% de tiempo de reparación por nivel |
| Observatorio | Electrónica | Escaneo de Fusion Fleet: del 26% (nivel 1, 1★) al 120% (nivel 15, 5★), con informes exactos |
| Planta | Motores | 5 motores de nivel 1-5, 6-10 u 11-15 (o superior) permiten crear naves de ese grupo. No cuentan las estrellas |
| Puesto de mando | Ninguna | Misiones sin límite |

Almacenes fijos: 100.000.000 de escombros (el de Fusion Fleet), 20.000, 100.000 y 500.000 de materia base, avanzada y divina, 150.000 aleaciones y 100.000 de plasma. Al tocar los recursos de la cabecera se abre una ventana con lo que hay y sus límites.

## Contenedores de naves

| Contenedor | Materia | Coste | 5 motores de nivel | Nivel de la nave |
|---|---|---|---|---|
| Básico | Base | 100 | 1 | 1-5 |
| Avanzado | Avanzada | 400 | 6 | 6-10 |
| Divino | Divina | 1.200 | 11 | 11-15 |

Pesos 100/60/30/15/5, para las estrellas y para el nivel dentro del grupo: 47,6%, 28,6%, 14,3%, 7,1% y 2,4%.

## Propuestas incluidas en el prototipo

- La flota inicial incluye un carguero.
- Las naves derrotadas quedan averiadas; no se pierden.
- **Flotas enemigas (los dos modos):** cada 5 minutos se sortea si viene una, y la probabilidad sube un 1% cada vez hasta que llega. De media, una por hora. El viaje de una flota cuenta para la siguiente.
- **Composición:** se forman como en un combate de los sectores 1-15, todos igual de probables, tanto en los de cazas como en los de acorazados. En cada ataque se juntan de 1 a (16 − nivel) flotas de ese sector, al azar: una de Omega, hasta 2 de Psi, hasta 3 de Tau… hasta 15 de Alfa. Los sectores medios son los más numerosos (hasta unas 400-500 naves). Frenarlas con el escudo cuesta 500 por nivel, sea cual sea su número.
- **Escaneo:** la mejor electrónica del jugador, montada o suelta y con el potenciador, escanea cada nave enemiga con su % de probabilidad. El informe compara las flotas y prevé el resultado.
- **Informes de defensa:** cada flota se anuncia, se escanea y deja un informe al llegar, también con el escudo encendido.
- **Defensa:** tardan de 20 a 30 minutos en llegar. Solo defienden los cazas de la flota principal (100 como máximo), no los de rescate y hallazgos: los libres y los de las misiones automáticas, que se pausan siempre 5 minutos antes y luego siguen donde estaban; las manuales no se interrumpen.
- **Batalla:** dura 5 minutos. Mientras tanto, los cazas que defienden están ocupados y se van conociendo las rondas; los daños y el botín llegan al terminar.
- **Con escudo:** si la flota propia es superior (gana con menos del 10% de averías), el escudo se abre, la combate y se vuelve a cerrar. Si no es superior, el escudo la frena y gasta 500 de plasma por nivel de la flota. Si al llegar no hay plasma suficiente, no puede frenarla: combaten las naves, también las de las misiones automáticas, y el plasma no se gasta.
- **Ataques de acorazados:** siguen las mismas reglas, por separado, y pueden coincidir con uno de cazas. Una flota cada 4 horas de media (la probabilidad sube un 0,08% cada 5 minutos) y de 70 a 90 minutos de viaje. Solo empiezan al reunir 10 acorazados. Defienden los acorazados libres y los de asedios automáticos, que se pausan 5 minutos antes. Los rivales destruidos dan 4 veces los escombros de un asedio (× 10 si se gana); perder cuesta el mismo 10%.
- **Resultado:** los rivales destruidos dan 4 veces los escombros de una misión de combate. Perder cuesta el 10% de escombros y aleaciones; nunca naves ni materias. Las averiadas van al taller.
- Estrellas al fusionar piezas: gana la más repetida y, si no hay, la media a la baja.
- Si no hay aleaciones para todas, se reparan primero las naves más fuertes.
- Atacar exige 3 naves listas; máximo 10 ataques al día. Una victoria da el 30% de los recursos del rival si no tiene escudo.
- La temporada dura 30 días de juego.

## Ritmo medido

`node simular.js 30 2`: 2 temporadas con un jugador automático que entra cada 3 horas entre las 8:00 y las 23:00, sin automatizar misiones. Con `14 1 online auto`, una partida que las automatiza, salvo combates y hallazgos.

| Día | Poder sin automatizar | Liga | Poder automatizando | Liga |
|---|---|---|---|---|
| 1 | 112.181 | Novatos de hierro | 184.316 | Novatos de hierro |
| 3 | 603.252 | Novatos de hierro | 1.318.295 | Pilotos de bronce |
| 7 | 1.785.257 | Pilotos de bronce | 3.664.496 | Pilotos de oro |
| 14 | 3.173.889 | Pilotos de oro | 5.611.321 | Comandantes de diamante |
| 21 | 3.912.091 | Pilotos de oro | | |
| 30 | 4.464.465 | Comandantes de platino | | |

Con tan pocas partidas, las cifras son orientativas.

Es una estimación con decisiones sencillas: hay que contrastarla con partidas reales.

## Falta

- Servidor: jugadores reales, ranking y cuenta en la nube. Los rivales actuales son simulados.

## Por decidir

1. ¿Torretas como edificio propio, además del escudo?

## Archivos

- `reglas.js`: reglas y números, sin interfaz.
- `escena.js`: dibujos. `app.js`: interfaz. `estilo.css`: aspecto.
- `simular.js`: medición del ritmo. `pruebas.js`: comprobación de las reglas.

El prototipo guarda su partida con una clave propia y no toca las de Fusion Fleet.
- `img/`: imágenes extraídas de Fusion Fleet 11 (build 3), sin sombras. Las de cargueros, exploradores y acorazados son del autor.

## Vuelo de prueba (vuelo.html, vuelo.js)
Página aparte, sin enlace desde el juego: no lee ni toca la partida. Sirve para saber si da gusto pilotar en primera persona antes de construir lo demás (aterrizar, casa del capitán, naves clonadas, otras cabinas, encuentros). Despegue desde la pista, la Luna y los tres planetas anillados del cielo (nombres provisionales: Jade, Violeta y Ámbar), dos pulgares (girar e impulso), piloto automático, asteroides que no castigan y polvo estelar simbólico. WebGL sin librerías; baja la resolución sola si el móvil no llega a 45 imágenes por segundo.

### La Luna a pie (luna.js)
Se aterriza desde el vuelo (botón cerca de la Luna) o desde la carta inicial. Dentro de la escafandra: caminar libremente en un radio de 92 m, saltar con 1/6 de gravedad, huellas, tu sombra, seis recuerdos (tres rocas, dos cristales y la placa de una sonda antigua) y fotos. El aire es decorativo: no hay peligro ni prisa. Nada se guarda todavía: los recuerdos duran lo que el vuelo.

## El paisaje en 3D (primer paso hecho: maqueta.html y maqueta.js)
Publicada la página de comparación: cúpula con sus seis edificios, dos pistas, villas, naves y planetas, hora ajustable y botón Maqueta/Realista. Falta que Toni decida. Plan acordado:
Toni quiere ver el juego con un entorno 3D para quien no conecte con el estilo minimalista. Acordado:
- **Página aparte** (por ejemplo `maqueta.html`), sin enlace desde el juego y sin escribir en la partida. El juego actual no se toca.
- **Una escena, dos acabados, con un botón para comparar:** «Maqueta» (miniatura de formas limpias, colores cálidos del juego, luz suave, ventanas encendidas; acogedora) y «Realista» (texturas, relieve fino, brillos y sombras duras, como la Luna). Comparten geometría, cámara y animaciones; cambian materiales, luz y detalle.
- **Primer paso, pequeño:** la base vista desde fuera con montañas, las bahías, un par de naves aparcadas, alguna despegando y los planetas anillados en el cielo. Girar un poco la vista con el dedo; día y noche. Sin menús, clima, villas ni batallas.
- **Pregunta que debe responder:** ¿sigue pareciendo Cosmos Colony? Si no enamora, se para ahí.
- **Si gusta:** sería una opción de ajustes (el minimalista sigue siendo el de serie) que solo cambia el paisaje; reglas, menús y partida, iguales. Coste conocido: rehacer bahías, cuatro naves, villas, estaciones, clima y batallas, mantener dos versiones y vigilar la batería.
- **Reutilizable:** de `vuelo.js`, el cielo con planetas, nebulosa y sol, y la bajada automática de nitidez; de `luna.js`, las mallas (`tubo`, `cara`, `barra`, `piedra`), el caza en 3D, el terreno y el cálculo de sombras. De `escena.js`, `SILUETAS`, `PLANETAS`, `BAHIAS` y `estacion()` para formas y colores.

**Aparcado:** el vuelo en cabina y la Luna a pie (`vuelo.html`) se quedan publicados como están. Toni cree que encajan mejor en un juego nuevo; la visión era: casa del capitán con recuerdos y fotos, más mundos (Jade, Violeta, Ámbar), una cabina por tipo de nave, naves clonadas a piezas y planetas de amigos.

**Forma de trabajar:** Toni cuida su límite de uso semanal: pasos pequeños, pocas pruebas con muchas imágenes y una conversación por etapa. Prueba en un iPhone.
