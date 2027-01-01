/* Vista de una batalla en curso: un plano del espacio con todas las naves de los dos bandos, muy pequeñas, que vuelan al azar y se disparan.
   Los movimientos y disparos son un adorno, pero las bajas son las de la batalla real: siguen sus rondas (log) al ritmo en que se dan a conocer.
   Las rivales estallan; las tuyas, que se averían, se apagan y se retiran hacia el planeta. Al terminar, las que quedan en pie bajan al planeta. */
(() => {
  "use strict";
  const $ = q => document.querySelector(q), azar = (a, b) => a + Math.random() * (b - a), lim = x => Math.max(0, Math.min(1, x)), quieto = matchMedia("(prefers-reduced-motion:reduce)");
  // Vuelo de cada tipo: v, velocidad en largos de nave por segundo; giro, en radianes por segundo; cada, segundos entre disparos; rayo: grosor
  const TIPOS = { caza: { v: 4.2, giro: 2.3, cada: [0.9, 2.6], rayo: 1.3 }, acorazado: { v: 0.24, giro: 0.3, cada: [1.6, 4.2], rayo: 1.9 } };
  const LARGO = { caza: 43, acorazado: 204 };   // de morro a cola en el dibujo de Escena.SILUETAS
  const LLAMAS = [0.7, 0.85, 1, 0.85];
  let B = null;

  // Cuántas naves quedan en pie [tuyas, rivales] cuando ha pasado la parte f (0-1) de la batalla, repartiendo las bajas de cada ronda a lo largo de ella
  function quedan(log, n, N, f) {
    if (!log.length) return [n, N]; const x = lim(f) * log.length, k = Math.min(log.length - 1, Math.floor(x)), a = k ? log[k - 1].slice(2) : [n, N], b = log[k].slice(2);
    return a.map((v, i) => Math.ceil(v + (b[i] - v) * Math.min(1, x - k) - 1e-9));
  }

  // Dibujos hechos de antemano: [tuya, rival, tuya averiada], cada una con la llama de los motores a cuatro largos para que tiemble
  function dibujos(nave, largo, dpr) {
    const s = Escena.SILUETAS[nave], css = getComputedStyle(document.documentElement), va = (n, d) => css.getPropertyValue(n).trim() || d, e = largo / LARGO[nave] * dpr, W = 270 * (nave === "caza" ? 0.32 : 1), H = nave === "caza" ? 44 : 120;
    B.luz = [va("--nluz", "#ffd9a0"), "#ff5a4a"];
    return [[va("--ncas", "#8e88bd"), "#dcd8ff", B.luz[0], va("--nmot", "#fff1c9"), va("--nven", nave === "caza" ? "#4a7f96" : "#ffdc82")], ["#b0384a", "#ffb0b0", "#ff7a6b", "#ffd2c4", "#ffd0c0"], ["#4a4666", "#6d6990", "", "", ""]].map(([casco, borde, luz, mot, ven]) => LLAMAS.map(f => {
      const c = document.createElement("canvas"); c.width = Math.ceil(W * e); c.height = Math.ceil(H * e); const x = c.getContext("2d"); x.translate(c.width / 2, c.height / 2 + (nave === "caza" ? 0 : 12 * e)); x.scale(e, e);
      if (luz) s.m.forEach(([a, b, t]) => { x.fillStyle = luz; x.beginPath(); x.moveTo(a, b - t / 2); x.lineTo(a - t * 4 * f, b); x.lineTo(a, b + t / 2); x.fill(); x.fillStyle = mot; x.beginPath(); x.arc(a, b, t * 0.7, 0, 7); x.fill(); });
      const p = new Path2D(s.d); x.lineJoin = "round"; x.lineWidth = 1.1 / e * dpr; x.strokeStyle = borde; x.stroke(p); x.fillStyle = casco; x.fill(p);
      if (ven && nave === "caza") { x.fillStyle = ven; x.fill(new Path2D(s.l)); }   // la cabina, lisa
      else if (ven) { x.strokeStyle = ven; x.lineWidth = 3; x.setLineDash([5, 6]); x.stroke(new Path2D(s.l)); }
      return c;
    }));
  }

  // El fondo solo se dibuja al abrir y al girar el móvil: espacio, estrellas, el planeta de los anillos y el tuyo abajo, nevado o verde según la estación
  function fondo() {
    const { w, h, dpr } = B, c = $("#lucha-fondo"); c.width = w * dpr; c.height = h * dpr; const x = c.getContext("2d"); x.scale(dpr, dpr);
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#05040f"); g.addColorStop(0.6, "#0e0c2b"); g.addColorStop(1, "#1d1a4a"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;   // siempre las mismas estrellas
    for (let i = 0; i < 170; i++) { x.globalAlpha = 0.25 + 0.6 * r(); x.fillStyle = Escena.COLORES[i % 3 ? i % 2 : i / 3 % 9]; x.beginPath(); x.arc(r() * w, r() * h, 0.4 + 1.1 * r() ** 3, 0, 7); x.fill(); } x.globalAlpha = 1;
    const m = Math.min(w, h) * 0.075, X = w * 0.15, Y = h * 0.2; x.save(); x.translate(X, Y); x.rotate(-0.28); x.globalAlpha = 0.75; x.lineWidth = m * 0.14; x.strokeStyle = "#c9a184"; const aro = (a, b) => { x.beginPath(); x.ellipse(0, 0, m * 1.8, m * 0.36, 0, a, b); x.stroke(); };
    aro(Math.PI, 2 * Math.PI); x.fillStyle = "#a8645f"; x.beginPath(); x.arc(0, 0, m, 0, 7); x.fill(); x.fillStyle = "#6e3c52"; x.beginPath(); x.arc(0, 0, m, -1.2, 1.2); x.quadraticCurveTo(m * 0.75, 0, m * 0.36, -m * 0.93); x.fill(); aro(0, Math.PI); x.restore();
    const R = Math.max(w, h) * 1.25, alto = B.suelo, cy = h - alto + R, nieve = Escena.estacion(Date.now()).nieve > 0.5, [mar, tierra] = nieve ? ["#8fb0cf", "#e9eef6"] : ["#2f6f8f", "#5f9a58"];
    for (let i = 3; i; i--) { x.globalAlpha = 0.1; x.fillStyle = "#74e3d0"; x.beginPath(); x.arc(w / 2, cy, R + i * 5, 0, 7); x.fill(); } x.globalAlpha = 1;
    x.save(); x.beginPath(); x.arc(w / 2, cy, R, 0, 7); x.clip(); x.fillStyle = mar; x.fillRect(0, h - alto, w, alto); x.fillStyle = tierra;
    [[0.08, 0.95, 0.2], [0.36, 0.45, 0.13], [0.62, 0.85, 0.2], [0.9, 0.8, 0.12]].forEach(([a, b, k]) => { x.beginPath(); x.ellipse(w * a, h - alto + alto * b, w * k, Math.min(alto * 0.24, w * k * 0.3), 0.05, 0, 7); x.fill(); });
    const o = x.createLinearGradient(0, 0, w, 0); o.addColorStop(0, "#05040f33"); o.addColorStop(1, "#05040fbb"); x.fillStyle = o; x.fillRect(0, h - alto, w, alto); x.restore();
  }

  function medir() {
    const w = innerWidth, h = innerHeight, c = $("#lucha-naves"), antes = [B.w, B.h]; if (w === antes[0] && h === antes[1] && B.spr) return;
    B.w = w; B.h = h; B.dpr = Math.min(3, devicePixelRatio || 1); B.suelo = h * 0.13; c.width = w * B.dpr; c.height = h * B.dpr;
    const paso = Math.sqrt(w * h / (B.info.n + B.info.N)); B.largo = B.info.nave === "caza" ? Math.max(9, Math.min(24, paso * 0.36)) : Math.max(15, Math.min(60, paso * 0.62));
    B.spr = dibujos(B.info.nave, B.largo, B.dpr); fondo();
    if (antes[0]) { const a = w / antes[0], b = h / antes[1]; B.naves.forEach(q => { q.x *= a; q.y *= b; q.meta = 0; }); B.rayos = []; B.luces = []; }
  }
  const zona = () => ({ x0: 0.04 * B.w, x1: 0.96 * B.w, y0: Math.max(70, 0.12 * B.h), y1: B.h - B.suelo * 1.15 });

  // b: bando (0, tuyas; 1, rivales). lado: hacia dónde mira un acorazado, de -1 a 1 (entre medias, está virando); vuelco: lo mismo, en vertical, para los cazas
  function nace(b, j, total, empieza) {
    const z = zona(), d = b ? -1 : 1, caza = B.info.nave === "caza", x = empieza ? (b ? B.w : 0) - d * azar(-0.14, caza ? 0.3 : 0.24) * B.w : azar(z.x0, z.x1), y = z.y0 + (z.y1 - z.y0) * ((j + azar(0.2, 0.8)) / total);
    return { b, x, y, g: d > 0 || !caza ? 0 : Math.PI, va: d, lado: d, vuelco: d, e: azar(0.85, 1.12), v: azar(0.8, 1.2), carga: azar(0.2, 3) + (empieza ? 2 : 0), meta: 0, vence: 0, cae: 0, rota: 0 };
  }

  /* Final: las supervivientes bajan al planeta por turnos, las más cercanas primero; mientras esperan, siguen volando. Cada una vira hacia su punto de llegada, acelera, encoge
     al alejarse y, al llegar, deja un destello de color como el de las estrellas fugaces (rojo, si es rival) */
  function repliegue() {
    const l = B.naves.filter(q => !q.rota).sort((a, b) => b.y - a.y), caza = B.info.nave === "caza", dura = Math.min(caza ? 8 : 12, l.length * (caza ? 0.16 : 0.5)); B.posa = 1;
    l.forEach((q, i) => { q.turno = 0.8 + dura * i / l.length + azar(0, 0.7); q.fondo = azar(0.12, 0.5); q.hacia = azar(-0.1, 0.1); });
  }
  const orilla = x => { const R = Math.max(B.w, B.h) * 1.25; return B.h - B.suelo + R - Math.sqrt(R * R - (x - B.w / 2) ** 2); };   // altura del horizonte del planeta
  function baja(q, dt) {
    const caza = B.info.nave === "caza", T = TIPOS[B.info.nave], x = B.w * (0.5 + q.hacia) + (q.x - B.w / 2) * 0.62, y = orilla(q.x) + B.suelo * q.fondo;
    if (!q.vel) { q.vel = T.v * B.largo * q.v; q.y0 = q.y; q.meta = [x, 0]; }
    q.vel += B.h * (caza ? 0.17 : 0.055) * (quieto.matches ? 0.3 : 1) * dt; const dx = q.meta[0] - q.x, dy = Math.max(1, y - q.y), giro = (caza ? 2.6 : 0.75) * dt;
    if (caza) {
      let d = Math.atan2(dy, dx) - q.g; d = Math.atan2(Math.sin(d), Math.cos(d)); q.g += Math.max(-giro, Math.min(giro, d)); q.x += Math.cos(q.g) * q.vel * dt; q.y += Math.sin(q.g) * q.vel * dt; q.rumbo = q.g;
      q.vuelco += Math.max(-5 * dt, Math.min(5 * dt, q.va - q.vuelco));
    } else {
      q.lado += Math.max(-0.9 * dt, Math.min(0.9 * dt, q.va - q.lado)); q.g += Math.max(-giro, Math.min(giro, Math.min(1.25, Math.atan2(dy, Math.max(0, dx * q.va))) - q.g));
      const a = q.lado * Math.cos(q.g), b = Math.sin(q.g); q.x += a * q.vel * dt; q.y += b * q.vel * dt; q.rumbo = Math.atan2(b, a);
    }
    q.lejos = lim((q.y - q.y0) / (y - q.y0 || 1)); if (q.y < y) return; q.fuera = 1;
    B.luces.push({ x: q.x, y, t: 0, d: 1.7, r: caza ? azar(2.2, 3.2) : azar(3.6, 4.6), brillo: q.b ? "#ff7a6b" : Escena.COLORES[Math.floor(Math.random() * Escena.COLORES.length)], g: azar(-0.2, 0.2) });
  }

  const vivas = b => B.naves.filter(q => q.b === b && !q.rota), cerca = (q, l) => { let m = null, d = 1e9; for (let i = 0; i < 6; i++) { const r = l[Math.floor(Math.random() * l.length)], k = Math.hypot(r.x - q.x, r.y - q.y); if (k < d) { d = k; m = r; } } return m; };   // la más próxima de seis al azar

  function vuela(q, dt, otras) {
    const T = TIPOS[B.info.nave], z = zona(), caza = B.info.nave === "caza", V = T.v * B.largo * q.v * (quieto.matches ? 0.4 : 1);
    if (q.rota) {   // averiada: cae despacio hacia el planeta, echando humo
      q.rota += dt; const a = Math.PI / 2 - q.va * 0.5; q.x += Math.cos(a) * B.h * 0.09 * dt; q.y += Math.sin(a) * B.h * 0.09 * dt; q.g += (a - q.g) * dt * 0.8; if (Math.random() < dt * 7) B.luces.push({ x: q.x, y: q.y, t: 0, d: 1.1, r: B.largo * 0.16, humo: 1 }); return;
    }
    if (B.posa && (q.turno -= dt) < 0) { baja(q, dt); return; }
    q.vence -= dt;
    if (!q.meta || q.vence < 0 || Math.hypot(q.meta[0] - q.x, q.meta[1] - q.y) < B.largo * 1.5) {
      const r = otras.length && Math.random() < 0.6 ? cerca(q, otras) : null, s = B.largo * 3; q.vence = caza ? azar(1.2, 4) : azar(10, 24);   // a por un rival o a un punto cualquiera
      q.meta = r ? [r.x + azar(-s, s), r.y + azar(-s, s)] : [azar(z.x0, z.x1), azar(z.y0, z.y1)]; q.meta[0] = Math.max(z.x0, Math.min(z.x1, q.meta[0])); q.meta[1] = Math.max(z.y0, Math.min(z.y1, q.meta[1]));
    }
    const dx = q.meta[0] - q.x, dy = q.meta[1] - q.y;
    if (caza) {
      let d = Math.atan2(dy, dx) - q.g; d = Math.atan2(Math.sin(d), Math.cos(d)); q.g += Math.max(-T.giro * dt, Math.min(T.giro * dt, d)); q.x += Math.cos(q.g) * V * dt; q.y += Math.sin(q.g) * V * dt;
      const c = Math.cos(q.g); if (Math.abs(c) > 0.25) q.va = Math.sign(c); q.vuelco += Math.max(-5 * dt, Math.min(5 * dt, q.va - q.vuelco));   // nunca vuela boca abajo: se endereza girando sobre sí mismo
    } else {
      if (Math.abs(dx) > B.largo) q.va = Math.sign(dx); q.lado += Math.max(-0.45 * dt, Math.min(0.45 * dt, q.va - q.lado));
      const i = Math.max(-0.22, Math.min(0.22, Math.atan2(dy, Math.abs(dx) + 1))); q.g += Math.max(-T.giro * dt, Math.min(T.giro * dt, i - q.g)) * 0.4; q.x += q.lado * V * dt * (q.x < 0 || q.x > B.w ? 3.5 : 1); q.y += Math.sin(q.g) * V * dt;
      B.naves.forEach(o => { if (o === q || o.rota) return; const ax = q.x - o.x, ay = q.y - o.y; if (Math.abs(ax) < B.largo && Math.abs(ay) < B.largo * 0.34) { q.y += (ay >= 0 ? 1 : -1) * dt * B.largo * 0.12; q.x += (ax >= 0 ? 1 : -1) * dt * B.largo * 0.07; } });   // sin amontonarse
      q.y = Math.max(z.y0, Math.min(z.y1, q.y));
    }
  }

  function dispara(q, r, mortal) {
    const caza = B.info.nave === "caza", ox = caza ? q.x + Math.cos(q.g) * B.largo * 0.5 : q.x + azar(-0.3, 0.3) * B.largo, oy = caza ? q.y + Math.sin(q.g) * B.largo * 0.5 : q.y - B.largo * 0.06, v = Math.max(B.w, B.h) * (caza ? 0.55 : 0.42), d = Math.hypot(r.x - ox, r.y - oy);
    B.rayos.push({ ox, oy, r, b: q.b, t: 0, d: Math.max(0.08, d / v), dx: mortal ? 0 : azar(-0.5, 0.5) * B.largo, dy: mortal ? 0 : azar(-0.35, 0.35) * B.largo, mortal }); if (mortal) r.cae = 1;
  }
  function cae(q) {
    const G = B.info.nave === "caza" ? 1 : 0.62; if (q.rota) return; q.rota = 1e-6;
    if (q.b) { B.naves.splice(B.naves.indexOf(q), 1); for (let i = 0; i < (G === 1 ? 1 : 5); i++) B.luces.push({ x: q.x + (i ? azar(-0.45, 0.45) * B.largo : 0), y: q.y + (i ? azar(-0.1, 0.1) * B.largo : 0), t: -i * 0.16, d: 0.7, r: B.largo * (i ? 0.25 : G), bum: 1 });
      for (let i = 0; i < 9; i++) { const a = azar(0, 6.28), v = azar(0.6, 2.4) * B.largo * G; B.luces.push({ x: q.x, y: q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: azar(0.5, 1.1), r: 1, chispa: 1 }); } }
    else B.luces.push({ x: q.x, y: q.y, t: 0, d: 0.5, r: B.largo * 0.4 * G, bum: 1 });
  }

  function paso(dt) {
    const e = B.info.estado(), meta = quedan(B.info.log, B.info.n, B.info.N, e.fin ? 1 : e.f), l = [vivas(0), vivas(1)]; B.t += dt; if (e.fin && !B.posa && l.every((x, b) => x.length <= meta[b])) repliegue(); B.quedan = e.fin ? meta : null;
    [0, 1].forEach(b => {   // las bajas que tocan, de una en una; si van muy atrasadas (la pantalla estuvo apagada), de golpe
      const sobran = l[b].length - l[b].filter(q => q.cae).length - meta[b]; if (sobran > 14) { l[b].filter(q => !q.cae).slice(0, sobran).forEach(q => B.naves.splice(B.naves.indexOf(q), 1)); return; }
      B.baja[b] -= dt; if (sobran > 0 && B.baja[b] <= 0) { B.baja[b] = 0.25; const q = l[b].filter(x => !x.cae && x.x > 0 && x.x < B.w), v = q[Math.floor(Math.random() * q.length)], o = v && l[1 - b].length ? cerca(v, l[1 - b]) : null; if (o) dispara(o, v, 1); else if (v) cae(v); }
    });
    B.naves.forEach(q => {
      const r = l[1 - q.b]; vuela(q, dt, r); if (q.rota || B.posa || !r.length || (q.carga -= dt) > 0) return; const T = TIPOS[B.info.nave], o = cerca(q, r); q.carga = azar(...T.cada);
      if (o.x < 0 || o.x > B.w || q.x < 0 || q.x > B.w || B.rayos.length > 90) return;
      if (B.info.nave === "caza") { const a = Math.atan2(o.y - q.y, o.x - q.x) - q.g; if (Math.cos(a) < 0.8) { q.carga = 0.15; return; } }   // los cazas solo disparan hacia delante
      dispara(q, o); if (B.info.nave !== "caza") { q.carga = q.salva ? azar(...T.cada) : 0.22; q.salva = !q.salva; }   // los acorazados, en salvas de dos
    });
    B.naves = B.naves.filter(q => !q.fuera && !(q.rota && q.y > B.h - B.suelo * 0.45));
    B.rayos = B.rayos.filter(r => { r.t += dt; if (r.t < r.d) return true; if (r.mortal) cae(r.r); else if (Math.random() < 0.6) B.luces.push({ x: r.r.x + r.dx, y: r.r.y + r.dy, t: 0, d: 0.18, r: 2.2, toque: r.b + 1 }); return false; });
    B.luces = B.luces.filter(k => { k.t += dt; if (k.vx) { k.x += k.vx * dt; k.y += k.vy * dt; } return k.t < k.d; });
    letrero(e);
  }

  function pinta() {
    const x = $("#lucha-naves").getContext("2d"), { dpr, w, h } = B, G = TIPOS[B.info.nave].rayo; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); x.lineCap = "round";
    const cual = Date.now() / 71;
    B.naves.forEach((q, i) => {
      const c = B.spr[q.rota ? 2 : q.b][Math.floor(cual + i * 1.7) % 4], a = B.info.nave === "caza", k = q.e * (1 - 0.6 * (q.lejos || 0)), l = Math.abs(q.lado) < 0.14 ? 0.14 * (Math.sign(q.lado) || 1) : q.lado;
      if (q.vel) {   // estela, más larga cuanto más corre
        const L = Math.min(h * 0.16, q.vel * 0.24) * lim((q.lejos || 0) * 3), X = q.x - Math.cos(q.rumbo) * L, Y = q.y - Math.sin(q.rumbo) * L, s = x.createLinearGradient(X, Y, q.x, q.y); s.addColorStop(0, B.luz[q.b] + "00"); s.addColorStop(1, B.luz[q.b]);
        x.globalAlpha = 0.8; x.strokeStyle = s; x.lineWidth = B.largo * (a ? 0.13 : 0.1) * k; x.beginPath(); x.moveTo(X, Y); x.lineTo(q.x, q.y); x.stroke(); x.globalAlpha = 1;
      }
      x.save(); x.translate(q.x, q.y); if (q.rota) x.globalAlpha = lim((h - B.suelo * 0.45 - q.y) / (h * 0.12));
      if (a) { x.rotate(q.g); x.scale(k, k * (Math.abs(q.vuelco) < 0.2 ? 0.2 : q.vuelco)); } else { x.scale(l * k, k); x.rotate(q.g); } x.drawImage(c, -c.width / dpr / 2, -c.height / dpr / 2, c.width / dpr, c.height / dpr); x.restore();
    });
    B.rayos.forEach(r => {   // va hacia donde está ahora su blanco
      const X = r.r.x + r.dx, Y = r.r.y + r.dy, p = r.t / r.d, d = Math.hypot(X - r.ox, Y - r.oy) || 1, q = Math.max(0, p - B.largo * (G > 1.5 ? 0.35 : 0.7) / d); x.beginPath(); x.moveTo(r.ox + (X - r.ox) * q, r.oy + (Y - r.oy) * q); x.lineTo(r.ox + (X - r.ox) * p, r.oy + (Y - r.oy) * p);
      x.globalAlpha = 0.35; x.strokeStyle = B.luz[r.b]; x.lineWidth = G * 2.6; x.stroke(); x.globalAlpha = 1; x.lineWidth = G; x.stroke();
    });
    B.luces.forEach(k => {
      if (k.t < 0) return; const p = k.t / k.d; x.beginPath();
      if (k.brillo) {   // halo, cuatro puntas y centro, como los destellos del cielo (escena.js)
        const f = p < 0.35 ? p / 0.35 : 1 - Math.max(0, p - 0.45) / 0.55, R = k.r * (0.3 + 0.7 * f), n = R * 0.55, L = R * 4.6; x.save(); x.translate(k.x, k.y); x.rotate(k.g + p * 0.5); x.fillStyle = k.brillo;
        [[3, 0.22], [1.8, 0.35]].forEach(([m, o]) => { x.globalAlpha = o * f; x.beginPath(); x.arc(0, 0, R * m, 0, 7); x.fill(); }); x.globalAlpha = f; x.beginPath(); for (let i = 0; i < 4; i++) { const [c, s] = [[0, -1], [1, 0], [0, 1], [-1, 0]][i]; x.lineTo(c * L, s * L); x.lineTo((c - s) * n, (s + c) * n); } x.fill();
        x.fillStyle = "#ffffff"; x.globalAlpha = 0.8 * f; x.beginPath(); x.arc(0, 0, R * 0.8, 0, 7); x.fill(); x.restore();
      } else if (k.chispa) { x.globalAlpha = 1 - p; x.fillStyle = "#ffb066"; x.arc(k.x, k.y, k.r, 0, 7); x.fill(); } else if (k.humo) { x.globalAlpha = 0.28 * (1 - p); x.fillStyle = "#b9b2c8"; x.arc(k.x, k.y, k.r * (0.6 + p), 0, 7); x.fill(); }
      else if (k.toque) { x.globalAlpha = 1 - p; x.fillStyle = B.luz[k.toque - 1]; x.arc(k.x, k.y, k.r * (1 + p), 0, 7); x.fill(); }
      else { x.globalAlpha = 0.8 * (1 - p); x.fillStyle = "#ff8a4c"; x.arc(k.x, k.y, k.r * (0.3 + 0.9 * p), 0, 7); x.fill(); x.beginPath(); x.globalAlpha = (1 - p) ** 2; x.fillStyle = "#fff1c9"; x.arc(k.x, k.y, k.r * (0.25 + 0.35 * p), 0, 7); x.fill(); }
    }); x.globalAlpha = 1;
  }

  const pon = (q, t) => { const e = $(q); if (e.textContent !== t) e.textContent = t; };
  function letrero(e) {   // las que bajan al planeta siguen contando
    const [a, b] = B.posa ? B.quedan : [vivas(0).length, vivas(1).length]; pon("#lucha-tu", String(a)); pon("#lucha-el", String(b)); pon("#lucha-que", e.fin ? e.win ? "🏆 Victoria" : "💥 Derrota" : e.queda); $("#lucha").classList.toggle("fin", !!e.fin);
  }

  function cuadro(t) {
    if (!B) return; const dt = Math.min(0.05, Math.max(0, (t - (B.ult || t)) / 1000)); B.ult = t; medir(); paso(dt); pinta(); B.id = requestAnimationFrame(cuadro);
  }
  // info: { nave, n (tuyas), N (rivales), log (rondas), estado: () => { f: parte transcurrida (0-1), queda: texto } o { fin, win } }
  function abrir(info) {
    cerrar(); B = { info, naves: [], rayos: [], luces: [], baja: [0, 0], t: 0, w: 0, h: 0 }; $("#lucha").hidden = false; medir();
    const e = info.estado(), q = quedan(info.log, info.n, info.N, e.fin ? 1 : e.f), empieza = !e.fin && e.f < 0.04; q.forEach((n, b) => { for (let j = 0; j < n; j++) B.naves.push(nace(b, j, n, empieza)); });
    B.naves.sort(() => Math.random() - 0.5); letrero(e); B.id = requestAnimationFrame(cuadro);
  }
  function cerrar() { if (!B) return; cancelAnimationFrame(B.id); B = null; $("#lucha").hidden = true; }
  window.Batalla = { abrir, cerrar, quedan, abierta: () => !!B, datos: () => B };
})();
