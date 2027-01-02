/* Los seis edificios de la colonia y las sombras que proyectan. Cada uno se dibuja centrado en x = 0 y con el suelo en y = 0, y gana piezas y detalles en los niveles 3, 6, 9, 12 y 15.
   Los volúmenes tienen un frente y un costado (a la derecha): la luz decide cuál queda a oscuras. L, la luz del momento, sale de luz() */
(function () {
  const fase = l => Math.max(0, Math.min(5, Math.floor(l / 3))), torre = l => 78 + Math.min(3, fase(l)) * 20, radio = l => 24 + Math.min(3, fase(l)) * 4, lim = x => Math.max(0, Math.min(1, x)), n1 = x => +x.toFixed(1), rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const MURO = "#fbd9bd", TIERRA = "#f2bfa3", CLARO = "#fff1e8", NEGRO = "#4a2036", VIDRIO = "#5b2740", TEJA = "#d98f7a", NARANJA = "#ff9b73", MENTA = "#74e3d0", METAL = "#c9a7a0";
  let L = { m: 1, lat: 0.45, fre: 0, brillo: 0.2, k: 0.5, s: 0.3, f: 0.5 };
  const p = (d, c, o) => o !== undefined && o < 0.015 ? "" : `<path d="${d}" fill="${c}"${o === undefined ? "" : ` opacity="${+o.toFixed(2)}"`}/>`, caj = (x, y, w, h) => `M${n1(x)} ${n1(y)}h${n1(w)}v${n1(h)}h${n1(-w)}z`, r = (x, y, w, h, c, o) => p(caj(x, y, w, h), c, o);
  const t = (d, c, w = 1, o) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"${o === undefined ? "" : ` opacity="${o}"`}/>`, bola = (x, y, R, c, o) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${R}" fill="${c}"${o === undefined ? "" : ` opacity="${o}"`}/>`;
  // Lo oscuro y lo iluminado de una cara: del costado (d) y del frente (a)
  const costado = d => p(d, NEGRO, L.lat) + p(d, "#ffe2b0", L.brillo * lim(-L.m)), frente = d => p(d, NEGRO, L.fre) + p(d, "#ffe2b0", 0.7 * L.brillo * lim(L.m));
  const caja = (x, y, w, h, c = MURO, q = 0.38) => { const a = n1(w * (1 - q)); return r(x, y, w, h, c) + frente(caj(x, y, a, h)) + costado(caj(x + a, y, w - a, h)); };
  const tubo = (x, y, w, h, c = MURO) => r(x, y, w, h, c) + `<path d="${caj(x, y, w, h)}" fill="url(#ed-tubo)"/>`, forma = (d, c, g = "ed-tubo") => p(d, c) + `<path d="${d}" fill="url(#${g})"/>`;
  const bajo = (x, y, w, h = 4, o = 0.32) => r(x, y, w, h, NEGRO, o);   // la sombra que deja un saliente justo debajo
  // Ventana con marco, alféizar y un reflejo en el cristal
  const ven = (x, y, w = 7, h = 9, c = CLARO) => r(x - 1.2, y - 1.2, w + 2.4, h + 2.4, c) + r(x, y, w, h, VIDRIO) + p(`M${n1(x)} ${n1(y + h * 0.7)}L${n1(x + w * 0.7)} ${n1(y)}h${n1(w * 0.3)}L${n1(x)} ${n1(y + h)}z`, "#ffffff", 0.16) + r(x - 2, y + h + 1, w + 4, 1.6, TEJA);
  const baranda = (x, y, w, h = 7) => t(`${rep(Math.round(w / 5) + 1, i => `M${n1(x + i * w / Math.round(w / 5))} ${y}v${-h}`)}M${x} ${y - h}h${w}M${x} ${n1(y - h / 2)}h${w}`, CLARO, 1.1);
  const escala = (x, y, h, w = 5) => t(`M${x} ${y}v${-h}M${x + w} ${y}v${-h}${rep(Math.floor(h / 4), i => `M${x} ${y - 2 - i * 4}h${w}`)}`, NEGRO, 0.9, 0.65), remaches = (x, y, n, p0 = 6) => `<path d="${rep(n, i => `M${n1(x + i * p0)} ${y}h0`)}" stroke="${NEGRO}" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>`;
  const puerta = (x, w = 12, h = 18, c = TEJA) => r(x - 2, -h - 2, w + 4, h + 2, CLARO) + r(x, -h, w, h, c) + r(x + w / 2 - 0.5, -h, 1, h, NEGRO, 0.5) + r(x + 1.5, -h + 3, w / 2 - 3, 5, VIDRIO) + r(x + w / 2 + 1.5, -h + 3, w / 2 - 3, 5, VIDRIO) + charco(x, x + w, 7);
  /* Luz de noche: halos y charcos de luz en el suelo. El color va en rgba, para que no lo oscurezca el tinte de la hora */
  const halo = (x, y, R, o = 0.22) => L.ven > 0.05 ? [1, 0.55].map(q => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(R * q)}" fill="rgba(255,214,130,${(o * L.ven).toFixed(2)})"/>`).join("") : "", charco = (a, b, h = 9) => L.ven > 0.05 ? `<path d="M${a} 0h${b - a}l7 ${h}h${a - b - 14}z" fill="rgba(255,214,130,${(0.3 * L.ven).toFixed(2)})"/>` : "";
  const foquito = (x, y, R = 1.4) => bola(x, y, R, VIDRIO) + halo(x, y, R * 3.6, 0.3);
  const lampara = (x, y) => r(x - 1, y - 2, 2, 2, NEGRO) + bola(x, y + 1, 1.8, VIDRIO) + halo(x, y + 1, 8), pie = (a, b) => p(`M${a - 3} 0q${(b - a) / 2 + 3} 7 ${b - a + 6} 0z`, NEGRO, 0.35);   // pie: la sombra pegada al suelo, que no depende del sol
  // Celosía entre dos puntos en línea recta, de ancho a
  function celosia(x0, y0, x1, y1, a = 5, c = CLARO) {
    const v = Math.abs(y1 - y0) > Math.abs(x1 - x0), N = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (a * 1.3))); let d = v ? `M${x0 - a / 2} ${y0}V${y1}M${x0 + a / 2} ${y0}V${y1}` : `M${x0} ${y0 - a / 2}H${x1}M${x0} ${y0 + a / 2}H${x1}`, z = "";
    for (let i = 0; i <= N; i++) { const q = i / N, x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q, l = (i % 2 ? 1 : -1) * a / 2; z += (i ? "L" : "M") + (v ? `${n1(x + l)} ${n1(y)}` : `${n1(x)} ${n1(y + l)}`); } return t(z, c, 1.1) + t(d, c, 1.7);
  }
  const humo = (k, x, y, e = 1) => `<g class="humo h-${k}" pointer-events="none"><g transform="translate(${x} ${y}) scale(${e})">${[0, 1, 2, 3].map(i => `<circle class="voluta" r="4" style="animation-delay:-${(i * 0.45 + (x * 7 % 5 + 5) * 0.08).toFixed(2)}s" stroke="#fff1e8" stroke-width="8" fill="none"/>`).join("")}</g></g>`;

  const E = {
    mando: l => {
      const f = fase(l), h = torre(l), en = (y, lado) => lado * (38 - 12 * y / 24); let s = pie(f ? -78 : -58, f > 1 ? 78 : 58);
      if (f) s += caja(-78, -24, 26, 24) + r(-80, -26, 29, 3, CLARO) + bajo(-78, -23, 26, 2.5) + ven(-73, -17, 7, 8) + r(-62, -15, 8, 15, TEJA) + t("M-62 -11h8M-62 -7h8M-62 -3h8", NEGRO, 0.8, 0.4) + (f > 1 ? t("M-72 -26v-9M-75 -35h6", CLARO, 1.5) : "");
      if (f > 1) s += caja(52, -52, 26, 52) + r(51, -54, 29, 3.5, CLARO) + bajo(52, -50.5, 26, 3) + [-44, -30, -16].map(y => ven(57, y, 6, 8) + ven(67.5, y, 6, 8)).join("") + tubo(56, -63, 9, 9, METAL) + r(55, -64.5, 11, 2, CLARO) + (f > 2 ? baranda(67, -54, 11, 6) : "");
      if (f > 3) s += caja(-76, -48, 21, 22) + r(-78, -50.5, 25, 3.5, CLARO) + bajo(-76, -47, 21, 2.5) + ven(-73, -41, 5.5, 8) + ven(-64.5, -41, 5.5, 8);
      // Cuerpo bajo, con terraza, puerta y escalones
      s += caja(-54, -36, 108, 36, TIERRA) + t("M-54 -12h108", NEGRO, 0.8, 0.2) + r(-56, -5, 112, 5, TEJA) + r(-56, -5, 112, 1.2, CLARO, 0.5) + bajo(-54, -34.5, 108, 4) + r(-57, -38, 114, 4, CLARO) + [-48, -36, -24, 17, 29, 41].map(x => ven(x, -26, 7, 10)).join("");
      s += baranda(-55, -38, 33) + baranda(22, -38, 33) + puerta(-7, 14, 20) + p("M-13 -23h26l-3 -5h-20z", NARANJA) + bajo(-10, -23, 20, 2) + lampara(-13, -17) + lampara(13, -17) + r(-12, -3.4, 24, 1.8, CLARO) + r(-15, -1.7, 30, 1.9, "#f6dccb");
      // Torre: juntas y el hueco acristalado del ascensor
      s += caja(-20, -h, 40, h - 38) + t(rep(Math.floor((h - 46) / 13), i => `M-20 ${-50 - i * 13}h40`), NEGRO, 0.8, 0.22) + r(-9, -h + 10, 11, h - 52, CLARO) + rep(Math.floor((h - 54) / 7), i => r(-7.5, -h + 11.5 + i * 7, 8, 5.4, VIDRIO)) + bajo(-20, -38.5, 40, -3, 0) + r(13, -h + 8, 2.5, h - 46, METAL) + bajo(-20, -h + 3, 40, 7, 0.4);
      if (f > 3) s += bajo(-20, -83, 40, 5) + r(-27, -87, 54, 4, CLARO) + r(-27, -84.2, 54, 1.4, TEJA) + baranda(-26.5, -87, 53);   // mirador a media torre
      if (f > 4) s += [-1, 1].map(k => t(`M${k * 33} ${-h - 3}v-33`, CLARO, 1.8) + bola(k * 33, -h - 38, 2.8, MENTA)).join("");
      // Cabina de control: cristalera corrida, visera y cubierta
      s += p(`M-20 ${-h + 9}l-14 -9h68l-14 9z`, TIERRA) + costado(`M8 ${-h + 9}v-9h26l-14 9z`) + frente(`M-20 ${-h + 9}l-14 -9h42v9z`) + p(`M-38 ${-h}h76l-12-24h-52z`, CLARO);
      s += p(`M${en(5, -1)} ${-h - 5}H${en(5, 1)}L${en(18, 1)} ${-h - 18}H${en(18, -1)}z`, VIDRIO) + p(`M-25 ${-h - 5}l9 -13h7l-9 13zM-6 ${-h - 5}l9 -13h3l-9 13z`, "#ffffff", 0.18) + t([-22, -11, 0, 11, 22].map(x => `M${x} ${-h - 5}L${n1(x * 0.84)} ${-h - 18}`).join(""), CLARO, 1.5);
      s += costado(`M8 ${-h}h30l-12-24h-18z`) + frente(`M-38 ${-h}h46v-24h-34z`) + r(-41, -h - 1.5, 82, 3.5, TEJA) + r(-41, -h - 1.5, 82, 1.1, CLARO, 0.6) + (f > 4 ? r(-39, -h + 2, 78, 2.2, MENTA) : "") + r(-29, -h - 27, 58, 4, TIERRA) + r(-29, -h - 27, 58, 1.3, CLARO) + bajo(-26, -h - 23, 52, 2.5, 0.25);
      // Azotea: mástil con la baliza, parabólica y antenas
      s += t(`M0 ${-h - 26}v-28`, CLARO, 4) + t(`M-7 ${-h - 36}h14M-5 ${-h - 43}h10`, CLARO, 1.6) + t(`M0 ${-h - 47}L-20 ${-h - 27}M0 ${-h - 47}L20 ${-h - 27}`, CLARO, 0.7, 0.7);
      if (f) s += t(`M-20 ${-h - 27}v-7`, CLARO, 2) + forma(`M-16 ${-h - 43}a11 11 0 0 1 -14 13z`, CLARO, "ed-bola") + t(`M-23 ${-h - 36.5}l-5.5 -6`, NARANJA, 1.4) + bola(-28.5, -h - 42.5, 1.5, NARANJA); if (f > 1) s += t(`M20 ${-h - 27}v-19M17 ${-h - 41}h6M16 ${-h - 36}h8`, CLARO, 1.5); if (f > 4) s += p(`M-15 ${-h - 27}l3 -12h24l3 12z`, CLARO) + p(`M-12 ${-h - 29}l2 -7.5h20l2 7.5z`, VIDRIO) + t(`M-4 ${-h - 29}v-8M4 ${-h - 29}v-8`, CLARO, 1.2) + r(-14, -h - 41, 28, 2.6, TEJA); else if (f > 2) s += r(8, -h - 33, 8, 6, METAL) + t(`M9 ${-h - 31}h6M9 ${-h - 29}h6`, NEGRO, 0.8, 0.5);
      return s + `<circle class="halo" cy="${-h - 56}" r="13"/><circle class="baliza" cy="${-h - 56}" r="6" fill="${MENTA}"/>` + bola(-1.8, -h - 58, 1.8, "#ffffff", 0.6);
    },
    astillero: l => {
      const f = fase(l), n = Math.min(f, 2), X = -16 + n * 60; let s = pie(-88, -30 + n * 60);
      // Grúa de celosía, con su carro, el gancho y la carga
      s += r(X - 7, -5, 14, 5, METAL) + celosia(X, -4, X, -92, 6) + celosia(X + 9, -96, X - 62, -96, 6) + t(`M${X} -110L${X - 56} -98M${X} -110L${X + 9} -98M${X} -99v-12`, CLARO, 1.1) + r(X + 5, -98, 8, 9, TEJA) + r(X - 6, -92, 11, 10, TIERRA) + r(X - 5, -90.5, 6, 5, VIDRIO) + r(X - 55, -94, 9, 4, TEJA) + t(`M${X - 50} -90v15`, CLARO, 1.2) + t(`M${X - 50} -75q4 3 0 5q-3 0 -3 -2`, CLARO, 1.5);
      for (let i = 0; i <= n; i++) {
        const x = -88 + i * 60, arco = (m, y = 0) => `M${x + m} ${y}V-34a${29 - m} ${29 - m} 0 0 1 ${58 - 2 * m} 0V${y}z`;
        s += p(arco(0), MURO) + `<path d="${arco(0)}" fill="url(#ed-tubo)"/>` + t(`M${x + 4} 0v-34a25 25 0 0 1 50 0v34`, NEGRO, 0.8, 0.28) + [-52, -29, 0, 29, 52].map(a => { const q = a * Math.PI / 180, S = Math.sin(q), C = Math.cos(q); return t(`M${n1(x + 29 + 21 * S)} ${n1(-34 - 21 * C)}L${n1(x + 29 + 29 * S)} ${n1(-34 - 29 * C)}`, NEGRO, 1, 0.3); }).join("");
        // El hueco: marco, tres planos hacia el fondo y luces de trabajo
        s += p(arco(7.5), CLARO) + `<path d="M${x + 9} 0v-30a20 20 0 0 1 40 0v30z" fill="${NEGRO}"/><path d="M${x + 14} -3v-27a15 15 0 0 1 30 0v27z" fill="#3a1730"/><path d="M${x + 19} -6v-22a10 10 0 0 1 20 0v22z" fill="#2c1027"/>` + p(`M${x + 9} 0l10 -6h20l10 6z`, "#8a5a5e", 0.55) + [[13, -38], [45, -38], [18, -44], [40, -44]].map(([a, b]) => foquito(x + a, b, 1.3)).join("") + halo(x + 29, -18, 17, 0.14) + charco(x + 9, x + 49, 11);
        // Nave en construcción, sobre los raíles
        s += p(`M${x + 29} -34l12 26h-24z`, NARANJA) + costado(`M${x + 29} -34l12 26h-12z`) + p(`M${x + 29} -28l3.4 8h-6.8z`, VIDRIO) + t(`M${x + 20} -13h18`, CLARO, 1.3, 0.8) + r(x + 15, -8, 28, 2.4, METAL) + t(`M${x + 21} -5.6l-3 5.6M${x + 37} -5.6l3 5.6`, METAL, 1.6) + t(`M${x + 16} 4l5 -9M${x + 42} 4l-5 -9`, CLARO, 1.2, 0.55);
        if (f > 3) s += p(`M${x + 21} -17l-7 9h7zM${x + 37} -17l7 9h-7z`, "#d9705f") + p(`M${x + 24} -8h10l-2 3h-6z`, METAL);   // alas y tobera
        if (f > 4) s += t(`M${x + 8} -2v-28a21 21 0 0 1 42 0v28`, MENTA, 1.6);
        s += r(x + 9, -2, 4, 2, NARANJA) + r(x + 45, -2, 4, 2, NARANJA) + lampara(x + 29, -57.5) + rep(i + 1, j => r(x + 29 - i * 2.5 + j * 5 - 1.5, -53.5, 3, 3, NARANJA)) + r(x - 1, -3, 9, 3, TEJA) + r(x + 50, -3, 9, 3, TEJA);
        if (i) s += tubo(x - 4, -30, 6, 30, METAL) + r(x - 5, -31.5, 8, 2, CLARO);
      }
      if (f > 1) s += p(caj(-96, -11, 11, 11), TEJA) + t("M-96 -11l11 11M-85 -11l-11 11", NEGRO, 0.9, 0.35) + costado(caj(-89, -11, 4, 11)); if (f > 2) s += r(X - 57, -69, 13, 9, TEJA) + t(`M${X - 57} -66h13M${X - 57} -63h13`, NEGRO, 0.8, 0.4) + t(`M${X - 50} -70l-6 1M${X - 50} -70l6 1`, CLARO, 0.9);
      // Cabina de control sobre los hangares, depósito y antena
      if (f > 2) s += r(27, -62, 8, 24, TIERRA) + costado(caj(31, -62, 4, 24)) + caja(18, -80, 26, 19) + r(16, -82, 30, 3.4, CLARO) + r(20, -75, 22, 7.5, VIDRIO) + t("M27 -75v7.5M35 -75v7.5", CLARO, 1.3) + r(16, -62.5, 30, 2.4, TEJA);
      if (f > 3) s += tubo(-35, -62, 12, 24, CLARO) + p("M-36 -61a7 7 0 0 1 14 0z", TEJA) + r(-35, -53, 12, 4, NARANJA); if (f > 4) s += t("M38 -82v-10", CLARO, 1.6) + bola(38, -93, 2.4, MENTA) + forma("M19 -93a8 8 0 0 0 10 9.5z", CLARO, "ed-bola") + t("M24 -87v5", CLARO, 1.6);
      return s + `<path d="M-59 -60v-20" stroke="#fff1e8" stroke-width="4" fill="none"/>` + t("M-64 -68h10", CLARO, 1.5) + `<circle cx="-59" cy="-81" r="6" fill="${MENTA}"/><g transform="translate(-59 -81)"><g class="aviso-vuelo" opacity="0"><circle class="resplandor" r="17"/><circle class="aro" r="10.5"/><circle class="luz" r="8"/></g></g>`;
    },
    planta: l => {
      const f = fase(l); let s = pie(-66, f > 3 ? 88 : 78);
      for (let i = 0; i <= Math.min(f, 3); i++) { const x = -60 + i * 24, h = 88 + (i % 2) * 18; s += tubo(x, -h, 14, h - 44, TIERRA) + [[7, 6], [20, 6]].map(([a, b]) => r(x, -h + a, 14, b, i % 2 ? TEJA : NARANJA)).join("") + `<path d="${caj(x, -h + 7, 14, 19)}" fill="url(#ed-tubo)"/>` + r(x - 2, -h - 1, 18, 4, CLARO) + bajo(x, -h + 3, 14, 2) + escala(x + 8, -44, h - 60, 4) + r(x - 2, -48, 18, 4, TEJA) + humo("planta", x + 7, -h - 2); }
      if (f > 3) s += bajo(-60, -66.5, 86, 2.5, 0.25) + r(-64, -70, 94, 3.4, CLARO) + baranda(-63, -70, 92, 7);   // pasarela entre chimeneas
      if (f > 4) s += [0, 1, 2, 3].map(i => r(-60 + i * 24, -79.5, 14, 3, MENTA)).join("");
      s += caja(-66, -44, 100, 44) + r(-68, -46, 104, 4, CLARO) + bajo(-66, -42, 100, 4) + r(-67, -5, 102, 5, TEJA) + t("M-41 -42v37M-16 -42v37M9 -42v37", NEGRO, 0.8, 0.22) + [-60, -50, -35, -25].map(x => ven(x, -33, 6.5, 8)).join("");
      // Portón, rejillas y cuadro de mandos
      s += r(-62, -19, 22, 19, CLARO) + r(-60, -17, 18, 17, TEJA) + t("M-60 -13h18M-60 -9h18M-60 -5h18", NEGRO, 0.9, 0.35) + lampara(-51, -21) + r(-34, -17, 15, 8, NEGRO, 0.55) + t("M-33 -15h13M-33 -13h13M-33 -11h13", METAL, 0.9) + bola(-9, -29, 4.6, CLARO) + t("M-9 -29l2.4 -2.4", NARANJA, 1.3) + t("M-12.6 -27.4a4 4 0 0 1 .6 -4.2", MENTA, 1.1);
      // Depósito con remaches, escalerilla y banda
      s += forma("M40 0v-40a19 19 0 0 1 38 0v40z", CLARO) + r(40, -26, 38, 7, NARANJA) + `<path d="${caj(40, -26, 38, 7)}" fill="url(#ed-tubo)"/>` + t("M40 -40h38M40 -12h38", NEGRO, 0.8, 0.3) + remaches(43, -37.5, 6, 6.4) + remaches(43, -9.5, 6, 6.4) + escala(66, 0, 42, 5) + r(38, -3, 42, 3, TEJA) + r(55, -62, 8, 4, METAL) + t("M52 -63h14", NARANJA, 2);
      // Tuberías: cada mejora añade una
      const cano = (d, c) => t(d, NEGRO, 5.6, 0.3) + t(d, c, 4.2) + t(d, "#ffffff", 1, 0.45);
      s += cano("M0 -29H46", METAL) + r(8, -32.5, 3, 7, TEJA) + r(34, -32.5, 3, 7, TEJA) + t("M22 -29v-6M18.5 -35h7", NARANJA, 1.8); if (f) s += cano("M-5 -5V-17H46", TEJA) + r(14, -20.5, 3, 7, CLARO) + bola(-5, -17, 3, CLARO);
      if (f > 1) s += cano("M25 -46V-54H59V-50", METAL) + r(23, -50, 4.5, 3, TEJA) + tubo(0, -12, 9, 12, TIERRA) + r(-1, -13.5, 11, 2, CLARO) + tubo(14, -12, 9, 12, TIERRA) + r(13, -13.5, 11, 2, CLARO); if (f > 2) s += baranda(-66, -46, 6) + baranda(28, -46, 7, 6) + r(25, -9, 8, 6, NEGRO, 0.6) + bola(27.5, -6, 1.2, MENTA) + bola(30.7, -6, 1.2, NARANJA);
      if (f > 3) s += tubo(79, -30, 9, 30, TIERRA) + r(78, -31.5, 11, 2.4, CLARO) + r(79, -18, 9, 3, NARANJA); if (f > 4) s += bola(-26.5, -13, 8, CLARO) + bola(-26.5, -13, 6.2, MENTA) + bola(-28.5, -15, 2, "#ffffff", 0.6) + r(40, -17, 38, 2.2, MENTA);   // núcleo de plasma
      return s;
    },
    taller: l => {
      const f = fase(l); let s = pie(-56, f > 2 ? 79 : f ? 62 : 28);
      s += [-40, -12].map(x => tubo(x, -76, 7, 24, TIERRA) + r(x - 1.3, -77.5, 9.6, 2.6, CLARO) + r(x, -70, 7, 3, NARANJA) + humo("taller", x + 3.5, -77, 0.55)).join("");
      if (f) s += caja(30, -38, 32, 38, TIERRA) + r(28, -40, 36, 3.6, CLARO) + bajo(30, -36.5, 32, 3) + ven(35, -28, 8, 9) + ven(49, -28, 8, 9) + r(30, -4, 32, 4, TEJA) + (f > 2 ? r(36, -13, 20, 9, NEGRO, 0.5) + t("M37 -11h18M37 -8.7h18M37 -6.4h18", METAL, 1) : "");
      if (f > 1) s += celosia(46, -40, 46, -80, 5) + celosia(49, -82, 3, -82, 5) + t("M9 -79.5v7", CLARO, 1.2) + t("M9 -72.5q3.5 2.5 0 4.4q-2.6 0 -2.6 -1.8", CLARO, 1.4) + r(42, -86, 9, 5, TEJA);
      if (f > 2) s += tubo(65, -36, 14, 36, CLARO) + p("M64 -35a8 8 0 0 1 16 0z", TEJA) + r(65, -24, 14, 4, NARANJA) + escala(70, 0, 34, 4);
      if (f > 3) s += caja(51, -58, 13, 18, MURO) + r(49.5, -60, 16, 3, CLARO) + ven(54, -53, 7, 7) + caja(30, -52, 11, 12, MURO) + r(28.5, -54, 14, 3, CLARO) + r(32.5, -49, 6, 5, NEGRO, 0.5); if (f > 4) s += t("M58 -60v-14M54 -69h8", CLARO, 1.6) + bola(58, -76, 2.6, MENTA);
      // Nave con el tejado en dientes de sierra y sus claraboyas
      const casco = "M-56 0v-50l28 -18v18l28 -18v18l28 -18v68z"; s += p(casco, MURO) + frente("M-56 0v-50l28 -18v18l28 -18v68z") + costado("M0 0v-50l28 -18v68z") + [-56, -28, 0].map(x => p(`M${x + 4} -48.5l20 -13v8.5l-20 7z`, VIDRIO) + p(`M${x + 9} -50.2l5 -4.9v7l-5 1.7z`, "#ffffff", 0.2) + t(`M${x + 10.5} -52.5v4.3M${x + 17} -57v6.6`, CLARO, 1.2) + t(`M${x - 1.5} -49l29.5 -19`, CLARO, 2.6)).join("") + t("M-28 -50v-16M0 -50v-16", NEGRO, 1.4, 0.3);
      s += r(-57, -4, 86, 4, TEJA) + t("M-56 -42h84", NEGRO, 0.9, 0.22) + t("M-5 -40v36M28 -40v36", NEGRO, 0.8, 0.2);
      // Portón a medio subir: dentro, la nave en reparación
      s += r(-48.5, -35, 39, 35, CLARO) + r(-46, -32, 34, 32, NEGRO) + p("M-46 0l7 -7h20l7 7z", "#8a5a5e", 0.5) + r(-43, -15, 7, 8, "#6d3a4c") + t("M-43 -11h7", METAL, 1) + p("M-29 -24l12 20h-24z", "#ff8d92") + costado("M-29 -24l12 20h-12z") + p("M-29 -18l3 6h-6z", VIDRIO) + r(-42, -4, 26, 2, METAL) + r(-46, -32, 34, 8, TEJA) + t("M-46 -29.5h34M-46 -27h34", NEGRO, 0.9, 0.4) + r(-46, -24.6, 34, 1.6, CLARO) + foquito(-37, -20.5) + foquito(-21, -20.5) + halo(-29, -11, 12, 0.14) + charco(-46, -12, 11);
      if (f > 3) s += t("M-16 -4v-9l-6 -5", NARANJA, 2.4) + bola(-16, -13, 1.6, CLARO) + r(-18.5, -4, 5, 2, NEGRO); if (f > 4) s += t("M-47.3 0v-33.7h36.6V0", MENTA, 1.6) + bola(-22.5, -18.5, 1.6, MENTA) + halo(-22.5, -18.5, 6, 0.4);   // brazo soldador
      // Rueda dentada, puerta de servicio, cajas y bidón
      s += `<g transform="translate(12 -32)">${[0, 45, 90, 135].map(a => `<path transform="rotate(${a})" d="M-1.6 -8h3.2v16h-3.2z" fill="${NARANJA}"/>`).join("")}${bola(0, 0, 5.8, NARANJA)}${f > 4 ? bola(0, 0, 2.8, MENTA) : bola(0, 0, 2.4, NEGRO, 0.7)}</g>` + puerta(6, 9, 15, TIERRA);
      s += tubo(-64, -11, 7, 11, NARANJA) + t("M-64 -7.5h7M-64 -4h7", NEGRO, 0.8, 0.4); if (f) s += r(18, -9, 9, 9, TEJA) + t("M18 -9l9 9M27 -9l-9 9", NEGRO, 0.9, 0.4); if (f > 1) s += r(20, -16, 7, 7, TIERRA) + t("M20 -12.5h7", NEGRO, 0.9, 0.4);
      return s;
    },
    observatorio: l => {
      const f = fase(l), gajo = k => `M0 -68a${n1(38 * Math.abs(k))} 38 0 0 ${k > 0 ? 1 : 0} ${n1(38 * k)} 38`; let s = pie(f > 2 ? -58 : -36, f ? 56 : 36); const a = f > 1 ? 14 : 0;
      if (f) s += tubo(36, -17 - a, 20, 17 + a, MURO) + forma(`M35 ${-17 - a}a11 11 0 0 1 22 0z`, CLARO, "ed-bola") + r(34.5, -18 - a, 23, 2.4, TEJA) + ven(43, -12, 6, 7) + (a ? ven(43, -26, 6, 7) + p("M44 -42l3 -1v10h-3z", NEGRO, 0.7) : "");
      if (f > 2) s += r(-55, -3, 15, 3, TEJA) + t("M-51 -3l3.5 -18l3.5 18M-50 -9h5", CLARO, 1.7) + forma("M-43 -33a15 15 0 0 1 -20 17z", CLARO, "ed-bola") + t("M-53.5 -23.5l-5.5 -8.5M-45 -31l-14 -1M-61 -18l2 -14", METAL, 1.1) + bola(-59, -32.5, 1.9, f > 4 ? MENTA : NARANJA);   // radiotelescopio
      s += caja(-34, -30, 68, 30) + r(-35, -4, 70, 4, TEJA) + bajo(-34, -28, 68, 4) + [-27, -17, 21].map(x => ven(x, -21, 6.5, 9)).join("") + puerta(-5, 11, 17) + lampara(-9, -16) + lampara(10, -16) + r(-8, -1.8, 17, 1.8, CLARO);
      // Cúpula de gajos sobre su raíl
      s += forma("M-38 -30a38 38 0 0 1 76 0z", CLARO, "ed-bola") + t([-0.78, -0.4, 0.4, 0.78].map(gajo).join("") + "M-33 -49h66", NEGRO, 0.8, 0.22) + r(-40, -33, 80, 5, TEJA) + r(-40, -33, 80, 1.3, CLARO, 0.7) + remaches(-36, -30.4, 13, 6);
      // Ranura y telescopio, con sus anillos y la lente
      s += p("M-12 -32L10 -69q9 1 16 6L8 -32z", NEGRO) + p("M-14 -32L8 -69.5l3 .4L-10 -32zM7 -32L25 -63.5l2.6 1.6L10.5 -32z", METAL);
      s += `<g transform="translate(-2 -39) rotate(31)">${r(-6, -25, 12, 27, CLARO)}${r(-7.5, -48, 15, 25, MURO)}<path d="M-7.5 -48h15v50h-15z" fill="url(#ed-tubo)"/>${r(-9, -50, 18, 5, TEJA)}${r(-8.5, -26, 17, 3.4, NARANJA)}${r(-7, -12, 14, 2.4, METAL)}${r(-8, -53.5, 16, 4, MENTA)}${r(8, -38, 4, 15, METAL)}${r(7.5, -40, 5, 2.5, MENTA)}</g>`;
      if (f > 3) s += `<g transform="translate(-2 -39) rotate(31)">${r(-14.5, -34, 6.5, 27, METAL)}${r(-15.5, -36, 8.5, 3.5, TEJA)}${r(-15, -38.5, 7.5, 3, MENTA)}${r(-14.5, -20, 6.5, 2, NARANJA)}</g>` + baranda(-39, -33, 78, 7);
      if (f > 1) s += escala(-31, -32, 15, 4) + t("M-37 -33v-9M-41 -42h8M-37 -42l-4 -4M-37 -42l4 -4", CLARO, 1.3); if (f > 2) s += r(24, -38.5, 8, 6, METAL) + bola(28, -35.5, 1.5, MENTA);
      if (f > 4) s += (L.ven > 0.05 ? `<path d="M27.6 -84.5l27 -45" stroke="${MENTA}" stroke-width="2.2" opacity="${(0.5 * L.ven).toFixed(2)}"/>` : "") + [-34, -23, -12, 12, 23, 34].map(x => bola(x, -30.5, 1.6, MENTA)).join("") + t("M46 -42v-9", CLARO, 1.4) + bola(46, -52, 2, MENTA);   // láser guía
      return s;
    },
    escudo: (l, on) => {
      const f = fase(l), R = radio(l), y = -48 - R, C = f > 2 ? 27 : 17, c = on ? MENTA : "#87606d", aro = (a, b, g, del) => `<path transform="translate(0 ${y}) rotate(${g})" d="M${-a} 0A${a} ${b} 0 0 ${del ? 0 : 1} ${a} 0" stroke="${del ? CLARO : METAL}" stroke-width="2.4" fill="none"/>`; let s = pie(-50, 50);
      // Condensadores a los lados, con sus cables
      s += [-1, 1].map(k => { const x = k * 46 - 5; return t(`M${k * 46} ${1 - C}Q${k * 42} ${-17 - C} ${k * 25} ${-13 - C * 0.9}`, NEGRO, 2.4, 0.7) + tubo(x, -C, 10, C, METAL) + r(x - 1, -C - 1.5, 12, 2.6, CLARO) + r(x, -11, 10, 2.4, c) + (f > 2 ? r(x, -19, 10, 2.4, c) : "") + (f > 4 ? t(`M${k * 46} ${-C}v-6`, CLARO, 2) + bola(k * 46, -C - 9, 4.2, c) : "") + r(x - 1, -2, 12, 2, TEJA); }).join("");
      s += p("M-38 0l14 -40h48l14 40z", MURO) + frente("M-38 0l14 -40h30v40z") + costado("M6 0v-40h18l14 40z") + r(-40, -4, 80, 4, TEJA) + t("M-28.5 -27h57M-33 -14h66", NEGRO, 0.9, 0.28) + remaches(-26, -24, 10, 5.8) + r(-26, -42, 52, 4, CLARO) + bajo(-24, -38, 48, 3) + p("M-25 0l5 -24h6l-3 24zM25 0l-5 -24h-6l3 24z", TIERRA) + puerta(-6, 12, 17) + lampara(0, -21);
      s += [0, 1, 2].map(i => r(-15 + i * 2, -45 - i * 3, 30 - i * 4, 2.2, i % 2 ? CLARO : NARANJA)).join("");   // bobina
      // La esfera: los anillos pasan por detrás y por delante
      s += (on ? bola(0, y, R + 5, MENTA, 0.16) : "") + aro(R + 9, 9, -16, 0) + (f > 1 ? aro(R + 8, 8, 20, 0) : "") + (f > 3 ? aro(R + 10, 11, 62, 0) : "") + (f > 4 ? t(`M-9 ${y - R + 2}l3 -11h12l3 11`, CLARO, 2.4) + bola(0, y - R - 11, 3.6, c) : "") + `<circle cy="${y}" r="${R}" fill="${c}"/><circle cy="${y}" r="${R}" fill="url(#ed-bola)"/>` + (on ? bola(0, y, n1(R * 0.62), "#ffffff", 0.14) + bola(0, y, n1(R * 0.34), "#ffffff", 0.22) : "") + `<path d="M${-R * 0.5} ${y - R * 0.3}q${R * 0.3} ${-R * 0.5} ${R * 0.8} ${-R * 0.3}" stroke="#ffffff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/>` + aro(R + 9, 9, -16, 1) + (f > 1 ? aro(R + 8, 8, 20, 1) : "") + (f > 3 ? aro(R + 10, 11, 62, 1) : "");
      s += t(`M${-R - 7} ${y}a${R + 7} ${R + 7} 0 0 0 ${2 * R + 14} 0`, CLARO, 6) + t(`M${-R - 5} ${y + 3}a${R + 5} ${R + 5} 0 0 0 ${2 * R + 10} 0`, NEGRO, 1.2, 0.3) + [-1, 1].map(k => r(k * (R + 7) - 5, y - 4, 10, 6, TEJA) + bola(k * (R + 7), y - 6, 3, c)).join(""); if (f > 4) s += r(-36.5, -4, 73, 1.8, c) + r(-25, -40.6, 50, 1.6, c); if (f) s += (f > 3 ? [-50, 50, -22, 22] : [-50, 50]).map(a => `<path transform="translate(0 ${y}) rotate(${a})" d="M-4 ${R + 3}h8v8h-8z" fill="${NARANJA}"/>`).join("");
      return s;
    }
  };
  // Silueta de cada edificio, para su sombra: todas las piezas giran en el mismo sentido, así que se funden en una sola
  const arco = (x, y, R) => `M${n1(x - R)} ${n1(y)}a${R} ${R} 0 0 1 ${2 * R} 0a${R} ${R} 0 0 1 ${-2 * R} 0z`, S = {
    mando: l => { const f = fase(l), h = torre(l); return (f > 3 ? caj(-78, -50, 25, 25) + caj(-27, -94, 54, 11) : "") + (f > 4 ? caj(-14, -h - 41, 28, 15) + caj(-34, -h - 38, 2, 38) + caj(32, -h - 38, 2, 38) + arco(-33, -h - 38, 3) + arco(33, -h - 38, 3) : "") + caj(-57, -38, 114, 38) + caj(-20, -h, 40, h) + `M-38 ${-h}l12 -27h52l12 27l-18 9h-40z` + caj(-2, -h - 54, 4, 30) + arco(0, -h - 56, 6) + (f ? caj(-80, -26, 29, 26) + `M-16 ${-h - 43}a11 11 0 0 1 -14 13z` + caj(-21, -h - 34, 2, 8) + arco(-28.5, -h - 42.5, 2) : "") + (f > 1 ? caj(51, -54, 29, 54) + caj(56, -64, 9, 12) + caj(19, -h - 46, 2, 20) + caj(17, -h - 42, 6, 2) + caj(16, -h - 37, 8, 2) : "") + caj(-41, -h - 1, 82, 5) + caj(-29, -h - 27, 58, 4) + caj(-7, -h - 37, 14, 2) + caj(-5, -h - 44, 10, 2); },
    astillero: l => { const n = Math.min(fase(l), 2), X = -16 + n * 60; return rep(n + 1, i => `M${-88 + i * 60} 0v-34a29 29 0 0 1 58 0v34z`) + caj(X - 3, -98, 6, 98) + caj(X - 62, -99, 73, 6) + caj(X - 1, -111, 2, 14) + caj(X - 51, -94, 2, 24) + caj(-61, -80, 4, 22) + arco(-59, -81, 6) + (n > 1 && fase(l) > 2 ? caj(27, -62, 8, 24) + caj(16, -82, 30, 22) : "") + (fase(l) > 3 ? caj(-36, -66, 13, 28) : ""); },
    planta: l => (fase(l) > 3 ? caj(-64, -76, 94, 9) + caj(78, -32, 11, 32) : "") + rep(Math.min(3, fase(l)) + 1, i => { const h = 89 + (i % 2) * 18; return caj(-61 + i * 24, -h, 16, h); }) + caj(-68, -46, 104, 46) + "M40 0v-40a19 19 0 0 1 38 0v40z" + caj(55, -64, 8, 8),
    taller: l => { const f = fase(l); return "M-56 0v-50l28 -18v18l28 -18v18l28 -18v68z" + caj(-41, -78, 9, 30) + caj(-13, -78, 9, 30) + (f ? caj(28, -40, 36, 40) : "") + (f > 1 ? caj(43.5, -84, 5, 46) + caj(3, -84.5, 46, 5) + caj(8, -80, 2, 12) : "") + caj(-64, -11, 7, 11) + (f > 2 ? caj(64, -40, 16, 40) : "") + (f > 3 ? caj(50, -60, 16, 24) + caj(28, -54, 14, 18) : ""); },
    observatorio: l => caj(-35, -30, 70, 30) + "M-40 -30a39 38 0 0 1 80 0z" + "M8 -65l16 -24l15 9l-16 26z" + (fase(l) ? (a => caj(36, -17 - a, 20, 17 + a) + `M35 ${-17 - a}a11 11 0 0 1 22 0z`)(fase(l) > 1 ? 14 : 0) : "") + (fase(l) > 2 ? caj(-52, -20, 9, 20) + "M-43 -33q0 15 -11 21l-9 -4z" : ""),
    escudo: l => { const R = radio(l), C = fase(l) > 2 ? 28 : 18; return "M-40 0l16 -42h48l16 42z" + caj(-13, -52, 26, 12) + arco(0, -48 - R, R + 4) + caj(-51, -C, 10, C) + caj(41, -C, 10, C); }
  };
  /* Luz del momento. d: por dónde va el astro, de 0 (sale) a 1 (se pone); fuerza: 1, sol despejado; 0, sin sombras; luna: si es de noche.
     El astro está a la vista, en x = -20 + 680 d, así que cada cosa recibe la luz según quede a un lado u otro de él: en(x) prepara la de lo que está en x.
     m, de dónde le viene (1, izquierda; -1, derecha); k y s, cuánto se alarga su sombra hacia un lado y hacia quien mira */
  function luz(d, fuerza, luna, ven = 0) {
    const alto = Math.max(0, Math.sin(Math.PI * d)), bajoSol = 1 - lim((alto - 0.15) / 0.6);
    return { x: -20 + 680 * d, alto, q: lim(alto / 0.2) * fuerza, c: luna ? 0.75 : 1, ven, s: 0.21 + 0.27 * bajoSol, f: (luna ? 0.3 : 0.46) * lim(alto / 0.2) * fuerza, brillo: luna ? 0.06 : 0.12 + 0.22 * bajoSol };
  }
  let base = luz(0.5, 1);
  function en(x) {
    const { q, c, alto } = base, v = (x - base.x) / 340, u = v / Math.hypot(1, v / 1.1), m = Math.max(-1, Math.min(1, 1.25 * u)) * q;
    return L = { ...base, m, k: 0.72 * u / Math.max(0.36, alto), lat: c * (m > 0 ? 0.24 + 0.26 * m : 0.24 * (1 + m)), fre: c * (m < 0 ? 0.05 - 0.27 * m : 0.05 * (1 - m)) };
  }
  const poner = l => { base = l; en(320); };
  // Sombreados por franjas de lo redondo: un cilindro y una esfera
  const degradados = X => Object.keys(X).map(k => { en(X[k][0]); return redondos(k); }).join("") + `<linearGradient id="ed-sombra" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="-190"><stop stop-color="#1c1230" stop-opacity="1"/><stop offset="1" stop-color="#1c1230" stop-opacity=".25"/></linearGradient>`;
  const dibujar = (k, l, on, x) => { en(x); return E[k](l, on).replace(/url\(#ed-(tubo|bola)\)/g, `url(#ed-$1-${k})`); };   // cada edificio, con sus sombreados
  function redondos(k) {
    const N = 6, o = t => lim(0.14 + L.m * t * 0.36 + Math.abs(t) * 0.1), franjas = Array.from({ length: N }, (_, i) => [i / N, (i + 1) / N, o((i + 0.5) / N * 2 - 1)]).flatMap(([a, b, v]) => [a, b].map(x => `<stop offset="${x.toFixed(3)}" stop-color="${NEGRO}" stop-opacity="${v.toFixed(2)}"/>`)).join("");
    const esf = [[0, 0.34, 0], [0.34, 0.56, 0.08], [0.56, 0.78, 0.2], [0.78, 1, 0.36]].flatMap(([a, b, v]) => [a, b].map(x => `<stop offset="${x}" stop-color="${NEGRO}" stop-opacity="${v}"/>`)).join("");
    return `<linearGradient id="ed-tubo-${k}" x2="1" y2="0">${franjas}</linearGradient><radialGradient id="ed-bola-${k}" cx="${(0.5 - 0.3 * L.m).toFixed(2)}" cy=".28" r=".95">${esf}</radialGradient>`;
  }
  // Sombra tendida en el suelo de una silueta d con el pie en x, y
  const tendida = (d, x, y, e = 1) => `<path transform="matrix(${e} 0 ${n1(-L.k * 100 * e) / 100} ${(-L.s * e).toFixed(3)} ${x} ${y})" d="${d}" fill="url(#ed-sombra)"/>`;
  const sombra = (k, l, x, y) => en(x).f < 0.02 ? "" : tendida(S[k](l), x, y), capa = s => L.f < 0.02 ? "" : `<g pointer-events="none" opacity="${L.f.toFixed(2)}">${s}</g>`;
  // Sombra ovalada de una nave posada, de radios R y r y con el cuerpo a una altura z: se aparta del sol o de la luna
  const caida = (x, y, R, r, z) => { const { k, s, q } = en(x); return [x + q * k * z, y + q * s * z, R + q * Math.abs(k) * z * 0.6, r + q * s * z * 0.6]; }, huella = (...a) => { const [x, y, R, r] = caida(...a).map(n1); return `cx="${x}" cy="${y}" rx="${R}" ry="${r}"`; };
  // Sombras de muchas cosas pequeñas en un solo trazo: [puntos [x, y], x, y del pie, tamaño]
  const juntas = l => `<path d="${l.map(([P, x, y, e]) => { const { k, s } = en(x); return "M" + P.map(([a, b]) => `${n1(x + e * (a + k * b))} ${n1(y + s * e * b)}`).join("L") + "z"; }).join("")}" fill="#1c1230" opacity=".8"/>`;
  window.Edificios = { radio, caida, huella, fase, torre, E, S, en, dibujar, luz, poner, degradados, sombra, tendida, capa, juntas, ahora: () => L };
})();
