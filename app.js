/* Interfaz del prototipo. Toda la lógica está en reglas.js. */
{
  const R = Reglas, CLAVES = { libre: "ff-planeta-proto-1", online: "ff-planeta-online-1" }, $ = s => document.querySelector(s);
  // Lo que se desplaza es #pagina, nunca la ventana. El teclado del móvil puede moverla: se devuelve a su sitio
  const hoja = $("#pagina"), rodar = (...a) => { scrollTo(0, 0); hoja.scrollTo(...a); };
  document.addEventListener("focusout", () => setTimeout(() => { const f = document.activeElement; if (!f || !f.matches("input,select,textarea")) scrollTo(0, 0); }, 100));
  const F = n => Math.round(n).toLocaleString("es-ES", { useGrouping: "always" });
  const T = m => { m = Math.max(0, Math.ceil(m)); const h = Math.floor(m / 60); return h >= 24 ? Math.floor(h / 24) + " d " + h % 24 + " h" : h ? h + " h" + (m % 60 ? " " + m % 60 + " min" : "") : m + " min"; };
  const est = s => `<span class="est" aria-label="${s} estrellas">${"★".repeat(s)}${"☆".repeat(5 - s)}</span>`;
  // Cada sección puede tener varias pantallas
  const SEC = [["planeta", "🪐", "Planeta"], ["plan", "🏗️", "Planificación"], ["flota", "🚀", "Flota", [["flota", "Astillero"], ["piezas", "Piezas"], ["taller", "Taller"], ["visitantes", "Visitantes"]]], ["planta", "🏭", "Planta", [["planta", "🏭 Naves"], ["lab", "Laboratorio"]]], ["exp", "🧭", "Misiones", [["exp", "Misiones"], ["informes", "Informes"]]], ["obs", "🔭", "Observatorio"], ["ligas", "🏅", "Ligas", [["ligas", "Liga"], ["poder", "Poder"], ["rivales", "Rivales"], ["medallas", "Insignias"]]]];
  const seccion = k => SEC.find(x => x[0] === k || (x[3] || []).some(y => y[0] === k)) || SEC[0];
  let S, V, modo = "libre", ultimo = Date.now();
  Escena.sembrar(() => S ? S.cl : 0);
  const cargaUtil = () => S.ale >= R.topes(S).ale ? "plasma" : V.carg;   // con el almacén de aleaciones lleno, como al empezar, propone traer plasma
  const vista0 = () => ({ tab: "planeta", k: "carguero", nl: 1, carg: "ale", ult: {}, L: null, ver: 0, bah: "caza", pt: 0, cr: [], crl: 0, af: [], fest: [1, 2, 3, 4, 5], fmez: false, mt: ["", "", "", "", ""], simple: false, xo: 0, inv: false });

  const guardar = () => { try { localStorage.setItem(CLAVES[modo], JSON.stringify({ S, V, real: Date.now() })); localStorage.setItem("ff-planeta-modo", modo); } catch (e) { /* sin almacenamiento, se juega igual */ } };
  const avisar = t => { const a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(avisar.t); avisar.t = setTimeout(() => a.classList.remove("on"), 3200); };
  const pend = (t0, t1, c = "") => `<div class="barra ${c}"><i data-t0="${t0}" data-t1="${t1}"></i></div>`;
  // Con segundos, para esperas cortas: "4 min 30 s"
  const Ts = m => { const x = Math.max(0, Math.ceil(m * 60 - 1e-6)); return x >= 3600 ? T(m) : x < 60 ? x + " s" : Math.floor(x / 60) + " min" + (x % 60 ? " " + x % 60 + " s" : ""); };
  const queda = t1 => `<span data-q="${t1}"></span>`;
  const btn = (a, v, t, o = {}) => `<button data-a="${a}" data-v="${v}" ${o.p ? 'class="p"' : ""} ${o.no ? "disabled" : ""} ${o.on === undefined ? "" : `aria-pressed="${!!o.on}"`}>${t}</button>`;
  const tramo = l => l < 6 ? 0 : l < 11 ? 1 : 2;
  const imgP = (t, l) => `<img src="img/pieza-${t}-${tramo(l)}.webp" alt="" width="64" height="64">`;
  const imgL = (i, z) => `<img class="liga" src="img/liga-${i}.webp" alt="" width="${z}" height="${z}">`;
  const imgN = h => `<img src="img/${h.k}-${tramo(h.l)}.webp" alt="" width="56" height="56">`;
  const grande = h => `<img class="grande" src="img/${h.k}-${tramo(h.l)}.webp" alt="" width="240" height="240">`;
  const dato = (t, l, s) => `${R.DATO[t]} ${F(R.valor(t, l, s))}${t > 2 ? "%" : ""}`;
  // Tarjetas: en fila con todos los datos, como en Fusion Fleet, o simplificadas en cuadrícula
  // Estadísticas base de cada tipo: [icono, nombre, valor]. Solo las que ese tipo usa
  const fichaDatos = h => {
    const [v, a, vi, e, s] = R.unidad(h), vel = ["🚀", "Velocidad", F(v)], tope = ["🧭", "Sector máximo", R.SECTORES[h.l - 1]], lucha = [["💥", "Ataque", F(a)], ["🛡️", "Vida", F(vi)], ["🪽", "Esquive", F(e) + "%"], h.p ? vel : tope, ["📡", "Escaneo en combate", F(s) + "% en ⚔️"]];
    return h.p ? [...lucha, ["", "Escaneo en exploración", F(R.explora(h)) + "% en 🔎"]]
      : { acorazado: lucha, carguero: [["📦", "Carga por viaje", "hasta " + F(R.carga(h)) + " de carga"], tope], explorador: [["📡", "Hallar una pieza", F(R.explora(h)) + "% en 🔎"], ["", "Hallar una nave", F(s) + "% en ⚔️"], tope] }[h.k];
  };
  const datosNave = h => (h.p ? "" : `N${h.l} ${est(h.s)} | `) + fichaDatos(h).map(([i, , v]) => `<span class="nw">${i}${v}</span>`).join(" | ");
  const vista = () => `<div class="ops">${btn("simple", "", V.simple ? "Ver datos completos" : "Simplificar datos")}</div>`;
  const naves = (hs, o) => `<div class="${V.simple ? "naves" : "tarjetas"}">${hs.map(h => ficha(h, { ...o, on: o.sel && o.sel.includes(h.i) })).join("")}</div>`;
  const ficha = (h, o = {}) => {
    if (!V.simple) {
      const es = h.rota ? (h.lis ? " (reparada, por reincorporar)" : h.rep ? ` (en taller${h.leve ? ", averías leves" : ""})` : h.leve ? " (averías leves)" : " (averiada)") : defiende(h) ? " (defendiendo)" : h.mis ? " (en misión)" : "", c = `${imgN(h)}<span><b>${h.n}:</b>${es ? `<span class="${h.rota ? "mal" : "mu"}">${es}</span>` : ""} <span class="dt">${datosNave(h)}</span></span>`, ab = o.a === "ver" && V.xo === h.i, fijo = h.mis || h.rota;
      return `<div class="tj${o.on ? " on" : ""}">${o.a ? `<button data-a="${o.a}" data-v="${h.i}" ${o.a === "ver" ? `aria-expanded="${ab}"` : `aria-pressed="${!!o.on}"`}>${c}</button>` : `<div class="tjc">${c}</div>`}${ab ? `<div class="ops">${btn("renombrar", h.i, "Renombrar")}${h.p ? btn("piezasde", h.i, fijo ? "Ver componentes" : "Ver y mejorar componentes") + btn("desmontar", h.i, "Desmontar", { no: fijo }) + (h.r ? btn("incorporar", h.i, "Incorporar a la flota", { p: 1, no: h.mis }) : "") : btn("desguazar", h.i, `Desguazar por ${F(R.precioDesguace(h))} escombros`, { no: h.mis || h.rep })}</div>` : ""}</div>`;
    }
    const e = h.rota ? (h.lis ? "Por reincorporar" : h.rep ? "En taller" : h.leve ? "Averías leves" : "Averiada") : defiende(h) ? "Defendiendo" : h.mis ? "En misión" : "Lista", mal = !!h.rota;
    const c = `${imgN(h)}Nivel ${h.l}<br>${est(h.s)}<br><span class="${mal ? "mal" : "mu"}">${e}</span>`;
    return o.a ? `<button class="nv" data-a="${o.a}" data-v="${h.i}" aria-pressed="${!!o.on}">${c}</button>` : `<div class="nv">${c}</div>`;
  };
  const NOM = { esc: "escombros", ale: "aleaciones", plasma: "plasma" }, nomR = k => NOM[k] || R.MATERIAS[+String(k).slice(-1)].n.toLowerCase();
  const botin = g => Object.entries(g).filter(([k, n]) => k !== "hallazgo" && n).map(([k, n]) => F(n) + " " + nomR(k)).join(" · ");
  const sector = n => "Sector " + R.SECTORES[n - 1], convoyDe = p => `${uno(p.n, "carguero", "cargueros")} de nivel medio ${p.lv.toFixed(1).replace(".", ",")}`, cuantosP = p => p.ac ? `${p.n > p.ac ? uno(p.n - p.ac, "caza", "cazas") + " y " : ""}${uno(p.ac, "acorazado pirata", "acorazados pirata")}` : uno(p.n, "caza pirata", "cazas pirata"), piratasDe = p => `${cuantosP(p)} de nivel medio ${p.lv.toFixed(1).replace(".", ",")}`, agujeroDe = p => `${"★".repeat(p.r)} ${p.carg ? p.carg === "ale" ? "aleaciones" : "plasma" : "piezas y naves"}`, puntoDe = (k, p) => (p.r ? agujeroDe : k === "convoy" ? convoyDe : piratasDe)(p), lugar = m => m.pt ? puntoDe(m.k, m.pt) : sector(m.sn), donde = m => m.pt ? ": " + puntoDe(m.k, m.pt) : " en " + sector(m.sn), uno = (n, a, b) => F(n) + " " + (n === 1 ? a : b);
  // Barra fija sobre el menú: la acción principal queda siempre a mano, sin deslizar
  const fijo = h => `<div class="hueco"></div><div id="fp">${h}</div>`;

  const bahiaEspera = () => {
    const l = R.enEspera(S), v = l.length ? R.verFusionEspera(S) : [], r = l.length && R.verReforzar(S), hay = r && r.fu + r.en + r.ca;
    const fus = () => `<div class="zona"><h3>Fusionar con iguales de flota</h3><p class="mu">Une las que esperan con tus naves libres del mismo tipo, nivel y estrellas. En cada fusión hay una de tu flota, que sube de nivel y conserva su nombre: esperando hacen falta 1 en los niveles 1-5, 2 en los 6-10 y 3 desde el 11.</p>${v.length ? `<ul class="fue">${v.map(x => `<li>${x.n > 1 ? `<b>${F(x.n)} veces:</b> ` : ""}${R.NAVES[x.k].n} de nivel ${x.l}, ${x.s}★: 1 de flota + ${x.e} en espera → <b class="bien">nivel ${x.l + 1}, ${x.s}★</b></li>`).join("")}</ul>` : "<p><small>Ahora ninguna coincide con tus naves libres.</small></p>"}<div class="ops">${btn("fusespera", "", "Fusionar con iguales de flota", { p: v.length, no: !v.length })}</div></div>`;
    return `<p class="mu">Naves especiales que no caben en sus bahías. Cuando una nave tuya vuelve de una misión, se fusiona con las idénticas que esperan aquí, sube de nivel y sigue volando. Mientras esperan, no vuelan ni defienden.</p>
${l.length ? `${fus()}<div class="zona"><h3>Reforzar la flota</h3><p class="mu">Hace todo a la vez con tus naves libres: las fusiona como arriba, llena los huecos de tus bahías y cambia las más flojas por otras mejores de la espera. Las flojas no se pierden: se quedan esperando.</p>${hay ? `<ul class="fue">${Object.entries(r.tipos).map(([k, d]) => `<li><b>${R.NAVES[k].pl}:</b> ${[d.fu && uno(d.fu, "sube", "suben") + " de nivel", d.en && uno(d.en, "ocupa un hueco", "ocupan huecos"), d.ca && uno(d.ca, "se cambia por otra mejor", "se cambian por otras mejores")].filter(Boolean).join(", ")}${d.cambio ? `<br><small>La más floja, de nivel ${d.cambio.l} y ${d.cambio.s}★, por una de <b class="bien">nivel ${d.cambio.L}, ${d.cambio.E}★</b></small>` : ""}</li>`).join("")}</ul>` : "<p><small>Ahora tus naves libres no pueden mejorar con las que esperan.</small></p>"}<div class="ops">${btn("reforzar", "", "Reforzar la flota ahora", { p: hay, no: !hay })}</div></div>${["carguero", "explorador", "acorazado"].map(k => { const z = l.filter(x => x.k === k); return z.length ? `<h3>${R.NAVES[k].pl} <small>${F(z.reduce((a, x) => a + x.n, 0))}</small></h3><div class="chips">${z.map(x => `<span class="ch">N${x.l} ${x.s}★${x.n > 1 ? ` <b>x${x.n}</b>` : ""}</span>`).join("")}</div>` : ""; }).join("")}` : "<p>No espera ninguna nave.</p>"}`;
  };
  const fusiones = k => {
    const f = [];
    for (let l = 1; l < R.NIVEL_MAX; l++) for (let s = 1; s <= 5; s++) { const g = R.grupoFusion(S, k, l, s); if (g) f.push(btn("fusionar", l + "-" + s, `${g.length} de nivel ${l}, ${s}★ → 1 de nivel ${l + 1}, ${s}★`)); }
    return `<div class="zona"><h3>Fusionar</h3><p class="mu">Une naves idénticas, del mismo nivel y estrellas, en una de un nivel más: 2 en los niveles 1-5, 3 en los 6-10 y 4 desde el 11. El nivel máximo es 15.</p><div class="ops">${f.join("") || "<small>No hay suficientes naves libres con el mismo nivel y estrellas.</small>"}${f.length ? btn("fustodo", "", "Fusionar todas", { p: 1 }) : ""}</div></div>`;
  };

  const cuenta = a => [`Ciclos: ${F(a.c)}`, a.w && `victorias ${F(a.w)}`, a.rt && `retiradas ${F(a.rt)}`, a.pz && `piezas ${F(a.pz)}`, a.res && `rescates ${F(a.res)}${a.ds ? ` (${F(a.ds)} desmontados)` : ""}`, a.nv && `naves ${F(a.nv)}`, a.fu && `mejoradas ${F(a.fu)}`, a.pi && `partes ${F(a.pi)}`, a.el && `élite ${F(a.el)}`, ...Object.keys(a).filter(k => k[0] === "b").map(k => `${nomR(k.slice(1))} ${F(a[k])}`), a.av && `averías ${F(a.av)}`].filter(Boolean).join(" · ");
  const nombreDe = i => S.naves.find(h => h.i === i);

  // Resultado de las batallas de prueba con las que se mide el riesgo
  const ensayo = v => { if (v.N === 1) return "Has escaneado toda la flota: el resultado es seguro."; const con = v.N - v.ok - v.der;
    return `En ${v.N} simulacros: ${[v.ok && `${v.ok} sin averías`, con && `${con} con averías`, v.der && uno(v.der, "derrota", "derrotas")].filter(Boolean).join(", ")}.`; };
  const enTropa = l => { const a = l.filter(h => h.k === "acorazado").length, c = l.length - a; return [c && uno(c, "caza", "cazas"), a && uno(a, "acorazado", "acorazados")].filter(Boolean).join(" y ") || "0 naves"; };
  // Quiénes caerían contra unos piratas, que se conocen del todo, y si bastaría con dejar en casa a los acorazados
  function bajas(p, ids, w) {
    if (!w.caen.length) return ""; const van = ids.map(nombreDe), de = (l, k) => l.filter(h => h.k === k).length, dos = ["caza", "acorazado"].filter(k => de(van, k)), sin = van.filter(h => h.k === "caza").map(h => h.i);
    if (w.caen.length === van.length) return `<p>Caería toda tu flota.</p>`;
    const caza = dos.length > 1 && sin.length >= R.FLOTILLA ? R.informePunto(S, p, sin).v.r : 9;
    return `<p>${w.caen.length === 1 ? "Caería" : "Caerían"} <b>${enTropa(w.caen)}</b>${dos.length > 1 && !de(w.caen, "caza") ? " y ningún caza" : dos.length > 1 && !de(w.caen, "acorazado") ? " y ningún acorazado" : ""}.${caza < w.v.r ? ` Solo con tus cazas: ${R.RIESGO[caza][0]} <b>${R.RIESGO[caza][1].toLowerCase()}</b>, y en ${Ts(20 / R.prisa(S))} en vez de ${Ts(60 / R.prisa(S))}.` : ""}</p>`;
  }
  // Preparar la visita a un punto del radar: las mismas opciones que en las demás misiones. Un convoy pide una sola flotilla
  function prepararPunto(p) {
    const L = V.L, M = R.MISIONES[p.k], solo = p.k === "convoy", dos = p.k === "armada", tope = solo ? R.FLOTILLA : 100;
    L.fl = L.fl.map(f => ({ s: f.s.filter(i => { const h = nombreDe(i); return h && R.lista(S, h); }), f: f.f })).filter(f => f.s.length);
    const ids = L.fl.flatMap(f => f.s), q = R.previstoPunto(S, p, L.fl), libres = R.libresPara(S, p.k, 0, L.fl).sort(R.porValia), w = p.en && ids.length ? R.informePunto(S, p, ids) : null, r = w && R.RIESGO[w.v.r], b = R.censo(p, S.t + R.idaPunto(S)), van = k => ids.filter(i => nombreDe(i).k === k).length, lleno = k => van(k) >= tope, hayDe = k => libres.some(h => h.k === k);
    return `<div class="volver">${btn("salir", "", "← Volver")}<h2>${M.ic} ${M.n}</h2></div>
<p><b>${puntoDe(p.k, b)}</b>${p.k === "piratas" ? " cuando llegues" : ""}. Desaparece en <b data-r="${p.t1}"></b>.</p>
<div class="ops tres">${solo ? btn("pdebil", "", "Flotilla más débil", { no: !libres.length && !ids.length }) + btn("mejores", "", "Flotilla más fuerte", { no: !libres.length && !ids.length }) : btn("mejores", "", "Seleccionar mejores", { no: !libres.length && !ids.length }) + R.navesDe(p.k).map(k => btn("flotilla", dos ? k : "", dos ? `Flotilla de ${R.NAVES[k].pl.toLowerCase()}` : "Formar una flotilla", { no: !hayDe(k) || lleno(k) })).join("")}${btn("deshacer", "", "Deshacer", { no: !ids.length })}</div>
<ul class="plano resumen"><li>${M.d}</li><li>${p.r ? ids.length ? `${p.carg ? "Traerán " : "Encontrarán "}${cargaDe(q.gan)}` : `Riesgo ${p.r} de 5` : `${solo ? "Botín: " : "Si ganas: unos "}<b>${botin(q.gan)}</b>`}${R.bonusMundo(S) && !p.r ? `, y un ${Math.round(R.bonusMundo(S) * 100)}% más de escombros por el mundo` : ""}.</li>${p.r ? `<li>Cada nave tiene un ${Math.round(100 * R.averiarse(p.r))}% de volver con averías leves${ids.length ? `: unas ${F(q.averias)}, y unas ${F(q.arreglo)} aleaciones para reincorporarlas` : ""}. Lo que lleve no se pierde.</li>` : solo ? "" : `<li>Cada flotilla que vuelva entera puede rescatar una de sus naves 🛟 (20%). Llevas ${q.llenas}.</li>`}</ul>
${dos ? `<p class="mu">Con acorazados, la misión dura ${Ts(60 / R.prisa(S))}; solo con cazas, ${Ts(20 / R.prisa(S))}. Si ganas, cada acorazado enemigo deja diez veces más escombros.</p>` : ""}${w ? riesgo(w.v) + bajas(p, ids, w) + cotejo(w.v, w.m) : ""}
${L.fl.map((f, a) => `<div class="zona flo"><h3>Flotilla ${a + 1} <small>${f.s.length}/10${f.s.length < 10 ? ", incompleta" : ""}. Toca una nave para quitarla.</small></h3><div class="chips">${f.s.map(i => `<button class="ch" data-a="quitar" data-v="${a}-${i}">${nombreDe(i).n}</button>`).join("")}</div></div>`).join("")}
<h3>Naves libres (${libres.length})</h3><p class="mu">${libres.length ? "Tócalas para añadirlas a la última flotilla." : "No quedan naves disponibles."}</p><div class="chips">${libres.map(h => `<button class="ch" data-a="poner" data-v="${h.i}" ${lleno(h.k) ? "disabled" : ""}><img src="img/${h.k}-${tramo(h.l)}.webp" alt="" width="26" height="26">${h.n} <small>N${h.l}</small></button>`).join("")}</div>
${fijo(`<div class="fpt"><b>${dos ? enTropa(ids.map(nombreDe)) : `${uno(ids.length, "nave", "naves")} de ${tope}`}${r ? ` · ${r[0]} ${r[1]}` : ""}</b><small class="${R.sinSitio(S) || q.av && ids.length ? "mal" : ""}">${R.sinSitio(S) || q.av && ids.length ? R.sinSitio(S) || q.av : `Duración total: ${Ts(q.min)}`}</small></div><div class="ops">${btn("lanzar", "", solo ? "Enviar flotilla" : "Lanzar misión", { p: 1, no: (q.av || R.sinSitio(S)) })}</div>`)}`;
  }
  // Preparar misión: todo lo necesario cabe en la primera pantalla
  function preparar() {
    const L = V.L, M = R.MISIONES[L.k], rq = R.velocidad(L.sn);
    L.fl = L.fl.map(f => ({ s: f.s.filter(i => { const h = nombreDe(i); return h && R.lista(S, h) && R.alcanza(h, L.sn); }), f: f.f })).filter(f => f.s.length);
    const ids = L.fl.flatMap(f => f.s), q = R.previsto(S, L.k, L.sn, L.fl, L.carg), libres = R.libresPara(S, L.k, L.sn, L.fl).sort(R.porValia), ri = n => { const r = R.riesgoPrevio(S, L.k, n, ids); return r === null ? null : R.RIESGO[r]; }, r = ri(L.sn), pro = R.pronostico(S, L.k, L.sn, ids);
    const lentas = S.naves.filter(h => M.nave === h.k && R.lista(S, h) && !R.alcanza(h, L.sn)).length;
    return `<div class="volver">${btn("salir", "", "← Volver")}<h2>${M.ic} ${M.n}</h2></div>
<label class="mu" for="sector">Sector</label><select id="sector" class="ancho">${R.SECTORES.map((n, i) => `<option value="${i + 1}" ${L.sn === i + 1 ? "selected" : ""}>${ids.length && q.vel >= R.velocidad(i + 1) && ri(i + 1) ? ri(i + 1)[0] + " " : ""}Sector ${n} (${M.nave !== "caza" ? "nivel " + (i + 1) : "velocidad " + F(R.velocidad(i + 1))}${L.k === "transporte" ? `, carga ${5 * (i + 1)}` : ""})</option>`).join("")}</select>
<img class="expf" src="img/sector-${tramo(L.sn)}.webp" alt="">
${L.k === "transporte" ? `<div class="ops">${btn("carga", "ale", "Aleaciones", { on: L.carg === "ale" })}${btn("carga", "plasma", "Plasma", { on: L.carg === "plasma" })}</div>` : ""}
<div class="ops tres">${btn("mejores", "", L.k === "exploracion" ? "Formar flotillas automáticamente" : "Seleccionar mejores", { no: !libres.length && !ids.length })}${btn("flotilla", "", "Formar una flotilla", { no: !libres.length || ids.length >= 100 })}${btn("deshacer", "", "Deshacer", { no: !ids.length })}</div>
<ul class="plano resumen"><li>${M.d}</li>
${ids.length && L.k !== "exploracion" ? `<li>${L.k === "transporte" ? "Carga: " : L.k === "investigacion" ? "De media: " : "Si destruyes toda la flota rival: unos "}<b>${L.k === "investigacion" ? dec(Math.round(q.gan.pz * 10) / 10) + " piezas" : botin(q.gan)}</b>${L.k === "investigacion" ? ` y <b>${dec(Math.round(q.naves * 10) / 10)} naves</b>, de nivel ${L.sn} como máximo` : ""}${R.bonusMundo(S) && q.gan.esc ? `, y un ${Math.round(R.bonusMundo(S) * 100)}% más por el mundo` : ""}.</li>` : ""}
${q.mat ? `<li>${R.MATERIAS[q.mat[0]].n}: entre ${F(q.mat[1])} y ${F(q.mat[2])} si sale bien.</li>` : ""}
<li>${!q.prob ? "Sin flotas rivales" : q.prob === 1 ? "Combate asegurado" : `Probabilidad de flota rival: ${dec(Math.round(q.prob * 1000) / 10)}%`}${r ? `${q.prob === 1 ? ":" : ". Si aparece:"} ${r[0]} <b>${r[1].toLowerCase()}</b>` : ""}.${pro ? ` ${ensayo(pro)}` : ""}</li>
${L.k === "exploracion" || L.k === "combate" || L.k === "asedio" ? `<li>Cada flotilla completa puede rescatar un caza 🛟${L.k === "exploracion" ? " y encontrar una pieza" : ""}. Llevas ${q.llenas}.</li>` : ""}
${L.k === "hallazgo" ? `<li>Cuesta <b class="${S.pi < R.costePartes(L.sn) ? "mal" : ""}">${R.costePartes(L.sn)} partes</b>; tienes ${F(S.pi)}. Si te retiras, vuelven contigo.</li><li>Las naves de élite llevan piezas de 5★: son más duras que las de un combate normal.</li>` : ""}</ul>
${L.fl.map((f, a) => { const li = R.insigniaDe(S, L.k, f); return `<div class="zona flo"><h3>Flotilla ${a + 1} <small>${f.s.length}/10${f.s.length < 10 ? ", incompleta" : ""}. Toca una nave para quitarla.</small></h3><div class="chips">${f.s.map(i => `<button class="ch" data-a="quitar" data-v="${a}-${i}" ${i === li ? 'aria-pressed="true"' : ""}>${nombreDe(i).n}</button>`).join("")}</div>${L.k === "investigacion" || L.k === "transporte" ? "" : `<label class="mu">Insignia <select data-ins="${a}" id="ins${a}">${f.s.map(i => { const h = nombreDe(i); return `<option value="${i}" ${i === li ? "selected" : ""}>${h.n}: ${F(R.explora(h))}% en 🔎, ${F(R.unidad(h)[4])}% en ⚔️</option>`; }).join("")}</select></label>`}</div>`; }).join("")}
<h3>Naves libres (${libres.length})</h3><p class="mu">${libres.length ? "Tócalas para añadirlas a la última flotilla." : "No quedan naves disponibles para este sector."}${lentas ? ` ${lentas === 1 ? "Una nave no alcanza" : lentas + " naves no alcanzan"} ${M.nave !== "caza" ? "el nivel " + L.sn : "la velocidad " + F(rq)}.` : ""}</p><div class="chips">${libres.map(h => `<button class="ch" data-a="poner" data-v="${h.i}" ${ids.length >= 100 ? "disabled" : ""}><img src="img/${h.k}-${tramo(h.l)}.webp" alt="" width="26" height="26">${h.n} <small>N${h.l}</small></button>`).join("")}</div>
${fijo(`<div class="fpt"><b>${uno(ids.length, "nave", "naves")} de 100${r ? ` · ${r[0]} ${r[1]}` : ""}</b><small class="${R.sinSitio(S) || q.av && ids.length ? "mal" : ""}">${R.sinSitio(S) || q.av && ids.length ? R.sinSitio(S) || q.av : `Duración total: ${Ts(q.min)}`}</small></div><div class="ops">${btn("lanzar", "", "Lanzar misión", { p: 1, no: (q.av || R.sinSitio(S)) })}${btn("lanzar", "au", "Automatizar 🔁", { no: (q.av || R.sinSitio(S)) })}</div>`)}`;
  }
  const riesgo = v => { const r = v.r === null ? null : R.RIESGO[v.r]; return `<p class="riesgo">${r ? `${r[0]} <b>${r[1]}</b><br><small>${ensayo(v.sim)}</small>` : "Sin datos: no has escaneado ninguna nave."}</p>`; };
  // Tu flota frente a la rival, según lo escaneado
  function cotejo(v, m) {
    const a = v.k < v.N ? "≈ " : "", x = n => v.k ? a + F(n) : "?";
    return `<table class="pw"><thead><tr><th></th><th>Tu flota</th><th>Rival</th></tr></thead><tbody><tr><th>Naves</th><td>${v.n}</td><td>${v.N}</td></tr><tr><th>Ataque total</th><td>${F(v.atk)}</td><td>${x(v.eAtk)}</td></tr><tr><th>Vida total</th><td>${F(v.hp)}</td><td>${x(v.eHp)}</td></tr><tr><th>Esquive medio</th><td>${F(v.dg)}%</td><td>${v.k ? a + F(v.eDg) + "%" : "?"}</td></tr><tr><th>Nivel medio</th><td></td><td>${v.k ? a + v.lv.toFixed(1).replace(".", ",") : "?"}</td></tr></tbody></table>
<details data-d="rival"><summary>Naves rivales</summary><ol>${m.en.map((e, j) => `<li>${m.rv[j] ? `Nivel ${e[3]}, vida ${F(e[0])}, ataque ${F(e[1])}, esquive ${F(e[2])}%` : "Sin escanear"}</li>`).join("")}</ol></details>`;
  }
  function informe(m) {
    const v = R.informe(S, m);
    return `<div class="volver">${btn("cerrarinforme", "", "← Volver")}<h2>Informe de escaneo</h2></div><p><b>${R.MISIONES[m.k].ic} ${R.MISIONES[m.k].n} en ${sector(m.sn)}.</b> ${v.k} de ${uno(v.N, "nave rival escaneada", "naves rivales escaneadas")}${m.fs ? " por " + m.fs : ""}.</p>
${m.k === "hallazgo" ? `<p class="mal">Flota de élite: si combates, las ${m.pp} partes se gastan; si te retiras, vuelven contigo.</p>` : ""}
${riesgo(v)}
${cotejo(v, m)}
${fijo(`<div class="ops">${btn("combatir", m.i, "Combatir ⚔️", { p: 1 })}${btn("retirarse", m.i, "Retirarse 🏳️")}</div>`)}`;
  }

  const dec = x => String(Math.round(x * 100) / 100).replace(".", ",");
  const PLURAL = ["propulsores", "motores", "chasis", "alas", "electrónicas"], piezasDe = k => PLURAL[R.EDIFICIOS[k].t];
  /* Cuentas de las aleaciones, en el taller y en la planta: las que hay y las que harán falta. listas: esperan el pago; cola: aún en marcha, que cuestan menos si se espera; otro: lo que pide el otro edificio, esperando */
  const alTerminar = l => l.reduce((a, x) => a + R.costeReparar({ ...x, lis: 1 }), 0);
  function cuentas(listas, cola, [nl, nc], [donde, otras]) {
    const ya = l => l.reduce((a, x) => a + R.costeReparar(x), 0), a = alTerminar(listas), b = alTerminar(cola), otro = alTerminar(otras), todo = a + b, queda = S.ale - todo - otro, espera = cola.length ? ", si esperas" : "", li = (n, v, c = "") => `<div><dt>${n}</dt><dd class="${c}">${v}</dd></div>`;
    return `<div class="zona cuentas"><h3>Aleaciones</h3><dl>${li("Tienes", `<b>${F(S.ale)}</b> <small>de ${F(R.topes(S).ale)}</small>`)}${listas.length ? li(`${nl} (${listas.length})`, `<b>${F(a)}</b>`) : ""}${cola.length ? li(`${nc} (${cola.length})`, `<b>${F(b)}</b><br><small>o ${F(ya(cola))} al instante</small>`) : ""}${otro ? li(`${donde} (${otras.length})`, `<b>${F(otro)}</b>`) : ""}${todo + otro ? queda < 0 ? li(`Te faltarán${espera}`, `<b>${F(-queda)}</b>`, "mal") : li(`Te quedarán${espera}`, `<b>${F(queda)}</b>`, "bien") : li("Por pagar", "<b>Nada</b>")}</dl></div>`;
  }
  const mejora = k => { const [l, s] = R.piezaDe(S, k); return l ? `Tu mejor marca: ${R.JUEGO} ${piezasDe(k)} N${l} ${s}★.` : `Reúne ${R.JUEGO} ${piezasDe(k)} para mejorarlo.`; };

  // Ataques: S.ola, de cazas; S.ola2, de acorazados. Pueden coincidir
  const OLAS = Object.keys(R.FLOTAS), naveDe = k => R.NAVES[R.FLOTAS[k].nave], olaDe = m => OLAS.find(k => R.FLOTAS[k].nave === R.MISIONES[m.k].nave), nd = (k, n) => uno(n, naveDe(k).n.toLowerCase(), naveDe(k).pl.toLowerCase());
  function ataque(k, on) {
    const w = R.enemigo(S, k), bt = R.enBatalla(S, k), ac = k === "ola2" ? " de acorazados" : "", rivales = n => ac ? uno(n, "acorazado", "acorazados") : uno(n, "nave", "naves"), varias = w && w.nf > 1; if (!w) return "";
    if (bt) return `<div class="zona aviso"><h3>⚔️ Batalla${ac} en el planeta</h3><p>${nd(k, bt.ids.length)} ${bt.ids.length === 1 ? "combate" : "combaten"} contra ${varias ? bt.nf + " flotas, con " : ""}${rivales(bt.en.length)} de nivel ${bt.sn} (sector ${R.SECTORES[bt.sn - 1]}).${bt.sin ? ` Al escudo le faltaba plasma para ${varias ? "frenarlas" : "frenarla"} (${F(R.costeFrenar(bt))}).` : bt.ab ? " El escudo está abierto y se cerrará al terminar." : ""} ${queda(bt.t2)}</p>${pend(bt.t1, bt.t2)}<p data-ronda="${k}">${ronda(k)}</p>${btn("visualizar", k, "👁️ Visualizar", { p: 1 })}</div>`;
    if (!w.es) {
      const c = R.costeEscanear(w), fr = R.costeFrenar(w), hay = on && R.puedeFrenar(S, k), justo = hay && S.plasma - c < fr;
      return `<div class="zona aviso"><h3>🚨 Ataque desde el ${sector(w.sn)}</h3><p>Una fuerza enemiga de nivel ${w.sn} viene hacia ti. Escanéala para saber cuántas naves trae, de qué tipo, cuándo llega y qué riesgo corres.</p><p>${on ? hay ? `El escudo la frenará por ${F(fr)} de plasma, o se abrirá si tu flota es superior.` : `⚠️ El escudo necesita ${F(fr)} de plasma para frenarla y no tendrás suficiente.` : `Tienes el escudo apagado: defenderán tus naves libres.${R.puedeEscudo(S) ? "" : ` Frenarla con el escudo costaría ${F(fr)} de plasma.`}`}${justo ? " ⚠️ Si la escaneas, no te quedará plasma para frenarla." : ""}</p><div class="ops">${btn("escola", k, `📡 Escanear: ${F(c)} de plasma`, { p: 1 })}${Radar.abierto() ? "" : btn("radar", k, "Ver en el radar")}</div></div>`;
    }
    const iw = R.informeOla(S, k), sale = on && R.salida(S, k), coste = F(R.costeFrenar(w)), frena = on && !sale && R.puedeFrenar(S, k);
    const falta = on && !sale && !frena ? `⚠️ El escudo necesita ${coste} de plasma para ${varias ? "frenarlas" : "frenarla"} y no tendrás suficiente. ` : "", oferta = on || R.puedeEscudo(S) ? "" : ` ${varias ? "Frenarlas" : "Frenarla"} con el escudo ${S.plasma >= R.costeFrenar(w) ? "costaría" : "costaría más plasma del que tienes:"} ${coste}${S.plasma >= R.costeFrenar(w) ? " de plasma" : ""}.`;
    return `<div class="zona aviso"><h3>🚨 ${varias ? w.nf + " flotas enemigas" : "Flota enemiga"}${ac} en camino</h3><p>${rivales(w.en.length)} de nivel ${w.sn} (sector ${R.SECTORES[w.sn - 1]}). ${varias ? "Llegan" : "Llega"} en <b data-r="${w.t1}"></b>. ${sale ? `Tu flota es superior: el escudo se abrirá para que ${nd(k, iw.n)} ${iw.n === 1 ? "combata" : "combatan"} y volverá a cerrarse.` : frena ? `El escudo ${varias ? "las" : "la"} frenará y gastará ${coste} de plasma.` : falta + (iw.n ? `${iw.n === 1 ? "Defenderá" : "Defenderán"} ${nd(k, iw.n)}.` : ac ? "No tienes acorazados libres para defender." : "No tienes cazas libres en la flota principal para defender.") + oferta}</p>${w.rv ? `${frena ? "" : riesgo(iw)}<details data-d="${k}"><summary>Informe de escaneo</summary><p>${iw.k} de ${uno(iw.N, "nave escaneada", "naves escaneadas")}${w.sc[0] ? ` con tu mejor electrónica (N${w.sc[0]} ${w.sc[1]}★, ${F(w.sc[2])}%)` : ""}.</p>${frena ? `<p>Si el escudo estuviera apagado:</p>${riesgo(iw)}` : ""}${cotejo(iw, w)}</details>` : ""}</div>`;
  }
  // Misión en curso, en Misiones y en el radar
  const tarjeta = (x, pie = "") => {
    const M = R.MISIONES[x.k], ya = R.pendiente(S, x), bx = R.enBatalla(S, olaDe(x) || "ola"), fase = x.def ? bx ? `<b class="bien">⚔️ Defendiendo el planeta.</b> ${queda(bx.t2)}` : `<b class="bien">🛡️ En pausa.</b> Tus ${naveDe(olaDe(x)).pl.toLowerCase()} vuelven para defender el planeta.` : S.t < (x.reg || 0) && !ya ? "<b>Reanudando.</b> La flota regresa a su misión." : ya ? "<b class=\"mal\">Flota rival detectada.</b> Decide si combatir o retirarte." : S.t < x.t1 ? `<b>En camino.</b> ${queda(x.t1)}${pend(x.t0, x.t1)}` : S.t < x.tv ? `<b>${x.enc ? "Combatiendo" : { exploracion: "Explorando", transporte: "Cargando", investigacion: "Investigando", convoy: "Recogiendo el botín", gcarga: "Cargando al otro lado", ghalla: "Explorando al otro lado" }[x.k] || "Combatiendo"}.</b> ${queda(x.tv)}${pend(x.t1, x.tv)}` : `<b>Regresando.</b> ${queda(x.t2)}${pend(x.tv, x.t2, "e")}`;
    return `<div class="zona mis"><h3>${x.au ? "🔁 " : ""}${lugar(x)} <small>${uno(x.ids.length, "nave", "naves")}</small></h3><div>${fase}</div>${x.pp ? `<small>🛸 ${F(x.pp)} partes de hallazgo a bordo</small>` : ""}${x.au ? `<small>${cuenta(x.au)}</small>` : ""}${ya || x.au ? `<div class="ops">${ya ? btn("informe", x.i, "Ver informe", { p: 1 }) : ""}${x.au ? btn("detener", x.i, "Detener automatización") : ""}</div>` : ""}${pie}</div>`;
  };
  // Lo que se ha enviado en una misión, nave a nave, en el radar y en Misiones. Cada flotilla es una tira que se desliza, con su insignia delante. Solo se dibuja al desplegarla
  const envios = new Set(), enviada = (m, c = "zona ") => `<details class="${c}envio" data-d="env${m.i}" data-envio="${m.i}"><summary>Ver la flota enviada</summary>${envios.has(m.i) ? detalle(m) : ""}</details>`;
  document.addEventListener("toggle", e => {
    const d = e.target, i = d.dataset && +d.dataset.envio; if (!i) return; if (!d.open) { envios.delete(i); return; }
    if (envios.has(i) && d.children.length > 1) return; envios.add(i); if (d.closest("#radar")) { Radar.pintar(); return; } const m = S.mis.find(x => x.i === i); if (m && d.children.length < 2) d.insertAdjacentHTML("beforeend", detalle(m));
  }, true);
  function detalle(m) {
    const hs = m.ids.map(nombreDe).filter(Boolean), ls = hs.map(h => h.l), a = Math.min(...ls), b = Math.max(...ls); if (!hs.length) return "";
    const clases = Object.entries(R.NAVES).map(([k, N]) => [hs.filter(h => h.k === k).length, N]).filter(x => x[0]).map(([n, N]) => uno(n, N.n.toLowerCase(), N.pl.toLowerCase())).join(" y "), carg = m.carg || (m.pt && m.pt.carg);
    const carta = (h, jefa) => `<li>${imgN(h)}<b>${jefa ? "🎖️ " : ""}${limpio(h.n)}</b><span>N${h.l} ${est(h.s)}</span><small>${fichaDatos(h).map(([i, , v]) => `<span class="nw">${i} ${v}</span>`).join(" ")}</small></li>`;
    return `<p>${clases}, de nivel ${a === b ? a : `${a} a ${b}`}.${m.k === "transporte" && carg ? ` Van a por ${carg === "ale" ? "aleaciones" : "plasma"}.` : ""}</p>${m.fl.map((f, j) => { const l = f.s.map(nombreDe).filter(Boolean).sort((x, y) => (y.i === f.f) - (x.i === f.f)); return l.length ? `<h4>Flotilla ${j + 1} <small>${uno(l.length, "nave", "naves")}</small></h4><ul class="tira" data-tira="${m.i}-${j}" tabindex="0" aria-label="Naves de la flotilla ${j + 1}">${l.map(h => carta(h, h.i === f.f)).join("")}</ul>` : ""; }).join("")}`;
  }
  // Lo que enseña el radar (radar.js): datos en directo y la ficha de lo que se toca
  const limpio = t => String(t).slice(0, 20).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), planeta = () => S.pn || "Tu planeta", flotillas = n => Math.ceil(n / R.FLOTILLA);
  const ESCANEOS = { piratas: "Escanear flotas", convoy: "Escanear convoyes", anomalias: "Escanear anomalías" };
  const cargaDe = g => g.pz === undefined ? `<b>${botin(g)}</b>` : `unas <b>${F(g.pz)} piezas</b> y <b>${F(g.nv)} naves</b> de media`;
  // Qué pasaría con las mejores naves del jugador, aunque ahora no estén libres, y con las que puede enviar ya
  function combateDe(p, li) {
    const t = R.todasPara(S, p.k), ids = li.map(h => h.i), linea = (q, l) => { const r = R.RIESGO[R.informePunto(S, p, l).v.r]; return `<p>${q} (${enTropa(l.map(nombreDe))}): ${r[0]} <b>${r[1].toLowerCase()}</b>.</p>`; }; if (t.length < R.FLOTILLA) return "";
    const van = new Set(ids), igual = t.length === ids.length && t.every(i => van.has(i));
    return linea("Con tus mejores naves", t) + (igual ? "" : ids.length < R.FLOTILLA ? "<p>Ahora mismo no tienes 10 libres.</p>" : linea("Con las que tienes libres ahora", ids));
  }
  const punto = p => { const q = R.previstoPunto(S, p, R.masDebil(S, p.k)), M = R.MISIONES[p.k];
    if (p.r) {
      const fl = R.mejores(S, p.k, 0), g = R.previstoPunto(S, p, fl), n = fl.flatMap(f => f.s).length, N = R.NAVES[M.nave];
      return `<h2>${M.ic} ${M.n}</h2><div class="zona"><h3>Riesgo ${"★".repeat(p.r)}${"☆".repeat(5 - p.r)}</h3><p>${p.carg ? `Hay <b>${p.carg === "ale" ? "aleaciones" : "plasma"}</b>: cada carguero trae <b>${R.multiplo(p.r)} veces</b> su carga.` : `Hay <b>piezas y naves</b>, mejores cuanto más riesgo. Cada explorador las encuentra de hasta su nivel.`} Cada nave tiene un <b>${Math.round(100 * R.averiarse(p.r))}%</b> de volver con averías leves, pero trae lo suyo igualmente.</p>${n >= R.FLOTILLA ? `<p>Con ${n === 100 ? "tus 100 mejores" : `tus ${n}`} ${N.pl.toLowerCase()} libres: ${cargaDe(g.gan)}.</p>` : ""}<p>Desaparece en <b data-r="${p.t1}"></b>.</p></div><div class="ops">${btn("rpreparar", p.i, n < R.FLOTILLA ? `Necesitas 10 ${N.pl.toLowerCase()} libres` : S.t + 5 > p.t1 ? "Desaparecerá antes de que llegues" : "Preparar la flota", { p: 1, no: n < R.FLOTILLA || S.t + 5 > p.t1 })}</div>`;
    }
    if (p.en) {
      const a = R.censo(p, S.t), b = R.censo(p, S.t + R.idaPunto(S)), li = R.mejores(S, p.k, 0).flatMap(f => f.s).map(nombreDe), n = li.length;
      return `<h2>${M.ic} ${M.n}</h2><div class="zona"><h3>${cuantosP(a)} de nivel ${a.de === a.a ? a.a : `${a.de} a ${a.a}`}</h3>${p.fija ? "" : `<p>Se les unen más: serán <b>${F(b.n)}</b> cuando llegues y ${F(p.en.length)} al final.</p>`}<p>Si ganas: unos <b>${botin(q.gan)}</b>, el doble de lo normal, y quizá alguna de sus naves 🛟. Desaparecen en <b data-r="${p.t1}"></b>.</p>${combateDe(p, li)}</div><div class="ops">${btn("rpreparar", p.i, n < R.FLOTILLA ? "Necesitas 10 naves libres" : S.t + 5 > p.t1 ? "Desaparecerá antes de que llegues" : "Preparar la flota", { p: 1, no: n < R.FLOTILLA || S.t + 5 > p.t1 })}</div>`;
    }
    return `<h2>${M.ic} ${M.n}</h2><div class="zona"><h3>${uno(p.n, "carguero", "cargueros")} de nivel ${p.de === p.a ? p.a : `${p.de} a ${p.a}`}</h3><p>Medio destruidos tras una batalla y sin nadie a bordo.</p><p>Botín: <b>${botin(p.gan)}</b>${R.bonusMundo(S) ? `, y un ${Math.round(R.bonusMundo(S) * 100)}% más de escombros por el mundo` : ""}.</p><p>Desaparece en <b data-r="${p.t1}"></b>.</p></div><div class="ops">${btn("rvisitar", p.i, q.av === "Elige naves" || q.av === "Necesitas 10 naves" ? "Necesitas 10 cazas libres" : q.av || R.sinSitio(S) || "Enviar flotilla más débil", { p: 1, no: q.av || R.sinSitio(S) })}${btn("rpreparar", p.i, "Elegir naves", { no: q.av || R.sinSitio(S) })}</div><p class="mu">Una flotilla cualquiera lo trae todo en ${Ts(q.min)}, sin combatir.</p>`; };
  const radio = {
    nombres: R.SECTORES,
    planeta: () => ({ nombre: planeta().slice(0, 20), escudo: R.escudoActivo(S), vida: Object.keys(R.EDIFICIOS).reduce((a, k, i, l) => a + R.nivel(S, k) / 15 / l.length, 0) }),
    datos: () => ({ t: S.t + (Date.now() - ultimo) / 60000,
      puntos: [...S.rad.p, ...S.mis.filter(m => m.pt && (!m.tv || S.t < m.tv)).map(m => m.pt)].map(p => ({ i: p.i, k: p.k, q: p.q, txt: S.rad.p.includes(p) ? Math.max(1, Math.ceil(p.t1 - S.t)) + " min" : "", rot: `${R.MISIONES[p.k].n}: ${puntoDe(p.k, R.censo(p, S.t))}` })),
      misiones: S.mis.map(m => ({ i: m.i, pt: m.pt && m.pt.q, sn: m.sn, t0: m.t0, t1: m.t1, tv: m.tv, t2: m.t2, reg: m.reg, n: flotillas(m.ids.length), espera: R.pendiente(S, m), rot: `Tu flota de ${R.MISIONES[m.k].n.toLowerCase()}, ${lugar(m)}` })),
      rivales: OLAS.filter(o => S[o].a).map(o => { const a = S[o].a; return { i: o, sn: a.sn, t0: a.t0, t1: a.t1, t2: a.t2, n: a.es || a.t2 ? flotillas(a.en.length) : 0, rot: `Flota enemiga del ${sector(a.sn)}` }; }) }),
    ficha(x) {
      const mia = m => `<h2>${R.MISIONES[m.k].ic} ${R.MISIONES[m.k].n}</h2>${tarjeta(m)}${enviada(m)}`, on = R.escudoActivo(S);
      if (x.k === "planeta") return `<h2>🪐 ${limpio(planeta())}</h2><p class="mu">Escudo ${on ? "encendido" : "apagado"} · ${uno(S.naves.filter(h => R.lista(S, h)).length, "nave libre", "naves libres")} · ${uno(S.mis.length, "misión en curso", "misiones en curso")}</p><div class="ops">${btn("bautizo", "", "✏️ Cambiar nombre", { p: 1 })}${btn("escudo", "", on ? "Apagar escudo" : R.puedeEscudo(S) || "Encender escudo", { no: OLAS.some(o => R.enBatalla(S, o)) || !on && R.puedeEscudo(S) })}</div>`;
      if (x.k === "escaner") {
        const T0 = Object.keys(R.ESCANEOS), hay = R.escaneables(S), l = S.rad.p.slice().sort((a, b) => a.t1 - b.t1);
        const b = (k, t) => { const n = R.escaneables(S, k).length, c = R.costeRadar(S, k), ya = k ? R.proximoRadar(S, k) : Math.min(...T0.map(y => R.proximoRadar(S, y))); return `<button data-a="rescanear" data-v="${k}" class="p" ${n && S.plasma >= c ? "" : "disabled"}>${t}<small>${!n ? `disponible en <span data-r="${ya}"></span>` : `${F(c)} de plasma${S.plasma < c ? ": no tienes suficiente" : ""}`}</small></button>`; };
        return `<h2>📡 Escáner</h2><p class="mu">Busca fuera de los sectores. Cada escaneo encuentra de 1 a 3 puntos de cada clase, que desaparecen entre 90 y 120 minutos después, y se puede repetir a las 4 horas.</p><div class="escan">${T0.map(k => b(k, ESCANEOS[k])).join("")}${T0.length > 1 ? b("", "Escaneo completo") : ""}</div>${l.length ? `<h3>Puntos activos</h3><div class="ops">${l.map(p => btn("rflota", "p" + p.i, `${R.MISIONES[p.k].ic} ${puntoDe(p.k, R.censo(p, S.t))} · ${Math.ceil(p.t1 - S.t)} min`)).join("")}</div>` : ""}`;
      }
      if (x.k === "flota") return [...new Set(x.v.map(id => { const m = id[0] === "p" && S.mis.find(y => y.pt && "p" + y.pt.i === id); return m ? "m" + m.i : id; }))].map(id => {
        if (id[0] === "p") { const p = S.rad.p.find(y => "p" + y.i === id); return p ? punto(p) : ""; } if (id[0] === "e") return S[id.slice(1)].a ? "<h2>🔴 Flota enemiga</h2>" + ataque(id.slice(1), on) : ""; const m = S.mis.find(y => "m" + y.i === id); return m ? mia(m) + (m.pt ? "" : `<div class="ops">${btn("rsector", m.sn, `Ver ${sector(m.sn)}`)}</div>`) : ""; }).join("");
      const n = x.v, l = S.mis.filter(m => m.sn === n), at = OLAS.filter(o => S[o].a && S[o].a.sn === n);
      return `<h2>${sector(n)} <small>nivel ${n}</small></h2>${at.map(o => ataque(o, on)).join("")}${l.map(m => tarjeta(m).replace(sector(n), R.MISIONES[m.k].ic + " " + R.MISIONES[m.k].n) + enviada(m)).join("") || "<p class=\"mu\">No tienes flotas en este sector.</p>"}<h3>Enviar una flota</h3><div class="lanza">${Object.entries(R.MISIONES).filter(([, M]) => !M.pto).map(([k, M]) => { const c = R.libresPara(S, k, n).length, falta = k === "hallazgo" && S.pi < R.costePartes(n); return `<button data-a="renviar" data-v="${k}" ${c < R.FLOTILLA || falta ? "disabled" : ""}><span aria-hidden="true">${M.ic}</span>${M.v}<small>${falta ? "faltan partes" : uno(c, "nave apta", "naves aptas")}</small></button>`; }).join("")}</div>`;
    }
  };
  const TIPOS = { exploracion: "exploraciones", combate: "combates", hallazgo: "hallazgos", transporte: "transportes", investigacion: "investigaciones", asedio: "asedios" };   // los que se pueden automatizar
  const P = {
    planeta() {
      const on = R.escudoActivo(S), nob = R.puedeEscudo(S), h = S.plasma / R.gastoEscudo(S), rotas = R.porReparar(S).length, lis = R.reparadas(S).length, list = R.montadas(S).length;
      const inf = S.mis.filter(m => R.pendiente(S, m)).length, tareas = [[S.hue.l.length && "visitantes", uno(S.hue.l.length, "visitante", "visitantes")], [S.dn && "informes", uno(S.dn, "informe de defensa nuevo", "informes de defensa nuevos")], [inf && "exp", inf === 1 ? "Flota rival: decide" : inf + " flotas rivales: decide"], [(R.tanda(S).b || R.tanda(S).cad) && "obs", R.tanda(S).b ? "Planetas por escanear" : "Restablecer escaneo"], [lis && "taller", uno(lis, "nave por reincorporar", "naves por reincorporar")], [rotas && "taller", rotas + (rotas === 1 ? " nave averiada" : " naves averiadas")], [S.cajas && "piezas", F(S.cajas) + (S.cajas === 1 ? " caja de piezas" : " cajas de piezas")], [list && "planta", uno(list, "nave por terminar", "naves por terminar")], ...Object.keys(R.NAVES).map(k => [k, S.naves.filter(h => h.k === k && R.lista(S, h)).length]).filter(([k, n]) => n >= R.FLOTILLA).map(([k, n]) => ["exp", uno(n, R.NAVES[k].n.toLowerCase() + " libre", R.NAVES[k].pl.toLowerCase() + " libres")])].filter(x => x[0]);
      const bs = OLAS.map(k => R.enBatalla(S, k)).filter(Boolean), bt = bs[0], abre = bs.some(b => b.ab), expone = OLAS.some(k => S[k].a && !S[k].a.es && !S[k].a.t2) ? [] : OLAS.filter(k => !R.enemigo(S, k) && R.expuesto(S, k)), fr = OLAS.reduce((a, k) => a + (S[k].fr || 0), 0);
      return `<div class="escena">${Escena.planeta(S, on && !abre)}</div>
${OLAS.map(k => ataque(k, on)).join("")}
<div class="zona"><div class="fila" style="border:0;padding:0"><div><h3>${abre ? "Escudo abierto" : on ? "Escudo activo" : "Escudo apagado"}</h3><span class="${on ? "bien" : "mal"}">${bt ? abre ? "Volverá a cerrarse cuando termine la batalla." : "No puedes encenderlo hasta que termine la batalla." : on ? `Frena los ataques, y se abre si tu flota es superior. Gasta ${F(R.gastoEscudo(S))} de plasma por hora (queda para <span data-esc>${T(h * 60)}</span>) y ${F(R.FRENAR)} por nivel de cada flota que frena.${fr ? " Flotas frenadas: " + F(fr) + "." : ""}` : S.t < S.bloq ? `Atacaste a otro jugador. Podrás encenderlo cuando pase el bloqueo. <b data-q="${S.bloq}"></b>` : ""}${on || bt || !expone.length ? "" : ` Riesgo de ataque: ${expone.map(k => `${k === "ola2" ? "acorazados" : "cazas"}, <b data-riesgo="${k}"></b>`).join("; ")}. Sube cada 5 minutos. Si pierdes, te robarán el ${R.ROBO * 100}% de escombros y aleaciones.`}</span></div>${btn("escudo", "", on ? "Apagar" : nob || "Encender", { no: bt || !on && nob })}</div><div class="fila"><div><h3>Escudo automático</h3><span class="mu">${S.solo === false ? "Desactivado: al salir del juego, el escudo se queda como lo dejes." : "Si lo tienes apagado, se enciende solo al salir del juego y vuelve a apagarse cuando entras."}</span></div>${btn("solo", "", S.solo === false ? "Activar" : "Desactivar")}</div></div>
<div class="ops">${btn("observar", "", "👁️ Modo observador")}${btn("diario", "", "📝 Diario")}</div>
${tareas.length ? `<h3>Pendiente</h3><div class="ops">${tareas.map(x => btn("ir", x[0], x[1])).join("")}</div>` : ""}`;
    },
    plan() {
      return `<h2>Planificación</h2><p class="mu">Cada edificio usa tus mejores piezas de un tipo, sueltas o montadas, sin gastarlas. Necesita ${R.JUEGO}: rinde lo que alcanzan ${R.JUEGO} piezas a la vez. <b>Las mejoras son para siempre</b>: aunque luego fusiones o pierdas esas piezas, el edificio conserva su mejor marca.</p>
<div class="zona"><h3>Rendimiento según las estrellas</h3><div class="rends">${[-50, -25, 0, 10, 20].map((x, i) => `<div>${i + 1}★<b class="${x < 0 ? "mal" : x ? "bien" : ""}">${x > 0 ? "+" : x < 0 ? "−" : ""}${Math.abs(x)}%</b></div>`).join("")}</div></div>
` + Object.entries(R.EDIFICIOS).map(([k, e]) => {
        const [l, s, r, m] = R.piezaDe(S, k), mx = R.efectos(S, k, e.tope, 18), pl = piezasDe(k), g = l ? Math.ceil(l / 5) : 0;
        const sube = k === "planta" ? (g < 3 ? `Para crear naves de nivel ${R.MATERIAS[g].rango}: ${R.motores(S, g)} de ${R.JUEGO} motores de ese nivel o más.` : "Ya puedes crear naves de todos los niveles.") : l ? `Para mejorar: ${m} de ${R.JUEGO} ${pl} que rindan más.` : `Tienes ${m} de ${R.JUEGO}.`;
        return `<div class="edif"><div class="foto">${Escena.retrato(k, R.nivel(S, k), k !== "escudo" || R.escudoActivo(S))}<b>Nivel ${R.nivel(S, k)}</b></div><div><h3>${e.n}</h3><div class="usa">${imgP(e.t, l || 1)}<span>${l ? `${R.JUEGO} ${pl} N${l} ${k === "planta" ? "o más" : est(s)}` : `Faltan ${pl}: tienes ${m} de ${R.JUEGO}`}</span></div>${R.efectos(S, k, r).map(([n, v], i) => `<div class="da"><b>${v}</b> ${n[0].toLowerCase() + n.slice(1)} <small>(tope ${String(mx[i][1]).replace("hasta nivel ", "")})</small></div>`).join("")}${l || k === "planta" ? `<small>${sube}</small>` : ""}${k === "planta" && l ? (([a, b, c, d]) => `<small>${c >= 18 ? "Velocidad al máximo." : `Para construir más rápido: ${d} de ${R.JUEGO} ${pl} que rindan más que N${a} ${b}★.`}</small>`)(R.piezaDe(S, "montaje")) : ""}</div></div>`;
      }).join("") + `${(l => `<div class="edif"><div class="foto">${Escena.retrato("mando", l, true)}<b>Nivel ${l}</b></div><div><h3>Puesto de mando</h3><div class="usa"><span>La media de los otros cinco</span></div><div class="da"><b>${R.cupo(S)}</b> ${R.cupo(S) === 1 ? "misión" : "misiones"} a la vez <small>(tope ${14 * R.CUPO})</small></div><small>${l > 14 ? "Al máximo." : l < 2 ? "Con el nivel 2 podrás enviar tus primeras 3 misiones. Abre contenedores para subirlo." : `Cada nivel suma ${R.CUPO} misiones.`}</small></div></div>`)(R.nivel(S, "mando"))}<p class="mu">Cada edificio cambia de aspecto en los niveles 3, 6, 9, 12 y 15. En la planta, las estrellas solo cuentan para la velocidad. El tope es el que dan ${R.JUEGO} piezas de nivel 15 y 5★.</p>`;
    },
    planta() {
      const E3 = ["carguero", "explorador", "acorazado"], hechas = R.montadas(S), q = R.colaPlanta(S), cola = q.map(x => x.c), suma = l => l.reduce((a, c) => a + R.costeReparar(c), 0), ph = R.pagables(S, hechas), pc = R.pagables(S, cola);
      const de = l => E3.map(k => [l.filter(c => c.k === k).length, k]).filter(x => x[0]).map(([n, k]) => uno(n, R.NAVES[k].n.toLowerCase(), R.NAVES[k].pl.toLowerCase())).join(" · "), nom = c => `${R.NAVES[c.k].n} N${c.l}`;
      const pagar = (a, v, l, p) => btn(a, "", p.hs.length && p.hs.length < l.length ? `${v} ${p.hs.length} de ${l.length}: ${F(p.coste)} aleaciones` : `${v}${l.length === 1 ? "" : " todas"}: ${F(suma(l))} aleaciones`, { p: p.hs.length, no: !p.hs.length }) + (p.hs.length < l.length ? "<p><small>No te alcanza para todas. Envía cargueros a por aleaciones.</small></p>" : "");
      const fila = (c, t, a, v) => `<div class="fila nplanta">${imgN(c)}<div><h3>${nom(c)}</h3><small>${t}</small></div>${btn(a, c.i, `${v}: ${F(R.costeReparar(c))}`, { no: S.ale < R.costeReparar(c) })}</div>`;
      return `<h2>Planta de procesamiento</h2><p class="mu">Elige qué nave quieres. Se construyen de una en una: un minuto por cada nivel${R.brio(S) > 1 ? `, con <b>+${String(Math.round(1000 * (R.brio(S) - 1)) / 10).replace(".", ",")}% de velocidad</b> gracias a tus motores` : ""}. Una vez montadas, se terminan por ${R.REMATE} aleaciones por nivel. Al instante, 100 por nivel. El nivel y las estrellas salen al azar; las estrellas se descubren cuando está montada. Necesitas ${R.JUEGO} motores del mismo grupo de niveles, o de uno superior.</p>
${cuentas(hechas, cola, ["Naves montadas", "En construcción"], ["En el taller", S.naves.filter(h => h.rota)])}
${hechas.length ? `<div class="zona aviso"><h3>✅ ${uno(hechas.length, "nave montada", "naves montadas")}</h3><p>${hechas.length === 1 ? `${nom(hechas[0])} ${est(hechas[0].s)}` : de(hechas)}. Paga las aleaciones para sumarla${hechas.length === 1 ? "" : "s"} a tu flota.</p>${pagar("terminar", "Terminar", hechas, ph)}${hechas.length === 1 ? "" : `<details data-d="montadas"><summary>Ver una a una</summary>${hechas.map(c => fila(c, est(c.s), "terminar", "Terminar")).join("")}</details>`}</div>` : ""}
${q.length ? `<div class="zona"><h3>🏭 En construcción: ${uno(q.length, "nave", "naves")}</h3><p>${nom(cola[0])}: ${queda(q[0].t)}${q.length > 1 ? `. La cola termina en <span data-r="${q[q.length - 1].t}"></span>` : ""}.</p>${pend(cola[0].rep.t0, q[0].t)}${pagar("acelerar", "Acelerar", cola, pc)}${q.length > 1 ? `<details data-d="cola"><summary>Ver una a una</summary>${q.map(({ c, t }) => fila(c, c.rep ? `En construcción: <span data-r="${t}"></span>` : `En cola: montada en <span data-r="${t}"></span>`, "acelerar", "Acelerar")).join("")}</details>` : ""}</div>` : ""}
<div class="ops">${E3.map(k => btn("tipo", k, R.NAVES[k].n, { on: V.k === k })).join("")}</div>
<p>${R.NAVES[V.k].d}. Bahía: ${R.ocupadas(S, V.k)} de ${R.bahia(S, V.k)}, contando las que están en la planta.</p>
${R.MATERIAS.map((m, g) => { const no = R.puedeCrear(S, V.k, g), mx = R.maxCrear(S, V.k, g); return `<div class="fila cont"><img src="img/${V.k}-${g}.webp" alt="" width="84" height="84"><div><h3>Nave de nivel ${m.rango}</h3><small>Cuesta ${F(m.coste)} de ${m.n.toLowerCase()}. Tienes ${F(S.mat[g])}. Al terminarla, de ${F(R.REMATE * (5 * g + 1))} a ${F(R.REMATE * (5 * g + 5))} aleaciones. Motores: ${Math.min(R.JUEGO, R.motores(S, g))} de ${R.JUEGO}.</small></div><div class="ops">${btn("crear", g + "-1", no || "Crear 1", { p: !no, no })}${no ? "" : btn("crear", g + "-10", "Crear 10", { no: mx < 10 }) + btn("crear", g + "-100", `Máximo (${mx})`)}</div></div>`; }).join("")}
<details><summary>Probabilidades</summary><p>Estrellas: ${R.PESOS.map((p, i) => `${i + 1}★ ${(p / 2.1).toFixed(1).replace(".", ",")}%`).join(" · ")}. El nivel usa los mismos pesos, del más bajo al más alto del grupo.</p></details>`;
    },
    flota() {
      const esp = { rescate: 1, hallazgo: 2 }[V.bah], todas = esp ? R.enBahia(S, esp) : S.naves.filter(h => h.k === V.bah && !h.r), hs = todas.slice().sort(R.porValia), n = R.montables(S), libres = R.principales(S).some(h => R.tieneNave(h));
      const tabs = Object.entries(R.NAVES).map(([k, x]) => btn("bahia", k, `${x.pl}<small>${R.ocupadas(S, k)}/${R.bahia(S, k)}</small>`, { on: V.bah === k })).join("") + btn("bahia", "rescate", `Rescate 🛟<small>${R.enBahia(S, 1).length}/10</small>`, { on: V.bah === "rescate" }) + btn("bahia", "hallazgo", `Hallazgos 🛸<small>${R.enBahia(S, 2).length}/10</small>`, { on: V.bah === "hallazgo" }) + btn("bahia", "espera", `Bahía de espera ⏳<small>${R.cuantasEsperan(S)}/${R.ESPERA}</small>`, { on: V.bah === "espera" });
      if (V.bah === "espera") return `<h2>Astillero</h2><div class="ops bahias">${tabs}</div>${bahiaEspera()}`;
      const mt = V.mt.map(x => x ? x.split("-").map(Number) : null), va = mt.map((x, i) => x ? R.valor(i, ...x) : 0), full = mt.every((x, i) => x && R.cuantasHay(S, i, ...x));
      let c = "";
      if (V.bah === "caza") c = `<div class="ops">${btn("mejorflota", "", "Ensamblar la mejor flota", { p: 1, no: n <= 0 && !libres })}${btn("montar", 100, n > 0 ? `Ensamblar todos (+${n})` : "Ensamblar todos", { no: n <= 0 })}${btn("desmontartodos", "", "Desmontar todos", { no: !libres })}${btn("nombres", "", "Personalizar nombres")}</div>
<details data-d="montar" class="zona"><summary>Montar nave pieza a pieza</summary>${R.PIEZAS.map((p, i) => { const o = R.orden(S, i); return `<select data-mt="${i}" id="mt${i}" class="ancho" aria-label="${p}"><option value="">${p}</option>${o.slice(0, 40).map((x, j) => `<option value="${x.l}-${x.s}" ${V.mt[i] === x.l + "-" + x.s ? "selected" : ""}>${j ? "" : "🏆 Mejor: "}N${x.l} ${"★".repeat(x.s)} · ${F(x.v)}${i > 2 ? "%" : ""} (x${x.n})</option>`).join("")}</select>`; }).join("")}<p class="mu">Ataque ${F(va[1])} · vida ${F(va[2])} · esquive ${F(va[3])}% · velocidad ${F(va[0])} · escaneo ${F(va[4])}%</p><div class="ops">${btn("montarcon", "", R.ocupadas(S, "caza") >= 100 ? "Flota llena (100)" : "Montar caza", { p: full, no: !full || R.ocupadas(S, "caza") >= 100 })}${btn("mtmejor", "", "Elegir las mejores")}</div></details>`;
      else if (esp) c = `<p class="mu">${esp === 1 ? "Cazas rescatados en exploraciones y combates por tus flotillas completas y sin averías." : "Naves de élite ganadas en los hallazgos."} No ocupan sitio entre tus 100 cazas y pueden volar en misiones, pero no defienden el planeta. Con la bahía llena, un caza nuevo más fuerte que el más débil ocupa su puesto; el que sobra se desmonta y sus piezas van a Piezas.</p><div class="ops">${btn("desbahias", "", "Desmontar bahías", { no: !S.naves.some(h => h.r && R.tieneNave(h)) })}</div>`;
      else c = `<p>${R.NAVES[V.bah].d}. Se crean en la planta de procesamiento.</p>${fusiones(V.bah)}`;
      return `<h2>Astillero</h2><div class="ops bahias">${tabs}</div>${c}${hs.length ? vista() + naves(hs, { a: "ver" }) : "<p>Esta bahía está vacía.</p>"}`;
    },
    piezas() {
      const t = V.pt, need = V.crl ? R.cuantas(V.crl) : 0, listo = V.crl && V.cr.length === need, puede = Math.floor(S.esc / R.PRECIO_CAJA), chips = [], usadas = [];
      const uso = {}; S.naves.forEach(h => { if (h.p) { const k = h.p[t].join("-"); uso[k] = (uso[k] || 0) + 1; } });
      for (let l = 15; l; l--) for (let s = 5; s; s--) {
        const n = R.cuantasHay(S, t, l, s), u = uso[l + "-" + s] || 0; if (!n && !u) continue;
        const sel = V.crl === l ? V.cr.filter(x => x === s).length : 0;
        (n ? chips : usadas).push(`<button class="ch${n ? "" : " us"}" data-a="crisol" data-v="${l}-${s}" ${sel ? 'aria-pressed="true"' : ""} ${!n || l >= 15 || sel >= n ? "disabled" : ""}>${imgP(t, l)}N${l} ${est(s)} <b>${F(n + u)}</b>${u ? ` <small>(${u} en uso)</small>` : ""}${sel ? ` <small>(${sel} sel.)</small>` : ""}</button>`);
      }
      const res = listo ? R.estrellas(V.cr.map(s => ({ s }))) : 0, af = new Set(V.af), v = R.verFusion(S, V.af, V.fest, V.fmez), ck = (a, x, on, n) => `<label><input type="checkbox" data-a="${a}" data-v="${x}" ${on ? "checked" : ""} aria-label="${n}"></label>`, N14 = Array.from({ length: 14 }, (_, i) => i + 1);
      return `<h2>Piezas</h2><div class="zona caja compacta"><img src="img/contenedor-0.webp" alt="" width="84" height="84"><div><h3>${uno(S.cajas, "contenedor", "contenedores")}</h3><small>Próximo reparto en <span data-r="${R.reparto(S)}"></span> (+${R.insignia(S).n})</small><div class="ops">${btn("abrirp", 1, "Abrir 1", { p: 1, no: !S.cajas })}${btn("abrirp", 10, "Abrir 10", { no: S.cajas < 10 })}${btn("abrirp", 1e9, "Abrir todos", { no: !S.cajas })}</div></div><div class="ops todo">${btn("comprar", 10, "Canjear 1.000 escombros (+10)", { no: puede < 10 })}${btn("comprar", 1e9, puede ? `Canjear todos (+${F(puede)})` : "Canjear todos", { no: !puede })}</div></div>
<details data-d="auto" class="zona"><summary>Fusión automática <small>(${uno(V.af.length, "casilla marcada", "casillas marcadas")})</small></summary>
<div class="ops marcas">${[1, 2, 3, 4, 5].map(s => `<label><input type="checkbox" data-a="fest" data-v="${s}" ${V.fest.includes(s) ? "checked" : ""}> ${s}★</label>`).join("")}</div><label class="marca"><input type="checkbox" data-a="fmez" data-v="" ${V.fmez ? "checked" : ""}> Aprovechar sobrantes mezclando estrellas</label>
<p>${v.n ? `Fusiones: <b>${F(v.n)}</b>. Escombros: <b>+${F(v.esc)}</b>.${v.cabe ? "" : ' <b class="mal">No caben todos en el almacén: el resto se pierde.</b>'}` : "No hay fusiones posibles con lo marcado."}</p>${btn("fauto", "", "Fusionar lo marcado", { p: v.n, no: !v.n })}
<table class="af"><thead><tr><th>${ck("aftodo", "", af.size >= 70, "Marcar todo")}</th>${R.PIEZAS.map((p, i) => `<th><img src="img/pieza-${i}-0.webp" alt="${p}" width="26" height="26">${ck("afcol", i, N14.every(l => af.has(i + "-" + l)), "Toda la columna de " + p)}</th>`).join("")}</tr></thead><tbody>${N14.map(l => `<tr><th>N${l}${ck("affila", l, [0, 1, 2, 3, 4].every(i => af.has(i + "-" + l)), "Todo el nivel " + l)}</th>${R.PIEZAS.map((p, i) => { const n = R.fusionesPosibles(S, i, l, V.fest, V.fmez); return `<td class="${n ? "" : "mu"}"><label><input type="checkbox" data-a="afcel" data-v="${i}-${l}" ${af.has(i + "-" + l) ? "checked" : ""} aria-label="${p} de nivel ${l}"> ${n ? `<b>${F(n)}</b>` : "·"}</label></td>`; }).join("")}</tr>`).join("")}</tbody></table></details>
<div class="tipos">${R.PIEZAS.map((n, i) => `<button data-a="tpieza" data-v="${i}" aria-pressed="${t === i}">${imgP(i, 1)}${n}</button>`).join("")}</div>
<p class="mu">Toca piezas del mismo nivel para fusionarlas: 2 en los niveles 1-5, 3 en los 6-10 y 4 en los 11-14.</p><div class="chips">${chips.join("") || "No tienes piezas sueltas de este tipo."}</div>${usadas.length ? `<h3>Todas en uso</h3><div class="chips">${usadas.join("")}</div>` : ""}
${V.crl ? fijo(`<div class="fpt"><b>Fusión: ${V.cr.length} de ${need} piezas</b><small>${V.cr.map(s => `N${V.crl} ${s}★`).join(" + ")}${listo ? ` → <b class="bien">N${V.crl + 1} ${res}★, ${dato(t, V.crl + 1, res).toLowerCase()}</b>` : ""}</small></div><div class="ops">${btn("fusionp", "", listo ? "Fusionar" : `${need - V.cr.length === 1 ? "Falta 1" : "Faltan " + (need - V.cr.length)}`, { p: listo, no: !listo })}${btn("vaciar", "", "Vaciar")}</div>`) : ""}`;
    },
    lab() {
      const g = R.insignia(S), b = R.potenciador(S), pc = x => (x * 100).toFixed(1).replace(".0", "").replace(".", ",");
      return `<h2>Laboratorio</h2><p class="mu">Usa siempre tus mejores piezas, sueltas o montadas, sin gastarlas.</p>
<div class="zona"><h3>Proyecto Insignia: ${g.n} contenedores cada 4 horas</h3><p>${g.l ? `Activo con cinco piezas de nivel ${g.l} y ${g.s}★.` : "Es el reparto base. Consigue una pieza de cada tipo, todas con el mismo nivel y estrellas, para aumentarlo."} El máximo es 96, con nivel 15 y 5★.</p></div>
<div class="zona"><h3>Potenciador de flota</h3><p>Tu mejor pieza de cada tipo da un bonus a toda la flota.</p>${R.PIEZAS.map((n, t) => { const [l, s] = R.mejorPieza(S, t); return `<div class="fila pot">${l ? imgP(t, l) : ""}<div><b>${n}</b><br><small>${l ? `Nivel ${l}, ${s}★` : "Sin piezas"}</small></div><div class="bono">+${pc(b[t])}%<small>${R.DATO[t].toLowerCase()}</small></div></div>`; }).join("")}</div>`;
    },
    obs() {
      const m = R.tanda(S), c = m.cur, act = c && S.t < c.t1, f = Math.round(R.fallo(S) * 100);
      return `<h2>Observatorio</h2><p class="mu">Cada tanda trae 10 planetas y solo puedes escanear uno. Durante 12 horas, tus misiones dan un 5% más de escombros por cada estrella del planeta, y su flota abandonada pasa a ser tuya.</p>
<div class="ops">${btn("pronostico", "", "🌦️ Pronóstico del tiempo")}</div>
<div class="zona"><h3>Escáner: ${F(R.escaneoObs(S))}%</h3><p>${mejora("observatorio")} ${f ? `Cada informe tiene un ${f}% de probabilidad de equivocarse; con un escáner del 120% es exacto. Uno mejor también encuentra mejores planetas.` : "Tus informes son exactos."}</p></div>
${c ? `<div class="zona caja"><img class="mundo" src="img/mundo-${c.d}.webp" alt="" width="150" height="150"><div><h3>${R.MUNDOS[c.d]}</h3><p>${est(c.s)}</p><p>${act ? `<b class="bien">+${5 * c.s}% de escombros</b> en las misiones que regresen. <span data-q="${c.t1}"></span>.` : "Su bonus ha terminado."}</p>${c.tr ? "<small>Flota transferida: sus piezas están en Piezas.</small>" : `<div class="ops">${btn("transferir", "", `Desmontar y transferir (${F(c.fl.length * 5)} piezas)`, { p: 1 })}${btn("inv", "", V.inv ? "Ocultar inventario" : `Inventario (${c.fl.length} naves)`)}</div>`}</div></div>${V.inv && !c.tr ? `<div class="scroll inventario">${c.fl.map((h, i) => `<p><b>Nave ${i + 1}:</b> ${h.map(([l, s], t) => `${R.PIEZAS[t]} N${l} ${s}★`).join(" · ")}</p>`).join("")}</div>` : ""}` : ""}
${m.b ? `<h3>Planetas disponibles <small>Caducan en <span data-r="${m.bt}"></span></small></h3><div class="planetas">${m.b.map((p, i) => { const q = R.calidad(S, p); return `<div class="nv"><div class="ignoto" aria-hidden="true">?</div>Calidad ${f ? "estimada" : ""}<br><b>${R.CALIDAD[q - 1]}</b> (${q})${btn("escanear", i, "Escanear", { p: 1 })}</div>`; }).join("")}</div>` : m.cad ? `<div class="zona"><h3>Los planetas han caducado</h3><p>Pasaron 12 horas sin escanear ninguno.</p>${btn("restablecer", "", "Restablecer hora de escaneo", { p: 1 })}</div>` : `<p>La próxima tanda aparecerá cuando termine el bonus actual.</p>`}`;
    },
    ligas() {
      const P = R.poder(S), i = R.liga(P), sig = R.LIGAS[i + 1], a = R.LIGAS[i][1];
      return `<div class="ligat">${imgL(i, 168)}<div><h2>${R.LIGAS[i][0]}</h2><p>Poder de flota: <b>${F(P)}</b></p>${sig ? `<div class="barra e"><i style="width:${100 * (P - a) / (sig[1] - a)}%"></i></div><small>Faltan ${F(sig[1] - P)} para ${sig[0]}</small>` : "<p>Es la liga más alta.</p>"}</div></div>
<div class="zona"><h3>${modo === "online" ? "Temporada online" : "Modo libre"}</h3><p>${modo === "online" ? `<b data-q="${S.fin}"></b> de temporada. Puntos de combate: <b>${F(S.puntos)}</b>. Al terminar recibes una insignia y empiezas de cero.` : "Tu progreso es permanente. El modo online es una partida aparte, con temporadas de 30 días, ataques e insignias."}</p>${btn("modo", "", modo === "online" ? "Volver al modo libre" : "Entrar al modo online", { p: modo === "libre" })}</div>
<h3>Todas las ligas</h3><p class="mu">Cuentan tus 100 mejores cazas con el potenciador.</p>${R.LIGAS.map((l, n) => `<div class="fila">${imgL(n, 56)}<div><b>${l[0]}</b><br><small>${n ? "Desde " + F(l[1]) + " de poder" : "Menos de " + F(R.LIGAS[1][1])}</small></div>${n === i ? '<b class="bien">Tu liga</b>' : ""}</div>`).reverse().join("")}`;
    },
    poder() {
      const [a, b, o] = R.tablaPoder(S), pc = v => F(v) + "%", sc = v => v ? R.SECTORES[v - 1] : "Ninguno", mas = o.P > a.P * 1.005 ? ` <span class="bien">(+${F((o.P / a.P - 1) * 100)}%)</span>` : "";
      const fila = (n, k, f) => `<tr><th>${n}</th>${[a, b, o].map(x => `<td>${f(x[k])}</td>`).join("")}</tr>`;
      return `<h2>Poder de flota</h2><p class="mu">Tus 100 mejores cazas. "Óptima" es la flota que podrías montar con todas tus piezas.</p><table class="pw"><thead><tr><th></th><th>Actual</th><th>Potenciada</th><th>Óptima</th></tr></thead><tbody>${fila("Naves", "n", F)}${fila("Ataque total", "atk", F)}${fila("Vida total", "hp", F)}${fila("Esquive medio", "dg", pc)}${fila("Escaneo medio", "ec", pc)}${fila("Velocidad media", "ve", F)}${fila("Velocidad mínima", "vm", F)}${fila("Sector más lejano para toda la flota", "sec", sc)}<tr class="tot"><th>Poder</th><td>${F(a.P)}</td><td>${F(b.P)}</td><td>${F(o.P)}${mas}</td></tr></tbody></table>${mas ? btn("mejorflota", "", "Ensamblar la mejor flota", { p: 1 }) : ""}`;
    },
    rivales() {
      if (modo !== "online") return `<h2>Rivales</h2><p>Los ataques entre jugadores pertenecen al modo online.</p>${btn("ir", "ligas", "Ver el modo online", { p: 1 })}`;
      const r = R.rivales(S), on = S.escudoOn;
      return `<h2>Rivales</h2><p class="mu">De momento son rivales simulados: para jugar contra personas falta el servidor. Lista nueva en <span data-r="${r.t1}"></span>. Ataques de hoy: ${R.ataquesHoy(S)} de ${R.ATAQUES_DIA}.</p>
<p class="${on ? "mal" : ""}">Atacar ${on ? "apagará tu escudo y no" : "reinicia el bloqueo del escudo: no"} podrás encenderlo durante 4 horas, ganes o pierdas.</p>
${r.l.map((x, i) => { const q = R.previstoAtaque(S, x), v = Math.max(1, Math.round(x.P / 1000)); return `<div class="fila">${imgL(R.liga(x.P), 56)}<div><h3>${x.n}</h3><small>Poder ${F(x.P)} · ${x.on ? "Escudo activo: solo puntos" : `Botín ${F(x.esc * .3)} escombros y ${F(x.ale * .3)} aleaciones`}</small><div>${x.hecho ? (x.hecho === 1 ? '<span class="bien">Victoria</span>' : '<span class="mal">Derrota</span>') : `Victoria ${Math.round(q.p * 100)}% · +${F(v)} puntos`}</div></div>${x.hecho ? "" : btn("atacar", i, q.av || `Atacar con ${q.n} naves`, { p: !q.av, no: q.av })}</div>`; }).join("")}`;
    },
    medallas() {
      const m = medallas();
      return `<h2>Insignias</h2>${m.map(x => `<div class="fila">${imgL(R.liga(x.P), 88)}<div><h3>${R.LIGAS[R.liga(x.P)][0]}</h3><small>Temporada cerrada el ${new Date(x.f).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}</small><div>Poder máximo ${F(x.P)} · ${F(x.pts)} puntos</div></div></div>`).join("") || "<p>Al cerrar cada temporada online recibirás una insignia con tu mejor liga.</p>"}`;
    },
    visitantes() {
      const l = S.hue.l, llena = h => R.ocupadas(S, h.k) >= R.bahia(S, h.k), lleno = h => h.k === "caza" && llena(h), caben = l.filter(h => !lleno(h)).length;
      return `<h2>Visitantes</h2><p class="mu">Pilotos sin rumbo que han aterrizado en tu pista. Incorpóralos a tu flota o despiézalos: los cazas dejan sus piezas y las demás naves, escombros. Esperan lo que haga falta, pero ocupan plaza: ${l.length} de ${R.PLAZAS}.</p>
${l.length > 1 ? `<div class="ops">${btn("acogertodos", "", "Incorporar todos", { p: 1, no: !caben })}${btn("despiezartodos", "", "Despiezar todos")}</div>` : ""}${l.length ? `<div class="tarjetas">${l.map(h => `<div class="tj"><div class="tjc">${imgN(h)}<span><b>${R.NAVES[h.k].n}:</b> <span class="dt">${h.p ? `N${h.l} ${est(h.s)} | ` : ""}${datosNave(h)}</span>${h.p ? `<br><small>${h.p.map(([a, b], t) => `${R.PIEZAS[t]} N${a} ${b}★`).join(" · ")}</small>` : ""}</span></div><div class="ops">${btn("acoger", h.i, lleno(h) ? "Bahía llena" : llena(h) ? "A la bahía de espera" : "Incorporar", { p: 1, no: lleno(h) })}${btn("despiezar", h.i, h.p ? "Despiezar" : `Despiezar por ${F(R.precioDesguace(h))} escombros`)}</div></div>`).join("")}</div>` : "<p>La pista está vacía. Llegan por sorpresa, de 1 a 10 naves de cualquier tipo.</p>"}`;
    },
    taller() {
      const q = R.colaTaller(S), n = q.length, { hs, coste } = R.pagables(S), pag = hs.length, todo = q.reduce((a, x) => a + R.costeReparar(x.h), 0), rs = R.reparadas(S), pr = R.pagables(S, rs), totr = rs.reduce((a, h) => a + R.costeReparar(h), 0);
      const leves = [...rs, ...q.map(x => x.h)].filter(h => h.leve).length, leve = h => { if (!h.leve) return ""; const g = { ...h, leve: 0 }, c = (x, lis) => F(R.costeReparar({ ...x, lis }));
        return `<small class="leve">🔧 <b>Averías leves</b>: ${h.lis ? "" : `${Ts(R.minRep(S, h))} de taller en vez de ${Ts(R.minRep(S, g))}, y `}${c(h, 1)} aleaciones para reincorporarla en vez de ${c(g, 1)}</small>`; };
      return `<h2>Taller</h2><p class="mu">Las naves averiadas se reparan solas, de una en una: un minuto por cada nivel de la nave. Al terminar, vuelven a la flota por ${R.REMATE} aleaciones por nivel; gratis si no te alcanza y tienes menos de ${R.FLOTILLA} cargueros. Al instante, 100 por nivel. Las averías leves de los agujeros de gusano cuestan y tardan cinco veces menos. ${(([l, , r]) => mejora("taller") + (l ? ` Reparas un ${dec(2 * r)}% más rápido.` : ""))(R.piezaDe(S, "taller"))}</p>
${cuentas(rs, q.map(x => x.h), ["Naves reparadas", "En reparación"], ["En la planta", S.cont])}
${rs.length ? `<div class="zona aviso"><h3>✅ ${uno(rs.length, "nave reparada", "naves reparadas")}</h3><p>Paga las aleaciones para que ${rs.length === 1 ? "vuelva" : "vuelvan"} a la flota.</p>${btn("reincorporar", "", pr.hs.length && pr.hs.length < rs.length ? `Reincorporar ${pr.hs.length} de ${rs.length}: ${F(pr.coste)} aleaciones` : `Reincorporar ${rs.length === 1 ? "" : "todas"}: ${F(totr)} aleaciones`.replace(" :", ":"), { p: pr.hs.length, no: !pr.hs.length })}${pr.hs.length < rs.length ? "<p><small>No te alcanza para todas. Envía cargueros a por aleaciones.</small></p>" : ""}</div>${rs.map(h => `<div class="fila${V.simple ? "" : " ancha"}">${ficha(h)}<div>${V.simple ? `<h3>${h.n}</h3>` : ""}<small>Reparada</small>${leve(h)}</div>${btn("ya", h.i, `Reincorporar: ${F(R.costeReparar(h))}`, { no: S.ale < R.costeReparar(h) })}</div>`).join("")}` : ""}
${n ? `<div class="zona"><h3>${uno(n, "nave averiada", "naves averiadas")}</h3>${leves ? `<p>🔧 ${F(leves)} con averías leves: cuestan y tardan cinco veces menos.</p>` : ""}<p>La cola termina en <span data-r="${q[n - 1].t}"></span>.</p>${btn("yatodas", "", pag && pag < n ? `Reparar ${pag} de ${n}: ${F(coste)} aleaciones` : `Reparar todas: ${F(todo)} aleaciones`, { p: pag, no: !pag })}<p><small>${pag < n ? pag ? "No alcanza para todas: se repararán primero las más fuertes." : "No alcanza para ninguna." : "La reparación es inmediata."}</small></p></div>${vista()}
${q.map(({ h, t }) => `<div class="fila${V.simple ? "" : " ancha"}">${ficha(h)}<div>${V.simple ? `<h3>${h.n}</h3>` : ""}${h.rep ? `En reparación. ${queda(t)}${pend(h.rep.t0, t, "e")}` : `<small>En cola: lista en <span data-r="${t}"></span></small>`}${leve(h)}</div>${btn("ya", h.i, `Al instante: ${F(R.costeReparar(h))}`, { no: S.ale < R.costeReparar(h) })}</div>`).join("")}` : rs.length ? "" : "<p>Toda la flota está en buen estado.</p>"}`;
    },
    exp() {
      const m = V.ver && S.mis.find(x => x.i === V.ver); if (m && R.pendiente(S, m)) return informe(m);
      V.ver = 0; if (V.L && V.L.pt) { const p = S.rad.p.find(x => x.i === V.L.pt); if (p) return prepararPunto(p); V.L = null; } if (V.L) return preparar();
      const lanza = larga => `<div class="lanza">${Object.entries(R.MISIONES).filter(([, x]) => !x.pto && (x.nave !== "caza") === larga).map(([k, x]) => `<button data-a="preparar" data-v="${k}"><span aria-hidden="true">${x.ic}</span>${x.v}</button>`).join("")}</div>`, lib = k => S.naves.filter(h => h.k === k && R.lista(S, h)).length;
      // Misiones activas agrupadas por tipo; delante, los tipos y las misiones que esperan una decisión
      const porTipo = f => Object.keys(R.MISIONES).map(k => { const l = S.mis.filter(x => x.k === k), n = l.filter(x => R.pendiente(S, x)).length; return { k, n, l: l.sort((a, b) => R.pendiente(S, b) - R.pendiente(S, a)) }; }).filter(g => g.l.length).sort((a, b) => (b.n > 0) - (a.n > 0))
        .map(g => `<section data-tipo="${g.k}"><h3 class="tipo">${R.MISIONES[g.k].ic} ${R.MISIONES[g.k].n} <small>${uno(g.l.length, "misión activa", "misiones activas")}${g.n ? ` · <b class="mal">${uno(g.n, "espera tu decisión", "esperan tu decisión")}</b>` : ""}</small></h3>${(n => n ? `<div class="ops">${btn("detenertipo", g.k, `⏹️ Detener ${TIPOS[g.k]}${n > 1 ? ` (${n})` : ""}`)}</div>` : "")(g.l.filter(x => x.au).length)}${g.l.map(f).join("")}</section>`).join("");
      const cabe = R.cupo(S), fuera = S.mis.length; return `<h2>Misiones <small>${fuera} de ${cabe}</small></h2>${cabe ? fuera >= cabe ? `<p class="mu">Tu puesto de mando no puede dirigir más misiones a la vez. Espera a que vuelva alguna o sube su nivel: cada uno suma ${R.CUPO}.</p>` : "" : `<div class="zona aviso"><h3>🏛️ El puesto de mando aún no puede enviar misiones</h3><p>Necesita nivel 2, y su nivel es la media de los otros cinco edificios. ${S.cajas ? `Abre tus contenedores: sus piezas lo subirán.` : "Consigue piezas para subirlo."}</p>${btn("ir", "piezas", S.cajas ? `Abrir contenedores (${F(S.cajas)})` : "Ver piezas", { p: 1 })}</div>`}<div class="ops">${btn("radar", "", `📡 Abrir el radar${S.rad.p.length ? ` · ${uno(S.rad.p.length, "punto activo", "puntos activos")}` : ""}`)}</div><h3>Cazas <small>${uno(lib("caza"), "libre", "libres")} · 10 a 20 min</small></h3>${lanza(false)}<h3>Naves especializadas <small>transporte, de 10 a 20 min; el resto, 1 hora</small></h3>${lanza(true)}<p class="mu">Libres: ${uno(lib("carguero"), "carguero", "cargueros")}, ${uno(lib("explorador"), "explorador", "exploradores")} y ${uno(lib("acorazado"), "acorazado", "acorazados")}. Partes de hallazgo: ${F(S.pi)} 🛸.</p>
${S.an.map((x, i) => `<div class="zona aviso"><h3>🔁 ${x.n ? `${x.n} ${TIPOS[x.k]}: automatización terminada` : `${R.MISIONES[x.k].n}${donde(x)}: automatización terminada`}</h3><p>${/^las? has/.test(x.why) ? x.why[0].toUpperCase() + x.why.slice(1) : "Se detuvo porque " + x.why}</p><p class="mu">${cuenta(x.a)}</p>${btn("visto", i, "Entendido")}</div>`).join("")}
${porTipo(x => tarjeta(x, enviada(x, ""))) || "<p>No hay misiones en curso. Elige una para preparar la flota.</p>"}`;
    },
    informes() {
      S.dn = 0; const fi = V.fi || "";
      const defensa = x => {
        const f = [`Rival: ${uno(x.N, "nave", "naves")}, nivel medio ${x.lv.toFixed(1).replace(".", ",")}`, x.sc ? `Escaneadas: ${x.sc} de ${x.N}` : "Sin escanear"];
        if (x.on) f.push("El escudo ha frenado el ataque: sin daños ni robos", ...(x.pl ? ["Plasma gastado: " + F(x.pl)] : []));
        else { if (x.sin) f.push(`Al escudo le faltaba plasma para frenar el ataque: costaba ${F(x.sin)}`); else if (x.ab) f.push("El escudo se abrió para que tu flota combatiera, y volvió a cerrarse"); f.push(`Naves enemigas destruidas: ${x.k} de ${x.N}`, `Escombros: +${F(x.gan)}`); if (!x.win) f.push(`Robado: ${F(x.esc)} escombros y ${F(x.ale)} aleaciones`); f.push("Naves averiadas: " + x.av); }
        return `<div class="zona mis"><h3>🪐 Defensa del planeta: ${x.nf ? x.nf + " flotas" : "flota"} ${x.ac ? "de acorazados " : ""}del ${sector(x.sn).toLowerCase().replace(/ (.)/, (_, c) => " " + c.toUpperCase())}</h3><div><b>${x.on ? x.nf ? "🛡️ Frenadas por el escudo" : "🛡️ Frenada por el escudo" : x.win ? "🏆 Victoria" : "💥 Derrota"}</b> <small>hace ${T(S.t - x.t)}${x.on ? "" : " · " + (x.ac ? uno(x.n, "acorazado defensor", "acorazados defensores") : uno(x.n, "caza defensor", "cazas defensores"))}</small></div><ul class="plano">${f.map(y => `<li>${y}</li>`).join("")}</ul>${rondas(x.log)}</div>`;
      };
      const rondas = log => log && log.length ? `<details><summary>Combate por rondas</summary><ol>${log.map(([a, b, c, d]) => `<li>Infliges ${F(a)} y recibes ${F(b)}. Quedan ${c} naves tuyas y ${d} rivales.</li>`).join("")}</ol></details>` : "";
      const mision = x => {
        const M = R.MISIONES[x.k], r = x.dec === "r" ? "🏳️ Retirada" : x.win ? (x.el ? `🛸 Nave de élite conseguida (${x.el}★)` : x.enc ? "🏆 Victoria" : "✅ Completada") : "💥 Derrota", f = [];
        if (x.enc) f.push(`Rival: ${uno(x.ne, "nave", "naves")}, nivel medio ${x.lv.toFixed(1).replace(".", ",")}`); else if (x.k === "exploracion") f.push("Sin flota rival");
        const g = botin(x.b); if (g) f.push("Botín: " + g); if (x.pz.length) { const z = x.pz.map((p, i) => [...p, x.tp && x.tp[i]]).sort(R.mejorAntes), nt = z.filter(p => p[3]).length; f.push(`Piezas (${z.length}): ` + z.slice(0, 5).map(([a, l, s, tp]) => `${R.PIEZAS[a]} N${l} ${s}★${tp ? " 🔝" : ""}`).join(", ") + (z.length > 5 ? "…" : "")); if (nt) f.push(`🔝 Entre tus 100 mejores de su tipo: ${F(nt)}`); } if (x.nv && x.nv.length) { Object.keys(R.NAVES).forEach(k => { const z = x.nv.filter(y => y[0] === k).sort((a, b) => b[1] - a[1] || b[2] - a[2]); if (z.length) f.push(`🚀 ${uno(z.length, R.NAVES[k].n.toLowerCase() + (x.k === "armada" ? " rescatado" : " abandonado"), R.NAVES[k].pl.toLowerCase() + (x.k === "armada" ? " rescatados" : " abandonados"))}: ` + z.slice(0, 3).map(y => `N${y[1]} ${y[2]}★`).join(", ") + (z.length > 3 ? "…" : "")); }); if (x.es) f.push(`⏳ A la bahía de espera: ${uno(x.es, "nave", "naves")}`); if (x.dg) f.push(`Bahía de espera llena: ${uno(x.dg, "nave convertida", "naves convertidas")} en escombros`); } if (x.pi) f.push(`Partes de hallazgo: +${x.pi}`); if (x.dev) f.push(`Partes devueltas: ${x.dev}`); if (x.fu) Object.keys(R.NAVES).forEach(k => { const z = x.fu.filter(y => y[0] === k).sort((a, b) => b[1] - a[1] || b[2] - a[2]); if (z.length) f.push(`⬆️ ${uno(z.length, R.NAVES[k].n.toLowerCase() + " mejorado", R.NAVES[k].pl.toLowerCase() + " mejorados")}: ` + z.slice(0, 3).map(y => `N${y[1]} ${y[2]}★`).join(", ") + (z.length > 3 ? "…" : "")); }); if (x.cont) f.push("Contenedor de " + R.NAVES[x.cont].n.toLowerCase());
        if (x.res) f.push("🛟 Cazas rescatados: " + x.res); if (x.esp) f.push("🛟 En espera de hueco: " + x.esp); const bh = "Bahía de " + (x.k === "hallazgo" ? "hallazgos" : "rescate") + " llena: "; if (x.su) f.push(bh + `${uno(x.su, "caza nuevo sustituye a otro más débil", "cazas nuevos sustituyen a otros más débiles")}, que ${x.su === 1 ? "se desmonta" : "se desmontan"} en piezas`); if (x.dc) f.push(bh + `${uno(x.dc, "caza nuevo desmontado", "cazas nuevos desmontados")} en piezas`); f.push((x.pt && x.pt.r ? "Naves con averías leves: " : "Naves averiadas: ") + x.av);
        return `<div class="zona mis"><h3>${M.ic} ${M.n}${donde(x)}</h3><div><b>${r}</b> <small>hace ${T(S.t - x.t)} · ${uno(x.n, "nave", "naves")}</small></div><ul class="plano">${f.map(y => `<li>${y}</li>`).join("")}</ul>${rondas(x.log)}</div>`;
      };
      const l = [...(fi === "d" ? [] : S.inf.filter(x => !fi || R.especial(x.k) === (fi === "e")).map(x => [x.t, mision, x])), ...(fi === "m" || fi === "e" ? [] : S.dfs.map(x => [x.t, defensa, x]))].sort((a, b) => b[0] - a[0]);
      return `<h2>Informes</h2><p class="mu">Tus últimas 30 misiones de cazas, las 30 últimas especiales y los últimos 30 ataques a tu planeta.</p><div class="ops juntos">${[["", "Todos"], ["m", "Misiones"], ["e", "Especiales"], ["d", "Defensa"]].map(([k, n]) => btn("filtro", k, n, { on: fi === k })).join("")}</div>${l.map(([, f, x]) => f(x)).join("") || `<p>Todavía no hay informes${fi ? " de este tipo" : ""}.</p>`}`;
    }
  };

  // Recursos con su límite: [nombre, cantidad, límite]
  const existencias = () => { const t = R.topes(S); return [["Escombros", S.esc, t.esc], ["Aleaciones", S.ale, t.ale], ["Plasma", S.plasma, t.plasma], ...R.MATERIAS.map((m, i) => [m.n, S.mat[i], t.mat[i]])]; };
  const almacen = () => existencias().map(([n, v, x]) => { const p = Math.min(100, v / x * 100), mal = v >= x && n !== "Plasma"; return `<div class="alm"><b>${n}</b><span><b ${mal ? 'class="mal"' : ""}>${F(v)}</b> / ${F(x)}${v >= x ? " (lleno)" : ""}</span><div class="nivel"><i ${mal ? 'class="lleno"' : ""} style="width:${p.toFixed(1)}%"></i></div></div>`; }).join("")
    + `<h3>Sin límite</h3>${[["Piezas", S.piezas.reduce((a, b) => a + b, 0)], ["Cajas de piezas", S.cajas], ["Partes de hallazgo 🛸", S.pi]].map(([n, v]) => `<div class="alm"><b>${n}</b><span><b>${F(v)}</b></span></div>`).join("")}`;
  function recursos() {
    const g = existencias(), h = g.map(([n, v, x]) => `<div><b ${v >= x && n !== "Plasma" ? 'class="mal"' : ""}>${F(v)}</b>${n}${v >= x ? " (lleno)" : ""}</div>`).join(""), r = $("#rec"), a = $("#almacen");
    if (recursos.h !== h) r.innerHTML = recursos.h = h; if (a) { const y = almacen(); if (almacen.h !== y) a.innerHTML = almacen.h = y; }
  }
  /* Da a la escena el horario de todos los vuelos de las misiones, se miren o no: la última nave se posa DESCARGA segundos antes de que acabe la cuenta atrás y la primera
     despega DESCARGA segundos después de empezar. Entre medias, descargan. Quien entra a mitad de un vuelo lo ve por donde vaya.
     Defender el planeta no tiene cuenta atrás de vuelo: tras una victoria, los defensores bajan enseguida, y las misiones que habían acudido salen juntas, como una sola flota, cuando
     han descargado; durante 4 segundos se reúnen las que se reanudan y las que se relanzan. def, d y junta van por tipo de ataque (OLAS); sueltos: vuelos que ya no dependen de una misión */
  const DESCARGA = 5, cieloAnt = { S: null, t: 0, mis: new Map(), d: {}, def: {}, junta: {}, sueltos: [], juntas: new Set(), id: 0 };
  // Naves de una misión que están en el cielo: [de la flota, cazas rescatados, cazas de élite], sin las averiadas al volver
  const vuelan = (m, sale, k) => { const r = [0, 0, 0], ids = new Set(m.ids); if (!sale) (m.lost || []).forEach(i => ids.delete(i)); S.naves.forEach(h => { if (ids.has(h.i) && (!k || h.k === k)) r[h.r || 0]++; }); return r; }, junto = l => l.reduce((a, x) => a.map((n, j) => n + x[j]), [0, 0, 0]), ultima = k => S.dfs.find(x => !!x.ac === (k === "ola2"));
  const vence = m => (m.k === "piratas" || m.k === "armada") && m.dec === "c" && !!m.win;   // las victorias que se celebran en el cielo, además de la defensa del planeta
  function vigilarCielo() {
    const c = cieloAnt, n = Date.now(), otra = c.S !== S, al = !otra && n - c.t < 5000, mis = new Map(S.mis.map(m => [m.i, m])), d = {}, def = {}, J = {}, hora = t => ultimo + (t - S.t) * 60000;
    if (otra) { c.sueltos = []; c.juntas.clear(); }
    const suelto = (k, q, v, t, gana) => { const f = { id: "x" + ++c.id, k, n: q, vuelve: v, t, gana }; c.sueltos.push(f); return f; }, baja = (k, q, gana) => suelto(k, q, true, n + Escena.tarda(k, q) * 1000, gana).t;
    OLAS.forEach(o => {
      d[o] = ultima(o); def[o] = new Set(S.mis.filter(m => m.def && olaDe(m) === o).map(m => m.i)); if (!al) return;
      const base = R.FLOTAS[o].k, gana = d[o] && d[o] !== c.d[o] && !d[o].on && d[o].win; let j = c.junta[o], pie = 0;
      if (gana) pie = baja(base, [d[o].n - d[o].av, 0, 0], true);
      else c.mis.forEach((m, i) => { if (!mis.has(i) && c.def[o].has(i)) pie = Math.max(pie, baja(m.k, c.van.get(i))); });   // volvían cuando llegó el ataque; tras una victoria ya bajan con los demás defensores
      if (c.def[o].size && !def[o].size) j = { fin: n + 4000, pie, mis: new Set(c.def[o]) };
      if (j) mis.forEach((m, i) => { if (!c.mis.has(i) && olaDe(m) === o && m.au) { j.mis.add(i); c.juntas.add(i); } });
      if (j && n >= j.fin) { const ms = [...j.mis].map(i => mis.get(i)).filter(Boolean), k = ms.length && ms.every(m => m.k === ms[0].k) ? ms[0].k : base; if (ms.length) suelto(k, junto(ms.map(m => vuelan(m))), false, Math.max(n, j.pie + 2000 * DESCARGA)); j = null; }
      J[o] = j;
    });
    const van = new Map(S.mis.map(m => [m.i, m.t2 ? vuelan(m) : null])), plan = [];
    S.mis.forEach(m => {
      if (m.def) return;
      if (m.k === "armada") { [["armada", "caza", ""], ["asedio", "acorazado", "a"]].forEach(([k, nave, z]) => { const a = vuelan(m, true, nave); if (!a.some(Boolean)) return; if (m.t2) plan.push({ id: "v" + z + m.i, mi: m.i, k, n: vuelan(m, false, nave), vuelve: true, gana: vence(m), t: hora(m.t2) - DESCARGA * 1000 }); plan.push({ id: "s" + z + m.i, mi: m.i, k, n: a, vuelve: false, t: hora(m.t0) + DESCARGA * 1000 }); }); return; }
      // Retirarse muy cerca de casa no deja tiempo para bajar antes: aterrizan lo antes posible
      if (m.t2) plan.push({ id: "v" + m.i + "-" + m.t2.toFixed(3), mi: m.i, k: m.k, n: van.get(m.i), vuelve: true, gana: vence(m), t: Math.max(hora(m.t2) - DESCARGA * 1000, m.dec === "r" ? hora(m.tv) + Escena.tarda(m.k, van.get(m.i)) * 1000 : 0) });
      if (!m.reg && !c.juntas.has(m.i)) plan.push({ id: "s" + m.i, mi: m.i, k: m.k, n: vuelan(m, true), vuelve: false, t: hora(m.t0) + DESCARGA * 1000 });
    });
    if (!otra) c.plan.forEach(f => { if (!mis.has(f.mi) && !c.enDef.has(f.mi) && (!f.vuelve || f.t > n)) c.sueltos.push(f); });   // la misión ya no está, pero el vuelo termina
    c.sueltos = c.sueltos.filter(f => n < f.t + (f.vuelve ? 0 : 600000));
    Escena.trafico(plan.concat(c.sueltos), otra);
    Object.assign(c, { S, t: n, mis, d, def, van, plan, enDef: new Set(OLAS.flatMap(o => [...def[o]])), junta: J });
  }
  // Flota enemiga a punto de llegar, para verla en el cielo. Al empezar la batalla, la escena termina sola
  function cerca() {
    if (V.tab !== "planeta") return null; const llegan = OLAS.filter(o => { const a = R.enemigo(S, o), x = a && !a.t2 ? (a.t1 - S.t) * 60 : 0; return x > 0 && x <= Escena.ASALTO; }).sort((x, y) => S[x].a.t1 - S[y].a.t1), o = llegan[0]; if (!o) return null;
    const a = S[o].a, faltan = (a.t1 - S.t) * 60, sale = R.escudoActivo(S) ? R.salida(S, o) : null, on = !sale && R.puedeFrenar(S, o), n = on ? 0 : sale ? sale.length : R.informeOla(S, o).n;
    return { id: o + a.t1, nave: R.FLOTAS[o].nave, faltan, N: a.en.length, n, modo: n ? "lucha" : on ? "frena" : "robo" };
  }
  const libresPorTipo = () => S.naves.reduce((a, h) => { if (R.lista(S, h)) { a[h.k] = (a[h.k] || 0) + 1; if (h.r) a["r" + h.r]++; if (h.k === "caza") a.cazas.push({ v: R.unidad(h)[0], b: h.r || 0, l: h.l }); } return a; }, { r1: 0, r2: 0, cazas: [] });   // cazas: velocidad, bahía y nivel de cada uno, para las carreras y las acrobacias
  function relojes() { Guia.ver(S, V); Escena.girar(); franja(); vigilarCielo(); Escena.asediar(cerca()); Escena.combatir(OLAS.filter(o => R.enBatalla(S, o)).join() || null); Escena.volar(libresPorTipo); Escena.obras({ fabrica: S.cont.some(c => c.rep), repara: S.naves.some(h => h.rep && !h.lis), alarma: OLAS.some(o => S[o].a) });
    document.querySelectorAll("[data-t1]").forEach(e => { e.style.width = Math.min(100, 100 * (S.t - e.dataset.t0) / (e.dataset.t1 - e.dataset.t0)) + "%"; });
    document.querySelectorAll("[data-q]").forEach(e => { e.textContent = "Quedan " + Ts(e.dataset.q - S.t); });
    document.querySelectorAll("[data-r]").forEach(e => { e.textContent = Ts(e.dataset.r - S.t); });
    document.querySelectorAll("[data-riesgo]").forEach(e => { e.textContent = String(Math.round(R.riesgoOla(S, e.dataset.riesgo) * 1000) / 10).replace(".", ",") + "%"; });
    const e = $("[data-esc]"); if (e) e.textContent = T(S.plasma / R.gastoEscudo(S) * 60);
  }
  // Aviso de ataque, visible en todas las pantallas
  // Marcha de la batalla: las rondas se van conociendo a lo largo de los 5 minutos
  const defiende = h => OLAS.some(k => { const b = R.enBatalla(S, k); return b && b.ids.includes(h.i); });
  function ronda(o) {
    const b = R.enBatalla(S, o); if (!b) return ""; const l = b.r.log, k = Math.min(l.length - 1, Math.floor((S.t - b.t1) / (b.t2 - b.t1) * l.length));
    return k < 1 ? "Las flotas toman contacto." : `Ronda ${k} de ${l.length}: quedan <b>${uno(l[k - 1][2], naveDe(o).n.toLowerCase() + " tuyo", naveDe(o).pl.toLowerCase() + " tuyos")}</b> y <b>${uno(l[k - 1][3], "nave rival", "naves rivales")}</b>.`;
  }
  function alerta() {
    const e = $("#alerta"), ws = OLAS.filter(o => R.enemigo(S, o)), cubre = o => R.escudoActivo(S) && (R.enBatalla(S, o) || R.puedeFrenar(S, o) || S[o].a.es && R.salida(S, o)), on = ws.every(cubre); e.hidden = !ws.length || V.tab === "planeta"; e.className = on ? "calma" : "";
    e.innerHTML = ws.map(o => `<div>${(() => { const w = R.enemigo(S, o), ac = o === "ola2" ? " de acorazados" : ""; return `<button class="al" data-a="veralerta" data-v="${o}">${w.t2 ? `⚔️ Batalla contra ${w.nf > 1 ? w.nf + " flotas" : "una flota"}${ac} de nivel ${w.sn}: <span data-r="${w.t2}"></span>` : !w.es ? `${cubre(o) ? "🛡️" : "🚨"} Ataque desde el ${sector(w.sn)}` : `${cubre(o) ? "🛡️" : "🚨"} ${w.nf > 1 ? w.nf + " flotas" : "Ataque"}${ac} de nivel ${w.sn} en <span data-r="${w.t1}"></span>`}</button>${w.es || w.t2 ? "" : `<button class="esc" data-a="escola" data-v="${o}">📡 Escanear: ${F(R.costeEscanear(w))}</button>`}`; })()}</div>`).join("");
  }
  let espera = 0, pintado = 0, visto = 0; const raton = matchMedia("(hover:hover) and (pointer:fine)");
  // Cambia el contenido de la pantalla. La escena del planeta se conserva y se retoca: si se creara de nuevo, la nieve, el humo y los fuegos artificiales empezarían de cero
  function poner(html) {
    const m = $("#main"), e = poner.S === S && m.querySelector(":scope>.escena"); poner.S = S; if (!e) { m.innerHTML = html; return; }
    const t = document.createElement("template"); t.innerHTML = html; const n = t.content.querySelector(".escena"); if (!n || !Escena.retocar(e.querySelector("svg"), n.querySelector("svg"))) { m.innerHTML = html; return; }
    const l = [...t.content.childNodes], i = l.indexOf(n); [...m.childNodes].forEach(x => { if (x !== e) x.remove(); }); e.before(...l.slice(0, i)); e.after(...l.slice(i + 1));
  }
  function pintar() {
    R.numerar(S);
    espera = 0; pintado = Date.now(); visto = S.t; const tiras = new Map([...document.querySelectorAll("main [data-tira]")].map(e => [e.dataset.tira, e.scrollLeft]));
    const f = document.activeElement, foco = f && f.id && f.tagName === "SELECT" ? (raton.matches ? "#" + f.id : "") :   // en un móvil, devolver el foco volvería a abrir el menú
       f && f.dataset && f.dataset.a ? `[data-a="${f.dataset.a}"][data-v="${f.dataset.v}"]` : "", ab = [...document.querySelectorAll("main details[open]")].map(d => d.dataset.d || "x");
    $("#rec").hidden = V.tab !== "planeta"; menu.recordar(); alerta(); recursos(); const sec = seccion(V.tab);
    poner((vuelta && V.tab !== "planeta" ? `<div class="regreso">${btn("regresar", "", "← Volver al paisaje")}</div>` : "") + (sec[3] ? `<div class="sub">${sec[3].map(([k, n]) => btn("ir", k, n, { on: V.tab === k })).join("")}</div>` : "") + P[V.tab]());
    $("#modo").textContent = modo === "online" ? "Online" : "Libre";
    document.querySelectorAll("main details").forEach(d => { if (ab.includes(d.dataset.d || "x") && !(V.tab === "informes")) d.open = true; });
    document.querySelectorAll("main [data-tira]").forEach(e => { e.scrollLeft = tiras.get(e.dataset.tira) || 0; });
    $("#nav").innerHTML = SEC.map(([k, i, n]) => `<button data-a="ir" data-v="${k}" ${sec[0] === k ? 'aria-current="page"' : ""}><span aria-hidden="true">${i}</span>${n}</button>`).join("");
    Radar.pintar(); relojes(); finTemporada(); if (foco && $(foco)) $(foco).focus({ preventScroll: true });
  }
  const dialogo = h => { const d = $("#dlg"); d.className = ""; d.innerHTML = `<span class="foco" tabindex="-1" autofocus></span>` + h;   // el foco no cae en ningún menú
    if (!d.open) d.showModal(); };

  const medallas = () => { try { return JSON.parse(localStorage.getItem("ff-planeta-medallas")) || []; } catch (e) { return []; } };
  function verCaza(h) {
    R.numerar(S);
    const v = R.datos(h), fijo = h.mis || h.rota;
    dialogo(`${imgN(h)}<h2 style="margin-top:0">${h.n}</h2><p>${v.map((x, t) => `${R.DATO[t].toLowerCase()} ${F(x)}${t > 2 ? "%" : ""}`).join(" · ")}</p>${h.p.map(([l, s], t) => `<div class="fila pot">${imgP(t, l)}<div style="text-align:left"><b>${R.PIEZAS[t]}</b><br><select data-caza="${h.i}" data-t="${t}" id="pz${t}" aria-label="Cambiar ${R.PIEZAS[t]}" ${fijo ? "disabled" : ""}><option value="">Nivel ${l}, ${s}★ · ${F(R.valor(t, l, s))}</option>${R.orden(S, t).slice(0, 30).map(x => `<option value="${x.l}-${x.s}">Nivel ${x.l}, ${x.s}★ · ${F(x.v)} (${x.n})</option>`).join("")}</select></div></div>`).join("")}${fijo ? `<p class="mu">No puedes cambiar piezas mientras está ${h.mis ? "en misión" : "averiado"}.</p>` : ""}<div class="ops" style="justify-content:center">${btn("cerrar", "", "Cerrar", { p: 1 })}${btn("desmontar", h.i, "Desmontar", { no: fijo })}</div>`);
  }
  const finTemporada = () => { if (S.online && S.t >= S.fin && !$("#dlg").open) { const i = R.liga(S.pmax); dialogo(`${imgL(i, 150)}<h2>Temporada cerrada</h2><p><b>${R.LIGAS[i][0]}</b><br>Poder máximo ${F(S.pmax)} · ${F(S.puntos)} puntos</p>${btn("temporada", "", "Recoger insignia y empezar otra", { p: 1 })}`); } };
  const A = {
    // Tocar el menú en el que ya estás baja hasta el final; otra vez, sube al principio
    regresar() { volver(); return 1; },
    ir(v) {
      if (vuelta) { if (v === "planeta") return A.regresar(); if (V.tab !== "planeta" && seccion(v) !== seccion(V.tab)) vuelta = null; }   // ir a otra sección es dejar el edificio por otro camino
      if (v === V.tab) { const m = hoja.scrollHeight - hoja.clientHeight; rodar({ top: hoja.scrollTop < m - 20 ? m : 0, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); return 1; }
      A.vaciar(); V.tab = v; pintar(); rodar(0, 0); return 1;
    },
    almacen() { almacen.h = almacen(); dialogo(`<h2>Recursos</h2><p class="mu">Si un almacén se llena, lo que no cabe se pierde.</p><div id="almacen">${almacen.h}</div><div class="ops pegado">${btn("cerrar", "", "Cerrar", { p: 1 })}</div>`); $("#dlg").className = "menu"; return 1; },
    // Pronóstico: hoy y los 6 días siguientes, en 4 tramos. El tiempo sale de la fecha y de la semilla del planeta (escena.js), así que siempre acierta
    pronostico() {
      const n = new Date(), LLUVIA = { suave: ["🌦️", "Suave", "lluvia suave"], fuerte: ["🌧️", "Fuerte", "lluvia fuerte"], tormenta: ["⛈️", "Tormenta", "tormenta"] }, NIEVE = { suave: ["🌨️", "Nieve suave", "nevada suave"], fuerte: ["❄️", "Nieve fuerte", "nevada fuerte"], tormenta: ["🌨️⚡", "Tormenta nevada", "tormenta de nieve"] },
        que = x => x.sol ? ["☀️💧", "Suave con sol", "lluvia suave con sol"] : (x.nieve ? NIEVE : LLUVIA)[x.tipo], dicho = x => que(x)[2] + (x.viento ? " con viento" : ""), dias = [0, 1, 2, 3, 4, 5, 6].map(i => new Date(n.getFullYear(), n.getMonth(), n.getDate() + i));
      const nom = (d, i) => i ? i > 1 ? d.toLocaleDateString("es-ES", { weekday: "short", day: "numeric" }).replace(",", "") : "Mañana" : "Hoy", min = n.getHours() * 60 + n.getMinutes(), w = Escena.clima(); let prox = "";
      const filas = dias.map((d, i) => `<tr><th>${nom(d, i)}</th>${[0, 1, 2, 3].map(k => {
        const L = Escena.lluviaDe(new Date(d.getFullYear(), d.getMonth(), d.getDate(), k * 6)), a = k * 360 + L.a, b = k * 360 + L.b, ido = !i && min >= (L.tipo ? b : k * 360 + 360), h = Math.round(a / 60) % 24;
        if (L.tipo && !prox && (i || min < a)) prox = `${i > 1 ? "el " + d.toLocaleDateString("es-ES", { weekday: "long", day: "numeric" }).replace(",", "") : nom(d, i).toLowerCase()}, hacia las ${h}:00 (${dicho(L)})`;
        return `<td class="${ido ? "ido" : ""}${L.tipo ? " moja" : ""}"><span aria-hidden="true">${L.tipo ? que(L)[0] + (L.viento ? "🍃" : "") : k % 3 ? "☀️" : "🌙"}</span><small>${L.tipo ? `${que(L)[1]}${L.viento ? " y viento" : ""}<br>≈ ${h} h` : "Seco"}</small></td>`; }).join("")}</tr>`).join("");
      dialogo(`<h2>Pronóstico del tiempo</h2><p><b>Ahora:</b> ${w.agua ? dicho(w) : w.sol ? "soleado, con lluvia suave cerca" : w.cubre ? min % 360 < Escena.lluviaDe(n).a ? "se está nublando" : "se está despejando" : "tiempo seco"}. <b>Lo próximo:</b> ${prox || "nada en 7 días"}.</p><table class="tpo"><thead><tr><th></th><th>0-6 h</th><th>6-12 h</th><th>12-18 h</th><th>18-24 h</th></tr></thead><tbody>${filas}</tbody></table><div class="ops pegado">${btn("cerrar", "", "Cerrar", { p: 1 })}</div>`); $("#dlg").className = "menu"; return 1;
    },
    observar() { mirar(true); return 1; },
    edificio(k) { if (k === "escudo") return A.conmutar(); if (k === "mando") return A.radar(""); A.ir({ planta: "planta", astillero: "flota", taller: "taller", observatorio: "obs", pista: "visitantes" }[k]); return 1; },
    // Radar del Mando. o: ataque que se quiere ver
    radar(o) { radio.y = hoja.scrollTop; Radar.abrir(radio); franja(); if (o) Radar.elegir({ k: "flota", v: ["e" + o] }); relojes(); return 1; },
    rsalir() { if (Radar.atras()) { dejarRadar(); volver(); } return 1; },
    rsector(n) { Radar.elegir({ k: "sector", v: +n }); relojes(); return 1; }, rplaneta() { Radar.elegir({ k: "planeta" }); return 1; }, rflota(id) { Radar.tocar(id); relojes(); return 1; }, rcerrar() { Radar.elegir(null); return 1; },
    rescaner() { Radar.elegir({ k: "escaner" }); relojes(); return 1; },
    rescanear(k) { const l = R.escanearRadar(S, k); if (!l) return; avisar(`📡 Escaneo terminado: ${uno(l.length, "punto nuevo", "puntos nuevos")} en el radar.`); Radar.elegir(null); },
    rpreparar(i) { const p = S.rad.p.find(x => x.i === +i); if (!p) return; Radar.cerrar(); franja(); V.tab = "exp"; V.ver = 0; V.L = { k: p.k, sn: 0, pt: p.i, fl: [], r: 1 }; pintar(); rodar(0, 0); return 1; },
    rvisitar(i) { if (!R.visitar(S, +i)) return; avisar("Flotilla en camino."); Radar.elegir(null); },
    renviar(k) { const sn = Radar.sector(); Radar.cerrar(); franja(); V.tab = "exp"; V.ver = 0; V.L = { k, sn, fl: [], carg: cargaUtil(), r: 1 }; pintar(); rodar(0, 0); return 1; },
    bautizo() { dialogo(`<h2 style="margin-top:0">Nombre del planeta</h2><div class="nomf"><input id="pln" maxlength="20" value="${limpio(S.pn || "")}" placeholder="Hasta 20 letras" aria-label="Nombre del planeta" autocomplete="off">${btn("bautizar", "", "Guardar", { p: 1 })}</div><div class="ops" style="justify-content:center">${btn("cerrar", "", "Cancelar")}</div>`); return 1; },
    bautizar() { S.pn = $("#pln").value.replace(/\s+/g, " ").trim().slice(0, 20); $("#dlg").close(); },
    escola(o) { const a = S[o].a; if (!a) return; if (R.escanearOla(S, o)) avisar(`📡 Ataque escaneado: ${uno(a.en.length, "nave", "naves")}. ${Radar.abierto() || V.tab === "planeta" ? "" : "Toca la alerta para ver el informe."}`); else if (!a.t2) avisar(`Necesitas ${F(R.costeEscanear(a))} de plasma para escanear este ataque.`); },
    veralerta() { return A.ir("planeta"); },
    filtro(k) { V.fi = k; },
    // Batalla en directo (batalla.js). Como en el modo observador, el resto de la página se retira
    visualizar(o) {
      const b = R.enBatalla(S, o); if (!b) return; Radar.cerrar();
      visor.y = hoja.scrollTop; document.body.classList.add("luchar"); rodar(0, 0); velar();
      Batalla.abrir({ nave: R.FLOTAS[o].nave, n: b.ids.length, N: b.en.length, log: b.r.log, estado: () => { const a = S.t + (Date.now() - ultimo) / 60000; return R.enBatalla(S, o) === b ? { f: (a - b.t1) / (b.t2 - b.t1), queda: Ts(Math.max(0, b.t2 - a)) } : { fin: 1, win: b.r.win }; } });
      franja(); $("#lucha-salir").focus({ preventScroll: true }); return 1;
    },
    escudo() { R.escudo(S, !S.escudoOn); },
    // El edificio del escudo es un interruptor, también en el modo observador: no lleva a ningún menú. Mismas reglas que su botón
    conmutar() {
      const on = S.escudoOn, lucha = OLAS.some(o => R.enBatalla(S, o)), no = on ? "" : R.puedeEscudo(S), viene = OLAS.filter(o => R.enemigo(S, o) && !R.enBatalla(S, o));
      if (lucha || no) { anunciar(lucha ? "⚔️ El escudo no se puede tocar hasta que termine la batalla" : no === "Sin plasma" ? "🔋 Sin plasma no se puede encender el escudo" : "🔒 Atacaste a otro jugador: el escudo está bloqueado"); return 1; }
      A.escudo(); pintar(); const para = viene.every(o => R.salida(S, o) || R.puedeFrenar(S, o));
      anunciar(S.escudoOn ? viene.length && !para ? "🛡️ Escudo encendido, pero falta plasma para frenar el ataque" : "🛡️ Escudo encendido" : viene.length ? "⚠️ Escudo apagado, y viene un ataque" : "Escudo apagado"); return 1;
    },
    solo() { S.solo = S.solo === false; },
    tipo(k) { V.k = k; }, crear(v) { const [g, n] = v.split("-").map(Number), c = R.crear(S, V.k, g, n); if (c) avisar(`🏭 ${uno(c, "nave encargada", "naves encargadas")} a la planta.`); },
    // v: una nave; sin v, todas las montadas (terminar) o todas las que faltan por montar (acelerar)
    acelerar(v) { return A.terminar(v, R.porMontar(S)); },
    terminar(v, l = R.montadas(S)) {
      const hs = R.entregar(S, v ? S.cont.filter(c => c.i === +v) : l).sort((a, b) => b.l - a.l || b.s - a.s); if (!hs.length) return;
      dialogo(`${hs.length === 1 ? grande(hs[0]) : ""}<h2 style="margin-top:0">${hs.length === 1 ? `${R.NAVES[hs[0].k].n} de nivel ${hs[0].l}` : hs.length + " naves para tu flota"}</h2>${hs.length === 1 ? `<p>${est(hs[0].s)}</p>` : `${hs.length > 10 ? "<p>Estas son las 10 mejores.</p>" : ""}<div class="naves">${hs.slice(0, 10).map(h => `<div class="nv">${imgN(h)}${R.NAVES[h.k].n}<br>Nivel ${h.l}<br>${est(h.s)}</div>`).join("")}</div>`}<div class="ops" style="justify-content:center">${btn("cerrar", "", "Hecho", { p: 1 })}</div>`);
    },
    bahia(k) { V.bah = k; },
    fusespera() { const n = R.fusionarEspera(S).reduce((a, x) => a + x.n, 0); avisar(n ? `Fusiones con tu flota: ${F(n)}.` : "Ninguna de las que esperan coincide con tus naves libres."); },
    reforzar() { const r = R.reforzar(S), t = [r.fu && uno(r.fu, "nave mejorada", "naves mejoradas"), r.en && uno(r.en, "incorporada", "incorporadas"), r.ca && uno(r.ca, "cambiada por otra mejor", "cambiadas por otras mejores")].filter(Boolean).join(", "); avisar(t ? `Flota reforzada: ${t}.` : "Tus naves libres no pueden mejorar con las que esperan."); },
    montar(n) { avisar(`Cazas ensamblados: ${R.montar(S, +n)}.`); },
    mejorflota() { const a = R.poder(S); R.mejorFlota(S); const b = R.poder(S); avisar(b > a ? `Poder de flota: de ${F(a)} a ${F(b)}.` : "Ya tenías la mejor flota posible."); },
    desmontartodos() { const n = R.principales(S).filter(h => R.tieneNave(h)).length; dialogo(`<h2 style="margin-top:0">¿Desmontar ${uno(n, "caza", "cazas")}?</h2><p>Sus piezas volverán a Piezas. Los que están en misión, averiados o en las bahías no se tocan.</p><div class="ops" style="justify-content:center">${btn("desmontarsi", "", "Desmontar", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>`); },
    desbahias() { const n = S.naves.filter(h => h.r && R.tieneNave(h)).length; dialogo(`<h2 style="margin-top:0">¿Desmontar las bahías?</h2><p>${uno(n, "nave rescatada o de élite pasará", "naves rescatadas y de élite pasarán")} a ser piezas.</p><div class="ops" style="justify-content:center">${btn("desbahiassi", "", "Desmontar", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>`); },
    desbahiassi() { $("#dlg").close(); avisar(`Naves desmontadas: ${R.desmontarBahias(S)}. Sus piezas están en Piezas.`); },
    incorporar(i) { avisar(R.incorporar(S, +i) ? "Nave incorporada a la flota principal." : "Tu flota principal está llena: desmonta una nave para hacer sitio."); },
    montarcon() { const h = R.montarCon(S, V.mt.map(x => x.split("-").map(Number))); V.mt = ["", "", "", "", ""]; if (h) avisar(`${h.n} montado.`); },
    mtmejor() { V.mt = R.PIEZAS.map((_, t) => { const x = R.orden(S, t)[0]; return x ? x.l + "-" + x.s : ""; }); },
    nombres() { const hs = R.principales(S); dialogo(`<h2 style="margin-top:0">Nombres por posición</h2><p class="mu">Cada nombre se aplica a la nave que ocupe ese puesto. Si lo dejas vacío, llevará su número: Caza 1 es siempre la más fuerte.</p><div class="nombres">${Array.from({ length: 100 }, (_, i) => `<label>${i + 1}<input maxlength="24" data-nom="${i}" value="${S.sn[i] || ""}" placeholder="${hs[i] ? hs[i].prop || "Caza " + (i + 1) : "Sin nave"}"></label>`).join("")}</div><div class="ops pegado">${btn("nombresno", "", "Borrar todos")}${btn("cerrar", "", "Cerrar", { p: 1 })}</div>`); },
    nombresno() { S.sn = []; $("#dlg").close(); avisar("Nombres por posición borrados."); },
    desmontarsi() { $("#dlg").close(); const l = R.principales(S).filter(h => R.desmontar(S, h.i)).length; avisar(`Cazas desmontados: ${l}. Sus piezas están en Piezas.`); },
    abrirp(n) { const a = R.abrirCajas(S, +n).sort(R.mejorAntes); if (!a.length) return; const tp = R.punteras(S, a), nt = tp.filter(x => x).length; dialogo(`<h2 style="margin-top:0">${a.length === 1 ? "Pieza obtenida" : F(a.length) + " piezas obtenidas"}</h2>${a.length > 10 ? "<p>Estas son las 10 mejores.</p>" : ""}${nt ? `<p class="mu">🔝 ${nt === 1 ? "Una entra" : F(nt) + " entran"} entre tus 100 mejores de su tipo.</p>` : ""}<div class="naves">${a.slice(0, 10).map(([t, l, s], i) => `<div class="nv">${tp[i] ? `<span class="top" role="img" aria-label="Entre tus 100 mejores">🔝</span>` : ""}${imgP(t, l)}${R.PIEZAS[t]}<br>Nivel ${l}<br>${est(s)}</div>`).join("")}</div><div class="ops" style="justify-content:center">${btn("cerrar", "", "Guardar", { p: 1 })}${btn("abrirp", 10, "Abrir 10 más", { no: S.cajas < 10 })}</div>`); },
    comprar(n) { avisar(`Contenedores comprados: ${R.comprarCajas(S, +n)}.`); },
    tpieza(t) { V.pt = +t; V.cr = []; V.crl = 0; },
    crisol(v) { const [l, s] = v.split("-").map(Number); if (V.crl !== l || V.cr.length >= R.cuantas(l)) { V.crl = l; V.cr = []; } V.cr.push(s); },
    vaciar() { V.cr = []; V.crl = 0; },
    fusionp() { const e = S.esc, s = R.fusionarPiezas(S, V.pt, V.crl, V.cr); if (s) avisar(`${R.PIEZAS[V.pt]} de nivel ${V.crl + 1} con ${s}★. Escombros: +${F(S.esc - e)}.`); A.vaciar(); },
    fmez() { V.fmez = !V.fmez; },
    fest(s) { s = +s; V.fest = V.fest.includes(s) ? V.fest.filter(x => x !== s) : V.fest.concat(s).sort(); },
    afcel(k) { V.af = V.af.includes(k) ? V.af.filter(x => x !== k) : V.af.concat(k); },
    grupo(ks) { const todo = ks.every(k => V.af.includes(k)); V.af = todo ? V.af.filter(k => !ks.includes(k)) : [...new Set(V.af.concat(ks))]; },
    affila(l) { A.grupo([0, 1, 2, 3, 4].map(t => t + "-" + l)); }, afcol(t) { A.grupo(Array.from({ length: 14 }, (_, i) => t + "-" + (i + 1))); },
    aftodo() { A.grupo(Array.from({ length: 70 }, (_, i) => i % 5 + "-" + (Math.floor(i / 5) + 1))); },
    fauto() { const e = S.esc, n = R.fusionMarcada(S, V.af, V.fest, V.fmez); A.vaciar(); avisar(n ? `Fusiones: ${F(n)}. Escombros: +${F(S.esc - e)}.` : "No hay fusiones posibles con lo marcado."); },
    desmontar(i) { R.desmontar(S, +i); $("#dlg").close(); avisar("Caza desmontado. Sus piezas están en Piezas."); },
    atacar(i) { const r = R.atacar(S, +i); if (r) avisar(`${r.gana ? "Victoria" : "Derrota"}. Puntos: ${r.pts < 0 ? "" : "+"}${F(r.pts)}. ${r.esc ? `Botín: ${F(r.esc)} escombros y ${F(r.ale)} aleaciones. ` : ""}Naves averiadas: ${r.av}. Escudo bloqueado 4 h.`); },
    modo() { dialogo(modo === "online" ? `<h2 style="margin-top:0">¿Volver al modo libre?</h2><p>Tu temporada sigue en marcha y podrás retomarla.</p><div class="ops" style="justify-content:center">${btn("cambiar", "libre", "Volver", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>` : `${imgL(1, 120)}<h2>Modo online</h2><p>Es una partida aparte de 30 días de juego. Empiezas de cero y tu partida libre no se toca. Por ahora los rivales son simulados.</p><div class="ops" style="justify-content:center">${btn("cambiar", "online", "Entrar", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>`); },
    cambiar(m) { guardar(); $("#dlg").close(); cargar(m); },
    temporada() { const m = medallas(); m.unshift({ P: S.pmax, pts: S.puntos, f: Date.now() }); try { localStorage.setItem("ff-planeta-medallas", JSON.stringify(m)); } catch (e) { /* sin almacenamiento */ } const cl = S.cl; S = R.nuevo(true); S.cl = cl; V = { ...vista0(), tab: "medallas" }; $("#dlg").close(); },
    simple() { V.simple = !V.simple; V.xo = 0; },
    renombrar(i) { const h = S.naves.find(x => x.i === +i); if (h) dialogo(`<h2 style="margin-top:0">Renombrar nave</h2><p class="mu">Conservará este nombre aunque cambie de puesto. Déjalo vacío para que lleve su número.</p><input id="nombre" maxlength="24" value="${h.prop || ""}" placeholder="${h.n}" aria-label="Nombre de la nave"><div class="ops" style="justify-content:center">${btn("nombrar", h.i, "Guardar", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>`); },
    nombrar(i) { if (R.renombrar(S, +i, $("#nombre").value)) $("#dlg").close(); },
    piezasde(i) { const h = S.naves.find(x => x.i === +i); if (h) verCaza(h); },
    restablecer() { R.restablecer(S); },
    escanear(i) { const p = R.tanda(S).b[+i]; if (p) dialogo(`<h2 style="margin-top:0">¿Escanear este planeta?</h2><p>Se revelarán su aspecto y sus estrellas. Los otros nueve se perderán.</p><div class="ops" style="justify-content:center">${btn("revelar", i, "Escanear", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>`); },
    revelar(i) { const c = R.escanear(S, +i); V.inv = false; if (c) dialogo(`<img class="mundo" src="img/mundo-${c.d}.webp" alt="" width="220" height="220"><h2>${R.MUNDOS[c.d]}</h2><p style="font-size:26px">${est(c.s)}</p><p>+${5 * c.s}% de escombros durante 12 horas y una flota de ${c.fl.length} naves.</p>${btn("cerrar", "", "Continuar", { p: 1 })}`); },
    transferir() { avisar(`${F(R.transferir(S))} piezas transferidas. Están en Piezas.`); V.inv = false; }, inv() { V.inv = !V.inv; },
    ver(i) { const h = S.naves.find(x => x.i === +i); if (!h) return; if (!V.simple) { V.xo = V.xo === h.i ? 0 : h.i; return; } if (h.p) return verCaza(h); dialogo(`${grande(h)}<h2 style="margin-top:0">${R.NAVES[h.k].n} de nivel ${h.l}</h2><p>${est(h.s)}</p><ul class="plano">${fichaDatos(h).map(([i, n, v]) => `<li>${i} ${n}: <b>${v.replace(/ (en .*|de carga)$/, "")}</b></li>`).join("")}</ul>${h.k === "carguero" ? `<p class="mu">Trae plasma o aleaciones. Cuanto más rápido, antes vuelve.</p>` : ""}<div class="ops" style="justify-content:center">${btn("cerrar", "", "Cerrar", { p: 1 })}${btn("desguazar", h.i, `Desguazar por ${F(R.precioDesguace(h))} escombros`, { no: h.mis || h.rep })}</div>`); },
    acoger(i) { const h = S.hue.l.find(x => x.i === +i), n = R.cuantasEsperan(S); if (h && R.acoger(S, +i)) avisar(`${R.NAVES[h.k].n} ${R.cuantasEsperan(S) !== n ? "en la bahía de espera" : "incorporado a tu flota"}.`); },
    despiezar(i) { const h = S.hue.l.find(x => x.i === +i); if (h && R.despiezar(S, +i)) avisar(h.p ? "Caza despiezado. Sus piezas están en Piezas." : `${R.NAVES[h.k].n} despiezado: ${F(R.precioDesguace(h))} escombros.`); },
    acogertodos() { const l = S.hue.l.slice().sort((a, b) => b.l - a.l || b.s - a.s), n = l.filter(h => R.acoger(S, h.i)).length; avisar(`Naves incorporadas: ${n}.${n < l.length ? ` Sin sitio en su bahía: ${l.length - n}.` : ""}`); },
    despiezartodos() { const n = S.hue.l.length; dialogo(`<h2 style="margin-top:0">¿Despiezar ${uno(n, "nave", "naves")}?</h2><p>Los cazas dejarán sus piezas y las demás naves, escombros.</p><div class="ops" style="justify-content:center">${btn("despiezartodossi", "", "Despiezar", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>`); return 1; },
    despiezartodossi() { $("#dlg").close(); avisar(`Naves despiezadas: ${S.hue.l.slice().filter(h => R.despiezar(S, h.i)).length}.`); },
    desguazar(i) { R.desguazar(S, +i); $("#dlg").close(); }, cerrar() { $("#dlg").close(); },
    reincorporar() { const n = R.reincorporarTodas(S); avisar(`${uno(n, "nave ha vuelto", "naves han vuelto")} a la flota.`); },
    yatodas() { avisar(`Naves reparadas al instante: ${R.repararYaTodas(S)}.`); }, ya(i) { R.repararYa(S, +i); },
    fusionar(v) { const h = R.fusionar(S, V.bah, ...v.split("-").map(Number)); if (h) avisar(`${R.NAVES[h.k].n} de nivel ${h.l} con ${h.s}★ añadido a la flota.`); }, fustodo() { avisar(`Fusiones hechas: ${R.fusionarTodo(S, V.bah)}.`); },
    preparar(k) { V.L = { k, sn: V.ult[k] || (k === "transporte" ? R.mejorSector(S) : 1), fl: [], carg: cargaUtil() }; pintar(); rodar(0, 0); return 1; },
    salir() { const L = V.L; V.L = null; if (!L || !L.r) return; pintar(); A.radar(""); if (L.pt) { Radar.elegir({ k: "flota", v: ["p" + L.pt] }); relojes(); return 1; } return A.rsector(L.sn); }, carga(k) { V.L.carg = V.carg = k; },
    mejores() { V.L.fl = R.mejores(S, V.L.k, V.L.sn).slice(0, V.L.k === "convoy" ? 1 : 20); }, pdebil() { V.L.fl = R.masDebil(S, V.L.k); }, flotilla(k) { V.L.fl = R.flotilla(S, V.L.k, V.L.sn, V.L.fl, k || undefined); }, deshacer() { V.L.fl = []; },
    quitar(v) { const [a, i] = v.split("-").map(Number); V.L.fl[a].s = V.L.fl[a].s.filter(x => x !== i); },
    poner(i) { const fl = V.L.fl, k = nombreDe(+i).k, u = fl.filter(f => nombreDe(f.s[0]).k === k).pop(); if (u && u.s.length < 10) u.s.push(+i); else fl.push({ s: [+i], f: 0 }); },
    lanzar(v) { const L = V.L; if (L.pt) { if (!R.visitar(S, L.pt, L.fl)) return; V.L = null; pintar(); rodar(0, 0); A.radar(""); avisar("Misión en camino."); return 1; } if (!R.lanzar(S, L.k, L.sn, L.fl, { carg: L.carg, au: v ? { c: 0 } : 0 })) return; V.ult[L.k] = L.sn; V.L = null; pintar(); rodar(0, 0); if (L.r) A.radar(""); avisar(v ? "Misión en camino. Se repetirá sola." : "Misión en camino."); return 1; },
    informe(i) { if (Radar.abierto()) { Radar.cerrar(); franja(); V.tab = "exp"; V.L = null; } V.ver = +i; pintar(); rodar(0, 0); return 1; }, cerrarinforme() { V.ver = 0; },
    combatir(i) { if (R.combatir(S, +i)) avisar("Combate en marcha. El resultado llegará con la flota."); V.ver = 0; pintar(); rodar(0, 0); return 1; },
    retirarse(i) { if (R.retirarse(S, +i)) avisar("Tu flota regresa sin combatir."); V.ver = 0; pintar(); rodar(0, 0); return 1; },
    detenertipo(k) {
      const n = S.mis.filter(m => m.k === k && m.au).length; if (n < 2) { R.detenerTipo(S, k); return; }
      dialogo(`<h2 style="margin-top:0">¿Detener ${n} ${TIPOS[k]}?</h2><p>Dejarán de repetirse. Las misiones en curso terminan con normalidad y traen su botín.</p><div class="ops" style="justify-content:center">${btn("detenersi", k, "Detener", { p: 1 })}${btn("cerrar", "", "Cancelar")}</div>`); return 1;
    },
    detenersi(k) { const n = R.detenerTipo(S, k); $("#dlg").close(); avisar(`Automatización detenida en ${n} ${n === 1 ? "misión" : "misiones"}.`); },
    guiacalla() { Guia.callar(S, 1); avisar("Avisos silenciados. Puedes leerlos o reactivarlos en ❓."); }, guiavisos(v) { Guia.callar(S, +v); $("#dlg").close(); avisar(+v ? "Avisos silenciados." : "Avisos activados: saldrán según lo que te vaya pasando."); },
    guiasi(k) { if (k) { Guia.leido(S, k); return; } const fin = S.tut === Guia.PASOS.length; Guia.seguir(S); if (fin) avisar("Tutorial terminado. Puedes repetirlo en ❓."); }, guiano() { Guia.dejar(S); avisar("Puedes ver el tutorial cuando quieras en ❓."); }, tutorial() { Guia.repasar(S); $("#dlg").close(); },
    detener(i) { R.detener(S, +i); }, visto(i) { S.an.splice(+i, 1); }
  };
  // Botones de la cabecera (menu.js)
  const menu = Menu({ hace: t => T(S.t - t),
    S: () => S, V: () => V, modo: () => modo, btn, F, imgL, dialogo, avisar, guardar, medallas,
    pantalla: () => V.tab === "exp" && V.ver ? "informe" : V.tab === "exp" && V.L ? "preparar" : V.tab,
    reemplazar(s, t) { S = s; V = { ...vista0(), ult: V.ult, lx: V.lx, l0: V.l0 }; pasar(Math.max(0, Date.now() - t) / 1000); ultimo = Date.now(); enHora(); pintar(); guardar(); rodar(0, 0); }
  });
  Object.assign(A, menu.acciones);
  /* Modo observador: el paisaje a pantalla completa, sin menús, rótulos ni avisos. Se entra y se sale con dos toques seguidos; también se sale con Escape. Tocar un edificio lo abre. Donde el navegador
     no permite la pantalla completa (iPhone), el paisaje ocupa igualmente toda la ventana. El resto de la página se retira: si quedara detrás
     con desplazamiento, al girar el iPhone los toques no coincidirían con lo que se ve. La pantalla no se apaga mientras se observa. */
  let vela = null;
  /* Deslizar la escena en el modo observador, con el dedo, el ratón, la rueda o las flechas. Al soltar sigue un poco por inercia. Tras deslizar, el toque no cuenta */
  const dedo = { id: null, x: 0, y: 0, vx: 0, vy: 0, t: 0, mueve: false, fin: 0 };
  const inercia = () => { let t = performance.now(); const id = ++inercia.n, paso = n => { if (id !== inercia.n || !mirando()) return; const dt = Math.min(50, n - t), k = Math.exp(-dt / 280); t = n; const [a, b] = Escena.deslizar(dedo.vx * dt, dedo.vy * dt); dedo.vx *= k; dedo.vy *= k; if (Math.hypot(dedo.vx, dedo.vy) > 0.02 && (Math.abs(a) > 0.05 || Math.abs(b) > 0.05)) requestAnimationFrame(paso); }; requestAnimationFrame(paso); };
  inercia.n = 0;
  function escucharDedo() {
    const fuera = e => !mirando() || $("#dlg").open;   // la escena está inerte: los toques llegan a la página
    document.addEventListener("pointerdown", e => { if (fuera(e) || dedo.id !== null || e.button) return; inercia.n++; Object.assign(dedo, { id: e.pointerId, x: e.clientX, y: e.clientY, vx: 0, vy: 0, t: performance.now(), mueve: false }); });
    document.addEventListener("pointermove", e => {
      if (e.pointerId !== dedo.id) return; if (!mirando()) { dedo.id = null; return; } const dx = e.clientX - dedo.x, dy = e.clientY - dedo.y, n = performance.now(), dt = Math.max(1, n - dedo.t);
      if (!dedo.mueve) { if (Math.hypot(dx, dy) < 8) return; dedo.mueve = true; if (!V.desl) { V.desl = 1; guardar(); guiar(); } }   // menos de 8 píxeles es un toque
      const k = Math.min(1, dt / 40); dedo.vx += (dx / dt - dedo.vx) * k; dedo.vy += (dy / dt - dedo.vy) * k; Object.assign(dedo, { x: e.clientX, y: e.clientY, t: n }); Escena.deslizar(dx, dy);
    });
    const suelta = e => { if (e.pointerId !== dedo.id) return; dedo.id = null; if (!dedo.mueve) return; dedo.fin = Date.now(); if (e.type === "pointerup" && performance.now() - dedo.t < 80 && !matchMedia("(prefers-reduced-motion:reduce)").matches) inercia(); };
    document.addEventListener("pointerup", suelta); document.addEventListener("pointercancel", suelta);
    document.addEventListener("click", e => { if (mirando() && Date.now() - dedo.fin < 350 && !e.target.closest("dialog")) { e.stopPropagation(); e.preventDefault(); } }, true);
    document.addEventListener("wheel", e => { if (!fuera(e)) Escena.deslizar(-e.deltaX, -e.deltaY); }, { passive: true });
    document.addEventListener("keydown", e => { const d = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (d && mirando() && !$("#dlg").open) { Escena.deslizar(...d); e.preventDefault(); } });
  }
  // Avisos para quien entra por primera vez, uno detrás de otro: que se puede deslizar, que los edificios se usan y cómo se sale. Cada uno sale hasta que se hace lo que dice
  function guiar(desde = 0) {
    const [w, h] = Escena.margen(), b = $("#desliza"), l = [!V.desl && Math.max(w, h) >= 40 && (w > h ? "↔ Desliza para ver las plataformas" : "↕ Desliza para ver el cielo"), !V.usa && "👆 Toca un edificio para entrar en él", !V.sal && "👆 Pulsa dos veces para salir del modo observador"], i = l.findIndex((x, j) => j >= desde && x); clearTimeout(guiar.t);
    if (i < 0) { b.classList.remove("on"); return; } b.textContent = l[i]; b.classList.add("on"); guiar.t = setTimeout(() => guiar(i + 1), 5000);
  }
  // Un aviso corto. En el modo observador, donde no hay avisos, sale en el rótulo de abajo
  function anunciar(t) { if (!mirando()) return avisar(t); const b = $("#desliza"); clearTimeout(guiar.t); b.textContent = t; b.classList.add("on"); guiar.t = setTimeout(() => b.classList.remove("on"), 3000); }
  /* Toques en el paisaje, tanto en la pestaña Planeta como en el modo observador: uno en un edificio lo abre y dos seguidos, en cualquier parte, entran en el modo observador o salen de él.
     Por eso un edificio espera un momento, iluminado, por si llega el segundo toque. vuelta: se ha entrado en un edificio desde el modo observador; al salir se regresa a él, mirando al mismo sitio */
  const toques = { t: 0, id: 0 }; let vuelta = null;
  function tocar(k) {
    const n = Date.now(), dos = n - toques.t < 450, si = mirando(); clearTimeout(toques.id); document.querySelectorAll(".escena .tocado").forEach(e => e.classList.remove("tocado")); toques.t = dos ? 0 : n;
    if (dos) { if (si && !V.sal) { V.sal = 1; guardar(); } mirar(!si); return; }
    if (!k) { if (si && !V.sal) guiar(2); return; }
    const g = document.querySelector(`.escena [data-a="edificio"][data-v="${k}"]`); if (g) g.classList.add("tocado");
    toques.id = setTimeout(() => { toques.t = 0; if (g) g.classList.remove("tocado"); if (V.tab !== "planeta" || mirando() !== si || $("#dlg").open || Batalla.abierta() || Radar.abierto()) return; entrar(k); }, 320);
  }
  function entrar(k) {
    if (k === "escudo") { V.usa = 1; A.conmutar(); guardar(); return; }   // se queda donde está
    const v = mirando() && { p: Escena.mirada(), y: mirar.y }; if (v) { V.usa = 1; mirar(false); } vuelta = v || null; A.edificio(k); guardar();
  }
  function volver() {
    const v = vuelta; if (!v) return false; vuelta = null; if (V.tab !== "planeta") { A.vaciar(); V.tab = "planeta"; pintar(); } rodar(0, v.y); mirar(true); Escena.mirada(v.p); Escena.deslizar(0, 0); guardar(); return true;
  }
  /* Dos toques seguidos donde no haya nada que pulsar salen de donde se esté: cierran la ventana abierta o van un paso atrás, como «Volver» o «Salir». Se mira el dedo y no el clic, que Safari no da fuera de los botones, y cuándo tocó, no cuándo se atiende.
     Justo después de pulsar un botón no cuentan (al usarlo varias veces seguidas puede moverse de sitio), y una ventana con texto a medio escribir no se cierra */
  const pausa = { t: 0, x: 0, y: 0, baja: 0, id: 0, boton: 0, calla: 0 };
  function atras() {
    const d = $("#dlg"), hacer = (a, v = "") => { if (!A[a](v)) pintar(); guardar(); };
    if (d.open) { if (![...d.querySelectorAll("input:not([type=range]):not([type=checkbox]),textarea")].some(x => x.value !== x.defaultValue)) d.close(); return; }
    if (Batalla.abierta() || mirando()) return;
    if (Radar.abierto()) hacer("rsalir"); else if (V.tab === "exp" && V.ver) hacer("cerrarinforme"); else if (V.tab === "exp" && V.L) hacer("salir"); else if (V.tab !== "planeta") hacer("ir", "planeta");
  }
  function escucharSalida() {
    const ocupa = e => e.target.closest && e.target.closest("button,select,input,textarea,summary,label,a,[data-a],.cuadro,.tono,#guia,header");
    addEventListener("pointerdown", e => { pausa.id = e.isPrimary && !e.button ? e.pointerId : null; if (!e.isPrimary) pausa.t = 0; pausa.x0 = e.clientX; pausa.y0 = e.clientY; pausa.baja = e.timeStamp; }, true);
    addEventListener("pointercancel", () => { pausa.id = null; pausa.t = 0; }, true);
    addEventListener("pointerup", e => {
      const n = e.timeStamp; if (ocupa(e)) { pausa.boton = n; pausa.t = 0; return; }
      if (e.pointerId !== pausa.id || n - pausa.baja > 350 || Math.hypot(e.clientX - pausa.x0, e.clientY - pausa.y0) > 10 || n - pausa.boton < 600 || Batalla.abierta() || !$("#dlg").open && (mirando() || V.tab === "planeta" && !Radar.abierto())) { pausa.t = 0; return; }
      const dos = n - pausa.t < 450 && Math.hypot(e.clientX - pausa.x, e.clientY - pausa.y) < 48; Object.assign(pausa, { t: dos ? 0 : n, x: e.clientX, y: e.clientY });
      if (dos) { pausa.calla = Date.now() + 350; setTimeout(atras, 60); }   // un instante después, para que el clic de este toque no caiga en lo que aparece debajo
    }, true);
    addEventListener("click", e => { if (e.isTrusted && Date.now() < pausa.calla) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  }
  const mirando = () => document.body.classList.contains("mirar");
  const velar = () => { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request("screen").then(w => { if (vela) vela.release(); vela = w; if (!mirando() && !Batalla.abierta()) { w.release(); vela = null; } }).catch(() => {}); };
  // Color de la franja de la hora del móvil. Safari solo lo toma al aparecer el elemento: en cada cambio se pone uno nuevo
  function franja() {
    const v = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), c = Batalla.abierta() ? "#05040f" : Radar.abierto() ? "#04040c" : mirando() ? document.documentElement.style.getPropertyValue("--cima").trim() || "#060512" : franja.bg = franja.bg || v("--bg"); if (franja.c === c) return;
    franja.c = c; $("meta[name=theme-color]").content = c; const e = $("#techo"), n = e.cloneNode(); n.style.backgroundColor = c; e.replaceWith(n);
  }
  function mirar(si) {
    if (si === mirando()) return; const raiz = document.documentElement; if (si) mirar.y = hoja.scrollTop;
    document.body.classList.toggle("mirar", si); ["header", "#main", "#nav"].forEach(x => { $(x).inert = si; }); $("#desliza").hidden = !si; inercia.n++; dedo.id = null; Escena.centrar(); rodar(0, si ? 0 : mirar.y); franja();
    if (si) { guiar(); velar(); if (document.activeElement) document.activeElement.blur(); if (raiz.requestFullscreen) raiz.requestFullscreen({ navigationUI: "hide" }).catch(() => {}); }
    else { if (vela) vela.release(); vela = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); const b = $("[data-a=observar]"); if (b) b.focus({ preventScroll: true }); }
  }
  function dejarRadar() { if (!Radar.abierto()) return; Radar.cerrar(); franja(); pintar(); rodar(0, radio.y); }
  const visor = { y: 0 };   // desplazamiento al abrir la batalla
  function dejarBatalla() { if (!Batalla.abierta()) return; Batalla.cerrar(); document.body.classList.remove("luchar"); franja(); if (vela) vela.release(); vela = null; pintar(); rodar(0, visor.y); }
  // Safari puede dar un toque a un botón que ya no se ve: con el modo observador, la batalla o el radar abiertos, lo que queda detrás no responde
  const detras = b => !b.closest("dialog") && (mirando() || Batalla.abierta() || Radar.abierto() && !b.closest("#radar"));
  const actuar = e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled || e.type === "click" && b.closest(".escena")) return; if (detras(b)) { e.preventDefault(); return; } if (!A[b.dataset.a](b.dataset.v)) pintar(); guardar(); };

  const enHora = () => { const d = new Date(); R.ajustarReparto(S, d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60); };
  // Tiempo que pasa: hasta 5 segundos sin latido y con el juego a la vista, el jugador está; si no, está fuera y el escudo se enciende solo
  function pasar(seg) {
    if (seg < 5 && !document.hidden) return R.avanzar(S, seg / 60);
    const r = R.ausencia(S, seg / 60); if (r.solo && seg >= 300) setTimeout(() => avisar(`🛡️ El escudo se encendió solo mientras no estabas.${r.fr ? ` Flotas frenadas: ${F(r.fr)}.` : ""}`), 400); return r.c;
  }
  // Fuegos artificiales en las villas por cada flota enemiga derrotada, también si la batalla fue mientras no se jugaba
  const festejar = antes => { if (S.dfs.some(x => !antes.has(x) && x.win && !x.on)) Villas.celebrar(); };
  function latido() {
    const n = Date.now(), dt = (n - ultimo) / 1000; ultimo = n;
    if (dt < 5) S.vis = S.t;
    const antes = OLAS.map(o => [ultima(o), R.enBatalla(S, o)]), hu = S.hue.l.length, mo = R.montadas(S).length, partes = new Set(S.dfs), c = pasar(dt), nuevas = R.montadas(S).length - mo;
    if (dt < 5 && S.hue.l.length > hu) avisar(`🛬 ${uno(S.hue.l.length - hu, "piloto sin rumbo aterriza", "pilotos sin rumbo aterrizan")} en tu pista.`);
    if (dt < 5) OLAS.forEach((o, j) => {
      const [d0, b0] = antes[j], d = ultima(o), bt = R.enBatalla(S, o), ac = o === "ola2" ? " de acorazados" : "";
      if (bt && !b0) avisar(`⚔️ ${nd(o, bt.ids.length)} ${bt.ids.length === 1 ? "sale" : "salen"} a combatir contra ${bt.nf > 1 ? bt.nf + " flotas" : "una flota"}${ac} de nivel ${bt.sn}.`);
      if (d && d !== d0) avisar(`${d.on ? "🛡️ El escudo ha frenado" : d.win ? "🏆 Has derrotado a" : d.nf ? "💥 Te han vencido" : "💥 Te ha vencido"} ${d.nf ? d.nf + " flotas" : "una flota"}${ac} de nivel ${d.sn}${d.pl ? ` y ha gastado ${F(d.pl)} de plasma` : ""}. Tienes el informe en Misiones.`);
    });
    festejar(partes);
    document.querySelectorAll("[data-ronda]").forEach(e => { const x = ronda(e.dataset.ronda); if (x && e.innerHTML !== x) e.innerHTML = x; });
    // Un contador que llega a cero cambia de fase aunque no haya otro suceso
    const vence = v => v > visto && v <= S.t, fase = [...document.querySelectorAll("[data-r],[data-q]")].some(e => vence(+(e.dataset.r || e.dataset.q))) || S.mis.some(m => vence(m.reg));
    if (nuevas > 0 && dt < 5) avisar(`🏭 ${uno(nuevas, "nave montada", "naves montadas")}: termínala en la planta para sumarla a tu flota.`);
    enHora();
    Radar.refrescar(); if (V.tab === "exp" && V.L && V.L.pt && n - pintado > 15000) espera = espera || n;   // los piratas aumentan
    if (c || fase || V.tab === "planeta" && n - pintado > 300000) { espera = espera || n; guardar(); }   // la luz del planeta cambia con la hora
    // Con un menú de selección abierto no se redibuja (se cerraría), salvo que lleve un minuto esperando
    const f = document.activeElement, elige = f && f.tagName === "SELECT" && f.closest("main");
    if (espera && (!elige || n - espera > 60000)) pintar(); else { if (espera) alerta(); recursos(); relojes(); finTemporada(); }
  }
  function cargar(m, d) {
    let g = d && d.S ? d : null; modo = m;
    if (!g) try { g = JSON.parse(localStorage.getItem(CLAVES[m])); } catch (e) { /* partida ilegible */ }
    S = g && g.S && g.S.v === 1 ? R.completar(g.S) : R.nuevo(m === "online"); V = { ...vista0(), ...(g && g.V) };
    if (!(g && g.S)) { let otra = 0; try { otra = localStorage.getItem(CLAVES[m === "online" ? "libre" : "online"]); } catch (e) { /* sin almacenamiento */ } if (!otra) S.tut = 1; }   // tutorial, solo para quien empieza
    if (!P[V.tab]) V.tab = "planeta"; if (!V.ult) V.ult = {}; if (V.L && !R.MISIONES[V.L.k]) V.L = null; if (V.bah === undefined) V.bah = "caza";
    if (g && g.real) { const partes = new Set(S.dfs); pasar(Math.max(0, Date.now() - g.real) / 1000); festejar(partes); }
    vuelta = null; ultimo = Date.now(); enHora(); menu.aplicar(); pintar(); guardar(); rodar(0, 0);
  }
  function empezar(d) {
    let m = d && d.modo; if (!m) try { m = localStorage.getItem("ff-planeta-modo"); } catch (e) { /* sin almacenamiento */ }
    cargar(CLAVES[m] ? m : "libre", d);
    document.addEventListener("click", e => { if (e.target.closest("button,select,summary,input,[data-a]")) $("#aviso").classList.remove("on"); }, true);   // los avisos se van al tocar cualquier botón
    $("#lucha-salir").addEventListener("click", e => { e.stopPropagation(); dejarBatalla(); });
    escucharDedo(); escucharSalida();
    document.addEventListener("click", e => {
      if (!mirando() && e.target.closest(".escena")) { const g = e.target.closest("[data-a]"); tocar(g ? g.dataset.v : ""); return; }
      if (!mirando() || e.target.closest("dialog")) return; tocar(Escena.edificioEn(e.clientX, e.clientY));
    });
    // En la batalla, igual: tras girar el móvil, Safari puede dibujar «Salir» en un sitio y atender los toques en otro. Vale toda la esquina, o dos toques seguidos en cualquier parte.
    // Se anula el clic que vendría después, para que no pulse lo que hay debajo
    const toque = { t: 0 };
    document.addEventListener("touchend", e => { const c = e.changedTouches[0]; if (e.touches.length || $("#dlg").open || !Radar.abierto()) return; if (!Radar.esquina(c.clientX, c.clientY)) { Radar.enmendar(e); return; } if (e.cancelable) e.preventDefault(); A.rsalir(); }, { passive: false });
    document.addEventListener("touchend", e => {
      if (!Batalla.abierta() || e.touches.length || e.target.closest && e.target.closest("dialog")) return; const c = e.changedTouches[0], n = Date.now(), esquina = c.clientX > innerWidth * 0.6 && c.clientY < 130;
      if (esquina || n - toque.t < 450) { toque.t = 0; if (e.cancelable) e.preventDefault(); dejarBatalla(); } else toque.t = n;
    }, { passive: false });
    const recolocar = () => { const ancha = innerWidth > innerHeight; if (mirando()) { if (ancha !== recolocar.ancha) { inercia.n++; dedo.id = null; Escena.centrar(); guiar(); } else Escena.deslizar(0, 0); } recolocar.ancha = ancha; if (mirando() || Batalla.abierta()) rodar(0, 0); }; recolocar.ancha = innerWidth > innerHeight;
    addEventListener("resize", () => { recolocar(); setTimeout(recolocar, 400); });   // otra vez cuando termina el giro
    document.addEventListener("keydown", e => { if (e.key === "Escape") dejarBatalla(); if (e.key === "Escape" && Radar.abierto() && !$("#dlg").open) A.rsalir(); if (e.key === "Escape" && mirando() && !$("#dlg").open) mirar(false); });
    document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) mirar(false); });
    document.addEventListener("visibilitychange", () => { if (mirando() || Batalla.abierta()) velar(); });
    // Sin zoom accidental: ni pellizcando ni con dos toques (touch-action en estilo.css). Safari necesita además estos dos avisos
    document.addEventListener("gesturestart", e => e.preventDefault());
    document.addEventListener("touchmove", e => { if ((e.touches.length > 1 || mirando() && !$("#dlg").open) && e.cancelable) e.preventDefault(); }, { passive: false });
    document.addEventListener("click", actuar);
    document.addEventListener("change", e => { const x = e.target.dataset; if (e.target.id === "sector" && V.L) { V.L.sn = +e.target.value; pintar(); guardar(); return; } if (x.ins !== undefined) { V.L.fl[+x.ins].f = +e.target.value; pintar(); return; } if (x.mt !== undefined) { V.mt[+x.mt] = e.target.value; pintar(); return; } if (x.nom !== undefined) { R.nombrePuesto(S, +x.nom, e.target.value); pintar(); guardar(); return; } if (!x.caza || !e.target.value) return; const [l, s] = e.target.value.split("-").map(Number); R.cambiarPieza(S, +x.caza, +x.t, l, s); const h = S.naves.find(n => n.i === +x.caza); if (h) verCaza(h); pintar(); guardar(); });
    document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches("g[data-a],#rec")) { e.preventDefault(); actuar(e); } });
    // Al cerrar una ventana, el foco vuelve a los recursos de la cabecera: su contorno solo hace falta con teclado
    let tecla = 0; addEventListener("keydown", () => { tecla = 1; }, true); addEventListener("pointerdown", () => { tecla = 0; }, true);
    $("#dlg").addEventListener("close", () => { setTimeout(Radar.rehacer, 350); if (!tecla) $("#rec").blur(); });
    $("#dlg").addEventListener("click", e => { const d = e.currentTarget, r = d.getBoundingClientRect(); if (e.target === d && d.className === "menu" && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) { d.close(); pausa.t = 0; pausa.calla = Date.now() + 450; } });   // si era el primero de dos toques, el segundo no pulsa lo de debajo
    $("#dlg").addEventListener("cancel", e => { if (S.online && S.t >= S.fin) e.preventDefault(); });
    setInterval(latido, 1000); setInterval(guardar, 10000);
  }
  // Instalable y sin conexión cuando se juega desde su propia web
  if (!window.claude && location.protocol === "https:" && "serviceWorker" in navigator) {
    const antes = navigator.serviceWorker.controller, t0 = Date.now();
    navigator.serviceWorker.register("sw.js").catch(() => {});
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (!antes) return; if (Date.now() - t0 < 10000) { guardar(); location.reload(); } else avisar("Hay una versión nueva. Se abrirá la próxima vez que entres."); });
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ S, V, modo, real: Date.now() }));
  if (hot && hot.ready) hot.ready(empezar); else empezar(hot && hot.data);
}
