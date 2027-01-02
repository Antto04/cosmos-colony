/* Tutorial de las partidas nuevas: un consejo cada vez sobre la barra de abajo, con lo que hay que tocar iluminado. Avanza al hacer cada cosa y no bloquea nada.
   S.tut: paso en curso (0, terminado o saltado). S.trep: repaso desde la ayuda, que avanza con «Siguiente».
   Después, avisos sueltos (SITUACIONES): uno la primera vez que pasa algo. S.con: los ya leídos, por su clave; S.con.no, silenciados */
{
  const R = Reglas, $ = s => document.querySelector(s), LUZ = "ilumina";
  const nav = k => `#nav [data-v="${k}"]`, sub = k => `.sub [data-v="${k}"]`, aptos = S => S.naves.filter(h => h.k === "caza" && !h.rota && R.alcanza(h, 1)).length;
  const faltan = S => !S.trep && aptos(S) < R.FLOTILLA && R.montables(S) <= 0;   // raro: las piezas no dan para 10 cazas que lleguen al primer sector
  const CAJAS = [`#main [data-a="abrirp"][data-v="1000000000"]:not(:disabled)`, sub("piezas"), nav("flota")];
  // t: título; x: texto; va: dónde tocar, de lo más concreto a lo más general (se ilumina lo primero que haya en pantalla); hecho: cuándo se da por cumplido (si falta, con «Entendido»)
  const PASOS = [
    { t: "📦 Abre tus contenedores", x: S => (S.cajas ? `Tienes ${S.cajas} con piezas de caza.` : "Traen piezas de caza y te llegan más cada 4 horas.") + " Con ellas suben tus edificios, y tu <b>puesto de mando</b> podrá enviar misiones. Están en <b>Flota → Piezas</b>: pulsa <b>Abrir todos</b>.", va: () => CAJAS, hecho: S => S.cajas < 50 && R.cupo(S) > 0 },
    { t: "🚀 Ensambla tus cazas", x: S => faltan(S) ? "Te falta algún caza que llegue al primer sector. En <b>Piezas</b>, canjea tus escombros por contenedores, ábrelos y vuelve a ensamblar." : "Cada caza lleva 5 piezas. En <b>Flota → Astillero</b>, pulsa <b>Ensamblar la mejor flota</b> y se montan solos. Las misiones necesitan grupos de 10.",
      va: S => faltan(S) ? S.cajas ? CAJAS : [`#main [data-a="comprar"][data-v="1000000000"]:not(:disabled)`, sub("piezas"), nav("flota")] : [`#main [data-a="mejorflota"]`, `#main [data-a="bahia"][data-v="caza"]`, sub("flota"), nav("flota")], hecho: S => aptos(S) >= R.FLOTILLA },
    { t: "🔎 Tu primera misión", x: (S, V) => V.tab === "exp" && V.L && ["exploracion", "combate"].includes(V.L.k) ? V.L.fl.length ? V.L.k === "combate" ? "Mira el semáforo junto al número de naves: cuanto más verde, menos averías. Si te convence, pulsa <b>Lanzar misión</b>." : "Tu flota está lista. Pulsa <b>Lanzar misión</b>." : "Ahora elige qué cazas van: el primer botón lo hace por ti." : "En <b>Misiones</b>, envía tus cazas al sector Alfa. <b>Explorar</b> trae piezas y materia, sin averías si no te topas con nadie. <b>Combatir</b> trae escombros, pero hay que ganar.",
      va: (S, V) => [...(V.L ? V.L.fl.length ? [`#fp [data-a="lanzar"][data-v=""]:not(:disabled)`] : [`#main [data-a="mejores"]`] : []), `#main [data-a="preparar"][data-v="exploracion"],#main [data-a="preparar"][data-v="combate"]`, nav("exp")], hecho: S => S.mis.some(m => m.k === "exploracion" || m.k === "combate") || S.inf.length > 0 },
    { t: "🏭 Crea tu primer carguero", x: () => "Los cargueros traen el plasma que gasta el escudo. En <b>Planta</b>, elige <b>Carguero</b> y pulsa <b>Crear 1</b>. Tarda un minuto por nivel.", va: (S, V) => [V.k === "carguero" ? `#main [data-a="crear"][data-v="0-1"]` : `#main [data-a="tipo"][data-v="carguero"]`, nav("planta")], hecho: S => S.cont.some(c => c.k === "carguero") || S.naves.filter(h => h.k === "carguero").length > 1 },
    { t: "🔄 Que nunca te falten", x: () => "Las <b>aleaciones</b> terminan y reparan naves; el <b>plasma</b> alimenta el escudo. Los traen tus cargueros: reúne 10 y tenlos <b>siempre viajando</b>.</p><p class=\"nota\">💡 <b>Reserva tus aleaciones para fabricar</b> cargueros y otras naves. Acelerar cuesta cuatro veces más que esperar, y tus primeras naves tardan poco. Así llegarás lejos con un buen colchón.", va: () => [`#rec:not([hidden])`, nav("planeta")] },
    { t: "🛡️ Conoce tu escudo", x: () => "Está en <b>Planeta</b>. Encendido frena los ataques, pero gasta plasma cada hora y por cada flota que frena. Mientras juegas, lo decides tú: si el aviso de un ataque sale en 🔴 o ⚫, enciéndelo antes de que llegue.", va: () => [`#main [data-a="escudo"]`, nav("planeta")] },
    { t: "🎯 Tu meta", x: () => "Consigue <b>100 cazas</b> y <b>100 cargueros</b>. ¿Dudas? <b>ℹ️</b> explica la pantalla en la que estás y <b>❓</b> reúne los consejos básicos. ¡Buen vuelo!", va: () => [`#bot [data-a="ayuda"],#bot [data-a="consejos"]`] }
  ];
  const nc = (S, k) => S.naves.filter(h => h.k === k).length, taller = [sub("taller"), nav("flota")], ataca = S => Object.keys(R.FLOTAS).some(o => { const w = R.enemigo(S, o); return w && !R.enBatalla(S, o); });
  // Por orden de importancia. si: cuándo sale. ya: urgente, no espera al tutorial ni al descanso entre avisos
  const SITUACIONES = [
    { k: "ataque", ya: 1, t: "🚨 Viene un ataque", x: "Al principio solo sabes de qué sector sale. Si lo escaneas, verás cuántas naves trae, cuándo llega y qué riesgo corres. Con el escudo encendido y plasma suficiente, lo frenas; si no, defienden tus naves libres. Si pierdes, te roban el 10% de los escombros y de las aleaciones.", va: [`#main [data-a="escola"]`, "#alerta:not([hidden]) button", nav("planeta")], si: ataca },
    { k: "decide", ya: 1, t: "⚔️ Flota rival detectada", x: "Una de tus misiones se ha topado con el enemigo y espera tu decisión. Abre el informe y mira el semáforo: si no está en verde, <b>retirarte</b> trae la flota entera, pero sin botín.", va: [`#main [data-a="informe"]`, nav("exp")], si: S => S.mis.some(m => R.pendiente(S, m)) },
    { k: "robo", t: "💥 Te han robado", x: "Has perdido una defensa y se han llevado el 10% de tus escombros y aleaciones. Para la próxima: escanea los ataques, guarda plasma para el escudo y deja cazas en casa. Tienes el informe en <b>Misiones → Informes</b>.", va: [sub("informes"), nav("exp")], si: S => S.dfs.some(d => !d.on && !d.win) },
    { k: "averia", t: "🔧 Naves averiadas", x: "Las naves vencidas no se pierden: van al <b>Taller</b> y se reparan solas, de una en una. Después esperan allí hasta que pagas " + R.REMATE + " aleaciones por nivel para <b>reincorporarlas</b>. Repararlas al instante cuesta cuatro veces más: déjalo para las urgencias.", va: taller, si: S => S.naves.some(h => h.rota) },
    { k: "reparada", t: "✅ Nave reparada", x: "Ya está lista, pero no vuela ni defiende hasta que vuelve a la flota. En el <b>Taller</b>, pulsa <b>Reincorporar</b> y paga las aleaciones.", va: [`#main [data-a="reincorporar"]`, ...taller], si: S => R.reparadas(S).length > 0 },
    { k: "plasma", t: "🔋 Te queda poco plasma", x: "Sin plasma, el escudo no frena los ataques. Envía cargueros a <b>Transportar</b> y elige plasma como carga. Mientras tanto, puedes apagar el escudo para no gastar 100 por hora y por nivel.", va: [`#main [data-a="preparar"][data-v="transporte"]`, nav("exp")], si: S => S.plasma < 20000 },
    { k: "montada", t: "✅ Nave montada", x: "Tu nave está lista en la <b>Planta</b>. Pulsa <b>Terminar</b> y paga las aleaciones para sumarla a tu flota. Puede esperar allí todo lo que haga falta.", va: [`#main [data-a="terminar"]`, nav("planta")], si: S => R.montadas(S).length > 0 },
    { k: "cargueros", t: "📦 Ya tienes 10 cargueros", x: "Son los que hacen falta para <b>Transportar</b>. Que no paren: unos viajes a por plasma para el escudo y otros a por aleaciones para la planta y el taller. Con <b>Automatizar 🔁</b> repiten el viaje solos, también con el juego cerrado.", va: [`#main [data-a="preparar"][data-v="transporte"]`, nav("exp")], si: S => nc(S, "carguero") >= 10 },
    { k: "lleno", t: "📦 Almacén lleno", x: "No caben más aleaciones: si tus cargueros traen otras, se perderán. Termina naves en la <b>Planta</b> o en el <b>Taller</b>; con el almacén lleno, acelerar sí compensa.", va: [`#main [data-a="acelerar"]`, nav("planta")], si: S => S.ale >= R.topes(S).ale && nc(S, "carguero") >= 10 },
    { k: "visitas", t: "🛬 Tienes visitantes", x: "Han aterrizado pilotos sin rumbo. En <b>Flota → Visitantes</b> puedes incorporarlos a tu flota o despiezarlos para aprovechar sus piezas. No tienen prisa, pero en la pista solo caben 10.", va: [sub("visitantes"), nav("flota")], si: S => S.hue.l.length > 0 },
    { k: "radar", t: "📡 Conoce el radar", x: "Muestra en directo los 15 sectores y todas las flotas. Además, por 1.000 de plasma puede encontrar convoyes abandonados, flotas pirata y agujeros de gusano. Empieza por los convoyes verdes: una flotilla de cazas los trae sin combatir.", va: [`#main [data-a="radar"]`], si: (S, V) => V.tab === "exp" && S.inf.length > 0 },
    { k: "explora", t: "🛰️ Ya tienes 10 exploradores", x: "Pueden <b>Investigar</b>: durante 1 hora buscan piezas y naves abandonadas. Cada uno llega hasta el sector de su nivel.", va: [`#main [data-a="preparar"][data-v="investigacion"]`, nav("exp")], si: S => nc(S, "explorador") >= 10 },
    { k: "asedio", t: "🏰 Ya tienes 10 acorazados", x: "Pueden <b>Asediar</b> durante 1 hora. Los rivales son mucho más duros, pero dejan diez veces más escombros. Mira el semáforo antes de lanzar.", va: [`#main [data-a="preparar"][data-v="asedio"]`, nav("exp")], si: S => nc(S, "acorazado") >= 10 }
  ], DESCANSO = 40000;
  let antes = "", llevado = "", act = null, libre = 0, leyendo = 0, mirada = 0;
  // Aviso que toca ahora. El que está en pantalla sigue mientras dure su situación, salvo que llegue uno urgente
  function toca(S, V) {
    if (S.con.no || V.L || V.ver) return null; const ms = Date.now(); if (act) leyendo += Math.min(1500, ms - mirada); mirada = ms;
    if (act && !act.si(S, V)) { if (leyendo > 4000) S.con[act.k] = 1; act = null; libre = Math.max(libre, ms + DESCANSO); }   // resuelto sin pulsar «Entendido»: si dio tiempo a leerlo, no se repite
    const l = SITUACIONES.filter(c => !S.con[c.k] && c.si(S, V)), u = l.find(c => c.ya), a = act;
    act = u || (S.tut ? null : l.includes(a) ? a : ms < libre ? null : l[0] || null); if (act !== a) leyendo = 0; return act;
  }
  function ver(S, V) {
    while (S.tut && !S.trep && PASOS[S.tut - 1].hecho && PASOS[S.tut - 1].hecho(S)) S.tut++;
    const c = S.trep ? null : toca(S, V), e = $("#guia"), p = c || S.tut && PASOS[S.tut - 1], raiz = document.documentElement; e.hidden = !p;
    if (!p) { iluminar([]); raiz.style.removeProperty("--guia"); antes = ""; return; }
    const sigue = c ? "Entendido" : S.trep && S.tut < PASOS.length ? "Siguiente" : p.hecho && !S.trep ? "" : "Entendido";
    let h = c ? "" : `<div><h3>${p.t} <small>${S.tut} de ${PASOS.length}</small></h3>${S.tut < PASOS.length ? `<button data-a="guiano" data-v="" aria-label="${S.trep ? "Cerrar" : "Saltar"} tutorial">${S.trep ? "Cerrar" : "Saltar"}</button>` : ""}</div><p>${p.x(S, V)}</p>${sigue ? `<div class="ops"><button class="p" data-a="guiasi" data-v="">${sigue}</button></div>` : ""}`;
    if (c) h = `<div><h3>${c.t}</h3><button data-a="guiacalla" data-v="">No más avisos</button></div><p>${c.x}</p><div class="ops"><button class="p" data-a="guiasi" data-v="${c.k}">Entendido</button></div>`;
    if (h !== antes) e.innerHTML = antes = h;
    const f = $("#fp"), abajo = innerHeight - (f || $("#nav")).getBoundingClientRect().top; e.style.bottom = abajo + 8 + "px"; raiz.style.setProperty("--guia", e.offsetHeight + 16 + "px");
    const clave = c ? c.k : S.tut, s = (c ? c.va : p.va(S, V)).find(x => $(x)), l = s ? [...document.querySelectorAll(s)] : []; iluminar(l);
    // La primera vez que algo se ilumina en la pantalla, se acerca si queda fuera de la vista. Un momento después: al cambiar de sección, la pantalla vuelve arriba
    if (s && llevado !== clave + s) { llevado = clave + s; setTimeout(acercar, 80); }
  }
  // Solo toca lo que cambia, y todas las luces laten al mismo compás: quitarla y ponerla en cada latido del juego la cortaba a medias
  function iluminar(l) {
    document.querySelectorAll("." + LUZ).forEach(b => { if (!l.includes(b)) b.classList.remove(LUZ); });
    l.forEach(b => { if (b.classList.contains(LUZ)) return; b.classList.add(LUZ); if (b.getAnimations) b.getAnimations().forEach(a => { if (a.animationName === LUZ) a.startTime = 0; }); });
  }
  function acercar() {
    const b = $("#pagina ." + LUZ), e = $("#guia"); if (!b || e.hidden) return; const r = b.getBoundingClientRect(), g = e.getBoundingClientRect().top; if (r.top >= 60 && r.bottom <= g - 10) return;
    $("#pagina").scrollBy({ top: r.top + r.height / 2 - Math.max(70 + r.height / 2, g / 2), behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  }
  window.Guia = { ver, PASOS, SITUACIONES,
    leido(S, k) { S.con[k] = 1; act = null; libre = Date.now() + DESCANSO; }, callar(S, no) { if (no) S.con.no = 1; else S.con = {}; act = null; libre = 0; },
    seguir(S) { S.tut = S.tut < PASOS.length ? S.tut + 1 : 0; if (!S.tut) { delete S.trep; libre = Date.now() + DESCANSO; } },
    dejar(S) { S.tut = 0; libre = Date.now() + DESCANSO; delete S.trep; }, repasar(S) { S.tut = 1; S.trep = 1; llevado = ""; } };
}
