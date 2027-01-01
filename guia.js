/* Tutorial de las partidas nuevas: un consejo cada vez sobre la barra de abajo, con lo que hay que tocar iluminado. Avanza al hacer cada cosa y no bloquea nada.
   S.tut: paso en curso (0, terminado o saltado). S.trep: repaso desde la ayuda, que avanza con «Siguiente» */
{
  const R = Reglas, $ = s => document.querySelector(s), LUZ = "ilumina";
  const nav = k => `#nav [data-v="${k}"]`, sub = k => `.sub [data-v="${k}"]`, aptos = S => S.naves.filter(h => h.k === "caza" && !h.rota && R.alcanza(h, 1)).length;
  const faltan = S => !S.trep && aptos(S) < R.FLOTILLA && R.montables(S) <= 0;   // raro: las piezas no dan para 10 cazas que lleguen al primer sector
  const CAJAS = [`#main [data-a="abrirp"][data-v="1000000000"]:not(:disabled)`, sub("piezas"), nav("flota")];
  // t: título; x: texto; va: dónde tocar, de lo más concreto a lo más general (se ilumina lo primero que haya en pantalla); hecho: cuándo se da por cumplido (si falta, con «Entendido»)
  const PASOS = [
    { t: "📦 Abre tus contenedores", x: S => (S.cajas ? `Tienes ${S.cajas} con piezas de caza.` : "Traen piezas de caza y te llegan más cada 4 horas.") + " Están en <b>Flota → Piezas</b>: pulsa <b>Abrir todos</b>.", va: () => CAJAS, hecho: S => S.cajas < 50 },
    { t: "🚀 Ensambla tus cazas", x: S => faltan(S) ? "Te falta algún caza que llegue al primer sector. En <b>Piezas</b>, canjea tus escombros por contenedores, ábrelos y vuelve a ensamblar." : "Cada caza lleva 5 piezas. En <b>Flota → Astillero</b>, pulsa <b>Ensamblar la mejor flota</b> y se montan solos. Las misiones necesitan grupos de 10.",
      va: S => faltan(S) ? S.cajas ? CAJAS : [`#main [data-a="comprar"][data-v="1000000000"]:not(:disabled)`, sub("piezas"), nav("flota")] : [`#main [data-a="mejorflota"]`, `#main [data-a="bahia"][data-v="caza"]`, sub("flota"), nav("flota")], hecho: S => aptos(S) >= R.FLOTILLA },
    { t: "🔎 Tu primera misión", x: (S, V) => V.tab === "exp" && V.L && ["exploracion", "combate"].includes(V.L.k) ? V.L.fl.length ? V.L.k === "combate" ? "Mira el semáforo junto al número de naves: cuanto más verde, menos averías. Si te convence, pulsa <b>Lanzar misión</b>." : "Tu flota está lista. Pulsa <b>Lanzar misión</b>." : "Ahora elige qué cazas van: el primer botón lo hace por ti." : "En <b>Misiones</b>, envía tus cazas al sector Alfa. <b>Explorar</b> trae piezas y materia, sin averías si no te topas con nadie. <b>Combatir</b> trae escombros, pero hay que ganar.",
      va: (S, V) => [...(V.L ? V.L.fl.length ? [`#fp [data-a="lanzar"][data-v=""]:not(:disabled)`] : [`#main [data-a="mejores"]`] : []), `#main [data-a="preparar"][data-v="exploracion"],#main [data-a="preparar"][data-v="combate"]`, nav("exp")], hecho: S => S.mis.some(m => m.k === "exploracion" || m.k === "combate") || S.inf.length > 0 },
    { t: "🏭 Crea tu primer carguero", x: () => "Los cargueros traen el plasma que gasta el escudo. En <b>Planta</b>, elige <b>Carguero</b> y pulsa <b>Crear 1</b>. Luego podrás acelerarlo con aleaciones.", va: (S, V) => [V.k === "carguero" ? `#main [data-a="crear"][data-v="0-1"]` : `#main [data-a="tipo"][data-v="carguero"]`, nav("planta")], hecho: S => S.cont.some(c => c.k === "carguero") || S.naves.filter(h => h.k === "carguero").length > 1 },
    { t: "🛡️ Conoce tu escudo", x: () => "Está en <b>Planeta</b>. Encendido frena los ataques, pero gasta plasma cada hora y por cada flota que frena. Mientras juegas, lo decides tú: si el aviso de un ataque sale en 🔴 o ⚫, enciéndelo antes de que llegue.", va: () => [`#main [data-a="escudo"]`, nav("planeta")] },
    { t: "🎯 Tu meta", x: () => "Consigue <b>100 cazas</b> y <b>100 cargueros</b>. ¿Dudas? <b>ℹ️</b> explica la pantalla en la que estás y <b>❓</b> reúne los consejos básicos. ¡Buen vuelo!", va: () => [`#bot [data-a="ayuda"],#bot [data-a="consejos"]`] }
  ];
  let antes = "", llevado = "";
  function ver(S, V) {
    while (S.tut && !S.trep && PASOS[S.tut - 1].hecho && PASOS[S.tut - 1].hecho(S)) S.tut++;
    const e = $("#guia"), p = S.tut && PASOS[S.tut - 1], raiz = document.documentElement; document.querySelectorAll("." + LUZ).forEach(b => b.classList.remove(LUZ)); e.hidden = !p;
    if (!p) { raiz.style.removeProperty("--guia"); antes = ""; return; }
    const sigue = S.trep && S.tut < PASOS.length ? "Siguiente" : p.hecho && !S.trep ? "" : "Entendido";
    const h = `<div><h3>${p.t} <small>${S.tut} de ${PASOS.length}</small></h3>${S.tut < PASOS.length ? `<button data-a="guiano" data-v="" aria-label="${S.trep ? "Cerrar" : "Saltar"} tutorial">${S.trep ? "Cerrar" : "Saltar"}</button>` : ""}</div><p>${p.x(S, V)}</p>${sigue ? `<div class="ops"><button class="p" data-a="guiasi" data-v="">${sigue}</button></div>` : ""}`;
    if (h !== antes) e.innerHTML = antes = h;
    const f = $("#fp"), abajo = innerHeight - (f || $("#nav")).getBoundingClientRect().top; e.style.bottom = abajo + 8 + "px"; raiz.style.setProperty("--guia", e.offsetHeight + 16 + "px");
    const s = p.va(S, V).find(x => $(x)), l = s ? [...document.querySelectorAll(s)] : []; l.forEach(b => b.classList.add(LUZ));
    // La primera vez que algo se ilumina en la pantalla, se acerca si queda fuera de la vista. Un momento después: al cambiar de sección, la pantalla vuelve arriba
    if (s && llevado !== S.tut + s) { llevado = S.tut + s; setTimeout(acercar, 80); }
  }
  function acercar() {
    const b = $("#pagina ." + LUZ), e = $("#guia"); if (!b || e.hidden) return; const r = b.getBoundingClientRect(), g = e.getBoundingClientRect().top; if (r.top >= 60 && r.bottom <= g - 10) return;
    $("#pagina").scrollBy({ top: r.top + r.height / 2 - Math.max(70 + r.height / 2, g / 2), behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  }
  window.Guia = { ver, PASOS,
    seguir(S) { S.tut = S.tut < PASOS.length ? S.tut + 1 : 0; if (!S.tut) delete S.trep; },
    dejar(S) { S.tut = 0; delete S.trep; }, repasar(S) { S.tut = 1; S.trep = 1; llevado = ""; } };
}
