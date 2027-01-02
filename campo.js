/* El campo del escudo: una cúpula de energía vista de frente. Va en su propio dibujo, encima de las naves, para que moverlo no repinte el paisaje */
(() => {
  "use strict";
  const X = 320, Y = 484, A = 386, B = 335, C = 106, MENTA = "#74e3d0", CLARO = "#d9fff6", n = v => +v.toFixed(1);   // centro, medio ancho, alto y cuánto se acerca la base por delante
  const CONTORNO = `M${X - A} ${Y}A${A} ${B} 0 0 1 ${X + A} ${Y}A${A} ${C} 0 0 1 ${X - A} ${Y}z`, BASE = `M${X - A} ${Y}A${A} ${C} 0 0 0 ${X + A} ${Y}`, FONDO = `M${X - A} ${Y}A${A} ${C} 0 0 1 ${X + A} ${Y}`, ARCO = `M${X - A} ${Y}A${A} ${B} 0 0 1 ${X + A} ${Y}`;
  // Panal sobre una media esfera: una celda a tal distancia del centro (en ángulo) se ve más estrecha cuanto más cerca del borde
  const L = 0.155, punto = (u, v) => { const a = Math.min(Math.PI / 2, Math.hypot(u, v)), t = Math.atan2(v, u), s = Math.sin(a); return [X + A * s * Math.cos(t), Y + (v < 0 ? B : C) * s * Math.sin(t)]; };
  const CELDAS = []; for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) { const u = L * Math.sqrt(3) * (i + j / 2) * 0.62, v = L * 1.5 * j * 0.62; if (Math.hypot(u, v) < Math.PI / 2 - 0.02) CELDAS.push([u, v]); }
  const esquina = ([u, v], k, e = 1) => { const a = Math.PI / 3 * k + Math.PI / 6; return [u + L * 0.62 * e * Math.cos(a), v + L * 0.62 * e * Math.sin(a)]; };
  const celda = (c, e) => "M" + [0, 1, 2, 3, 4, 5].map(k => punto(...esquina(c, k, e)).map(n).join(" ")).join("L") + "z";
  const PANAL = CELDAS.map(c => [0, 1, 2].map(k => "M" + punto(...esquina(c, k)).map(n).join(" ") + "L" + punto(...esquina(c, k + 1)).map(n).join(" ")).join("")).join("");
  const arco = (r, a, b) => { const p = t => `${n(X + A * r * Math.cos(t))} ${n(Y - B * r * Math.sin(t))}`; return `M${p(a)}A${n(A * r)} ${n(B * r)} 0 0 ${a > b ? 1 : 0} ${p(b)}`; };
  const radial = (id, alto, l, c = MENTA) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${X} ${Y}) scale(${A} ${alto})">${l.map(([o, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</radialGradient>`;
  const POSTES = [12, 33, 71, 109, 147, 168].map(g => g * Math.PI / 180);
  const poste = (x, y, e) => `<g transform="translate(${n(x)} ${n(y)}) scale(${e})"><ellipse rx="11" ry="3.4" fill="${MENTA}" opacity=".3"/><path d="M-6 0l1.6 -5h8.8l1.6 5z" fill="#8d8499"/><path d="M0 0v-5h4.4l1.6 5z" fill="#6d6480"/><rect x="-2" y="-11" width="4" height="6.5" fill="#cfc6d4"/><circle cy="-12.5" r="3.4" fill="${MENTA}"/><circle cx="-.9" cy="-13.4" r="1.1" fill="#fff" opacity=".8"/></g>`;
  // Lo que queda detrás de los edificios: el borde del fondo y su resplandor en el suelo
  const detras = () => `<g pointer-events="none"><path d="${FONDO}" fill="none" stroke="${MENTA}" stroke-width="7" opacity=".12"/><path d="${FONDO}" fill="none" stroke="${MENTA}" stroke-width="1.6" opacity=".45"/></g>`;
  /* Lo que queda delante. w: { noche: 0 a 1, x: dónde está el sol o la luna, astro: cuánto brilla, orbe: [x, y] de la bola del generador } */
  function delante(w) {
    const f = 1 + 0.25 * w.noche, t = Math.max(0.55, Math.min(Math.PI - 0.55, Math.PI / 2 - (w.x - X) / 420)), [ox, oy] = w.orbe, oa = Y - B * Math.sqrt(1 - ((ox - X) / A) ** 2) + 3;
    const cuerpo = [[0, 0.015], [0.55, 0.035], [0.8, 0.09], [0.93, 0.2], [1, 0.4]].map(([o, a]) => [o, n(a * f * 100) / 100]), red = [[0, 0.05], [0.5, 0.1], [0.85, 0.34], [1, 0.6]];
    const red0 = w.nieve && !w.noche ? "#4fc4b4" : CLARO, aro = w.noche ? MENTA : "#4ad0bd", o5 = w.noche ? 0.55 : 0.75;   // de día, y más con nieve, el borde va más oscuro para que se vea
    return `<defs>${radial("ca-a", B, cuerpo)}${radial("ca-b", C, cuerpo)}${radial("ca-r", B, red, red0)}${radial("ca-s", C, red.map(([o, a]) => [o, a * 0.6]), red0)}<linearGradient id="ca-h" x1="0" x2="0" y1="1" y2="0"><stop stop-color="${CLARO}" stop-opacity=".65"/><stop offset="1" stop-color="${CLARO}" stop-opacity="0"/></linearGradient><clipPath id="ca-t"><path d="M-80 100H720V${Y}H-80z"/></clipPath><clipPath id="ca-u"><path d="M-80 ${Y}H720V620H-80z"/></clipPath></defs>
<path d="M${X - A} ${Y}A${A} ${B} 0 0 1 ${X + A} ${Y}z" fill="url(#ca-a)"/><path d="${BASE}z" fill="url(#ca-b)"/>
<path d="${PANAL}" clip-path="url(#ca-t)" fill="none" stroke="url(#ca-r)" stroke-width="1.1"/><path d="${PANAL}" clip-path="url(#ca-u)" fill="none" stroke="url(#ca-s)" stroke-width="1"/>
<path d="M${ox - 5} ${oy}L${ox - 1.6} ${n(oa)}h3.2L${ox + 5} ${oy}z" fill="${CLARO}" opacity=".35"/><path d="M${ox} ${oy}V${n(oa)}" stroke="#fff" stroke-width="1.2" opacity=".7"/><ellipse cx="${ox}" cy="${n(oa + 2)}" rx="20" ry="5" transform="rotate(-38 ${ox} ${n(oa + 2)})" fill="${CLARO}" opacity=".3"/><ellipse cx="${ox}" cy="${n(oa + 1)}" rx="9" ry="2.6" transform="rotate(-38 ${ox} ${n(oa + 1)})" fill="#fff" opacity=".65"/>
<path d="${arco(0.985, Math.PI, 0)}" fill="none" stroke="${MENTA}" stroke-width="11" opacity=".16"/><path d="${ARCO}" fill="none" stroke="${aro}" stroke-width="5" opacity="${o5}"/><path d="${ARCO}" fill="none" stroke="${CLARO}" stroke-width="1.7" opacity=".95"/>
<path d="${arco(0.945, t + 0.34, t - 0.34)}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${n(0.5 * w.astro * 10) / 10}"/><path d="${arco(0.945, t - 0.42, t - 0.5)}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${n(0.45 * w.astro * 10) / 10}"/>
<path d="${BASE}" fill="none" stroke="${MENTA}" stroke-width="10" opacity=".18"/><path d="${BASE}" fill="none" stroke="${aro}" stroke-width="3.6" opacity="${o5}"/><path d="${BASE}" fill="none" stroke="${CLARO}" stroke-width="1.3" opacity=".95"/>${POSTES.map(a => poste(X + A * Math.cos(a), Y + C * Math.sin(a), 0.75 + 0.35 * Math.sin(a))).join("")}`;
  }
  // Latido: una ola de luz que sube por el panal desde la base. Un trazo ancho que se mueve, recortado a la cúpula
  const ola = () => `<defs><linearGradient id="ca-o" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="120"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="ca-m" maskUnits="userSpaceOnUse" x="-80" y="100" width="800" height="520"><rect data-ola x="-80" y="0" width="800" height="120" fill="url(#ca-o)" transform="translate(0 600)"/></mask></defs><g mask="url(#ca-m)"><path d="${CONTORNO}" fill="${MENTA}" opacity=".1"/><path d="${PANAL}" fill="none" stroke="${CLARO}" stroke-width="1.5" opacity=".75"/></g>`;
  // Impacto en un punto (x, y): las celdas se encienden desde ahí, en anillos
  function golpe(g, x, y) {
    let u = (x - X) / A, v = (y - Y) / (y < Y ? B : C), r = Math.hypot(u, v); if (r > 0.97) { u *= 0.97 / r; v *= 0.97 / r; r = 0.97; } const k = r ? Math.asin(r) / r : 1; u *= k; v *= k;
    CELDAS.map(c => [c, Math.hypot(c[0] - u, c[1] - v)]).filter(c => c[1] < 0.52).forEach(([c, d]) => {
      const e = document.createElementNS("http://www.w3.org/2000/svg", "path"), f = 1 - d / 0.56; e.setAttribute("d", celda(c, 0.9)); e.setAttribute("fill", d < 0.1 ? "#ffffff" : d < 0.28 ? CLARO : MENTA); e.style.opacity = 0; g.append(e);
      e.animate([{ opacity: 0 }, { opacity: 0.85 * f, offset: 0.18 }, { opacity: 0 }], { duration: 700 + 300 * f, delay: d * 900, easing: "ease-out" }).onfinish = () => e.remove();
    });
  }
  // Las dos animaciones van en su propio dibujo, que solo existe mientras duran. marco: el viewBox de la escena
  const capa = (e, marco, nombre) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("class", "suelo campo"); s.setAttribute("viewBox", marco); s.setAttribute("aria-hidden", "true"); s.dataset.momento = nombre; e.after(s); return s; };
  function latir(e, marco) {
    if (e.parentNode.querySelector("[data-momento=ola]")) return; const s = capa(e, marco, "ola"); s.innerHTML = ola(); const o = s.querySelector("[data-ola]"), t0 = performance.now(); o.setAttribute("transform", "translate(0 590)");
    const i = setInterval(() => { const k = (performance.now() - t0) / 2200; if (k >= 1 || !s.isConnected) { clearInterval(i); s.remove(); return; } o.setAttribute("transform", `translate(0 ${(590 - 560 * (1 - (1 - k) ** 1.6)).toFixed(1)})`); }, 50);
  }
  // Disparo desde (x0, y0) que el escudo para en (x, y)
  function parar(e, marco, x0, y0, x, y) {
    const s = e.parentNode.querySelector("[data-momento=golpes]") || capa(e, marco, "golpes"), r = document.createElementNS("http://www.w3.org/2000/svg", "path"); r.setAttribute("d", `M${n(x0)} ${n(y0)}L${n(x)} ${n(y)}`); r.setAttribute("stroke", "#ff7a66"); r.setAttribute("stroke-width", "2.4"); r.setAttribute("stroke-linecap", "round"); s.append(r);
    r.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], 260).onfinish = () => r.remove(); r.style.opacity = 0; golpe(s, x, y); clearTimeout(s.fin); s.fin = setTimeout(() => s.remove(), 2600);
  }
  window.Campo = { latir, parar,  detras, delante, ola, golpe };
})();
