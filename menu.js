/* Botones de la cabecera, heredados de Fusion Fleet: ayuda, consejos, guardado, ajustes de color y perfil.
   app.js le pasa un juego (g) con acceso a la partida y a las utilidades de la interfaz. */
{
  const R = Reglas, SELLO = "CosmosColony-sello-v1", COPIAS = 3;
  // SHA-256 y HMAC de Fusion Fleet: detectan archivos dañados o retocados
  function sha(b){const k=[1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298];let h=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225];const l=b.length,n=((l+9+63)>>6)<<6,m=new Uint8Array(n);m.set(b);m[l]=128;const dv=new DataView(m.buffer);dv.setUint32(n-8,Math.floor(l*8/4294967296));dv.setUint32(n-4,(l*8)>>>0);const w=new Uint32Array(64),R=(x,c)=>(x>>>c)|(x<<(32-c));for(let o=0;o<n;o+=64){for(let i=0;i<16;i++)w[i]=dv.getUint32(o+4*i);for(let i=16;i<64;i++){const a=w[i-15],c=w[i-2];w[i]=(w[i-16]+(R(a,7)^R(a,18)^(a>>>3))+w[i-7]+(R(c,17)^R(c,19)^(c>>>10)))>>>0}let[a,b2,c,d,e,f,g,q]=h;for(let i=0;i<64;i++){const t1=(q+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+k[i]+w[i])>>>0,t2=((R(a,2)^R(a,13)^R(a,22))+((a&b2)^(a&c)^(b2&c)))>>>0;q=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b2;b2=a;a=(t1+t2)>>>0}const v=[a,b2,c,d,e,f,g,q];h=h.map((x,i)=>(x+v[i])>>>0)}const r=new Uint8Array(32),o2=new DataView(r.buffer);h.forEach((x,i)=>o2.setUint32(4*i,x));return r}
  function hmac(key,msg){const te=new TextEncoder();let kb=te.encode(key);if(kb.length>64)kb=sha(kb);const ip=new Uint8Array(64),op=new Uint8Array(64);for(let i=0;i<64;i++){const x=kb[i]||0;ip[i]=x^54;op[i]=x^92}const mb=te.encode(msg),a=new Uint8Array(64+mb.length);a.set(ip);a.set(mb,64);const ih=sha(a),c=new Uint8Array(96);c.set(op);c.set(ih,64);return[...sha(c)].map(x=>x.toString(16).padStart(2,"0")).join("")}
  const leer = (k, d) => { try { const x = JSON.parse(localStorage.getItem(k)); return x === null ? d : x; } catch (e) { return d; } };
  const poner = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const limpio = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const HEX = v => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : null;

  // Ayuda de cada pantalla: [título, texto, secciones plegadas [título, texto]]
  const AYUDA = {
    planeta: ["Tu planeta", "<p>Toca un edificio para abrir su pantalla. El número junto a su nombre es el nivel de las piezas que lo mejoran.</p>", [
      ["🛡️ Escudo", "<p>Gasta plasma mientras está encendido y, además, 500 por nivel de cada ataque que frena: 3.500 si es de nivel 7, vengan las flotas que vengan. Si no te queda bastante, no podrá frenarlo y tendrán que defender tus naves.</p><p><b>Mientras juegas, decides tú.</b> No se enciende solo, aunque la derrota sea segura. Puedes tenerlo apagado y encenderlo cuando te ataquen: hazlo antes de que lleguen.</p><p><b>Encendido</b>, si tu flota es superior (gana con menos del 10% de averías), se abre para que tus naves combatan y vuelve a cerrarse. Si no lo es, frena el ataque a cambio de plasma.</p><p><b>Escudo automático:</b> lo enciende en cuanto sales del juego, cambias de aplicación o bloqueas el móvil, y lo deja como estaba cuando vuelves. En el modo observador sigues dentro. No se enciende sin plasma y, durante una batalla o un bloqueo, espera a que terminen.</p><p>Atacar a un rival lo apaga durante 4 horas.</p>"],
      ["💡 Luces y humos", "<p><b>Mando:</b> su luz se pone roja cuando vienen enemigos.</p><p><b>Astillero:</b> su luz da un destello por cada flotilla, azul marino al despegar, verde al aterrizar y amarillo al salir de patrulla, de carrera o como cazas fugaces.</p><p><b>Planta y taller:</b> echan humo mientras fabrican o reparan.</p>"],
      ["🎆 Las villas", "<p>A los lados de la base, bajo las plataformas, viven los colonos en dos pequeñas villas: una de piedra y madera y otra de casas de colores. Se ven con el móvil en horizontal o deslizando la escena en el modo observador.</p><p>Cada ventana tiene su propio horario: se van encendiendo al anochecer y apagando cuando los colonos se acuestan. Algunos trasnochan y otros madrugan.</p><p>Cada vez que derrotas a una flota enemiga en el planeta, lanzan fuegos artificiales desde sus casas.</p>"],
      ["📡 Radar", "<p>Toca el <b>Mando</b> para ver en directo tu planeta, los 15 sectores y todas las flotas. Las tuyas llevan el color de las luces de tus naves y las enemigas son rojas; el punto es más grande cuantas más flotillas lleva. El tamaño de una enemiga solo se conoce al escanearla.</p><p>Toca un sector para ver tus flotas de allí o enviar otra, una flota para ver su misión y, en «Ver la flota enviada», todas sus naves, flotilla a flotilla (desliza cada tira; 🎖️ es la insignia), y el planeta para ponerle nombre.</p><p><b>📡 Escanear</b> busca fuera de los sectores. Cada escaneo cuesta 1.000 de plasma, encuentra de 1 a 3 puntos y se puede repetir a las 4 horas. Los puntos desaparecen entre 90 y 120 minutos después: cada uno lleva debajo los que le quedan.</p><p><b>♻️ Convoyes abandonados</b> (verde): hasta 400 cargueros medio destruidos. Una sola flotilla de cazas lo trae todo en 20 minutos, sin combatir: los escombros y del 10 al 90% de lo que podían cargar, en plasma, en aleaciones o en las dos cosas. Puede ir cualquiera: «Enviar flotilla más débil» manda a tus 10 cazas libres más flojos, y con «Elegir naves» la formas tú.</p><p><b>🏴‍☠️ Flotas pirata</b> (amarillo): hasta 400 cazas que se recuperan de una batalla. Al principio está la mitad y se les unen los demás hasta que desaparecen, así que cuanto antes llegues, menos serán. Preparas la flota como en las demás misiones y ves el resultado del combate antes de salir. La ficha lo calcula con tus mejores naves, aunque estén en misión o averiadas, y también con las que tienes libres en ese momento. Si ganas, el doble de escombros, y cada flotilla que vuelva entera puede rescatar una de sus naves (20%).</p><p><b>☠️ Armadas pirata</b> (naranja): flotas completas desde el principio, que pueden llevar acorazados. Salen con «Escanear flotas». Puedes enviar hasta 100 cazas y 100 acorazados juntos: con acorazados la misión dura 1 hora, y solo con cazas, 20 minutos. Si ganas, el doble de escombros, y los acorazados enemigos dejan diez veces más. Los acorazados rescatados van a su bahía o, si está llena, a la de espera.</p><p><b>🌀 Agujeros de gusano</b> (morado): misiones de 1 hora con riesgo de 1 a 5 estrellas. En unos hay plasma o aleaciones: los cargueros traen de 4 a 8 veces la carga de su nivel. En otros hay piezas y naves: cada explorador las encuentra de hasta su nivel, y mejores cuanto más riesgo. Va cualquier nivel. Cada nave tiene un 15% por estrella de volver con averías leves, aunque trae lo suyo igualmente; repararlas cuesta y tarda cinco veces menos que una avería normal.</p><p>«Escaneo completo» hace a la vez todos los escaneos disponibles: solo pagas los que no hayas usado en las últimas 4 horas.</p>"],
      ["🚨 Ataques al planeta", "<p>Sin escudo, cada 5 minutos se sortea si viene una flota enemiga, y la probabilidad sube un 1% cada vez. De media, llega una por hora y tarda de 20 a 30 minutos.</p><p>Puede ser de cualquier nivel, del 1 al 15, todos igual de probables, y pueden juntarse varias flotas del mismo sector: una sola del Omega, hasta 2 del Psi, hasta 3 del Tau… y así hasta 15 del Alfa.</p><p>Al principio solo sabes de qué sector viene. <b>Escanear</b> el ataque cuesta 100 de plasma por nivel, una sola vez aunque vengan varias flotas: verás cuántas naves son, de qué tipo, cuándo llegan y qué riesgo corres. Lo hace tu mejor electrónica: cuanto mejor sea, más naves descubre. Puedes escanear desde el aviso o desde el radar.</p><p>Si pierdes, te roban el 10% de los escombros y las aleaciones. Si ganas, las naves que destruyas dan 4 veces más escombros que en una misión de combate.</p>"],
      ["⚔️ Defensa y batallas", "<p>Solo defienden los 100 cazas de tu flota principal, no los de rescate y hallazgos: los libres y los de las misiones automáticas, que se detienen 5 minutos antes, combaten y después las reanudan.</p><p>La batalla dura 5 minutos. Con «Visualizar» la ves en directo; para volver, toca «Salir» o toca la pantalla dos veces seguidas. Las naves que caen son las de tu batalla real; las tuyas no se destruyen, se retiran averiadas hacia el planeta.</p>"],
      ["🚀 Ataques de acorazados", "<p>Empiezan cuando reúnes 10 acorazados. Llega uno cada 4 horas de media y tarda de 70 a 90 minutos.</p><p>Solo lo pueden defender tus acorazados, libres o en asedios automáticos. Si ganas, los escombros son 4 veces los de un asedio.</p>"],
      ["🌤️ Paisaje, tiempo y estaciones", "<p>Al mejorar los edificios, el paisaje se llena de vida y el cielo se despeja. La luz cambia con la hora de tu dispositivo: los días son más largos en verano (de 6:00 a 20:00) y más cortos en invierno (de 8:00 a 18:00).</p><p><b>Estaciones:</b> nieve desde diciembre, flores desde marzo, campos secos desde junio y tonos ocres desde septiembre, con cambios de unas tres semanas. El estanque se hiela y se deshiela.</p><p><b>Tiempo:</b> a veces llueve, y cada planeta tiene sus propios días de lluvia, al azar. El cielo se va cubriendo media hora antes, y las tormentas traen rayos y ventisca. En invierno, la mitad de las veces nieva en lugar de llover, y en otoño, la mitad traen un viento que arrastra hojas. En primavera y verano, algunas lluvias suaves caen a pleno sol, con arcoíris.</p>"],
      ["🪐 El cielo", "<p>La luna sale cuando el sol se pone y se oculta cuando vuelve. Tres planetas con anillos cruzan el cielo y pasan otro tanto ocultos: el grande tarda 2 horas y 12 minutos; el morado, 1 hora y 54, y el verde, 1 hora y 39.</p><p>Si alguno pasa por delante del sol, hay un <b>eclipse</b>, cada día a horas distintas: la luz baja poco a poco y, si lo tapa del todo, se hace de noche.</p><p>Las estrellas se desplazan poco a poco; cada una brilla con su color cada 5 o 10 minutos. Con el cielo oscuro, cada 10 o 20 minutos cruza una estrella fugaz.</p><p>Cada 30 a 60 segundos pasa alguna de tus naves libres, a 10 distancias distintas: las cercanas se ven grandes, van más rápido y pasan por delante de las montañas; las lejanas, pequeñas y lentas, por detrás. Si salen dos o más cazas, una de cada cuatro veces <b>echan una carrera</b>, y gana el de propulsor más rápido: cada uno vuela a su propia velocidad, según su nivel y estrellas, y compiten todos a la misma distancia. Corren incluso con otras naves en el cielo.</p><p>Otra de cada cuatro veces son <b>cazas fugaces</b>: solos o en grupo, cruzan el cielo en línea recta en 1 a 3 segundos, con una larga estela.</p><p>Muy de vez en cuando pasan viajeros desconocidos. También verás despegar y volver a las naves de tus misiones, a su hora exacta: terminan de posarse 5 segundos antes de que acabe la cuenta atrás y salen 5 segundos después de empezar la siguiente, tras descargar. En el modo observador verás también las plataformas de los llanos, donde se posan, descargan y bajan en montacargas al hangar subterráneo. Unas veces lo hacen en formación y otras, cada nave por su cuenta. Y verás acercarse a las flotas enemigas cuando les falte poco más de un minuto.</p>"],
      ["👁️ Modo observador y Diario", "<p>Con el «Modo observador», el paisaje ocupa toda la pantalla, sin menús ni avisos. <b>Desliza el dedo</b>: en vertical, hacia los lados, para ver las plataformas de los llanos; en horizontal, hacia abajo, para ver el cielo.</p><p>Toca la pantalla para que aparezca «Salir», o tócala dos veces seguidas para salir.</p><p>«Diario» guarda las 30 últimas novedades.</p>"]
    ]],
    plan: ["Planificación", "<p>Los edificios no tienen niveles: los mejoran tus piezas de un tipo, sueltas o montadas, sin gastarlas.</p><p>Hacen falta 5 piezas y cuenta la quinta mejor. Las estrellas suben o bajan el rendimiento, salvo en la planta, que solo mira el nivel.</p>"],
    flota: ["Astillero", "<p>Aquí están todas tus naves. Toca una para ver sus opciones. Su número es su puesto por poder: la 1 es la mejor de su tipo.</p>", [
      ["🚀 Bahías", "<p>Cada bahía guarda 100 naves de su tipo.</p><p>Las de <b>rescate</b> y <b>hallazgos</b> guardan 10 cazas cada una, aparte de los 100. Si están llenas, los cazas nuevos más fuertes sustituyen a los más débiles; los que sobran se desmontan y sus piezas van a Piezas.</p>"],
      ["🔧 Montar y fusionar", "<p>Los <b>cazas</b> se montan con cinco piezas.</p><p><b>Cargueros, exploradores y acorazados</b> son naves enteras: se crean en la planta y se fusionan con otras idénticas, del mismo nivel y estrellas. El resultado sube un nivel y conserva las estrellas.</p>"],
      ["⏳ Bahía de espera", "<p>Guarda hasta 300 cargueros, exploradores y acorazados que no caben en su bahía de 100.</p><p>Cuando una nave tuya vuelve de una misión, se fusiona sola con las idénticas que esperan (mismo tipo, nivel y estrellas), sube de nivel y sigue en su misión. Hace falta 1 en los niveles 1-5, 2 en los 6-10 y 3 desde el 11.</p><p>Las que ya no pueden encontrar pareja en tu flota se fusionan entre sí. Si se llena, las más flojas se convierten en escombros.</p><p>«Fusionar con iguales de flota» une las que esperan con tus naves libres idénticas. Antes de pulsarlo verás la lista de fusiones. En cada una hay una sola de tu flota, para no dejar huecos.</p><p>«Reforzar la flota ahora» hace lo mismo con tus naves libres y, además, cambia las más flojas por las mejores que esperan.</p>"]
    ]],
    piezas: ["Piezas", "", [
      ["📦 Contenedores", "<p>Traen piezas al azar. Recibes un reparto cada 4 horas (a las 00:00, 04:00, 08:00, 12:00, 16:00 y 20:00) y puedes canjear 100 escombros por cada contenedor extra.</p><p>🔝 señala las piezas nuevas que entran entre las 100 mejores de su tipo, contando las sueltas y las montadas en tu flota principal: pueden mejorar tus cazas.</p>"],
      ["✨ Fusionar piezas", "<p>Une piezas del mismo tipo y nivel para subirlas: 2 en los niveles 1-5, 3 en los 6-10 y 4 en los 11-14. Sus estrellas deciden las del resultado.</p><p>La <b>fusión automática</b> une de golpe lo que marques en la tabla y solo usa piezas sueltas.</p>"]
    ]],
    visitantes: ["Visitantes", "<p>Cada 12 a 24 horas, entre 1 y 10 pilotos sin rumbo aterrizan en tu pista. Vienen naves de cualquier tipo, mezcladas o no, y sus niveles, estrellas y piezas salen al azar, como en los contenedores.</p><p><b>Incorporar</b> las suma a tu flota si hay sitio en su bahía. <b>Despiezar</b> un caza te da sus cinco piezas; las demás naves dan escombros.</p><p>Se quedan hasta que decidas. La pista tiene 10 plazas: si está llena, los siguientes pasan de largo.</p>"],
    taller: ["Taller", "<p>Las naves vencidas vuelven averiadas, no se pierden. Se reparan solas, de una en una: un minuto por cada nivel de la nave. Cinco buenos chasis acortan la espera.</p><p><b>Reincorporar:</b> una nave ya reparada no vuelve a volar ni a defender hasta que pagas 25 aleaciones por nivel. Pueden esperar en el taller todo lo que haga falta. Solo vuelven gratis si no te alcanza para pagarlas y tienes menos de 10 cargueros con los que traer aleaciones.</p><p>Si tienes prisa, puedes repararlas al instante por 100 aleaciones por nivel; ya no hay que pagar nada más.</p><p>Las averías leves de los agujeros de gusano cuestan y tardan cinco veces menos.</p><p>Las aleaciones las traen los cargueros: reparte sus viajes entre plasma y aleaciones.</p>"],
    planta: ["Planta de procesamiento", "<p>Convierte materia en cargueros, exploradores y acorazados. Eliges el tipo; el nivel dentro del grupo y las estrellas salen al azar.</p><p><b>Construir:</b> de una en una, por orden de pedido, un minuto por cada nivel de la nave. Siguen aunque cierres el juego.</p><p><b>Terminar:</b> una nave montada entra en tu flota cuando pagas 25 aleaciones por nivel. Puede esperar en la planta todo lo que haga falta.</p><p><b>Acelerar:</b> si tienes prisa, 100 aleaciones por nivel la terminan al instante; ya no hay que pagar nada más.</p><p>Cada grupo de niveles (1-5, 6-10 y 11-15) usa su propia materia y pide 5 motores de ese grupo o superior.</p>"],
    lab: ["Laboratorio", "<p><b>Proyecto Insignia:</b> cinco piezas, una de cada tipo, con el mismo nivel y estrellas aumentan los contenedores de cada reparto, que llega cada 4 horas.</p><p><b>Potenciador de flota:</b> tu mejor pieza de cada tipo da un bonus a toda la flota. Todo se calcula solo y no gasta piezas.</p>"],
    exp: ["Misiones", "<p>Puedes tener todas las misiones que quieras a la vez. Se agrupan por tipo: las que esperan tu decisión salen primero y, después, por hora de salida. Cuando una misión automática vuelve a salir, pasa al final de la lista.</p><p><b>⏹️ Detener</b>, debajo de cada tipo, quita de una vez la automatización de todas sus misiones: las que están en curso terminan con normalidad y traen su botín.</p><p><b>Ver la flota enviada</b> enseña las naves de cada misión, flotilla a flotilla. Desliza cada tira para verlas todas; 🎖️ es la insignia.</p>", [
      ["⚔️ Cazas", "<p>Exploración, combate y hallazgo: de 10 a 20 minutos.</p>"],
      ["📦 Cargueros", "<p>Transportan aleaciones o plasma: de 10 a 20 minutos. Llegan hasta el sector de su nivel.</p><p>La carga depende del sector: 5 por carguero en Alfa, 10 en Beta… y 75 en Omega. A esa cantidad se le aplica el bonus de estrellas de cada carguero: 1★, −50%; 2★, −25%; 3★, sin cambios; 4★, +10%, y 5★, +20%.</p>"],
      ["🛰️ Exploradores", "<p>Investigan durante 1 hora y traen piezas y naves abandonadas. Llegan hasta el sector de su nivel, sin importar sus estrellas.</p>"],
      ["🏰 Acorazados", "<p>Asedian durante 1 hora. Llegan hasta el sector de su nivel, sin importar sus estrellas.</p><p>Un asedio se enfrenta a flotas de acorazados: tantas naves como en un combate de ese sector, pero con diez veces más vida y ataque. Si ganas, los escombros se multiplican por 10.</p>"]
    ]],
    preparar: ["Preparar misión", "<p>Elige sector y naves. Las naves deben alcanzar la velocidad del sector; los cargueros, los exploradores y los acorazados, su nivel.</p><p>Todas las misiones necesitan 10 naves como mínimo; la exploración, al menos una flotilla completa de 10.</p><p><b>Riesgo:</b> el juego libra 100 simulacros contra flotas como las que pueden aparecer y te cuenta cómo acaban. 🟢 significa que no hubo averías en ninguno; con solo una vez que las haya, ya es 🟡 o 🟠.</p><p>Al encontrar la flota rival se repite la cuenta con lo que hayas escaneado. Si la has escaneado entera, el resultado es seguro.</p><p><b>Automatizar</b> repite la misión sin parar, también con el juego cerrado. Solo combate si no se prevén averías, y se detiene si las hay o si pasas 48 horas sin entrar.</p>"],
    informe: ["Informe de escaneo", "<p>Los datos del rival se calculan a partir de las naves que has conseguido escanear: cuantas más, más fiable es el informe.</p><p>Si te retiras, la flota vuelve sin averías y sin botín.</p>"],
    informes: ["Informes", "<p>Aquí quedan tus últimas 30 misiones de cazas y las 30 últimas especiales (transportes, investigaciones y asedios), con el botín, los hallazgos y las averías, y los últimos 30 ataques a tu planeta, también los que frena el escudo. Los resultados se recogen solos.</p>"],
    obs: ["Observatorio", "", [
      ["🪐 Escanear planetas", "<p>Cada tanda trae 10 planetas con una calidad estimada y solo puedes escanear uno. Si no eliges en 12 horas, caducan.</p><p>Cada estrella del planeta da un 5% más de escombros en las misiones durante 12 horas, y 20 naves abandonadas que se desmontan en piezas.</p><p>Con un escáner del 120% los informes son exactos. Lo dan cinco electrónicas de nivel 15 y 5★.</p>"],
      ["🌦️ Pronóstico del tiempo", "<p>Muestra el tiempo de hoy y de los 6 días siguientes, con la hora aproximada (≈) de cada lluvia o nevada: puede empezar en cualquier minuto, hasta media hora antes o después. Siempre acierta.</p>"]
    ]],
    ligas: ["Ligas", "<p>Tu liga depende del poder de tus 100 mejores cazas, con el potenciador incluido.</p><p>El modo libre es permanente. El modo online es una partida aparte con temporadas de 30 días: al terminar, ganas una insignia.</p>"],
    poder: ["Poder de flota", "<p>Compara tu flota con la mejor que podrías montar con todas tus piezas. El índice combina ataque, vida y esquive: sirve para comparar flotas, no predice un combate exacto.</p>"],
    rivales: ["Rivales", "<p>Atacar da puntos y botín, pero apaga tu escudo durante 4 horas, ganes o pierdas. De momento los rivales son simulados.</p>"],
    medallas: ["Insignias", "<p>Cada temporada online terminada deja una insignia con la mejor liga que alcanzaste.</p>"]
  };
  const CONSEJOS = ["<b>Primer objetivo:</b> llegar a tener 100 cazas.", "<b>Tu prioridad en naves especiales:</b> conseguir 100 cargueros. Traen el plasma con el que el escudo frena los ataques, y al principio lo necesitarás. Con los 10 primeros ya puedes enviarlos.", "Empiezas con el almacén de aleaciones lleno: resérvalas para fabricar cargueros y otras naves. Acelerar y reparar al instante cuestan cuatro veces más que esperar, y al principio las esperas son cortas. Si pierdes una defensa, te robarán una parte.", "Junta piezas del mismo nivel para subirlas, y evita mezclar las que tienen pocas estrellas con las que tienen muchas.", "Combate con el semáforo en verde: las naves averiadas tardan en repararse, y volver a la flota cuesta aleaciones.", "Reparte tus cargueros: unos a por plasma para el escudo y otros a por aleaciones para la planta y el taller.", "Empieza explorando. Deja el combate para cuando tengas una electrónica decente con la que escanear al enemigo.", "Guarda al menos 5 buenas piezas de cada tipo: son las que mejoran tus edificios.", "Vigila el plasma: el escudo gasta 100 por hora y por nivel, y 500 por nivel de cada ataque que frena. Sin él, pueden robarte.", "<b>El escudo, mientras juegas, lo decides tú:</b> no se enciende solo ni ante una derrota segura. Si el aviso de un ataque sale en 🔴 o ⚫, enciéndelo antes de que llegue. Y antes de cerrar el juego, comprueba si tienes activado el escudo automático.", "Guarda la partida en un archivo de vez en cuando."];
  const COLORES = [["Naranja", "#f08c00"], ["Rojo", "#e04848"], ["Rosa", "#e0559c"], ["Morado", "#8a56e8"], ["Azul", "#3b82f6"], ["Turquesa", "#14b8a6"], ["Verde", "#2fa95b"], ["Dorado", "#d4a72c"]];

  window.Menu = g => {
    const { btn, F } = g, $ = s => document.querySelector(s), P2 = n => String(n).padStart(2, "0");
    const abrir = h => { const d = $("#dlg"), y = d.open ? d.scrollTop : 0; g.dialogo(h); d.className = "menu"; d.scrollTop = y; };
    const pie = (x = "") => `<div class="ops pegado">${x}${btn("cerrar", "", "Cerrar", { p: 1 })}</div>`;

    // Colores: cada modo guarda los suyos en este dispositivo
    const clave = () => "ff-planeta-tema-" + g.modo(), tema = () => { const t = leer(clave(), {}); return t && typeof t === "object" ? t : {}; };
    const tinte = t => Number.isFinite(t.tn) ? Math.max(0, Math.min(100, t.tn)) : HEX(t.ac) ? 100 : 0;
    function aplicar() {
      const t = tema(), e = document.documentElement.style, ac = HEX(t.ac), ln = HEX(t.ln), nv = HEX(t.nv), n = tinte(t), c = ac || "#ff9b73", v = {};
      if (ac) {
        const [r, a, b] = [1, 3, 5].map(i => parseInt(ac.slice(i, i + 2), 16));
        v.sol = ac; v.sobre = .299 * r + .587 * a + .114 * b > 140 ? "#14101a" : "#ffffff"; v.luz = `color-mix(in srgb,${ac} 45%,#fff)`; v.est = `color-mix(in srgb,${ac} 60%,#fff)`;
      }
      if (nv) { v.nluz = nv; v.nmot = `color-mix(in srgb,${nv} 35%,#fff)`; }
      if (HEX(t.ni)) v.nven = HEX(t.ni);
      if (HEX(t.nc)) v.ncas = "#" + [1, 3, 5].map(i => P2(Math.round(parseInt(t.nc.slice(i, i + 2), 16) * .6 + 102).toString(16))).join("");   // aclarado, para el plano de la batalla
      Escena.pintarCasco(HEX(t.nc));
      // El tinte lleva los fondos hacia el color elegido, sin perder contraste con el texto
      if (n) [["bg", "#21131f", 9], ["pan", "#33202f", 17], ["pan2", "#452c3e", 27], ["pista", "#5e4055", 38]].forEach(([k, base, m]) => { v[k] = `color-mix(in srgb,color-mix(in srgb,${c} ${m}%,#14141b) ${n}%,${base})`; });
      if (n) v.mu = `color-mix(in srgb,color-mix(in srgb,${c} 18%,#d6d6de) ${n}%,#d3b3b6)`;
      ["sol", "sobre", "luz", "est", "bg", "pan", "pan2", "pista", "mu", "nluz", "nmot", "nven", "ncas"].forEach(k => v[k] ? e.setProperty("--" + k, v[k]) : e.removeProperty("--" + k));
      if (ln) e.setProperty("--lin", ln); else e.removeProperty("--lin");
      document.documentElement.toggleAttribute("data-lineas", !!ln);
    }
    const cambiar = (k, v) => { const t = tema(); if (v === null) delete t[k]; else t[k] = v; poner(clave(), t); aplicar(); };
    let libre = null, hsv = [0, 1, 1];
    const aHex = ([h, s, v]) => "#" + [5, 3, 1].map(n => { const k = (n + h / 60) % 6; return P2(Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16)); }).join("");
    const aHsv = x => { const [r, a, b] = [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), M = Math.max(r, a, b), d = M - Math.min(r, a, b); return [d ? 60 * (M === r ? ((a - b) / d + 6) % 6 : M === a ? (b - r) / d + 2 : (r - a) / d + 4) : 0, M ? d / M : 0, M / 255]; };
    function ajustes() {
      const t = tema(), n = tinte(t), fila = k => {
        const c = HEX(t[k]), propio = c && !COLORES.some(x => x[1] === c);
        return `<div class="muestras">${btn("tema", k + "-", "Por defecto", { on: !c })}${COLORES.map(([m, x]) => `<button class="mc" data-a="tema" data-v="${k}-${x}" style="background:${x}" aria-label="${m}" aria-pressed="${c === x}"></button>`).join("")}<button class="mc arco" data-a="propio" data-v="${k}" aria-label="Color personalizado" aria-pressed="${!!propio || libre === k}"></button></div>` + (libre === k ? `<div class="cuadro" id="sv"><i></i></div><div class="tono" id="hu"><i></i></div><p class="mu">Arrastra con el dedo para elegir el color. <b id="hx"></b></p>` : "");
      };
      abrir(`<h2>🎨 Personalización</h2><p class="mu">Colores del modo ${g.modo()}. Cada modo guarda los suyos, solo en este dispositivo.</p>
<h3>Color de la interfaz</h3><p class="mu">Botones principales, pestaña activa y detalles.</p>${fila("ac")}
<h3>Líneas de los bloques</h3><p class="mu">Una línea en el lado izquierdo de cada bloque. Por defecto, sin línea.</p>${fila("ln")}
<h3>Tus naves</h3><p class="mu">Casco, cristales y llamas, cada uno de su color.</p>${muestra()}<div class="ops">${btn("naves", "", "🚀 Editar los colores de tus naves")}</div>
<h3><label for="tinte">Tinte de bloques y fondo</label></h3><p class="mu">Lleva los fondos hacia el color de la interfaz.</p><input type="range" id="tinte" min="0" max="100" value="${n}"><p class="mu" id="tinten"></p>${pie(btn("temacero", "", "Restaurar colores"))}`);
      const ver = v => { $("#tinten").textContent = v ? v + "%" : "Sin tinte"; }; ver(n);
      $("#tinte").addEventListener("input", e => { cambiar("tn", +e.target.value); ver(+e.target.value); });
      if (!libre) return;
      const sv = $("#sv"), hu = $("#hu"), k = libre, lim = x => Math.min(1, Math.max(0, x));
      const pinta = () => { const x = aHex(hsv); sv.style.background = `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${hsv[0]},100%,50%))`; sv.firstChild.style.cssText = `left:${hsv[1] * 100}%;top:${100 - hsv[2] * 100}%`; hu.firstChild.style.cssText = `left:${hsv[0] / 3.6}%;top:50%`; $("#hx").textContent = x; return x; };
      const mover = (el, fn) => { let d = 0; const m = e => { if (!d) return; const r = el.getBoundingClientRect(); fn(lim((e.clientX - r.left) / r.width), lim((e.clientY - r.top) / r.height)); cambiar(k, pinta()); }; el.addEventListener("pointerdown", e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ } d = 1; m(e); }); el.addEventListener("pointermove", m); const f = () => { if (d) { d = 0; ajustes(); } }; el.addEventListener("pointerup", f); el.addEventListener("pointercancel", f); };
      mover(sv, (x, y) => { hsv[1] = x; hsv[2] = 1 - y; }); mover(hu, x => { hsv[0] = Math.min(359.9, x * 360); }); pinta();
    }

    /* Editor de tus naves: casco (nc), cristales (ni) y llamas (nv), por separado. Nueve colores a mano y tres barras para cualquier otro. Se guarda al momento */
    const PARTES = {
      nc: ["Casco", [["Original", ""], ["Azul", "#2f4a78"], ["Turquesa", "#28706e"], ["Bosque", "#3f6644"], ["Mostaza", "#8f7636"], ["Coral", "#b5573f"], ["Granate", "#6b2238"], ["Grafito", "#3b414d"], ["Perla", "#a79cb5"]]],
      ni: ["Cristales", [["Original", ""], ["Azul", "#4d9fd1"], ["Turquesa", "#5fd6c4"], ["Ámbar", "#ffc766"], ["Rosa", "#f08fbe"], ["Violeta", "#9a7be0"], ["Verde", "#86d67a"], ["Negro", "#14121f"], ["Hielo", "#dcecf6"]]],
      nv: ["Llamas", [["Original", ""], ["Turquesa", "#74e3d0"], ["Azul", "#7db4ff"], ["Violeta", "#c39bff"], ["Rosa", "#ff9ed2"], ["Verde", "#9be88a"], ["Rojo", "#ff6a5e"], ["Naranja", "#ff9a3d"], ["Blanco", "#f4f6ff"]]]
    }, NAVES = { caza: ["Caza", 3.1, 200, 4], explorador: ["Explorador", 3.1, 200, 9], carguero: ["Carguero", 2.35, 186, 3], acorazado: ["Acorazado", 1.5, 182, 13] }, HORAS = { dia: "☀️ Día", ocaso: "🌇 Ocaso", noche: "🌙 Noche" }, ver = { k: "caza", h: "dia", p: "nc" };
    const origen = (p, k) => p === "nc" ? "#46304f" : p === "nv" ? "#ffd9a0" : k === "acorazado" ? "#ffdc82" : "#4a7f96", hora = h => h === "dia" ? 13 : h === "noche" ? 1 : Escena.jornada().pone - 0.3;
    const cielo = (id, w, h, H) => { const [a, b] = Escena.aire(15, H); return `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><rect width="${w}" height="${h}" fill="url(#${id})"/>`; };
    const muestra = () => `<svg class="hangar" viewBox="0 0 360 84" role="img" aria-label="Muestra de tus naves con sus colores">${cielo("cielom", 360, 84, 13)}<g transform="translate(42 24)">${Escena.silueta("caza", 13)}</g><g transform="translate(42 62)">${Escena.silueta("explorador", 13)}</g><g transform="translate(130 46) scale(.7)">${Escena.silueta("carguero", 13)}</g><g transform="translate(278 52) scale(.66)">${Escena.silueta("acorazado", 13)}</g></svg>`;
    const aHsl = x => { const [h, s, v] = aHsv(x), l = v * (1 - s / 2); return [h % 360, l > 0 && l < 1 ? 100 * (v - l) / Math.min(l, 1 - l) : 0, 100 * l]; }, deHsl = ([h, s, l]) => { s /= 100; l /= 100; const v = l + s * Math.min(l, 1 - l); return aHex([h, v ? 2 * (1 - l / v) : 0, v]); };
    function editor() {
      const t = tema(), { k, h, p } = ver, [, z, x, y] = NAVES[k], H = hora(h), c = HEX(t[p]), fila = (o, a, v) => `<div class="ops igual">${Object.entries(o).map(([i, n]) => btn(a, i, Array.isArray(n) ? n[0] : n, { on: i === v })).join("")}</div>`;
      let q = aHsl(c || origen(p, k));
      const dibujo = () => `${cielo("cielon", 360, 118, H)}<g transform="translate(${x} ${60 + y}) scale(${z})">${Escena.silueta(k, H)}</g>`;
      abrir(`<h2>🚀 Tus naves</h2>${fila(NAVES, "nave", k)}<svg class="hangar" id="nvd" viewBox="0 0 360 118" role="img" aria-label="${NAVES[k][0]} con tus colores">${dibujo()}</svg>${fila(HORAS, "navehora", h)}
<h3>Colores</h3>${fila(PARTES, "naveparte", p)}<div class="muestras">${PARTES[p][1].map(([n, v]) => `<button class="mc" data-a="navecolor" data-v="${v}" style="background:${v || origen(p, k)}" aria-label="${n}" title="${n}" aria-pressed="${(c || "") === v}"></button>`).join("")}</div>
${[["Tono", 360], ["Intensidad", 100], ["Claridad", 100]].map(([n, m], i) => `<label class="hsl"><span>${n}</span><input type="range" data-hsl="${i}" min="0" max="${m}" value="${Math.round(q[i])}"></label>`).join("")}
<p class="mu" id="nvc"></p><p class="mu">${p === "nc" ? "Un casco rojizo se parece al de las flotas enemigas. " : p === "ni" ? "En el acorazado, son las ventanas. " : "También tiñen la estela y la punta de la antena del explorador. "}Los cazas rescatados y los de élite conservan sus colores.</p>${pie(btn("navescero", "", "Originales") + btn("ajustes", "", "Volver"))}`);
      const barras = [...document.querySelectorAll("#dlg [data-hsl]")], pinta = () => {
        const [a, s, l] = q; barras[0].style.background = `linear-gradient(90deg,${[0, 60, 120, 180, 240, 300, 360].map(g => `hsl(${g} 75% 58%)`).join()})`; barras[1].style.background = `linear-gradient(90deg,${deHsl([a, 0, l])},${deHsl([a, 100, l])})`; barras[2].style.background = `linear-gradient(90deg,#000,${deHsl([a, s, 50])},#fff)`;
        const T = tema(); $("#nvc").innerHTML = Object.entries(PARTES).map(([i, [n]]) => `${n}: <b>${HEX(T[i]) || "original"}</b>`).join(" · ");
      };
      barras.forEach((e, i) => e.addEventListener("input", () => { q[i] = +e.value; cambiar(p, deHsl(q)); $("#nvd").innerHTML = dibujo(); pinta(); document.querySelectorAll("#dlg .mc").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === HEX(tema()[p]))); })); pinta();
    }

    // Perfil: el nombre y la fecha de inicio son de este dispositivo y sirven para los dos modos
    const desde = () => { const a = [leer("ff-planeta-desde", 0), ...g.medallas().map(x => x.f)].filter(x => x > 1e12 && x <= Date.now()), m = a.length ? Math.min(...a) : Date.now(); poner("ff-planeta-desde", m); return m; };
    function perfil(editar) {
      const n = String(leer("ff-planeta-nombre", "") || ""), P = Math.round(R.poder(g.S())), i = R.liga(P), ms = g.medallas().slice().sort((a, b) => b.P - a.P).slice(0, 5);
      abrir(`<h2>${n ? limpio(n) : "Piloto sin nombre"}</h2><p class="mu">Al mando desde el ${new Date(desde()).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}</p>
${!n || editar ? `<label for="pfn" class="mu">Tu nombre, de 3 a 16 caracteres</label><div class="nomf"><input id="pfn" maxlength="16" value="${limpio(n)}" autocomplete="off">${btn("nombre", "", "Guardar", { p: 1 })}</div><p class="mal" id="pfe" role="alert"></p>` : btn("editarnombre", "", "Cambiar nombre")}
<div class="pfl">${g.imgL(i, 120)}<div><small>Modo ${g.modo()}</small><h3>${R.LIGAS[i][0]}</h3><small>Poder de flota</small><b class="num">${F(P)}</b></div></div>
<h3>Mejores insignias</h3><div class="ins">${[0, 1, 2, 3, 4].map(j => ms[j] ? `<div>${g.imgL(R.liga(ms[j].P), 52)}<small>${F(ms[j].P)}</small></div>` : `<div class="vacia" aria-hidden="true">—</div>`).join("")}</div>${ms.length ? "" : `<p class="mu">Aquí verás tus mejores insignias de temporada.</p>`}${pie()}`);
      const e = $("#pfn"); if (e) e.addEventListener("keydown", x => { if (x.key === "Enter") acciones.nombre(); });
    }

    // Guardado en archivo, con sello, y copias automáticas en el dispositivo
    const cc = () => "ff-planeta-copias-" + g.modo(), copias = () => { const a = leer(cc(), []); return Array.isArray(a) ? a : []; };
    const copiar = () => { const a = [{ t: Date.now(), S: g.S() }, ...copias()].slice(0, COPIAS); while (a.length && !poner(cc(), a)) a.pop(); };
    const archivo = () => { const d = JSON.stringify(g.S()); return [JSON.stringify({ g: "CosmosColony", v: 1, m: g.modo(), t: Date.now(), d, s: hmac(SELLO, d) }), `CosmosColony-${g.modo()}.json`]; };
    const fecha = t => { const z = new Date(t), h = new Date().toDateString(), a = new Date(Date.now() - 864e5).toDateString(), d = z.toDateString(); return (d === h ? "hoy" : d === a ? "ayer" : P2(z.getDate()) + "/" + P2(z.getMonth() + 1)) + " a las " + P2(z.getHours()) + ":" + P2(z.getMinutes()); };
    const sana = x => typeof x === "string" ? x.replace(/[<>"'&]/g, "") : Array.isArray(x) ? x.map(sana) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [sana(k), sana(v)])) : x;
    function validar(txt) {
      const mal = "El archivo no es una partida de Cosmos Colony."; let o, S;
      try { o = JSON.parse(txt); } catch (e) { return { err: mal }; }
      if (!o || o.g !== "CosmosColony" || typeof o.d !== "string" || typeof o.s !== "string") return { err: mal };
      if (o.v > 1) return { err: "Esta partida es de una versión más nueva del juego." };
      if (hmac(SELLO, o.d) !== o.s) return { err: "La partida no es válida: se ha modificado o se ha dañado al copiarla." };
      try { S = R.completar(sana(JSON.parse(o.d))); if (S.v !== 1 || !Array.isArray(S.naves) || !Array.isArray(S.mis) || !Number.isFinite(R.poder(S))) throw 0; } catch (e) { return { err: mal }; }
      if (!!S.online !== (g.modo() === "online")) return { err: `Esta partida es del modo ${S.online ? "online" : "libre"}. Entra en ese modo para importarla.` };
      return { S, t: Number.isFinite(o.t) ? Math.min(o.t, Date.now()) : Date.now() };
    }
    let nueva = null, texto = "";
    const resumen = (S, t) => `<b>${F(R.poder(S))}</b> de poder · ${S.naves.length} naves · guardada ${fecha(t)}`;
    const estado = (h, mal) => { const e = $("#gst"); if (e) { e.innerHTML = h; e.className = mal ? "mal" : ""; } };
    function guardado() {
      const a = copias(), u = g.V().lx;
      abrir(`<h2>💾 Guardar partida</h2><p class="mu">El juego se guarda solo en este dispositivo. Un archivo te permite recuperarla si borras los datos o cambias de móvil.</p><p>${u ? "Último archivo: " + fecha(u) + "." : "Todavía no has guardado ningún archivo."}</p>
<div class="ops">${btn("exportar", "", "Guardar en un archivo", { p: 1 })}${btn("elegir", "", "Importar un archivo")}</div><input type="file" id="gfi" accept=".json,.txt,application/json,text/plain" hidden><div id="gst" role="status"></div>
<details><summary>Copiar o pegar como texto</summary><label for="gtx" class="mu">Copia el código en un sitio seguro, o pega aquí uno guardado.</label><textarea id="gtx" rows="3" spellcheck="false"></textarea><div class="ops">${btn("codigo", "", "Copiar código")}${btn("pegar", "", "Importar código")}</div></details>
<h3>Copias automáticas</h3><p class="mu">Una cada hora con el juego abierto. Se conservan las ${COPIAS} últimas.</p>${a.map((c, i) => `<div class="copia"><span>${fecha(c.t)}<br><small>${(c.S.naves || []).length} naves</small></span>${btn("restaurar", i, "Restaurar")}</div>`).join("") || "<p>Aún no hay ninguna.</p>"}${pie()}`);
      $("#gfi").addEventListener("change", e => { const f = e.target.files[0]; if (!f) return; f.text().then(proponer, () => estado("No se ha podido leer el archivo.", 1)); });
    }
    function proponer(txt) { const r = validar(String(txt).trim()); if (r.err) { estado(r.err, 1); return; } confirmar(r); }
    const confirmar = r => { nueva = r; abrir(`<h2>¿Cargar esta partida?</h2><p>${resumen(r.S, r.t)}.</p><p>Sustituirá a la actual: ${F(R.poder(g.S()))} de poder y ${g.S().naves.length} naves. Antes haré una copia automática de ella.</p><div class="ops">${btn("cargarla", "", "Cargar partida", { p: 1 })}${btn("guardado", "", "Cancelar")}</div>`); };
    async function exportar() {
      const [f, nm] = archivo(); texto = f; let ok = false;
      const cancelado = () => estado("Guardado cancelado.");
      if (window.claude && window.claude.use) {
        try { const d = await window.claude.use("downloads"); if (d) { await d.save({ filename: nm, data: f }); ok = true; } } catch (e) { if (e && e.code === "declined") return cancelado(); }
      } else {
        const x = new File([f], nm, { type: "application/json" });
        if (matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [x] })) try { await navigator.share({ files: [x], title: "Cosmos Colony" }); ok = true; } catch (e) { if (e && e.name === "AbortError") return cancelado(); }
        if (!ok) try { const a = document.createElement("a"); a.href = URL.createObjectURL(x); a.download = nm; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); ok = true; } catch (e) { /* se ofrece el código */ }
      }
      if (ok) { g.V().lx = Date.now(); g.guardar(); recordar(); }
      estado(ok ? `Partida guardada en ${nm}.` : "Aquí no se puede crear el archivo. Abre «Copiar o pegar como texto» y guarda el código.", !ok);
    }
    const recordar = () => { const V = g.V(); if (!V.l0) V.l0 = Date.now(); $("#recuerda").hidden = Date.now() - (V.lx || V.l0) < 3 * 864e5; };

    const acciones = {
      // Sin tema, la de la pantalla actual; "indice", la lista de todos
      ayuda(v) {
        const [t, h, l = []] = v === "indice" ? ["Temas de ayuda", `<div class="temas">${Object.keys(AYUDA).map(k => btn("ayuda", k, AYUDA[k][0])).join("")}</div>`] : AYUDA[v || g.pantalla()] || AYUDA.planeta;
        abrir(`<h2>${t}</h2>${h}${l.map(([a, b]) => `<details class="tema"><summary>${a}</summary>${b}</details>`).join("")}${pie(v === "indice" ? "" : btn("ayuda", "indice", "Todos los temas"))}`); $("#dlg").scrollTop = 0; return 1;
      },
      diario() {
        const l = g.S().diario;
        abrir(`<h2>📝 Diario</h2>${l.length ? `<ul class="diario">${l.map(d => `<li>${d.x} <small>Hace ${g.hace(d.t)}</small></li>`).join("")}</ul>` : "<p>Aún no ha pasado nada. Abre tus contenedores de piezas para montar los primeros cazas.</p>"}${pie()}`); return 1;
      },
      consejos() { abrir(`<h2>Consejos básicos</h2><div class="ops">${btn("tutorial", "", "🎓 Ver el tutorial paso a paso")}</div>${CONSEJOS.map(x => `<p>${x}</p>`).join("")}<h3>Avisos para cada situación</h3><p class="mu">${g.S().con.no ? "Los tienes silenciados." : "Cada uno sale una sola vez, cuando te pasa por primera vez."} Tócalos para leerlos.</p>${Guia.SITUACIONES.map(c => `<details><summary>${c.t}</summary><p>${c.x}</p></details>`).join("")}<div class="ops">${g.S().con.no ? btn("guiavisos", "0", "🔔 Activar avisos") : btn("guiavisos", "1", "🔕 Silenciar avisos")}</div>${pie()}`); return 1; },
      guardado() { nueva = null; guardado(); return 1; },
      ajustes() { libre = null; ajustes(); return 1; },
      perfil() { perfil(); return 1; }, editarnombre() { perfil(1); $("#pfn").focus(); return 1; },
      nombre() { const n = $("#pfn").value.replace(/[^\p{L}\p{N} _-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 16); if (n.length < 3) { $("#pfe").textContent = "Escribe entre 3 y 16 letras, números, espacios o guiones."; return 1; } if (!poner("ff-planeta-nombre", n)) { $("#pfe").textContent = "Este navegador no permite guardar datos."; return 1; } perfil(); return 1; },
      tema(v) { const [k, c] = [v.slice(0, 2), HEX(v.slice(3))]; libre = null; cambiar(k, c); ajustes(); return 1; },
      propio(k) { libre = libre === k ? null : k; if (libre) hsv = aHsv(HEX(tema()[k]) || "#ff9b73"); ajustes(); return 1; },
      naves() { editor(); return 1; }, nave(v) { ver.k = v; editor(); return 1; }, navehora(v) { ver.h = v; editor(); return 1; }, naveparte(v) { ver.p = v; editor(); return 1; },
      navecolor(v) { cambiar(ver.p, HEX(v)); editor(); return 1; }, navescero() { Object.keys(PARTES).forEach(k => cambiar(k, null)); editor(); return 1; },
      temacero() { try { localStorage.removeItem(clave()); } catch (e) { /* sin almacenamiento */ } libre = null; aplicar(); ajustes(); return 1; },
      exportar() { exportar(); return 1; }, elegir() { $("#gfi").click(); return 1; },
      codigo() {
        texto = archivo()[0]; const e = $("#gtx"); e.value = texto; e.select();
        const mal = () => estado("Selecciona el texto y cópialo a mano."), bien = () => { g.V().lx = Date.now(); g.guardar(); recordar(); estado("Código copiado. Pégalo en un sitio seguro, por ejemplo en una nota."); };
        try { navigator.clipboard.writeText(texto).then(bien, mal); } catch (x) { mal(); } return 1;
      },
      pegar() { proponer($("#gtx").value); return 1; },
      restaurar(i) { const c = copias()[+i]; if (c) try { confirmar({ S: R.completar(c.S), t: c.t }); } catch (e) { estado("Esa copia está dañada.", 1); } return 1; },
      cargarla() { if (nueva) { const r = nueva; nueva = null; copiar(); g.reemplazar(r.S, r.t); $("#dlg").close(); g.avisar("Partida cargada."); } return 1; }
    };
    // Una copia cada hora de juego abierto
    setInterval(() => { recordar(); const a = copias(); if (!a.length || Date.now() - a[0].t >= 36e5) copiar(); }, 60000);
    return { acciones, aplicar, recordar, validar, archivo };
  };
}
