/* Radar del Mando: el planeta, los 15 sectores y todas las flotas en tiempo real. Los datos y las fichas los da app.js (abrir) */
{
  const $ = s => document.querySelector(s), clases = document.body.classList;
  let D = null, sel = null, puntos = new Map(), marco = 0, ultimoPaso = 0, G = null, foco = null;
  // Número fijo entre 0 y 1 para cada flota: siempre toma el mismo sitio en su sector
  const suerte = (id, q) => { let x = q * 7919 + 17; for (const c of String(id)) x = Math.imul(x ^ c.charCodeAt(0), 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 1597334677) >>> 0; return ((x ^ x >>> 13) >>> 0) / 4294967296; };
  const lim = x => Math.max(0, Math.min(1, x));

  /* Por dónde va una misión: p, de 0 (planeta) a 1 (sector), y hacia dónde: 1 va, -1 vuelve, 0 está allí o en casa.
     Si acude a defender: vuelve al planeta, espera la batalla y sale de nuevo hasta el punto del que venía */
  function tramo(m, t) {
    const viaje = Math.max(1e-6, m.t1 - m.t0);
    const plan = x => x < m.t1 ? [lim((x - m.t0) / viaje), 1] : !m.t2 || x < m.tv ? [1, 0] : [1 - lim((x - m.tv) / viaje), -1];
    if (m.reg && t < m.reg) {
      const [p] = plan(m.reg), r = p * viaje, sale = m.reg - r, llama = sale - 10;            // la llamada llega 5 minutos antes del ataque, y la batalla dura otros 5
      if (t >= sale) return [p * lim((t - sale) / Math.max(1e-6, r)), 1];
      const q = p * (1 - lim((t - llama) / Math.max(1e-6, r))); return [q, q > 0 ? -1 : 0];
    }
    return plan(t);
  }

  // Los sectores suben en zigzag desde el planeta: izquierda, centro, derecha, centro… En horizontal, el planeta queda a la izquierda
  // Trozo de la nebulosa que enseña cada uno, en puntos de la imagen a 360: los más luminosos y distintos entre sí
  const TROZO = [[250, 160], [40, 10], [200, 220], [140, 240], [190, 160], [240, 50], [110, 230], [250, 160], [40, 10], [50, 250], [30, 190], [160, 120], [90, 160], [30, 10], [90, 240]];
  const COL = [0.17, 0.5, 0.83, 0.5];
  function medir() {
    const r = $("#radar").getBoundingClientRect(), e = getComputedStyle($("#radar")), W = r.width, H = r.height, [a, b, c, d] = ["Top", "Right", "Bottom", "Left"].map(k => parseFloat(e["padding" + k]) || 0), tum = W > H;
    const g = { W, H, tum, s: [] }, arriba = a + (tum ? 6 : 58), R = tum ? Math.min(62, H * 0.17) : Math.min(58, H * 0.075); g.R = R;
    if (tum) { g.x = d + R + 22; g.y = a + (H - a - c) / 2; const x0 = g.x + R + 26, L = W - b - 8 - x0, A = H - arriba - c - 6; for (let n = 0; n < 15; n++) { const lado = n % 2 === 0; g.s.push({ x: x0 + L * (0.078 + n * 0.06), y: arriba + A * COL[n % 4], w: L * (lado ? 0.155 : 0.126), h: A * (lado ? 0.34 : 0.31) }); } }
    else { g.x = d + (W - d - b) / 2; g.y = H - c - R - 12; const y0 = g.y - R - 30, L = y0 - arriba, A = W - d - b; for (let n = 0; n < 15; n++) { const lado = n % 2 === 0; g.s.push({ x: d + A * COL[n % 4], y: y0 - L * (0.06 + n * 0.0607), w: A * (lado ? 0.31 : 0.33), h: L * (lado ? 0.18 : 0.128) }); } }
    return g;
  }
  // Cielo oscuro con estrellas: se dibuja una vez por tamaño de pantalla. Unas pocas titilan
  function cielo() {
    const c = $("#radar-cielo"), z = Math.min(2, devicePixelRatio || 1), x = c.getContext("2d"), { W, H } = G; c.width = W * z; c.height = H * z; x.scale(z, z); let s = 7; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
    x.fillStyle = "#04040c"; x.fillRect(0, 0, W, H);
    [["#1b2350", 0.2, 0.25], ["#2a1740", 0.85, 0.6], ["#0f2b3a", 0.4, 0.95]].forEach(([k, a, b]) => { const g = x.createRadialGradient(W * a, H * b, 0, W * a, H * b, Math.max(W, H) * 0.45); g.addColorStop(0, k + "66"); g.addColorStop(1, k + "00"); x.fillStyle = g; x.fillRect(0, 0, W, H); });
    const T = ["#ffffff", "#ffffff", "#cfe0ff", "#ffe9c9", "#ffd0c0", "#d9ccff"];
    for (let i = 0, n = Math.round(W * H / 900); i < n; i++) { x.globalAlpha = 0.25 + 0.7 * az(); x.fillStyle = T[Math.floor(az() * 6)]; x.beginPath(); x.arc(az() * W, az() * H, 0.35 + 0.9 * az() ** 3, 0, 7); x.fill(); } x.globalAlpha = 1;
    $("#radar-brillos").innerHTML = Array.from({ length: 16 }, () => `<i style="left:${(az() * 100).toFixed(1)}%;top:${(az() * 100).toFixed(1)}%;animation-delay:-${(az() * 7).toFixed(1)}s;color:${T[Math.floor(az() * 6)]}"></i>`).join("");
  }
  function colocar() {
    if (!D) return; G = medir(); cielo();
    $("#radar-mapa").innerHTML = G.s.map((s, i) => `<button class="rs z${Math.floor(i / 5)}" data-a="rsector" data-v="${i + 1}" aria-label="Sector ${D.nombres[i]}, nivel ${i + 1}" style="left:${s.x - s.w / 2}px;top:${s.y - s.h / 2}px;width:${s.w}px;height:${s.h}px;--gx:${-TROZO[i][0]}px;--gy:${-TROZO[i][1]}px;--r:${[0, 1, 2, 3].map(j => 38 + Math.round(suerte("r" + j, i) * 24) + "%").join(" ")}"><i></i><b>${D.nombres[i]}</b></button>`).join("")
      + `<button class="rm" data-a="rplaneta" data-v="" style="left:${G.x - G.R}px;top:${G.y - G.R}px;width:${G.R * 2}px;height:${G.R * 2}px"><i></i></button><b class="rn" style="left:${G.x}px;top:${G.y - G.R - 24}px"></b>`;
    vestir();
  }
  // Nombre y color del planeta: se vuelve verde y azul como el paisaje, según el nivel de los edificios
  function vestir(d = D.planeta()) { const e = $(".rm"); if (!e) return; $(".rn").textContent = d.nombre; e.setAttribute("aria-label", "Tu planeta, " + d.nombre); e.style.setProperty("--v", (1 - d.vida).toFixed(2)); e.classList.toggle("escudo", d.escudo); }

  const tam = n => 9 + 1.3 * Math.min(10, n);         // según las flotillas
  function paso(n) {
    if (!D) return; marco = requestAnimationFrame(paso); if (n - ultimoPaso < 32) return; ultimoPaso = n;
    const d = D.datos(), t = d.t, vivos = new Set(), dentro = sel && sel.k === "sector" ? sel.v : 0, calma = matchMedia("(prefers-reduced-motion:reduce)").matches, reg = dentro ? hueco() : null;
    const poner = (id, x, y, a, o) => {
      let e = puntos.get(id); vivos.add(id);
      if (!e) { e = document.createElement("button"); e.innerHTML = "<u></u><i></i><s></s>"; e.dataset.a = "rflota"; e.dataset.v = id; $("#radar-flotas").append(e); puntos.set(id, e); }
      const c = `rp${o.rival ? " rival" : ""}${o.va ? " va" : ""}${o.avisa ? " avisa" : ""}${sel && sel.k === "flota" && sel.v.includes(id) ? " on" : ""}`; if (e.className !== c) e.className = c; if (e.rot !== o.rot) e.setAttribute("aria-label", e.rot = o.rot);
      e.x = x; e.y = y; e.style.setProperty("--t", o.z + "px"); if (o.va) e.style.setProperty("--a", a + "rad"); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    };
    // Sitio de una flota dentro de su sector: da vueltas despacio
    const sitio = (id, s, k) => { const f = suerte(id, 1) * 6.283, v = (0.05 + 0.06 * suerte(id, 2)) * (suerte(id, 3) < 0.5 ? -1 : 1), q = calma ? 0 : n / 1000, r = 0.35 + 0.65 * Math.sqrt(suerte(id, 4)), h = f + q * v; return [s.x + Math.cos(h) * s.w * k * r, s.y + Math.sin(h) * s.h * k * r * (0.85 + 0.15 * Math.sin(q * 0.11 + f)) + (dentro ? 0 : s.h * 0.08)]; };
    const camino = (id, sn, p, dir, o) => {
      const s = G.s[sn - 1], [bx, by] = sitio(id, s, 0.3), L = Math.hypot(bx - G.x, by - G.y), ax = G.x + (bx - G.x) / L * (G.R + 4), ay = G.y + (by - G.y) / L * (G.R + 4), c = (suerte(id, 5) - 0.5) * 0.34, mx = (ax + bx) / 2 - (by - ay) * c, my = (ay + by) / 2 + (bx - ax) * c, q = 1 - p;
      const x = q * q * ax + 2 * q * p * mx + p * p * bx, y = q * q * ay + 2 * q * p * my + p * p * by, dx = q * (mx - ax) + p * (bx - mx), dy = q * (my - ay) + p * (by - my); poner(id, x, y, Math.atan2(dy * dir, dx * dir), { ...o, va: !!dir });
    };
    d.misiones.forEach(m => {
      const [p, dir] = tramo(m, t), id = "m" + m.i, o = { z: tam(m.n), avisa: m.espera, rot: m.rot }; if (p <= 0 && dir < 1) return;   // en casa: no se ve
      if (dentro) { if (m.sn === dentro && p >= 1) { const [x, y] = sitio(id, reg, 0.36); poner(id, x, y, 0, { ...o, z: o.z * 1.5 }); } return; }
      camino(id, m.sn, p, dir, o);
    });
    if (!dentro) d.rivales.forEach(e => {
      const o = { z: e.n ? tam(e.n) : 13, rival: 1, rot: e.rot };
      if (e.t2) { const a = -2.2 + (e.i === "ola2" ? 1.3 : 0); poner("e" + e.i, G.x + Math.cos(a) * (G.R + 6), G.y + Math.sin(a) * (G.R + 6), 0, { ...o, avisa: 1 }); }
      else camino("e" + e.i, e.sn, 1 - lim((t - e.t0) / (e.t1 - e.t0)), -1, o);
    });
    puntos.forEach((e, id) => { if (!vivos.has(id)) { e.remove(); puntos.delete(id); } });
  }
  // Zona libre de la vista de un sector: lo que no tapa su ficha
  const hueco = () => { const f = $("#radar-ficha").getBoundingClientRect(), w = G.tum ? f.left : G.W, h = G.tum ? G.H : f.top, a = 64; return { x: w / 2, y: a + (h - a) / 2, w: w * 0.95, h: Math.max(60, (h - a) * 1.05) }; };

  function pintar() {
    if (!D) return; vestir(); const f = $("#radar-ficha"), r = $("#radar-region"), h = sel ? D.ficha(sel) : "", s = sel && sel.k === "sector";
    if (!h) sel = null;
    const y = f.scrollTop, ab = [...f.querySelectorAll("details[open]")].map(d => d.dataset.d); f.hidden = !sel; if (f.h !== h) { f.innerHTML = h && `<button class="rx" data-a="rcerrar" data-v="" aria-label="Cerrar">✕</button>` + h; f.h = h; f.querySelectorAll("details").forEach(d => { d.open = ab.includes(d.dataset.d); }); f.scrollTop = y; }
    $("#radar").classList.toggle("dentro", !!s); $("#radar-titulo").textContent = s ? "" : "Radar"; $("#radar-salir").textContent = s ? "← Radar" : "✕ Salir";
    if (s) { r.className = "z" + Math.floor((sel.v - 1) / 5); const p = G.s[sel.v - 1]; r.style.transformOrigin = `${p.x}px ${p.y}px`; } r.hidden = !s;
  }
  const elegir = x => { sel = x; $("#radar-ficha").scrollTop = 0; pintar(); };
  function abrir(d) { if (D) return; D = d; sel = null; clases.add("radar"); $("#radar").hidden = false; foco = document.activeElement; colocar(); pintar(); marco = requestAnimationFrame(paso); $("#radar-salir").focus({ preventScroll: true }); }
  function cerrar() { if (!D) return; D = null; sel = null; cancelAnimationFrame(marco); puntos.forEach(e => e.remove()); puntos.clear(); clases.remove("radar"); $("#radar").hidden = true; $("#radar-ficha").h = ""; if (foco && foco.isConnected) foco.focus({ preventScroll: true }); }
  // Atrás: de la ficha al mapa y del mapa al juego. Devuelve si ha salido del todo
  const atras = () => { if (sel) { elegir(null); return false; } return true; };
  // Al tocar una flota también salen las que se le superponen
  function tocar(id) { const e = puntos.get(id); if (e) elegir({ k: "flota", v: [id, ...[...puntos].filter(([k, p]) => k !== id && Math.hypot(p.x - e.x, p.y - e.y) < 16).map(x => x[0])] }); }
  addEventListener("resize", () => { if (D) { colocar(); pintar(); setTimeout(() => { if (D) { colocar(); pintar(); } }, 400); } });

  window.Radar = { abrir, cerrar, abierto: () => !!D, pintar, elegir, atras, tocar, tramo, sector: () => sel && sel.k === "sector" ? sel.v : 0 };
}
