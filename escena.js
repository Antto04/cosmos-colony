/* Dibujos SVG: el planeta y las naves. Cada edificio crece con piezas de nivel 3, 6 y 10; el astillero y el puesto de mando, con el tamaño de la flota. */
(function () {
  const fase = Edificios.fase;
  const E = Edificios.E;   // los seis edificios, en edificios.js
  // Vegetación: el suelo reverdece y brotan plantas según el nivel medio de los edificios (0-15)
  /* La hora de todo lo que se mueve. Mientras se pinta es la del fotograma, no la del instante en que se calcula: si el juego va unas milésimas tarde (una vez por segundo hace sus cuentas), las naves no dan un salto.
     desfase: lo que va del reloj de los fotogramas al de la hora; se promedia, porque los dos vienen redondeados */
  let fotograma = 0, desfase = null; const ahoraMs = () => fotograma || Date.now();
  function alFotograma(ts) { if (!ts) return; const d = Date.now() - performance.now(); desfase = desfase === null || Math.abs(d - desfase) > 30 ? d : desfase + (d - desfase) * 0.03; fotograma = ts + desfase; }
  const mezcla = (a, b, q) => "#" + [1, 3, 5].map(i => { const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16); return Math.round(x + (y - x) * q).toString(16).padStart(2, "0"); }).join("");
  /* Estaciones según la fecha del dispositivo: invierno desde diciembre, primavera desde marzo, verano desde junio y otoño desde septiembre.
     u va de 0 a 4 a lo largo del año (0: 1 de diciembre; cada unidad, una estación). Cada rasgo sigue su propia curva de puntos [u, valor], y así
     los cambios duran unas tres semanas, repartidas a ambos lados del cambio de estación; el otoño avanza más despacio */
  const lim = x => Math.max(0, Math.min(1, x));
  const CURVAS = {
    nieve: [[0, 0.5], [0.12, 1], [0.88, 1], [1.12, 0], [3.88, 0], [4, 0.5]], hielo: [[0, 0.5], [0.1, 1], [0.85, 1], [1.1, 0], [3.9, 0], [4, 0.5]],
    hojas: [[0, 0], [0.95, 0], [1.25, 1], [3.35, 1], [3.92, 0], [4, 0]], brote: [[0, 0], [0.9, 0], [1.1, 1], [1.6, 0.8], [2.1, 0], [4, 0]],
    flores: [[0, 0], [1, 0], [1.25, 1], [1.85, 1], [2.15, 0.35], [2.95, 0.3], [3.3, 0], [4, 0]], almendro: [[0, 0], [1.05, 0], [1.2, 1], [1.45, 1], [1.6, 0], [4, 0]],
    seco: [[0, 0], [1.9, 0], [2.2, 1], [2.9, 1], [3.3, 0.3], [3.9, 0], [4, 0]], otono: [[0, 1], [0.9, 1], [1.15, 0], [2.9, 0], [3.4, 1], [4, 1]]
  };
  let est = { id: "" };
  function estacion(ms = ahoraMs()) {
    const d = new Date(ms), a = d.getFullYear(), m = d.getMonth(), id = a + "-" + m + "-" + d.getDate(); if (est.id === id) return est;
    const k = Math.floor(((m + 1) % 12) / 3), ini = new Date(a, m - (m + 1) % 3, 1), fin = new Date(ini.getFullYear(), ini.getMonth() + 3, 1), u = k + (new Date(a, m, d.getDate()) - ini) / (fin - ini);
    est = { id, u, nombre: ["invierno", "primavera", "verano", "otoño"][k] };
    for (const c in CURVAS) { const l = CURVAS[c], i = l.findIndex((p, j) => u < l[j + 1][0]), [u0, v0] = l[i], [u1, v1] = l[i + 1]; est[c] = v0 + (v1 - v0) * (u - u0) / (u1 - u0); }
    return est;
  }
  const nevado = (n, d) => n > 0.02 ? `<path d="${d}" fill="#f3f7fd" opacity="${lim(n * 1.4 - 0.1).toFixed(2)}"/>` : "";
  const PLANTA = {
    mata: c => `<path d="M0 0q-3 -10 -11 -15q3 8 5 15zM0 0q-1 -14 1 -22q5 11 4 22zM4 0q1 -9 9 -14q-1 8 -4 14z" fill="${c}"/>`,
    flor: (c, p) => `<path d="M-6 0q-1 -8 -3 -13M0 0v-18M6 0q1 -7 4 -11" stroke="${c}" stroke-width="2.5" fill="none"/><circle cx="-9" cy="-14" r="4" fill="${p}"/><circle cy="-20" r="5" fill="${p}"/><circle cx="10" cy="-12" r="4" fill="${p}"/><circle cy="-20" r="1.8" fill="#fff1e8"/>`,
    arbusto: (c, p, h, n) => `<path d="M-22 0a12 12 0 0 1 4 -17a14 14 0 0 1 26 -4a12 12 0 0 1 14 21z" fill="${c}"/><path d="M4 0q10 -10 5 -21a12 12 0 0 1 13 21z" fill="#173f3a" opacity=".3"/>` + nevado(n, "M-20 -14a14 14 0 0 1 7 -7a14 14 0 0 1 21 0a12 12 0 0 1 14 9q-7 4 -13 0t-14 2t-15 -4z"),
    // h: hojas que le quedan (0-1). Sin ellas se ven las ramas
    arbol: (c, p, h, n) => `<path d="M-3 0l1 -30h5l1 30z" fill="#5b2740"/>` + (h < 0.9 ? `<path d="M0 -27l-12 -21M1 -29l11 -20M-7 -39l-10 -3M7 -40l10 -2M0 -29l1 -29M1 -46l-6 -9M1 -47l7 -8" stroke="#5b2740" stroke-width="3" stroke-linecap="round" fill="none"/>` + nevado(n, "M-19 -44l9 1l-3 -6l3 -1l5 8l-3 1zM18 -44l-9 1l4 -7l-3 -1l-6 9l4 1zM-2 -48l2 -12h2l1 12z") : "") + (h > 0.03 ? `<g transform="translate(0 -40) scale(${h.toFixed(2)}) translate(0 40)"><circle cx="-9" cy="-36" r="14" fill="${c}"/><circle cx="10" cy="-38" r="14" fill="${c}"/><circle cy="-50" r="16" fill="${c}"/><path d="M6 -65a16 16 0 0 1 10 14a14 14 0 0 1 -6 27q-6 1 -8 -3q14 -14 4 -38z" fill="#173f3a" opacity=".3"/></g>` : ""),
    pino: (c, p, h, n) => `<path d="M-3 0v-14h6v14z" fill="#5b2740"/><path d="M0 -78l13 26h-7l12 20h-8l12 20h-44l12 -20h-8l12 -20h-7z" fill="${c}"/><path d="M0 -78l13 26h-7l12 20h-8l12 20h-22z" fill="#173f3a" opacity=".3"/>` + nevado(n, "M0 -79l9 18q-4.5 4 -9 0t-9 0zM-11 -38l7 -13h8l7 13q-5.5 4 -11 0t-11 0zM-16 -18l8 -13h16l8 13q-8 5 -16 0t-16 0z")
  };
  // Zonas de los edificios, que quedan libres
  const LIBRE = [[30, 160, 400, 422], [232, 408, 380, 406], [462, 626, 404, 430], [14, 226, 500, 558], [262, 392, 500, 558], [460, 614, 500, 558]];
  const VERDES = ["#5fa15c", "#3f8a5a", "#7fb061", "#2f7655"], PETALOS = ["#ffd3ad", "#ff9b73", "#f7e27a", "#e9a6d8"];
  const JARDIN = (() => {
    let z = 7; const az = () => (z = (z * 16807) % 2147483647) / 2147483647, r = [], T = [["mata", 0.5], ["mata", 1], ["flor", 4], ["arbusto", 3], ["arbol", 5], ["pino", 7]];
    for (let i = 0; i < 5000; i++) {
      const x = i < 2500 ? az() * 640 : -580 + az() * 1800, y = 384 + az() * 204, [k, min] = T[Math.floor(az() * T.length)], alto = k === "arbol" || k === "pino", m = alto ? 16 : 8;
      if (LIBRE.some(([a, b, c, d]) => x > a - m && x < b + m && y > c - 4 && y < d + (alto ? 50 : 16)) || r.some(p => Math.abs(p.x - x) < 24 && Math.abs(p.y - y) < 11)) continue;
      r.push({ x: Math.round(x), y: Math.round(y), k, n: min + az() * (14.5 - min), e: (0.65 + 0.55 * (y - 384) / 204) * (0.85 + 0.3 * az()), c: VERDES[Math.floor(az() * 4)], p: PETALOS[Math.floor(az() * 4)] });
    }
    return r.sort((a, b) => a.y - b.y);
  })();
  // Edificios con su sombra, al máximo nivel: [izquierda, derecha, suelo]. Se dibujan después del jardín: lo que nace detrás se deja tapar, pero lo que nacería delante se quita
  const OBRAS = [[45, 152, 414], [242, 408, 398], [468, 628, 422], [264, 384, 550], [30, 224, 550], [466, 612, 550], [-338, -26, 362], [666, 978, 362], ...Villas.OBRAS], TALLO = { mata: [12, 21], flor: [15, 42], arbusto: [24, 28], arbol: [26, 67], pino: [23, 80] };   // medio ancho y alto
  const delante = (x, y, w = 2, a = 2) => OBRAS.some(([izq, der, suelo]) => y > suelo - 1 && y - a < suelo + 11 && x + w > izq && x - w < der);
  // Estanque: centro y radios. Lo que crecía encima o lo taparía se aparta; el resto del jardín no se mueve
  const AGUA = { x: 412, y: 453, rx: 58, ry: 16 }, enAgua = (x, y, m = 0) => Math.hypot((x - AGUA.x) / (AGUA.rx + 12 + m), (y - AGUA.y) / (AGUA.ry + 7)) < 1;
  const HUERTO = JARDIN.filter(p => !enAgua(p.x, p.y, 6) && !((p.k === "arbol" || p.k === "pino" || p.k === "arbusto") && Math.abs(p.x - AGUA.x) < AGUA.rx + 16 && p.y > AGUA.y && p.y < AGUA.y + 62)).map((p, i) => ({ ...p, t: (i * 0.618034) % 1 })).filter(p => !delante(p.x, p.y, ...TALLO[p.k].map(v => v * p.e)) && !Villas.enCalle(p.x, p.y, 3));   // t: turno de cada planta, para que no cambien todas a la vez
  const OCRES = ["#d98a35", "#b8552f", "#cfa53f", "#96542f"];
  // Color de una planta: brote claro en primavera, seca al fondo en verano y ocre en otoño, cada una a su turno
  function follaje(p, E) {
    let c = mezcla(p.c, "#93d164", 0.38 * E.brote); c = mezcla(c, "#cdb45c", E.seco * 0.75 * lim(1 - (p.y - 384) / 150));
    const o = lim(E.otono * 1.6 - p.t * 0.6); if (o) c = mezcla(c, OCRES[Math.floor(p.t * 97) % 4], o * (p.k === "pino" ? 0.1 : 0.88));
    if (p.k === "mata") c = mezcla(c, "#a3906f", 0.6 * E.nieve);
    if (p.k === "arbol" && p.t < 0.4) c = mezcla(c, "#f6bcd3", 0.9 * E.almendro);
    return c;
  }
  // Lo que crece donde va la pista de visitantes, mientras no hay ninguno. Frente a los edificios, solo plantas bajas
  const VEGA = (() => {
    let z = 11; const az = () => (z = (z * 16807) % 2147483647) / 2147483647, r = [], T = [["mata", 0.5], ["mata", 1], ["flor", 4], ["arbusto", 3], ["arbol", 5], ["pino", 7]];
    for (let i = 0; i < 1500; i++) {
      const x = -580 + az() * 1800, y = 597 + az() * 50, [k, min] = T[Math.floor(az() * T.length)]; if ((k === "arbol" || k === "pino") && x > -25 && x < 665 || r.some(p => Math.abs(p.x - x) < 27 && Math.abs(p.y - y) < 13)) continue;
      r.push({ x: Math.round(x), y: Math.round(y), k, n: min + az() * (14.5 - min), e: 1.2 * (0.85 + 0.3 * az()), c: VERDES[Math.floor(az() * 4)], p: PETALOS[Math.floor(az() * 4)], t: (i * 0.618034) % 1 });
    }
    return r.sort((a, b) => a.y - b.y).filter(p => !delante(p.x, p.y, ...TALLO[p.k].map(v => v * p.e)));
  })();
  function jardin(L, E, donde = HUERTO) {
    return donde.filter(p => p.n <= L && !(p.k === "flor" && p.t > E.flores * 3) && !(p.k === "mata" && p.t < E.nieve * 0.6)).map(p => {
      const e = (p.e * Math.min(1, 0.45 + (L - p.n) * 0.2)).toFixed(2), n = lim(E.nieve * 1.5 - p.t * 0.5);
      return `<g transform="translate(${p.x} ${p.y}) scale(${e})">${PLANTA[p.k](follaje(p, E), p.p, lim(E.hojas * 1.7 - p.t * 0.7), n).replace('fill="#173f3a" opacity=".3"', `fill="#173f3a" opacity="${(0.72 * Edificios.en(p.x).lat).toFixed(2)}"`)}</g>`;
    }).join("");
  }
  // Praderas de flores diminutas en primavera: cientos, en un solo trazo por color
  const PRADERA = (() => { let z = 21; const az = () => (z = (z * 16807) % 2147483647) / 2147483647, r = []; while (r.length < 1100) { const x = -590 + az() * 1820, y = 372 + az() * 214; if (!enAgua(x, y) && !LIBRE.some(([a, b, c, d]) => x > a && x < b && y > c && y < d)) r.push([Math.round(x), Math.round(y)]); } return r.filter(([x, y]) => !delante(x, y) && !Villas.enCalle(x, y)); })();
  const PRADO = (() => { let z = 33; const az = () => (z = (z * 16807) % 2147483647) / 2147483647; return Array.from({ length: 300 }, () => [Math.round(-590 + az() * 1820), Math.round(588 + az() * 60)]); })();
  const pradera = (L, E, donde = PRADERA) => { const v = lim((E.flores - 0.35) / 0.65), n = v * lim((L - 3) / 9) * donde.length; return n < 1 ? "" : `<g stroke-linecap="round" fill="none">${PETALOS.concat("#ffffff").map((c, k) => `<path stroke="${c}" stroke-width="${[3.6, 3, 4, 3.4, 3.2][k]}" d="${donde.map(([x, y], i) => i % 5 === k && i < n ? `M${x} ${y}h0` : "").join("")}"/>`).join("")}</g>`; };
  /* Estanque: el agua llega con los primeros niveles, baja algo en verano, se hiela en invierno y, al deshelarse, quedan placas flotando. En otoño lleva hojas */
  const charca = (k, dy = 0) => { const { x, y, rx, ry } = AGUA, a = rx * k, b = ry * k, Y = y + dy; return `M${(x - a).toFixed(1)} ${Y.toFixed(1)}c${(a * 0.02).toFixed(1)} ${(-b * 0.95).toFixed(1)} ${(a * 0.45).toFixed(1)} ${(-b * 1.15).toFixed(1)} ${(a * 0.9).toFixed(1)} ${(-b * 0.95).toFixed(1)}s${(a * 1.12).toFixed(1)} ${(b * 0.1).toFixed(1)} ${(a * 1.1).toFixed(1)} ${(b * 1.05).toFixed(1)}s${(-a * 0.5).toFixed(1)} ${(b * 0.95).toFixed(1)} ${(-a * 1.05).toFixed(1)} ${(b * 0.9).toFixed(1)}s${(-a * 0.96).toFixed(1)} ${(-b * 0.25).toFixed(1)} ${(-a * 0.95).toFixed(1)} ${(-b).toFixed(1)}z`; };
  const PLACAS = [[-36, 0, 13], [-14, -7, 14], [-10, 6, 13], [12, -1, 14], [34, -5, 12], [32, 7, 12]];
  function estanque(L, E, tierra) {
    const { x, y } = AGUA, lleno = lim((L - 1.5) / 4) * (1 - 0.13 * E.seco), hielo = E.hielo, orilla = mezcla(mezcla(tierra, "#7a5237", 0.45), "#e9eff8", 0.9 * E.nieve);
    let r = `<path d="${charca(1.12, 1)}" fill="${orilla}"/>`; if (lleno < 0.15) return r;
    r += `<path d="${charca(lleno, 1 - lleno)}" fill="#3f8fb8"/><path d="${charca(lleno * 0.8, 2)}" fill="#67b4d3" opacity=".55"/>`;
    if (hielo < 1) r += `<path d="M${x - 30} ${y - 5}h16M${x + 8} ${y - 8}h20M${x - 8} ${y + 5}h24" stroke="#e4f6ff" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>`;
    // Ondas de las gotas al llover
    if (hielo < 0.5) r += `<g data-ondas display="${clima().agua && !clima().nieve ? "inline" : "none"}" fill="none" stroke="#e4f6ff" stroke-width="1.4">${[[-34, 1], [-14, -8], [4, 6], [22, -6], [38, 4], [-20, 8]].map(([a, b], i) => `<g transform="translate(${x + a * lleno} ${y + b * lleno})"><ellipse class="onda" rx="9" ry="3" style="animation-delay:-${(i * 0.37).toFixed(2)}s"/></g>`).join("")}</g>`;
    if (hielo > 0 && hielo < 1) r += PLACAS.map(([a, b, w], i) => `<path transform="translate(${x + a * lleno} ${y + b * lleno}) scale(${(lleno * lim(hielo * 1.5 - i * 0.07)).toFixed(2)})" d="M${-w} 0l${w * 0.5} -5h${w}l${w * 0.6} 4l${-w * 0.5} 6h${-w * 1.1}z" fill="#eaf4fb"/>`).join("");
    if (hielo > 0.6) r += `<g opacity="${lim((hielo - 0.6) / 0.4).toFixed(2)}"><path d="${charca(lleno, 1 - lleno)}" fill="#a8d0e8"/><path d="M${x - 40} ${y + 1}l18 -7M${x - 32} ${y + 4}l24 -9M${x + 16} ${y + 7}l22 -9" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/><path d="M${x - 4} ${y - 11}l5 7l-7 6l4 9M${x + 1} ${y - 4}l14 -2l8 4" stroke="#7fb0d0" stroke-width="1.3" fill="none"/></g>`;
    const caen = lim((E.otono - 0.35) / 0.4) * lim(1 - hielo * 2.5); if (caen) r += `<g opacity="${caen.toFixed(2)}">${[[-34, -2], [-20, 6], [-6, -8], [10, 7], [22, -5], [38, 3], [2, 1]].map(([a, b], i) => `<ellipse cx="${x + a}" cy="${y + b}" rx="3.2" ry="1.7" transform="rotate(${i * 50} ${x + a} ${y + b})" fill="${OCRES[i % 4]}"/>`).join("")}</g>`;
    // Juncos en la orilla
    const j = mezcla(mezcla("#4f9a5b", "#c9a24a", Math.max(E.otono, 0.6 * E.seco)), "#8d7a5e", 0.5 * E.nieve); if (L > 4) r += [[-60, 4], [-52, 10], [55, 9], [62, 2]].map(([a, b]) => `<path d="M${x + a} ${y + b}q-1 -12 -4 -19M${x + a + 3} ${y + b}v-24M${x + a + 6} ${y + b}q1 -10 5 -16" stroke="${j}" stroke-width="2" fill="none"/><path d="M${x + a + 3} ${y + b - 25}v7" stroke="#7a4a2c" stroke-width="3.6" stroke-linecap="round"/>`).join("");
    return r;
  }
  // Nieve en los tejados. En la esfera del escudo no cuaja
  const alero = (x, y, w) => { const p = (w + 4) / 4; return `M${x - 2} ${y + 2}q0 -8 8 -8h${w - 12}q8 0 8 8${`q${-p / 2} 6 ${-p} 0`.repeat(4)}z`; }, casquete = (x, y, r) => `M${x - r * 0.78} ${(y - r * 0.68).toFixed(1)}A${r + 1.5} ${r + 1.5} 0 0 1 ${x + r * 0.78} ${(y - r * 0.68).toFixed(1)}q${-r * 0.39} ${-r * 0.22} ${-r * 0.78} ${-r * 0.06}t${-r * 0.78} ${r * 0.06}z`;
  const TEJADOS = {
    mando: l => { const f = fase(l), h = Edificios.torre(l); return alero(-26, -h - 24, 52) + alero(-54, -36, 34) + alero(20, -36, 34) + (f > 3 ? alero(-76, -48, 21) : f ? alero(-78, -24, 24) : "") + (f > 1 ? alero(52, -52, 26) : ""); },
    astillero: l => Array.from({ length: Math.min(fase(l), 2) + 1 }, (_, i) => casquete(-59 + i * 60, -34, 29)).join(""),
    planta: () => alero(-66, -44, 100) + casquete(59, -40, 19),
    taller: l => [-56, -28, 0].map(x => `M${x - 2} -48l30 -21v8l-20 13q-5 4 -10 0z`).join("") + (fase(l) > 3 ? alero(51, -58, 13) : fase(l) ? alero(30, -38, 32) : ""),
    observatorio: () => "M-35 -45A39.5 39.5 0 0 1 -5 -69.5q-5 9 -14 10t-16 14.5zM21 -63A39.5 39.5 0 0 1 34 -50q-9 0 -13 -13z"
  };
  const tejado = (k, l, E) => { const d = E.nieve > 0.05 && TEJADOS[k] && TEJADOS[k](l); return d ? `<path d="${d}" fill="#f3f7fd" opacity="${lim(E.nieve * 1.5 - 0.15).toFixed(2)}"/>` : ""; };
  const POS = { escudo: [96, 414], mando: [320, 398], planta: [534, 422], astillero: [118, 550], taller: [530, 550], observatorio: [326, 550] };

  /* Cielo: depende de la hora del dispositivo y del nivel medio de los edificios.
     Cada momento: hora, cielo con polvo, a medias y limpio (arriba y abajo), color de la luz, su fuerza y estrellas visibles */
  const NOCHE = [["#1d1230", "#4d2745"], ["#141232", "#3a3160"], ["#0a1030", "#2a3f78"], "#0d1233", 0.66, 1], DIA = [["#a05a58", "#f2b78f"], ["#7d86c4", "#ffe0c6"], ["#3a93da", "#d3f0fb"], "#ffffff", 0, 0];
  /* Duración del día según la fecha: el sol sale a las 8:00 y se pone a las 18:00 en pleno invierno (21 de diciembre), 7:00 y 19:00 en los equinoccios y
     6:00 y 20:00 en el día más largo; el mediodía, siempre a las 13:00. Cambia un minuto al día como mucho. dia: días desde ORIGEN */
  const ORIGEN = Date.UTC(2026, 11, 30), diaDe = d => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - ORIGEN) / 864e5), diaLocal = () => diaDe(new Date());
  let jornadas = {}, cuantas = 0;
  function jornada(dia = diaLocal()) {
    if (jornadas[dia]) return jornadas[dia]; if (++cuantas > 800) { jornadas = {}; cuantas = 1; }
    const u = -Math.cos((dia + 9) / 365.2425 * 2 * Math.PI), sale = 7 - u, pone = 19 + u;
    // Media hora larga después de ponerse el sol ya es noche cerrada
    return jornadas[dia] = { sale, pone, momentos: [[0, ...NOCHE], [sale - 0.6, ...NOCHE], [sale + 0.4, ...ALBA], [sale + 2, ...DIA], [pone - 1.8, ...DIA], [pone - 0.3, ...OCASO], [pone + 0.6, ...NOCHE], [24, ...NOCHE]] };
  }
  const ALBA = [["#6a3a62", "#f0a083"], ["#5f5796", "#ffbf9f"], ["#4c74b8", "#ffd3b0"], "#ff9a78", 0.14, 0.25], OCASO = [["#713558", "#ffb48a"], ["#59438a", "#ffae88"], ["#3d4f9e", "#ffac7c"], "#e0705a", 0.18, 0.3];
  /* Eclipses: qué parte del sol tapan los tres planetas y sus anillos, medida en unos 600 puntos de su disco. La oscuridad crece poco a poco
     mientras queda sol y solo es completa (como de noche) al cubrirse del todo */
  // Planetas anillados: r, radio; giro del anillo en grados; colores: halo, anillo (detrás y delante), filo del anillo, bandas (dos), sombra y degradado del cuerpo
  const PLANETAS = {
    gigante: { r: 84, giro: -16, c: ["#ffe3c4", "#ffd3ad", "#fff1e8", "#c98f7f", "#d96a68", "#c95a62", "#8c3f5b", "#ffe3c4", "#e8776d"] },
    morado: { r: 52, giro: 24, c: ["#e6d8ff", "#c9b2ea", "#f1e8ff", "#9a80c4", "#a585d2", "#8f6cc0", "#5b4590", "#e9dcfb", "#b194dc"] },
    verde: { r: 28, giro: -30, c: ["#d9f5d6", "#b5dba6", "#ecf9e2", "#7fae83", "#69b083", "#4f9672", "#2f6659", "#d5f2c0", "#7cc290"] }
  };
  const SOL = 19, LUNA = 23, PUNTOS = (() => { const l = []; for (let x = -SOL; x <= SOL; x += 1.35) for (let y = -SOL; y <= SOL; y += 1.35) if (x * x + y * y <= SOL * SOL) l.push([x, y]); return l; })();
  let ultimo = { h: -1 };
  function eclipse(h, dia = diaLocal()) {
    if (ultimo.h === h && ultimo.dia === dia) return ultimo;
    const r = { h, dia, d: 0, total: 0, gigante: 0, morado: 0, verde: 0 }, s = posicion("sol", h, dia);
    ultimo = r; if (!s.on) return r;
    const ps = Object.entries(PLANETAS).map(([k, o]) => ({ k, r: o.r, e: o.r / 84, c: Math.cos(o.giro * Math.PI / 180), n: Math.sin(o.giro * Math.PI / 180), ...posicion(k, h, dia) })).filter(p => p.on && Math.hypot(p.x - s.x, p.y - s.y) < p.r * 1.9 + SOL); let tapa = 0;
    if (!ps.length) return r;
    PUNTOS.forEach(([a, b]) => {
      let si = false; ps.forEach(p => {
        const x = s.x + a - p.x, y = s.y + b - p.y, u = (x * p.c + y * p.n) / p.e, v = (y * p.c - x * p.n) / p.e;
        if (Math.hypot(x, y) < p.r) { r[p.k]++; si = true; } else if (Math.hypot(u / 156, v / 36) < 1 && Math.hypot(u / 144, v / 24) > 1) si = true;
      });
      if (si) tapa++;
    });
    const N = PUNTOS.length, q = tapa / N, f = Math.max(0, (q - 0.85) / 0.15); Object.keys(PLANETAS).forEach(k => { r[k] /= N; });
    r.total = f * f * (3 - 2 * f); r.d = 0.55 * Math.pow(q, 1.5) + 0.45 * r.total; return r;
  }
  /* Clima: el día se divide en tramos de 6 horas y en cada uno hay un 25% de probabilidades de lluvia: la mitad, suave; un cuarto, fuerte, y un cuarto,
     tormenta. Sale de la semilla de la partida y de la fecha y la hora del dispositivo, así que al volver a entrar sigue siendo el mismo. El cielo se cubre en los 30 minutos
     anteriores y se despeja en los 20 siguientes, siempre dentro del tramo */
  const CUBRE = 30, DESPEJA = 20, LLUVIAS = { suave: [0.5, 0.3], fuerte: [0.8, 0.75], tormenta: [1, 1] };   // gris del cielo y cantidad de lluvia
  let tramo = { id: "" };
  let semilla = () => 0; const sembrar = f => { semilla = f; };   // la de la partida: con las mismas probabilidades, en cada planeta llueve en días distintos
  function lluviaDe(d) {
    const k = Math.floor(d.getHours() / 6), id = [semilla(), d.getFullYear(), d.getMonth(), d.getDate(), k].join("-"); if (tramo.id === id) return tramo;
    let z = 2166136261; for (const c of id) z = Math.imul(z ^ c.charCodeAt(0), 16777619);
    const az = () => { z = (z + 0x6d2b79f5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    tramo = { id, k }; for (let i = 0; i < 3; i++) az(); if (az() >= 0.25) return tramo;
    const r = az(), tipo = r < 0.5 ? "suave" : r < 0.75 ? "fuerte" : "tormenta", dura = 40 + 60 * az(), a = CUBRE + 5 + (360 - CUBRE - DESPEJA - 10 - dura) * az();   // de 40 a 100 minutos
    const x = 0.85 + 0.3 * az(), cara = az() < 0.5, e = estacion(d.getTime()).nombre, claro = az() < 0.2, i = k * 360 + a, J = jornada(diaDe(d));
    // Viento: desde la izquierda (1) o la derecha (-1). En el 40% de las tormentas cambia de lado cada gira minutos (6 a 12)
    const lado = az() < 0.5 ? 1 : -1, muda = az() < 0.4, cada = 6 + 6 * az(), gira = muda && tipo === "tormenta" ? cada : 0;
    return tramo = { id, k, tipo, a, b: a + dura, x, desde: lado, gira, nieve: cara && e === "invierno", viento: cara && e === "otoño",
      sol: claro && tipo === "suave" && (e === "primavera" || e === "verano") && i > J.sale * 60 + 90 && i + dura < J.pone * 60 - 60 };   // en invierno, la mitad son nevadas; en otoño, la mitad traen viento con hojas; en primavera y verano, 1 de cada 5 lluvias suaves de día (desde hora y media tras salir el sol hasta una hora antes de ponerse) cae a pleno sol
  }
  // Viento de -1 a 1 en el minuto m. Al cambiar, amaina, cae recto y arrecia desde el otro lado, en minuto y medio
  function soplo(L, m) {
    if (!L.gira) return L.desde; const q = Math.max(0, m - L.a) / L.gira, n = Math.floor(q), s = n % 2 ? -L.desde : L.desde, x = Math.max(0, 1 - (1 - q + n) * L.gira / 1.5);
    return s * (1 - 2 * x * x * (3 - 2 * x));
  }
  // cubre: 0 a 1, cuánto se ha tapado; g: gris; agua: lluvia que cae ahora; f: fuerza del tipo
  function clima(ms = ahoraMs()) {
    const d = new Date(ms), L = lluviaDe(d), J = jornada(diaDe(d)), nada = { cubre: 0, g: 0, agua: 0, f: 0, tipo: "", nieve: false, viento: false, sol: false, w: 1, arco: 0, lado: 1 }; if (!L.tipo) return nada;
    const m = (d.getHours() % 6) * 60 + d.getMinutes() + d.getSeconds() / 60, lim = x => Math.max(0, Math.min(1, x)), c = lim(Math.min((m - L.a + CUBRE) / CUBRE, (L.b + DESPEJA - m) / DESPEJA)); if (!c) return nada;
    const [f, w] = LLUVIAS[L.tipo], cubre = c * c * (3 - 2 * c);
    return { cubre, g: cubre * f * (L.sol ? 0.12 : 1), agua: w * L.x * lim(Math.min((m - L.a) / 3, (L.b - m) / 3)), f, tipo: L.tipo, nieve: L.nieve, viento: L.viento, sol: L.sol, w: soplo(L, m),
      arco: L.sol ? lim(Math.min((m - L.a - 3) / 6, (L.b + 15 - m) / 8)) : 0, lado: L.k * 360 + (L.a + L.b) / 2 < 30 * (J.sale + J.pone) ? 1 : -1 };   // arcoíris: enfrente del sol, desde poco después de empezar hasta un cuarto de hora después de escampar
  }
  const gris = (c, o) => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), l = 0.3 * r + 0.59 * g + 0.11 * b; return "#" + [0.82, 0.85, 0.9].map(k => Math.round(14 * k + l * k * (1 - 0.5 * o) * 0.95).toString(16).padStart(2, "0")).join(""); };
  // Luz del momento con el eclipse y las nubes de lluvia. ast: estrellas visibles; ven: ventanas encendidas
  function momento(h) {
    const m = momentoEclipse(h), { g, nieve } = clima(), o = nieve ? 0.35 : 1;   // al nevar, el cielo es gris claro
     if (!g) return { ...m, ast: m.est, ven: m.est };
    const f = 1 - (1 - m.f) * (1 - 0.5 * g * (nieve ? 0.6 : 1));
    return { cielos: m.cielos.map(x => x.map(y => mezcla(y, gris(y, g * o), Math.min(0.95, 1.2 * g)))), luz: mezcla(m.luz, "#2f3544", Math.min(1, 0.5 * g * (nieve ? 0.6 : 1) / f)), f, est: m.est, ast: m.est * Math.max(0, 1 - 1.3 * g), ven: Math.max(m.est, 0.8 * g) };
  }
  function momentoEclipse(h) {
    const m = momentoSolar(h), { d } = eclipse(h); if (!d) return m;
    const [a, b, c, luz, f, est] = NOCHE;
    return { cielos: m.cielos.map((x, k) => x.map((y, z) => mezcla(y, [a, b, c][k][z], d))), luz: mezcla(m.luz, luz, d), f: m.f + (f - m.f) * d, est: m.est + (est - m.est) * d };
  }
  function momentoSolar(h) {
    const M = jornada().momentos, i = M.findIndex((m, j) => h < M[j + 1][0]), a = M[i], b = M[i + 1], p = (h - a[0]) / (b[0] - a[0]);
    return { cielos: [1, 2, 3].map(k => [0, 1].map(z => mezcla(a[k][z], b[k][z], p))), luz: mezcla(a[4], b[4], p), f: a[5] + (b[5] - a[5]) * p, est: a[6] + (b[6] - a[6]) * p };
  }
  // De dónde viene la luz, para las sombras: el sol o la luna. Con nubes, nieve o eclipse se apagan
  function foco(h) {
    const J = jornada(), dia = h > J.sale && h < J.pone, J0 = jornada(diaLocal() - 1), J1 = jornada(diaLocal() + 1), ini = dia ? J.sale : h < 12 ? J0.pone - 24 : J.pone, fin = dia ? J.pone : h < 12 ? J.sale : 24 + J1.sale;
    return Edificios.luz((h - ini) / (fin - ini), (1 - 0.9 * lim(clima().g * 1.1)) * (1 - (dia ? eclipse(h).d : 0)), !dia, momento(h).ven);
  }
  const aire = (L, h) => { const c = momento(h).cielos, q = L / 15; return [0, 1].map(z => q < 0.5 ? mezcla(c[0][z], c[1][z], 2 * q) : mezcla(c[1][z], c[2][z], 2 * q - 1)); };
  // Tiñe un dibujo con la luz del momento; de noche se encienden las ventanas
  function tinte(svg, h, ventanas) {
    const m = momento(h), memo = {};
    return svg.replace(/#[0-9a-f]{6}/g, c => memo[c] = memo[c] || (ventanas && c === "#5b2740" ? mezcla(c, "#ffdc82", Math.min(1, m.ven * 1.2)) : c === "#74e3d0" ? c : mezcla(c, m.luz, m.f)));
  }
  /* Estrellas de colores. El cielo gira despacio hacia la derecha, como el sol: 10 unidades por minuto (el ancho de un iPhone en vertical, en poco más de media hora). Las que salen por un lado no vuelven:
     por el otro entran siempre nuevas. Se crean por trozos de 1.840 unidades a partir de la fecha, así que al volver a entrar siguen en su sitio.
     Cada una brilla con su color cada 5 a 10 minutos (cada: su periodo; fase: cuándo le toca). baja: las del paisaje; el resto, en el cielo de más arriba (modo observador en vertical) */
  const COLORES = ["#ffffff", "#fff1e8", "#ffe27a", "#ffb35c", "#86bcff", "#84e8a8", "#ff8278", "#ff9ed2", "#c39bff"], TROZO = 1840, DERIVA = 1 / 6, TANDA = 60;
  const trozo = n => {
    let z = (n * 2654435761 + 25) | 0; const az = () => { z = (z + 0x6d2b79f5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const una = (baja, y, r) => ({ baja, x: n * TROZO + az() * TROZO, y, r, c: az() < 0.3 ? az() < 0.5 ? 0 : 1 : 2 + Math.floor(az() * 7), cada: 300 + 300 * az(), fase: 600 * az() });
    return [...Array.from({ length: 170 }, () => una(true, 4 + az() * 290, 0.8 + az() * az() * 2.4)), ...[[0.8, 110], [1.2, 70], [1.8, 24]].flatMap(([r, k]) => Array.from({ length: k }, () => una(false, -1200 + az() * 1200, r)))];
  };
  const recorrido = () => ahoraMs() / 1000 * DERIVA; let campo = { base: null, l: [] };
  // Las que se ven ahora, y las que entrarán en los próximos 6 minutos
  function estrellas() {
    const base = Math.floor(recorrido() / TANDA) * TANDA; if (campo.base === base) return campo; const a = -600 - TANDA - base, b = 1240 - base, l = [];
    for (let n = Math.floor(a / TROZO); n <= Math.floor(b / TROZO); n++) trozo(n).forEach(s => { if (s.x >= a && s.x <= b) l.push({ ...s, x: s.x + base }); });
    const altas = l.filter(s => !s.baja); return campo = { base, l,
      baja: l.filter(s => s.baja).map(s => `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r.toFixed(1)}" fill="${COLORES[s.c]}"/>`).join(""),
      alta: COLORES.map((_, c) => [0.8, 1.2, 1.8].map(r => { const d = altas.filter(s => s.c === c && s.r === r).map(s => `M${s.x.toFixed(1)} ${s.y.toFixed(1)}h0`).join(""); return d && `<path stroke="url(#altas${c})" stroke-width="${2 * r}" d="${d}"/>`; }).join("")).join("") };
  }
  const deriva = () => `translate(${(recorrido() - estrellas().base).toFixed(2)} 0)`;
  // Destello en el punto x, y: halo, cuatro puntas y centro, del mismo color (c). R: tamaño. Lo anima estilo.css (@keyframes destello)
  function destello(g, x, y, R, c, luz) {
    const e = document.createElementNS("http://www.w3.org/2000/svg", "g"), L = R * 4.6, n = R * 0.55; e.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    e.innerHTML = `<g class="destello" style="--luz:${luz.toFixed(2)}" fill="${c}"><circle r="${(R * 3).toFixed(1)}" opacity=".22"/><circle r="${(R * 1.8).toFixed(1)}" opacity=".35"/><path d="M0 ${-L}L${n} ${-n}L${L} 0L${n} ${n}L0 ${L}L${-n} ${n}L${-L} 0L${-n} ${-n}Z"/><circle r="${(R * 0.8).toFixed(1)}" fill="${mezcla(c, "#ffffff", 0.6)}"/></g>`;
    g.appendChild(e); setTimeout(() => e.remove(), 3200);
  }
  let ultimoBrillo = 0;
  function brillar(h) {
    const t = ahoraMs() / 1000, antes = ultimoBrillo; ultimoBrillo = t; const g = document.querySelector("[data-brillos]"), m = g && !quieto.matches && !document.hidden && t - antes < 3 && medir(g); if (!m) return;
    const ve = momento(h).ast, H = hueco(m), { izq, der } = m, dx = t * DERIVA - estrellas().base;
    campo.l.forEach(s => {
      const x = s.x + dx, luz = s.baja ? ve : Math.max(ve, lim((-s.y - 150) / 300)); if (Math.floor((t + s.fase) / s.cada) === Math.floor((antes + s.fase) / s.cada) || x < izq || x > der || s.y < -H || luz < 0.25) return;
      destello(g, x, s.y, 1.6 + s.r, COLORES[s.c], luz);
    });
  }
  /* Cielo por encima del dibujo: solo se ve en el modo observador en vertical. Se oscurece con la altura hasta el color del espacio (el mismo
     que el fondo de .mirar en estilo.css), y las estrellas se encienden al subir, también de día */
  const ESPACIO = "#060512";
  /* Nubes arrastradas por el viento, cada una a su ritmo: [x, y, escala, unidades por segundo]. Recorren 2.100 unidades y vuelven a entrar.
     Las mueve estilo.css (@keyframes viento) a saltos imperceptibles, 10 por segundo, para gastar poco. El retraso sale del reloj: al redibujar siguen donde iban */
  const VIENTO = 2100, NUBES = [[110, 96, 0.9, 4.6], [236, 218, 0.6, 2.7], [-260, 130, 1.2, 6.1], [900, 110, 1.3, 5.2], [1120, 210, 0.8, 3.3], [-480, 220, 0.8, 3.9], [470, -90, 1, 4.2], [130, -210, 1.3, 6.6], [540, -300, 0.7, 2.9], [-330, -150, 0.8, 3.5], [1010, -250, 1.1, 5.6]];
  const BLANCA = "M-60 0a16 16 0 0 1 6 -30a26 26 0 0 1 46 -14a20 20 0 0 1 34 8a18 18 0 0 1 24 36z", NEGRA = "M-62 -8a17 17 0 0 1 8 -28a26 26 0 0 1 46 -12a20 20 0 0 1 34 8a19 19 0 0 1 24 34a17 13 0 0 1 -26 9a22 13 0 0 1 -38 2a21 12 0 0 1 -34 -4a11 9 0 0 1 -14 -9z";
  const colorArco = (w, h) => (0.62 * w.arco * (1 - eclipse(h).d)).toFixed(3);   // en un eclipse se apaga con el sol
  // Arcoíris de los chubascos con sol, por detrás de las montañas. lado 1: a la derecha (el sol está a la izquierda)
  const arcoiris = (w, h) => `<g data-arco opacity="${colorArco(w, h)}" fill="none" stroke-width="5.4">${w.sol ? ["#e8564f", "#f2914a", "#f6d857", "#6cc56a", "#4aa8dc", "#5566c4", "#9560b8"].map((c, i) => { const r = 238 - i * 5, x = 320 + w.lado * 190; return `<path d="M${x - r} 340A${r} ${r} 0 0 1 ${x + r} 340" stroke="${c}"/>`; }).join("") : ""}</g>`;
  // Nubarrones que van tapando el cielo antes de llover, también el de más arriba
  const NUBARRONES = [[-643,35,2.02,6.6], [-393,38,1.71,4.9], [-131,33,2.06,3.6], [36,25,1.92,5.3], [205,24,1.81,6.5], [544,23,2.02,3.7], [756,23,1.7,6.3], [933,24,2.09,6.3], [1177,39,1.92,5.6], [-701,75,1.58,6.7], [-372,59,1.44,3.8], [-243,54,1.42,5.4], [-30,68,1.44,4.3], [318,64,1.43,4.9], [535,53,1.69,3.3], [775,72,1.31,6.0], [955,66,1.3,3.4], [1162,75,1.38,5.9], [-535,116,1.0,4.5], [-270,112,0.93,5.9], [137,114,0.91,6.6], [339,101,1.08,6.5], [741,116,1.06,4.3], [1087,97,0.92,3.7], [-556,-10,1.81,3.4], [-61,-57,1.98,4.1], [260,-27,2.02,4.7], [544,-18,1.72,5.0], [1161,-97,2.21,6.6], [-571,-161,1.77,4.8], [-272,-156,1.91,4.8], [362,-155,2.38,4.8], [653,-167,2.04,4.2], [1052,-225,1.96,6.8], [-488,-317,2.05,4.4], [-288,-353,2.25,6.3], [201,-301,2.24,5.7], [697,-304,1.95,5.7], [1021,-331,2.24,5.7], [-656,-435,2.15,5.3], [-307,-475,1.88,5.6], [227,-448,2.15,6.1], [618,-466,2.22,6.2], [1038,-446,2.31,5.7], [-484,-584,2.06,5.1], [-268,-596,2.36,4.9], [284,-608,2.21,3.8], [727,-622,2.17,4.7], [1107,-603,2.15,5.8]];
  const nubarrones = (h, w) => w.cubre ? tinte(NUBARRONES.map((n, i) => `<g opacity="${(Math.max(0, Math.min(1, w.cubre * (w.sol ? 1.25 : 2) - (i * 11 % NUBARRONES.length) / NUBARRONES.length)) * (0.5 + 0.45 * w.f)).toFixed(3)}">${nube(n, w.sol ? mezcla("#ffffff", "#c3cede", (i % 4) / 4) : mezcla(mezcla("#c9ced8", w.nieve ? "#959daa" : "#5d6473", w.f), w.nieve ? "#7d8593" : "#3f4552", (i % 4) / 6), NEGRA)}</g>`).join(""), h) : "";
  // Sus pasos y su comienzo son décimas de segundo justas: así todas avanzan a la vez y el paisaje se repinta 10 veces por segundo, y no en cada imagen
  const nube = ([x, y, e, v], color = "#ffffff", forma = BLANCA) => { const T = VIENTO / v; return `<g transform="translate(0 ${y})"><g data-nube transform="translate(${x} 0)" style="animation:viento ${T.toFixed(1)}s steps(${Math.round(T * 10)}) -${((ahoraMs() / 1000 + (x + 730) / v) % +T.toFixed(1)).toFixed(1)}s infinite"><path transform="scale(${e})" d="${forma}" fill="${color}"/></g></g>`; };
  /* Órbitas: elipses que se recorren con la fecha y la hora del dispositivo. La mitad del ciclo pasa sobre el horizonte y la otra media, tras las montañas.
     ciclo en horas; centro, radios y sentido (1: de izquierda a derecha). Los tres planetas salieron a las 00:00 de ORIGEN y siguen sin parar de un día al siguiente.
     264, 228 y 198 minutos no encajan en 24 horas: los eclipses cambian de hora cada día y el patrón tarda 209 en repetirse.
     La luna es el sol de la noche: sale cuando él se pone, hace el mismo camino y se pone cuando vuelve a salir */
  const ORBITAS = { gigante: { ciclo: 264 / 60, x: 320, y: 372, rx: 330, ry: 252, s: 1 }, morado: { ciclo: 228 / 60, x: 320, y: 352, rx: 370, ry: 252, s: -1 }, verde: { ciclo: 198 / 60, x: 320, y: 324, rx: 370, ry: 245, s: -1 } };
  function posicion(k, h, dia = diaLocal()) {
    if (k === "sol" || k === "luna") { const J = jornada(dia), ini = k === "sol" ? J.sale : h < 12 ? jornada(dia - 1).pone - 24 : J.pone, d = (h - ini) / ((k === "sol" ? J.pone : h < 12 ? J.sale : 24 + jornada(dia + 1).sale) - ini); return { x: -20 + d * 680, y: 330 - Math.sin(d * Math.PI) * 270, on: d > 0 && d < 1 }; }
    const o = ORBITAS[k], p = ((dia * 24 + h) / o.ciclo % 1 + 1) % 1, a = p * 2 * Math.PI;
    return { x: o.x - o.s * o.rx * Math.cos(a), y: o.y - o.ry * Math.sin(a), on: p < 0.5 };
  }
  const orbita = (k, h) => { const p = posicion(k, h); return `transform="translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})" visibility="${p.on ? "visible" : "hidden"}"`; };
  // Lluvia: tres cortinas de gotas por delante de todo (estilo.css). La suave solo usa la primera; cuanta más agua, más cortinas, inclinación y opacidad
  // Las nevadas usan las mismas cortinas con copos: más lentos y, cuanto más fuerte, más rápidos e inclinados
  // Con tormenta hay ventisca (estilo.css): todo cae más rápido y tumbado, y las rachas de viento lo empujan y lo inclinan aún más
  const estiloLluvia = ({ agua: a, nieve, f, sol, tipo, w }) => `--v:${(1.6 - f).toFixed(2)};--l1:${(sol ? 1 : Math.min(1, 0.35 + a)).toFixed(2)};--l2:${(sol ? 0.8 : Math.max(0, Math.min(1, (a - 0.35) * 2.2))).toFixed(2)};--l3:${Math.max(0, Math.min(1, (a - 0.6) * 2)).toFixed(2)};--w:${w.toFixed(3)};--d:${w < 0 ? -1 : 1};--giro:${(w * (tipo === "tormenta" ? nieve ? -34 : -24 : nieve ? -2 - 22 * a * f : -4 - 10 * a)).toFixed(2)}deg;opacity:${Math.min(1, a * 5).toFixed(2)}`;
  /* Hojas que arrastra el viento en otoño: siete de cada diez, a ras de suelo; el resto, más arriba. Cuanto más fuerte la lluvia, más hojas y más rápidas.
     Las mueve estilo.css (@keyframes vuela), y el retraso sale del reloj para que sigan por donde iban al redibujar */
  const HOJAS = Array.from({ length: 44 }, (_, i) => { const a = (i * 0.618034) % 1, b = (i * 0.754878 + 0.3) % 1, c = (i * 0.569840 + 0.7) % 1, alta = i % 10 > 6; return { y: alta ? 6 + 52 * a : 63 + 33 * a, e: alta ? 0.6 + 0.3 * b : 0.55 + 0.6 * a + 0.2 * b, c, d: b, alta }; });
  const RAFAGA = { suave: [15, 13], fuerte: [28, 8], tormenta: [44, 4.8] };   // hojas y segundos que tardan en cruzar
  function hojarasca(w, h) {
    if (!w.viento || !w.agua) return ""; const [n, seg] = RAFAGA[w.tipo], t = ahoraMs() / 1000;
    return HOJAS.slice(0, n).map((o, i) => { const T = seg * (0.75 + 0.6 * o.d); return `<b data-y="${o.y.toFixed(1)}" style="top:${o.y.toFixed(1)}%;--e:${o.e.toFixed(2)};--a:${(o.alta ? 34 : 13) + 14 * o.c | 0}px;background:${mezcla(tinte(OCRES[i % 4], h), "#e8a04a", 0.3)};animation-duration:${T.toFixed(2)}s;animation-delay:-${((t + o.c * T) % T).toFixed(2)}s"></b>`; }).join("");
  }
  // Mueve los astros sin redibujar la escena. Durante un eclipse retoca además los colores, sin sustituir nada: así no se pierde un toque
  let dibujada = null;
  // Deja a como b cambiando solo lo distinto, para que siga moviéndose lo que se movía. Las capas con vida propia (VIVAS) no se tocan
  const VIVAS = "[data-lienzo],[data-rayo],[data-fugaz],[data-vuelos],[data-idas],[data-llano],[data-asalto],[data-lejos],[data-brillos],[data-fuegos],.aviso-vuelo";
  function igualar(a, b) {
    if (a.matches(VIVAS)) return; if (a.tagName !== b.tagName) { a.replaceWith(b.cloneNode(true)); return; }
    const suyo = n => n === "style" && a.matches("[data-nube],.cede,.asoma");
    for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value && !suyo(name)) a.setAttribute(name, value);
    for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && !suyo(name)) a.removeAttribute(name);
    if (!b.children.length && !a.children.length) { if (a.textContent !== b.textContent) a.textContent = b.textContent; return; }
    if (a.children.length === b.children.length) { const l = [...a.children]; l.forEach((x, i) => igualar(x, b.children[i])); } else a.innerHTML = b.innerHTML;   // los nubarrones aparecen y desaparecen
  }
  /* La escena son dos dibujos, uno encima del otro: el cielo y el suelo. Así, al moverse las nubes no hay que repintar los edificios. a y b son los del cielo; el del suelo va detrás */
  const campoTras = e => { while (e && !e.matches("[data-campo]")) e = e.nextElementSibling; return e; };
  const retocar = (a, b) => { if (!retocarCapa(a, b) || !retocarCapa(a.nextElementSibling, b.nextElementSibling)) return false; const x = campoTras(a), y = campoTras(b); if (x && y && x.dataset.f !== y.dataset.f) { x.innerHTML = y.innerHTML; x.dataset.f = y.dataset.f; } return true; };
  // Un dibujo entero, por tramos entre capas vivas: si en uno cambia el número de piezas (escudo, visitantes, nieve…), se sustituye solo ese tramo
  function retocarCapa(a, b) {
    const tramos = svg => { const r = [[]]; [...svg.children].forEach(e => { if (e.matches(VIVAS)) r.push(e, []); else r[r.length - 1].push(e); }); return r; }, A = tramos(a), B = tramos(b); if (A.length !== B.length) return false;
    if (a.getAttribute("viewBox") !== b.getAttribute("viewBox")) a.setAttribute("viewBox", b.getAttribute("viewBox"));
    A.forEach((x, i) => { if (!Array.isArray(x)) return; const y = B[i]; if (x.length === y.length) { x.forEach((e, j) => igualar(e, y[j])); return; } x.forEach(e => e.remove()); const sig = A[i + 1]; y.forEach(e => a.insertBefore(e, sig || null)); });
    return true;
  }
  // Lo que necesitan saber las ventanas de las villas (villas.js)
  const velada = h => { const { sale, pone } = jornada(); return { h, noche: diaLocal() - (h < 12 ? 1 : 0), sale, pone, ven: momento(h).ven, si: tinte("#5b2740", h, true), no: tinte("#5b2741", h, true) }; };
  // El viento (-1 a 1) lleva las hojas: al amainar frenan y se posan, y al arreciar desde el otro lado se levantan y vuelan hacia allí
  function aventar(v, w) {
    if (v.w === w || !v.clientHeight) return; const x = Math.pow(1 - Math.abs(w), 2), alto = v.clientHeight / 100;
    for (const b of v.children) {
      const a = b.getAnimations().find(a => a.animationName === "vuela"); if (!a) return;
      if (!b.lista) { b.lista = true; a.currentTime = (+a.currentTime || 0) + 5000 * a.effect.getTiming().duration; }   // con vueltas de sobra por detrás, para poder ir hacia atrás
      a.updatePlaybackRate(w); b.style.translate = `0 ${(x * Math.max(0, 70 + b.dataset.y % 7 * 3 - b.dataset.y) * alto).toFixed(1)}px`;
    }
    v.w = w;
  }
  function girar(h = horaLocal()) {
    const e = eclipse(h), w = clima(), agua = document.querySelector(".lluvia"), svg = dibujada && document.querySelector(".escena svg");
    if (agua) { const x = estiloLluvia(w); if (agua.getAttribute("style") !== x) agua.setAttribute("style", x); agua.hidden = !w.agua; agua.classList.toggle("copos", w.nieve); agua.classList.toggle("brilla", w.sol); agua.classList.toggle("ventisca", w.tipo === "tormenta");
      const v = document.querySelector(".hojas"), n = w.viento && w.agua ? w.tipo : ""; if (v) { if (v.dataset.n !== n) { v.dataset.n = n; v.innerHTML = hojarasca(w, h); v.w = null; } v.style.opacity = Math.min(1, w.agua * 6).toFixed(2); aventar(v, w.w); }
      const y = document.querySelector("[data-arco]"), z = colorArco(w, h); if (y && y.getAttribute("opacity") !== z) y.setAttribute("opacity", z);
      const o = document.querySelector("[data-ondas]"); if (o) o.setAttribute("display", w.agua && !w.nieve ? "inline" : "none"); }
    if (svg && e.d !== dibujada.d && (Math.abs(e.d - dibujada.d) > 0.004 || !e.d || e.d === 1) || svg && w.cubre !== dibujada.w && (Math.abs(w.cubre - dibujada.w) > 0.008 || !w.cubre || w.cubre === 1)) { const t = document.createElement("template"); t.innerHTML = planeta(dibujada.S, dibujada.on, h); retocar(svg, t.content.firstElementChild); }
    if (document.querySelector("[data-w]")) Villas.luces(velada(h));
    document.querySelectorAll("[data-astro]").forEach(e => { const p = posicion(e.dataset.astro, h); e.setAttribute("transform", `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`); e.setAttribute("visibility", p.on ? "visible" : "hidden"); });
    const base = campo.base, c = estrellas(); document.querySelectorAll("[data-estrellas]").forEach(e => { if (base !== c.base) e.innerHTML = c[e.dataset.estrellas]; e.setAttribute("transform", deriva()); }); brillar(h);
  }
  // Planeta con anillo: la mitad de atrás, el cuerpo con sus bandas y la mitad de delante. Se dibuja a radio 84 y se escala. q: lo limpio que está el cielo
  function anillado(k, h, q, contraluz) {
    const { r, giro, c: [halo, aro, frente, filo, banda, fina, sombra] } = PLANETAS[k];
    return `<g data-astro="${k}" ${orbita(k, h)}><g transform="rotate(${giro}) scale(${(r / 84).toFixed(4)})"><circle r="100" fill="${halo}" opacity="${(0.06 * q).toFixed(2)}"/><path d="M-150 0a150 30 0 0 1 300 0" fill="none" stroke="${aro}" stroke-width="12"/><circle r="84" fill="url(#cuerpo-${k})"/><path d="M-82 -18q82 26 164 0M-78 30q78 24 156 0" stroke="${banda}" stroke-width="9" fill="none" opacity=".55"/><g fill="none" opacity="${q.toFixed(2)}"><path d="M-70 -46q70 22 140 0M-60 58q60 18 120 0" stroke="${frente}" stroke-width="5" opacity=".55"/><path d="M-84 6q84 26 168 0" stroke="${fina}" stroke-width="4" opacity=".5"/><ellipse cx="-34" cy="42" rx="15" ry="7" fill="${fina}" opacity=".6"/></g><path d="M40 -74a84 84 0 0 1 -30 157q70 -60 30 -157z" fill="${sombra}" opacity=".45"/>${contraluz(k, 84, 0.62)}<path d="M-150 0a150 30 0 0 0 300 0" fill="none" stroke="${frente}" stroke-width="12"/><path d="M-150 0a150 30 0 0 0 300 0" fill="none" stroke="${filo}" stroke-width="2" opacity="${q.toFixed(2)}"/></g></g>`;
  }
  function cielo(L, h, cima) {
    const q = L / 15, m = momento(h), [, abajo] = aire(L, h), polvo = 1 - q, ec = eclipse(h), w = clima(), claro = 1 - m.est;
    const sol = `<g data-astro="sol" ${orbita("sol", h)}><circle r="60" fill="#fff1c9" opacity=".16"/><circle r="38" fill="#fff1c9" opacity=".28"/><circle r="33" fill="#ffffff" opacity="${(0.55 * ec.total).toFixed(2)}"/><circle r="${SOL}" fill="#fff6dc"/></g>`, luna = `<g data-astro="luna" ${orbita("luna", h)}><circle r="60" fill="#dfe6ff" opacity="${(0.09 * m.est).toFixed(3)}"/><circle r="38" fill="#dfe6ff" opacity="${(0.17 * m.est).toFixed(3)}"/><g transform="scale(${LUNA / 20})"><circle r="20" fill="#f1edf8"/><g fill="#b9aecb" opacity=".6"><circle cx="-7" cy="-6" r="4.5"/><circle cx="5" cy="4" r="3.2"/><circle cx="-5" cy="9" r="2.4"/><circle cx="4" cy="-11" r="2"/></g><path d="M9 -17.9a20 20 0 0 1 -9 37.9q19 -14 9 -37.9z" fill="#5d4f7c" opacity=".3"/></g></g>`, contraluz = (k, r, f) => `<circle r="${r}" fill="#0b0a1c" opacity="${(f * ec[k] * ec.d).toFixed(3)}"/>`;   // el astro que tapa el sol se ve a contraluz
    const k = 0.9 * w.g, bruma = 1 - (1 - polvo / 2) / (1 - (1 - k) * polvo / 2);   // polvo que va sobre el gris de la lluvia, para que empalme con el cielo alto
    return `<path fill="${cima}" d="M-600 -3000h1840v2300h-1840z"/><path fill="url(#espacio)" d="M-600 -701h1840v702h-1840z"/><path fill="url(#cielo)" d="M-600 0h1840v400h-1840z"/>
<g stroke-linecap="round" data-estrellas="alta" transform="${deriva()}">${estrellas().alta}</g>
<g opacity="${(m.ast * (0.45 + 0.55 * q)).toFixed(2)}"><g data-estrellas="baja" transform="${deriva()}">${estrellas().baja}</g></g><g data-brillos pointer-events="none"></g>
<g data-fugaz></g>
${luna}${sol}${Object.keys(PLANETAS).map(k => anillado(k, h, q, contraluz)).join("")}
<path fill="${abajo}" opacity="${(0.5 * polvo).toFixed(2)}" d="M-600 0h1840v400h-1840z"/>
<g fill="${mezcla(abajo, "#fff1e8", 0.25)}" opacity="${(0.3 * polvo).toFixed(2)}"><path d="M-600 150q460 -40 920 0t920 0v34q-460 40 -920 0t-920 0z"/><path d="M-600 236q460 36 920 0t920 0v30q-460 -36 -920 0t-920 0z"/></g>
<g data-lejos pointer-events="none"></g>
<g opacity="${(Math.max(0, q - 0.4) * 1.3 * (0.25 + 0.75 * claro)).toFixed(2)}">${tinte(NUBES.map(n => nube(n, mezcla("#ffffff", "#8d96a6", w.g))).join(""), h)}</g>
<path fill="url(#cielo)" opacity="${k.toFixed(3)}" d="M-600 0h1840v400h-1840z"/><path fill="${abajo}" opacity="${bruma.toFixed(3)}" d="M-600 0h1840v400h-1840z"/><path fill="url(#espacio)" opacity="${(0.9 * w.g).toFixed(3)}" d="M-600 -701h1840v702h-1840z"/>
${arcoiris(w, h)}<g data-nubarrones>${nubarrones(h, w)}</g><g data-rayo></g>`;
  }

  /* Naves libres que sobrevuelan el planeta, entre el cielo y las montañas. Tres siluetas de perfil, con el morro a la derecha:
     caza, explorador (algo menor y con una antena entre la cola y la cabina), carguero con sus contenedores y acorazado con torre y cañones. l: ventanas (en el explorador, la punta de la antena; en el caza, el cristal entero, solo para el plano de la batalla); m: motores [x, y, alto]; e: tamaño respecto al dibujo
     (el acorazado, un 25% menor que el primero; el carguero, un 10%). Todas las naves propias y enemigas se ven a su tamaño; solo los viajeros se reducen */
  const SILUETAS = {
    caza: { d: "M23 1.5L11 -3Q5 -8.5 -1 -5.5L-8 -5L-15 -14H-19L-17 -4.5L-20 -3.5V3.5L-12 4L-18 11H-12L4 4.5H13Z", l: "M11 -3Q5 -8.5 -1 -5.5L1.6 -3.2Q6 -2.7 11 -3Z", m: [[-20, 0, 5]] },
    explorador: { e: 0.9, d: "M23 1.5L11 -3Q5 -8.5 -1 -5.5L-5 -5.2V-10.4Q-0.6 -10.6 1.2 -15.6L-11.6 -12.4Q-10 -10.6 -6.8 -10.4V-5.1L-8 -5L-15 -14H-19L-17 -4.5L-20 -3.5V3.5L-12 4L-18 11H-12L4 4.5H13Z", l: "M-5.4 -14.2l-1.2 -4", m: [[-20, 0, 5]] },
    carguero: { e: 0.9, d: "M-46 -4H30V5H-46ZM-57 -10H-51V-2H-57ZM-57 3H-51V11H-57ZM-53 -14H-35V13H-53ZM-33 -14H-15V13H-33ZM-13 -14H5V13H-13ZM7 -14H25V13H7ZM27 -9H37Q49 -7 52 4L47 10H27ZM29 -9V-17H31V-9Z", m: [[-57, -6, 6], [-57, 7, 6]] },
    acorazado: { e: 0.75, d: "M104 5L74 -7H-72L-78 -15H-94V17H-80L-68 21H44ZM-100 -12H-93V-3H-100ZM-100 4H-93V13H-100ZM-58 -6V-18H-50V-29H-44V-37H-39V-52H-37V-37H-32V-44H-30.5V-30H-24V-18H-12V-6ZM-4 -6V-13L0 -17H11L14 -14.5H34V-12H14V-6ZM40 -6V-11L43 -14H51L54 -12H70V-10H54V-6ZM-20 20V25L-16 28H-6L-4 26H12V24H-3V20Z", l: "M-52 -13h30M-42 -26h12M-60 2h112M-60 9h84", m: [[-100, -7.5, 7], [-100, 8.5, 7]] }
  };
  /* Distancias: 10, de la 1 (lejos, pequeña) a la 10 (cerca, grande). Cada una es un 17% mayor que la anterior, y la velocidad aparente va a la par: con el doble de tamaño se cruza el cielo en la mitad de tiempo.
     De la 6 en adelante pasan por delante de las montañas; las demás, por detrás. MEDIA: tamaño con el que valen los tiempos de VUELOS y de las carreras */
  /* Capas de las patrullas según su distancia: 1-5, tras las montañas; 6-7, delante de ellas; 8-9, delante del puesto de mando; 10, delante también del escudo y de la planta.
     BAJAN: cuánto más bajo que las demás puede volar cada capa, para que llegue a pasar por delante de esos edificios */
  const PLANOS = ["vuelos", "carreras", "medias", "primeras"], capaDe = d => d < 6 ? 0 : d < 8 ? 1 : d < 10 ? 2 : 3, BANDAS = [[1, 5], [6, 7], [8, 9], [10, 10]], BAJAN = [0, 0, 80, 100];
  const talla = d => 0.4 * 4.25 ** ((d - 1) / 9), MEDIA = 0.8, CERCA = 6, sortea = az => 1 + Math.floor(10 * az());
  // Altura mínima y máxima, segundos que tarda en cruzar el cielo, sea cual sea el ancho visible, y lo que sobresale la silueta por arriba
  const VUELOS = { caza: [40, 262, 22, 14], explorador: [40, 262, 26, 14], carguero: [50, 235, 40, 15], acorazado: [72, 205, 58, 39] };
  // Las llamas y los cristales de tus naves usan variables CSS: las cambia Personalización (menu.js), también en pleno vuelo
  // rival: true, o { luz, mot, ven } con las luces de una nave ajena, de casco igual que las tuyas; con mia, una de las tuyas con ese casco y esas luces (BAHIAS)
  // Cascos, de día y de noche. Cazas de las bahías: los rescatados (1), amarillentos y con las luces de origen; los de élite (2), sacados de territorio enemigo, con su casco rojizo y luces rojas
  const CASCO = ["#46304f", "#120e26"], ROJIZO = ["#6b2238", "#2c0b1a"], BAHIAS = [undefined, { mia: ["#8f7636", "#332a12"], luz: "#ffd9a0", mot: "#fff1c9", ven: "#ffdc82" }, { mia: ROJIZO, luz: "#ff2d20", mot: "#ff9d90", ven: "#ff4a3a" }];
  /* Luces y sombras de cada nave, de atrás adelante: [tono, dibujo]. casco y cola y ala llevan contorno; luz y luz2, lo que mira al cielo; panza, lo que mira al suelo; junta, toberas y líneas del casco.
     Los tonos salen del color del casco y de la hora, así que valen para cualquier color */
  const CAJAS = [-53, -33, -13, 7], ALA = [["ala", "M4 4.5L6.5 1.4L-9.5 1.8L-18 11H-12Z"], ["luz2", "M6.5 1.4L-9.5 1.8L-10.4 2.8L5.6 2.4Z"], ["junta", "M-9.5 1.8L-18 11H-15.8L-7.6 1.75Z"]];
  const CAZA = [["cola", "M-8 -5L-15 -14H-19L-17 -4.5Z"], ["casco", "M23 1.5L11 -3Q5 -8.5 -1 -5.5L-8 -5L-17 -4.5L-20 -3.5V3.5L-12 4L4 4.5H13Z"], ["luz", "M-8 -5L-15 -14H-16.7L-11.2 -4.85ZM23 1.5L11 -3L9.3 -4.3Q4.5 -7.6 -1 -5.5L-8 -5L-17 -4.5L-20 -3.5V-2.1L-6 -2.9L9 -1.5Z"], ["panza", "M23 1.5L13 4.5H4L-12 4L-20 3.5V1.7L-5 2.3L12 1.9Z"], ["cristal", "M11 -3Q5 -8.5 -1 -5.5L1.6 -3.2Q6 -2.7 11 -3Z"], ["junta", "M-20 -3.5L-16.6 -4.5V3.75L-20 3.5ZM-7.9 -4.8H-7.2V2.2H-7.9ZM14.3 -1.6L15 -1.4L14.6 4L13.9 4.2Z"], ...ALA];
  const CAPAS = {
    caza: CAZA,
    explorador: [["casco", "M-5 -5V-10.4Q-0.6 -10.6 1.2 -15.6L-11.6 -12.4Q-10 -10.6 -6.8 -10.4V-5Z"], ["luz2", "M1.2 -15.6L-11.6 -12.4Q-11 -11.6 -10 -11.1Q-3.6 -12 1.2 -15.6Z"], ["junta", "M-5.7 -10.4H-5V-5.2H-5.7Z"], ...CAZA],
    carguero: [["casco", SILUETAS.carguero.d], ["luz", "M27 -9H37Q42.6 -8 46 -5.2L27 -6Z"], ["luz2", CAJAS.map(x => `M${x} -14h18v3.2h-18Z`).join("")], ["panza", CAJAS.map(x => `M${x} 7.6h18v5.4h-18Z`).join("") + "M27 5.5H50.8L47 10H27Z"], ["junta", "M-57 -10H-53V-2H-57ZM-57 3H-53V11H-57Z" + CAJAS.map(x => `M${x + 18} -4h2V5h-2ZM${x + 4.5} -10.8h.9V7.6h-.9ZM${x + 8.55} -10.8h.9V7.6h-.9ZM${x + 12.6} -10.8h.9V7.6h-.9Z`).join("")], ["cristal", "M36.5 -6.6Q46 -5.6 49.9 -0.1L38 -1.6Z"]],
    acorazado: [["casco", SILUETAS.acorazado.d], ["luz", "M104 5L74 -7H-72L-78 -15H-94V-11H-80L-74 -2.6H71L95 3.4Z"], ["luz2", "M-58 -18H-12V-15.4H-58ZM-50 -29H-44V-30H-24V-27.4H-50ZM-44 -37H-32V-35H-44ZM0 -17H11L13 -15.3H-1.7ZM43 -14H51L53.1 -12.6H41.6Z"], ["panza", "M104 5L44 21H-68L-80 17H-94V12H-78L-66 13.5H39L89 5.9ZM-20 21V25L-16 28H-6L-4 26H12V24H-3V21Z"], ["junta", "M-100 -12H-95.5V-3H-100ZM-100 4H-95.5V13H-100ZM-28 -27.4H-24V-18H-28ZM-18 -15.4H-12V-7H-18ZM-35.5 -35H-32V-30H-35.5ZM8 -12.5H14V-7H8ZM49 -11H54V-7H49ZM-40 -2.6h.9V13.5h-.9ZM-5 -2.6h.9V13.5h-.9ZM30 -2.6h.9V13.5h-.9Z"]]
  };
  // El casco de tus naves, elegido en Personalización. Al cambiarlo, las que están volando se dibujan de nuevo
  let tuyo = CASCO; const CON_NAVES = "[data-vuelos],[data-idas],[data-llano],[data-asalto]";
  function pintarCasco(c) { const l = c ? [c, mezcla(c, "#0a0820", 0.7)] : CASCO; if (l[0] === tuyo[0]) return; tuyo = l; document.querySelectorAll(CON_NAVES).forEach(g => { g.innerHTML = ""; }); }
  // Tonos de una nave a la hora h. Los usan la silueta y el cuerpo con volumen (cuerpo.js)
  function tonos(h, rival) {
    const n = momento(h).est, propia = rival && rival.mia, ajena = rival && rival.luz && !propia, c = mezcla(...(propia || (!rival ? tuyo : ajena ? rival.cas || CASCO : ROJIZO)), n), [luz, brillo, borde, vent] = ajena || propia ? [rival.luz, rival.mot, "#b9b2e0", rival.ven] : rival ? ["#ff7a6b", "#ffd2c4", "#ff9aa6", "#ff6a5e"] : ["var(--nluz,#ffd9a0)", "var(--nmot,#fff1c9)", "#b9b2e0", ""];
    const sol = n < 0.5 ? mezcla("#f4f9ff", "#ffc3a0", 2 * n) : mezcla("#ffc3a0", "#a9b4ff", 2 * n - 1), rebote = n < 0.5 ? mezcla("#4f7d78", "#5d5068", 2 * n) : mezcla("#5d5068", "#2a4152", 2 * n - 1), sombra = q => mezcla(c, "#08040f", q);
    return { n, ajena, luz, brillo, borde, vent, sol, mezcla, casco: c, luz1: mezcla(c, sol, 0.3), luz2: mezcla(c, sol, 0.46), ala: mezcla(c, sol, 0.17), cola: sombra(0.18), panza: mezcla(sombra(0.5), rebote, 0.1), junta: sombra(0.6), cristal: `color-mix(in srgb,${vent || "var(--nven,#4a7f96)"} ${ajena ? 100 : Math.round(100 - 22 * n)}%,#0a0820)`,
      grueso: ajena ? 2.2 : 1.2, filo: +(0.75 * (ajena ? Math.max(n, rival.osc) : n)).toFixed(2), llama: ajena ? 0.95 : 0.55, senal: ajena ? 1 : (0.65 + 0.35 * n).toFixed(2), lado: 0.13 * (1 - 0.4 * n) };
  }
  function silueta(k, h, rival) {
    const s = SILUETAS[k], T = tonos(h, rival), { n, ajena, luz, brillo, vent } = T;
    const linea = `stroke="${T.borde}" stroke-width="${T.grueso}" stroke-opacity="${T.filo.toFixed(2)}" stroke-linejoin="round" paint-order="stroke"`;
    const g = s.m.map(([x, y, a]) => `<g class="llama" style="animation-delay:-${(Math.random() * 0.283).toFixed(3)}s" data-llama opacity="${ajena ? 0.95 : 0.55}"><path d="M${x} ${y - a / 2}L${x - a * 4} ${y}L${x} ${y + a / 2}Z" style="fill:${luz}"/><path d="M${x} ${y - a * 0.26}L${x - a * 2.4} ${y}L${x} ${y + a * 0.26}Z" style="fill:color-mix(in srgb,${brillo} 50%,#fff)"/></g><ellipse data-boca cx="${x}" cy="${y}" rx="${a * 0.7}" ry="${a / 2}" style="fill:${brillo}"/>`).join("") + CAPAS[k].map(([t, d]) => `<path d="${d}" ${t === "cristal" ? `style="fill:${T[t]}"` : `fill="${T[t === "luz" ? "luz1" : t]}"`}${["casco", "cola", "ala"].includes(t) ? " " + linea : ""}/>`).join("") + (s.l && k !== "caza" ? `<path d="${s.l}" fill="none" style="stroke:${k === "explorador" ? luz : vent || "var(--nven,#ffdc82)"}" stroke-width="${k === "explorador" ? 1.5 : 1.8}" stroke-dasharray="${k === "acorazado" ? "3 5" : "none"}" stroke-linecap="${k === "explorador" ? "round" : "butt"}" opacity="${ajena ? 1 : (0.65 + 0.35 * n).toFixed(2)}"/>` : "");
    return s.e ? `<g data-plana transform="scale(${s.e})">${g}</g>` : `<g data-plana>${g}</g>`;
  }
  /* Nave de canto: si tiene cuerpo, sustituye a la silueta dentro de c mientras se da la vuelta. giro: { rumbo, ladeo, morro, fuego }, o null si va de lado. Devuelve si lo ha dibujado.
     de: [tipo, colores]. Lo demás que lleva la nave (chorros y patas) sigue como estaba, así que recibe aquí la transformación que tenía todo junto (resto) */
  function voltear(c, [k, rival], giro, resto) {
    const con = giro && Cuerpo.tiene(k), plana = c.plana = c.plana && c.contains(c.plana) ? c.plana : c.querySelector("[data-plana]"); let g = c.cuerpo && c.contains(c.cuerpo) ? c.cuerpo : null; if (!con && !g) return false;
    if (!con) { g.remove(); plana.removeAttribute("display"); [...c.children].forEach(x => x.removeAttribute("transform")); c.resto = ""; return false; }
    if (!g) { g = document.createElementNS("http://www.w3.org/2000/svg", "g"); c.cuerpo = g; c.resto = ""; g.azar = Math.random() * 283; g.dataset.cuerpo = ""; plana.after(g); plana.setAttribute("display", "none"); g.tonos = tonos(horaLocal(), rival); }
    const [id, d, r] = Cuerpo.dibuja(k, g.tonos, giro), gr = (Math.round(r * 2) / 2).toFixed(1); if (g.clave !== id) { g.clave = id; g.style.setProperty("--fase", `-${Math.round((performance.now() + g.azar) % 283)}ms`); g.replaceChildren(...Cuerpo.copia(id, d)); } if (g.gr !== gr) { g.gr = gr; g.setAttribute("transform", `rotate(${gr})`); } if (resto && c.resto !== resto) { c.resto = resto; for (const x of c.children) if (x !== g && x !== plana) x.setAttribute("transform", resto); } return true;
  }
  /* Postura de una nave que despega o aterriza, con el recorrido y el morro de siempre (q, de sitioIda). En la subida y la bajada inclinadas enseña el lomo; sobre los chorros se abre en tres cuartos
     hacia quien mira, y se endereza al posarse. Devuelve [giro, resto], para voltear; sin resto cuando no se ven ni los chorros ni las patas */
  const PESO = { carguero: 0.35, acorazado: 0.2 };   // cuánto se ladea cada nave respecto al caza
  function postura(q, sube, k) {
    const r = q.g * Math.PI / 180, d = q.l > 0 ? 1 : -1, ch = q.chorro || 0, morro = Math.atan2(-Math.sin(r), d * Math.cos(r)), abre = 0.62 * ch * suave(((q.aire === undefined ? 400 : q.aire) - 3) / 90);
    return [{ rumbo: (d > 0 ? 0 : Math.PI) + d * abre, ladeo: d * 0.85 * (PESO[k] || 1) * suave((Math.abs(morro) - 0.3) / 0.8) + (q.ladeo || 0), morro, fuego: 1 - ch, empuje: !sube ? 1 : ch ? 1 + 0.9 * Math.sin(Math.PI * (1 - ch)) : 1.35 }, (ch > 0 || q.aire < 95) && `matrix(${(d * Math.cos(abre)).toFixed(2)} ${(0.2 * Math.sin(abre)).toFixed(2)} 0 1 0 0) rotate(${Math.round(-morro * 180 / Math.PI)})`];
  }
  /* Polvo que levantan los chorros cerca del suelo: bocanadas que se abren hacia los lados. g: dónde; x, y: bajo la nave; ch: fuerza de los chorros; aire: altura; e: tamaño */
  const POLVO = { caza: 1, explorador: 1, carguero: 1.9, acorazado: 2.4 };
  function polvo(g, x, y, ch, aire, e, i) {
    const k = ch * lim(1 - aire / 46), t = ahoraMs() / 1000; if (k < 0.03) { if (g.firstChild) g.innerHTML = ""; return; } const paso = Math.floor(t * 20); if (g.paso === paso) return; g.paso = paso; const c = mezcla("#efe2cf", "#8d8aa0", momento(horaLocal()).est);
    g.innerHTML = Array.from({ length: 8 }, (_, n) => { const f = (t * 0.9 + n * 0.377 + i * 0.21) % 1, d = n % 2 ? 1 : -1; return `<ellipse cx="${(x + d * (4 + f * (20 + n * 2.5)) * e).toFixed(1)}" cy="${(y + ((n % 3 - 1) * 2 - f * 3) * e).toFixed(1)}" rx="${((3 + f * 7) * e).toFixed(1)}" ry="${((1.6 + f * 3.4) * e).toFixed(1)}" fill="${c}" opacity="${(0.75 * k * (1 - f) * Math.min(1, f * 6)).toFixed(2)}"/>`; }).join("");
  }
  const estrecha = x => Math.abs(x) < 0.14 ? 0.14 * (Math.sign(x) || 1) : x, DE_LADO = 0.03;
  let vuelos = [], carreras = [], pendiente = false, toca = 0, cuadro = 0, serie = 0; const quieto = matchMedia("(prefers-reduced-motion:reduce)");
  const VARIOS = 0.25, ESCOLTA = 0.08, GUARDIA = [[102, -34], [102, 34], [-102, -38], [-102, 38], [6, -62], [0, 42]];
  /* Formaciones de 1 a 10 naves, [x, y] desde la punta, dibujadas por el autor. Valen para los vuelos libres, las misiones, las batallas y los viajeros.
     Cazas y exploradores: dos, en paralelo; impares, en punta de flecha; pares, la flecha y una más por dentro (con cuatro, un rombo).
     Acorazados y cargueros, por columnas de una o dos naves, de delante a atrás: los acorazados las alternan como eslabones; los cargueros van en caravana, por parejas */
  const COLUMNAS = {
    acorazado: { x: 114, fila: 177, y: 48, f: ["1", "11", "12", "121", "212", "1212", "12121", "12122", "121212", "1212121"] },
    carguero: { x: 131, fila: 131, y: 22.5, f: ["1", "2", "12", "121", "122", "1221", "1222", "12221", "12222", "122221"] }
  };
  const formacion = (n, k = "caza") => {
    const C = COLUMNAS[k]; if (C) { let x = 0; return [...C.f[n - 1]].flatMap((c, i, f) => { if (i) x -= c === f[i - 1] ? C.fila : C.x; return c === "1" ? [[x, 0]] : [[x, -C.y], [x, C.y]]; }); }   // fila: distancia si van justo detrás
    if (n === 2) return [[0, -21], [0, 21]]; const m = n % 2 ? n : n - 1, r = Array.from({ length: m }, (_, i) => [-Math.ceil(i / 2) * 39, (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 21]);
    if (m < n) r.push([-39 * Math.max(2, (m - 1) / 2), 0]); return r;
  };
  /* Quién ocupa cada puesto de la formación: los tuyos (t) delante, y en la parte de atrás los de élite (e) y los rescatados (r). El capitán es siempre uno de los
     tuyos, si hay alguno: la nave central en las formaciones pares y la punta en las demás. Devuelve [x, y, silueta, bahía] */
  function puestos(k, t, r = 0, e = 0) {
    const s = formacion(t + r + e, k).map(p => [...p, k, 0]); if (!r && !e) return s;
    const jefe = s.length > 2 && s.length % 2 === 0 ? s[s.length - 1] : s[0], orden = [jefe, ...s.filter(p => p !== jefe).sort((a, b) => b[0] - a[0])];
    orden.forEach((p, i) => { p[3] = i < t ? 0 : i < t + e ? 2 : 1; }); return s;
  }
  // Entre qué alturas puede ir un grupo a la distancia D: no se sale por arriba ni se esconde tras las montañas
  const franjaDe = (k, sitios, D) => { const [a, b, , techo] = VUELOS[k], E = talla(D), ala = Math.max(...sitios.map(p => p[1])), y0 = Math.max(a, 27 + E * (ala + techo)), y1 = Math.max(y0, (D >= CERCA ? Math.max(b, 250) + BAJAN[capaDe(D)] : Math.min(b, 235)) - Math.max(0, E * ala - 21)); return { y0, y1 }; };
  // Un grupo del tipo k con las naves libres que queden. sitios: [x, y, silueta, bahía] respecto a la punta del grupo
  function grupo(k, libres, az, max = 10) {
    const [, , v] = VUELOS[k], n = 1 + Math.floor(az() * Math.min(max, libres[k])); libres[k] -= n; let r = 0, e = 0;
    if (k === "caza") {   // salen al azar entre todos los libres, pero si queda alguno de los tuyos va al menos uno, de capitán
      for (let i = 0, R = libres.r1 || 0, E = libres.r2 || 0, T = libres[k] + n - R - E; i < n; i++) { const d = az() * (T + R + E); if (i === 0 && T > 0 || d < T) T--; else if (d < T + R) { R--; r++; } else { E--; e++; } }
      libres.r1 -= r; libres.r2 -= e;
    }
    const D = sortea(az), E = talla(D), sitios = puestos(k, n - r - e, r, e), { y0, y1 } = franjaDe(k, sitios, D);
    return { i: ++serie, k, y0, y1, d: D, e: E, v: v * (0.9 + 0.2 * az()) * MEDIA / E, y: y0 + (y1 - y0) * az(), sube: (az() - 0.5) * 12 * Math.min(1, E), s: az() < 0.5 ? 1 : -1, sitios };
  }
  /* Carreras: una de cada cuatro veces que salen dos o más cazas libres, de cualquier bahía, compiten. Gana siempre el de propulsor más rápido; con velocidades iguales, cualquiera.
     El 80% de las carreras son entre naves de velocidad parecida; las demás, al azar. cazas: [{ v: velocidad, b: bahía }]. pistas: v; b; T, segundos que tarda en cruzar; f, tamaño de la llama; y, altura; el resto, su vaivén */
  const CARRERA = 0.25, PAREJAS = 0.8, META = [22, 10];
  // Cada propulsor tiene su velocidad de vuelo, según la de su ficha (nivel y estrellas): el peor cruza el cielo en 22 segundos y el mejor, en 10. Como de uno a otro hay 240 veces, va por proporciones: doblar la velocidad ahorra siempre un 10% del tiempo
  const empuje = v => { const a = Reglas.valor(0, 1, 1), b = Reglas.valor(0, 15, 5); return lim(Math.log(v / a) / Math.log(b / a)); }, cruza = v => META[0] * (META[1] / META[0]) ** empuje(v);
  // Cuánto fluctúa una corredora según su empuje: las lentas vuelan casi rectas y las rápidas vibran un poco
  const temple = q => 0.05 + 0.55 * q ** 1.5;
  const calle = (e, n) => Math.min(36 * e, 190 / Math.max(1, n - 1)), caben = e => 1 + Math.floor(190 / (23 * e));   // separación entre alturas y cuántas hay sin pisarse
  function carrera(cazas, n, az = Math.random, D = sortea(az)) {
    const E = talla(D); n = Math.min(n, caben(E));
    const l = cazas.map(c => [az(), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]), v0 = l[0].v; if (az() < PAREJAS) l.sort((a, b) => Math.abs(a.v - v0) - Math.abs(b.v - v0));
    const c = l.slice(0, n).sort((a, b) => b.v - a.v), hueco = calle(E, c.length), alto = hueco * (c.length - 1), y0 = 27 + 15 * E + (190 + BAJAN[capaDe(D)] - alto) * az(), calles = c.map((_, i) => [az(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    let T = 0; const pistas = c.map((x, i) => { T = Math.max(i ? T + 0.06 + 0.1 * az() : 0, cruza(x.v) * MEDIA / E); return { ...x, T, f: 1.3 + 1.2 * empuje(x.v), y: y0 + calles[i] * hueco, a: Math.min(8 * E, hueco * 0.24) * (0.8 + 0.4 * az()) * temple(empuje(x.v)), w: (1.7 + 0.8 * az()) * (0.5 + 0.5 * empuje(x.v)), o: 7 * az(), d: 0.03 * (az() - 0.5) * 2, z: 7 * az() }; });
    return { i: ++serie, k: "caza", s: az() < 0.5 ? 1 : -1, d: D, e: E, en: 0, sitios: pistas.map(p => [0, 0, "caza", p.b]), pistas };
  }
  /* Cazas fugaces: otra de cada cuatro veces, los cazas que salen (también si es uno solo) cruzan el cielo en línea recta en 1 a 3 segundos. La mitad de los grupos van en formación; en el resto, cada uno por su altura y a su velocidad.
     pistas: b, bahía; T, segundos de un borde visible al otro; en, retraso al salir; x, puesto en la formación; f, tamaño de la llama; y, altura; e, tamaño. Cuanto más cerca, más rápidos. Los que van sueltos pasan a distancias distintas, todos en la misma capa */
  const FUGACES = 0.25, RELAMPAGO = [1, 3];
  function fugaces(g, az = Math.random) {
    const n = g.sitios.length, [a, b] = RELAMPAGO, seg = d => Math.max(a, Math.min(b, b - (b - a) * (d - 1) / 9 + 0.6 * (az() - 0.5))), cerca = g.d >= CERCA, capa = capaDe(g.d), [d0, d1] = BANDAS[capa], tope = talla(d1), junta = n === 1 || n > caben(tope) || az() < 0.5, T = seg(g.d), hueco = calle(tope, n), y0 = 27 + 15 * tope + (190 + BAJAN[capa] - hueco * (n - 1)) * az(), calles = g.sitios.map((_, i) => [az(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const suya = () => d0 + Math.floor((d1 - d0 + 1) * az()), Y = cerca ? g.y : Math.max(g.y0, Math.min(g.y, 225 - g.e * Math.max(...g.sitios.map(p => p[1]))));   // los de detrás, por encima de las montañas
    return { ...g, en: 0, fugaz: true, pistas: g.sitios.map(([x, y, , b], i) => { if (junta) return { b, T, f: 2.6, en: 0, e: g.e, x: x * g.e, y: Y + y * g.e }; const d = suya(); return { b, T: seg(d), f: 2.6, en: 0.7 * az(), e: talla(d), x: 0, y: y0 + calles[i] * hueco }; }).sort((p, q) => p.e - q.e) };
  }
  // Como corren(), pero rectas y sin vaivén. La estela mide siempre el doble que la de la corredora más rápida a esa distancia
  function cruzan(f, t, izq, der) {
    const W = der - izq, estela = 2 * (W + 330) / META[1] / MEDIA, at = Math.atan2(f.sube, W), c = Math.cos(at), s = Math.sin(at), a = 20 + 11 * 2.6, b = a + estela;
    const l = f.pistas.map(p => ({ p, x: p.x - 10 - 25 * p.e + W * (t - p.en) / p.T })); if (l.every(({ p, x }) => x > W + 10 + b * p.e)) return null;
    return l.map(({ p, x }) => ({ x: f.s > 0 ? izq + x : der - x, y: p.y + f.sube * (x / W - 0.5), e: p.e, g: at * 180 / Math.PI, cola: [[-a * c, -a * s], [-b * c, -b * s]] }));
  }
  // Dónde va cada corredora a los t segundos: { x, y, g: grados, cola: por dónde ha pasado, para la estela }. Se adelantan unas a otras hasta el último tercio, en el que manda la velocidad. null: han llegado todas
  function corren(f, t, izq, der) {
    if (f.fugaz) return cruzan(f, t, izq, der);
    if (f.pistas.every(p => t > p.T)) return null; const largo = der - izq + 330;
    return f.pistas.map(p => {
      const X = u => { const q = u / p.T, k = lim(q / 0.7); return largo * (q + p.d * Math.sin(Math.PI * k) ** 2 * Math.sin(p.z + 5 * q)); }, Y = u => p.y + p.a * (Math.sin(u * p.w + p.o) + 0.45 * Math.sin(u * p.w * 2.3 + p.z));
      const x = X(t), y = Y(t), at = Math.atan2(Y(t + 0.05) - Y(t - 0.05), X(t + 0.05) - X(t - 0.05)) * 180 / Math.PI;
      // La estela nace dentro de la llama, que gira con la nave, y enseguida se une al camino recorrido
      const r = at * Math.PI / 180, L = 20 + 11 * p.f, px = -L * Math.cos(r), py = -L * Math.sin(r), t0 = t + px * f.e / ((X(t) - X(t - 0.1)) / 0.1), ox = px - (X(t0) - x) / f.e, oy = py - (Y(t0) - y) / f.e;
      return { x: f.s > 0 ? izq - 60 + x : der + 60 - x, y, g: at, cola: Array.from({ length: 11 }, (_, i) => { const u = t0 - i * 0.1, k = (1 - i / 10) ** 2; return [(X(u) - x) / f.e + ox * k, (Y(u) - y) / f.e + oy * k]; }) };
    });
  }
  // Estela: una cinta fina que se afila, desde la llama hacia atrás
  const estela = l => { const g = l.map(([, y], i) => [y, 1.5 * (1 - i / (l.length - 1))]); return "M" + l.map(([x], i) => `${x.toFixed(1)} ${(g[i][0] - g[i][1]).toFixed(1)}`).concat(l.map(([x], i) => `${x.toFixed(1)} ${(g[i][0] + g[i][1] + 0.1).toFixed(1)}`).reverse()).join("L") + "Z"; };
  const conAlfa = (c, a) => { const v = Estampas.color(c), m = v[0] === "#" ? [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)) : v.match(/[\d.]+/g).slice(0, 3); return `rgba(${m.join()},${a})`; };
  // Una nave de carreras: la silueta con la llama más larga y fuerte, según lo que corra (p.f)
  const corredora = (p, h) => silueta("caza", h, BAHIAS[p.b]).replace("M-20 -2.5L-40 0L-20 2.5Z", `M-20 -3.1L${(-20 - 20 * p.f).toFixed(1)} 0L-20 3.1Z`).replace("M-20 -1.3L-32 0L-20 1.3Z", `M-20 -1.6L${(-20 - 12 * p.f).toFixed(1)} 0L-20 1.6Z`).replace('data-llama opacity="0.55"', 'data-llama opacity="0.85"');
  /* Decide qué despega con las naves libres ({ tipo: cuántas }): casi siempre un grupo; 1 de cada 4 veces, dos o tres a la vez,
     de tipos distintos si se puede y a otras alturas; rara vez, un acorazado escoltado por cazas. Nunca más naves de las libres */
  function despegar(libres, az = Math.random) {
    const exh = (libres.pilotos || []).filter(veterano); if (exh.length > 1 && az() < CRUCE) return [exhibir(exh, az)];
    const q = { ...libres }, r = [], d = az(), s = az();   // s: fugaces, carrera o patrulla normal; un solo sorteo por salida
    const mios = q.caza - (q.r1 || 0) - (q.r2 || 0);   // la escolta, solo de los tuyos
    if (d < ESCOLTA && q.acorazado > 0 && mios > 1) {
      const f = grupo("acorazado", q, az, 1), alta = 27 + 78 * f.e, n = Math.min(GUARDIA.length, mios - mios % 2);
      return [{ ...f, k: "escolta", y: Math.max(alta, 126 + 44 * az()), sitios: f.sitios.concat(GUARDIA.slice(0, n).map(p => [...p, "caza"])), en: 0 }];
    }
    if (d >= ESCOLTA && d < ESCOLTA + ENTRENO && q.acorazado > 0 && (libres.pilotos || []).length) return [adiestrar(grupo("acorazado", q, az, 3), libres.pilotos[Math.floor(az() * libres.pilotos.length)], az)];
    for (let n = d < ESCOLTA + VARIOS ? 2 + Math.floor(az() * 2) : 1; n; n--) {
      const hay = Object.keys(VUELOS).filter(k => q[k] > 0), otros = hay.filter(k => !r.some(f => f.k === k)), ks = otros.length ? otros : hay; if (!ks.length) break;
      const f = grupo(ks[Math.floor(az() * ks.length)], q, az), { y0, y1 } = f, N = f.sitios.length;
      if (f.k === "caza" && (libres.cazas || []).length >= N) {   // las carreras y los fugaces van sin más patrullas a la vez
        if (s < FUGACES) return [fugaces(f, az)]; if (N > 1 && s < FUGACES + CARRERA) return [carrera(libres.cazas, Math.min(8, N), az)]; }
      if (f.k === "caza" && libres.pilotos && libres.pilotos.length) { const jefe = f.sitios[0][3] || 0, suyos = libres.pilotos.filter(c => (c.b || 0) === jefe); f.vet = suyos.length && veterano(suyos[Math.floor(az() * suyos.length)]) ? 1 : 0; }
      if (f.k === "caza" && az() < ACROBACIA) f.acro = piloto(f, libres.pilotos || [], az);
      // Altura separada de las demás: la mejor de varias
      const lejos = y => Math.min(...r.map(o => Math.abs(o.y - y))); if (r.length) for (let j = 0; j < 12; j++) { const y = y0 + (y1 - y0) * az(); if (lejos(y) > lejos(f.y)) f.y = y; }
      if (f.k === "caza" && N > 1 && !f.acro && az() < ESCAPADA) f.escapa = {};
      f.en = r.length * (1 + 3 * az()); r.push(f);
    }
    return r;
  }
  /* Acrobacias: en una de cada seis patrullas de cazas, una sola nave hace una figura, una vez, y luego acelera para volver a su puesto; las demás siguen rectas.
     Los veteranos (los de élite y los de nivel VETERANO o más) hacen la versión difícil; los demás, la prudente. El rizo lo hace la última de la formación, para no cruzarse con nadie, y el tonel, una que no tenga a nadie encima.
     FIGURAS: d, segundos; k, cuánto corre en la parte rápida; alto, lo que sube, en segundos de vuelo; f, postura en cada parte p (0-1) */
  const ACROBACIA = 1 / 6, VETERANO = 8, VUELTA = 2 * Math.PI, fino = q => { q = lim(q); return q * q * q * (q * (6 * q - 15) + 10); };
  const FIGURAS = {
    tonel: [{ d: 2.6, k: 1, alto: 0.3, f: p => ({ ladeo: VUELTA * fino(p), morro: 0.24 * Math.sin(VUELTA * p) }) }, { d: 2.9, k: 1, alto: 0.4, f: p => ({ ladeo: 2 * VUELTA * fino(p), morro: 0.34 * Math.sin(VUELTA * p) }) }],
    rizo: [{ d: 5.2, k: 1.25, alto: 1.5, f: p => ({ morro: VUELTA * fino(p), ladeo: 0.38 * Math.sin(Math.PI * fino(p)) }) }, { d: 4.6, k: 1.6, alto: 1.7, f: p => ({ morro: VUELTA * fino(p), ladeo: VUELTA * fino((p - 0.3) / 0.4) + 0.3 * Math.sin(Math.PI * fino(p)) * (1 - fino((p - 0.3) / 0.1) * fino((0.7 - p) / 0.1)) }) }]
  };
  function piloto(f, cazas, az) {
    const rizo = az() < 0.5, l = f.sitios.map((p, i) => i).filter((_, i) => rizo || !f.sitios.some(([x, y], j) => y < f.sitios[i][1] && Math.abs(x - f.sitios[i][0]) < 60)), i = rizo ? l.sort((a, b) => f.sitios[a][0] - f.sitios[b][0] || f.sitios[a][1] - f.sitios[b][1])[0] : l[Math.floor(az() * l.length)], b = f.sitios[i][3] || 0, suyos = cazas.filter(c => (c.b || 0) === b), c = suyos[Math.floor(az() * suyos.length)];
    return { i, figura: rizo ? "rizo" : "tonel", vet: b === 2 || c && veterano(c) ? 1 : 0 };
  }
  const veterano = c => c.b === 2 || c.l >= VETERANO;
  /* Cruce: de vez en cuando, si hay dos veteranos libres, llegan de lados opuestos y se cruzan de canto, panza con panza. Luego completan el giro y se van; rara vez (RAREZA), en vez de eso
     hacen un rizo a la vez, en espejo, y bajan casi rozándose en el centro. El primero va detrás y el segundo, delante. VC: velocidad, en unidades de la silueta */
  const CRUCE = 1 / 12, VC = 42;
  let bucle = null; const rizoEspejo = () => bucle = bucle || (() => { const d = 4.5, l = []; let x = 0, y = 0, mi = 0; for (let i = 0; i <= d * 60; i++) { const q = i / 60 / d, m = VUELTA * fino(q), u = VC * (1 + 0.5 * Math.sin(Math.PI * q)) / 60; l.push([x, y]); x += u * Math.cos(m); y -= u * Math.sin(m); mi = Math.min(mi, x); } const Y = l[l.length - 1][1]; l.forEach((p, i) => { p[1] -= Y * fino(i / 60 / d); }); return { d, l, sale: (10 - mi) / VC, alto: Math.max(...l.map(p => -p[1])) }; })();
  function exhibir(l, az) {
    const D = 3 + Math.floor(6 * az()), E = talla(D), espejo = az() < RAREZA, i = Math.floor(az() * l.length), j = (i + 1 + Math.floor(az() * (l.length - 1))) % l.length, y0 = 30 + E * (espejo ? rizoEspejo().alto + 32 : 40), y1 = Math.max(y0, D >= CERCA ? 245 : 200);
    return { i: ++serie, k: "cruce", cruce: { espejo }, d: D, e: E, s: 1, y: y0 + (y1 - y0) * az(), en: 0, sitios: [i, j].map(n => [0, 0, "caza", l[n].b || 0]) };
  }
  // Dónde está cada una a los z segundos del cruce, hacia delante y en unidades de la silueta: [x, y, ladeo, morro, empuje, si deja estela]
  function pasada(espejo, z, cerca) {
    const k = fino((z + 1.25) / 0.8), c = cerca ? 1 : -1, B = rizoEspejo(); let x = z * VC, y = cerca ? 9 : -11, m = 0, l, f = 1 + 0.5 * Math.exp(-z * z), si;
    if (espejo) {
      l = Math.PI / 2 * k * (1 - fino((z - 0.1) / 0.7)); const g = z - B.sale; si = z > -1.3 && g < B.d;
      if (g > 0) { const u = Math.min(B.l.length - 1.001, g * 60), i = Math.floor(u), [a, b] = [B.l[i], B.l[i + 1]], q = lim(g / B.d); x = B.sale * VC + a[0] + (b[0] - a[0]) * (u - i) + Math.max(0, g - B.d) * VC; y += a[1] + (b[1] - a[1]) * (u - i); m = q < 1 ? VUELTA * fino(q) : 0; f += 0.55 * Math.sin(Math.PI * q); }
    } else { l = Math.PI / 2 * k + 1.5 * Math.PI * fino((z - 0.15) / 1.5); const p = lim((z + 1.4) / 3.4); y += 9 * c * Math.sin(Math.PI * p) ** 2; m = -c * Math.atan(9 * Math.PI / 3.4 * Math.sin(VUELTA * p) / VC); si = z > -1.3 && z < 1.9; if (z > 1.7) l = 0; }
    return [x, y, l * c, m, f, si];
  }
  function moverCruce(f, t, m, pinta) {
    const C = f.cruce, E = f.e; if (!C.tc) { C.x = (m.izqV + m.derV) / 2; C.tc = (Math.max(C.x - m.izq, m.der - C.x) + 60 * E) / VC / E; C.fin = 2 * C.tc + (C.espejo ? rizoEspejo().d + 2 : 0); }
    if (t > C.fin) return false; if (!pinta) return true; f.rayas = [];
    f.sitios.forEach(([, , k, b], i) => {
      const s = i ? 1 : -1, z = t - C.tc, [x, y, ladeo, morro, empuje, si] = pasada(C.espejo, z, i), tam = E * (i ? 1 : 0.88), en = (x, y) => [C.x + s * E * x, f.y + E * y], [X0, Y0] = en(x, y);
      f.n[i] = { k, b, giro: si ? { ladeo, morro, empuje } : null, x: X0, y: Y0, sx: s * tam, sy: tam };
      const l = []; for (let w = Math.max(-1.3, z - (C.espejo ? 4.2 : 1.6)); w < z; w += 0.05) { const [X, Y, , M, , si] = pasada(C.espejo, w, i); if (si) l.push(en(X - 15 * Math.cos(M), Y + 15 * Math.sin(M))); }
      f.rayas.push({ l, w: 1.3 * E, o: 0.5 });
    });
    return true;
  }
  /* Recorrido de la figura, a 60 pasos por segundo, respecto al puesto de la nave y en unidades de la silueta: [x, y, ladeo, morro, empuje]. v: velocidad de la patrulla en esas unidades.
     La posición sale de sumar velocidades, así que la nave va siempre hacia donde apunta y no hay saltos; al final recupera lo que se ha retrasado */
  function pirueta({ d, k, f }, v) {
    const r = [], n = Math.round(d * 60); let x = 0, y = 0;
    for (let i = 0; i <= n; i++) { const p = i / n, q = f(p), im = Math.sin(Math.PI * p), u = v * (1 + (k - 1) * im); r.push([x, y, q.ladeo, q.morro, 1 + (k > 1 ? 0.55 : 0.28) * im]); x += (u * Math.cos(q.morro) - v) / 60; y -= u * Math.sin(q.morro) / 60; }
    const [X, Y] = r[n], m = Math.round(60 * Math.max(1, 2.3 * Math.abs(X) / v)); r.forEach((a, i) => { a[1] -= Y * fino(i / n); });
    for (let i = 1; i <= m; i++) { const q = i / m; r.push([X * (1 - fino(q)), 0, 0, 0, 1 + 0.6 * Math.sin(Math.PI * q) ** 2 * Math.min(1, Math.abs(X) / v)]); } r.figura = n; return r;
  }
  // q: dónde está la patrulla; m, lo que se ve; e, su dibujo
  function moverAcrobacia(f, q, t, m) {
    const A = f.acro, [px, py] = f.sitios[A.i], n = f.n[A.i], v = (m.der - m.izq + 255) / f.v / f.e;
    if (!A.r) {   // empieza cuando la nave ha entrado en lo que se ve ahora; si ya va por la mitad, lo deja
      const x = q.x + f.s * px * f.e, a = f.s > 0 ? (x - m.izqV) / (m.derV - m.izqV) : (m.derV - x) / (m.derV - m.izqV); if (a < 0.16) return; if (a > 0.5) { delete f.acro; return; }
      let F = FIGURAS[A.figura][A.vet]; if (A.figura === "rizo") { const z = Math.max(0.6, Math.min(1.15, Math.sqrt(42 / v))); F = { ...F, d: F.d * z, alto: F.alto * z }; }   // más deprisa, rizo más corto: si no, sería enorme
      if (q.y + (py - F.alto * v - 20) * f.e < Math.max(12, m.altoV === undefined ? 12 : 12 - m.altoV)) F = FIGURAS.tonel[A.vet];   // sin cielo por encima no hay rizo
      A.r = pirueta(F, v); A.t = t;
    }
    const u = (t - A.t) * 60, en = u => { const i = Math.max(0, Math.min(A.r.length - 1.001, u)), j = Math.floor(i), a = A.r[j], z = A.r[Math.min(A.r.length - 1, j + 1)]; return a.map((v, n) => j === A.r.figura && (n === 2 || n === 3) ? 0 : v + (z[n] - v) * (i - j)); };
    if (u >= A.r.length - 1) { delete f.acro; return; }
    const [x, y, ladeo, morro, empuje] = en(u); Object.assign(n, { giro: { ladeo, morro, empuje }, x: px + x, y: py + y });
    // Estela blanca: lo recorrido en el último segundo y medio, solo durante la figura
    const l = []; for (let w = Math.max(0, u - 90); w < Math.min(u, A.r.figura); w += 3) { const [X, Y, , M] = en(w); l.push([px + X - 17 * Math.cos(M) - v * (u - w) / 60, py + Y + 17 * Math.sin(M)]); }
    f.rayas = [{ l, w: 1.2, o: 0.4 }];
  }
  // Posición del grupo tras t segundos, de un borde visible al otro. Como el avance no depende del ancho, girar el dispositivo no lo cambia. null: ya ha pasado
  function trayecto(f, t, izq, der) {
    t = reloj(f, t);
    const xs = f.sitios.map(p => p[0]), g = Math.max(1, f.e), morro = 120 * g + Math.max(...xs) * f.e, cola = 135 * g - Math.min(...xs) * f.e, largo = der - izq + morro + cola, p = Math.max(0, t) / (f.v * largo / (der - izq + 255)); if (p >= 1) return null;   // v: lo que tarda una nave sola; las formaciones largas van a la misma velocidad y tardan más
    return { x: f.s > 0 ? izq - morro + p * largo : der + morro - p * largo, y: f.y + f.sube * (p - 0.5) + 0.6 * f.e * Math.sin(t * 0.7 + f.i) };
  }
  /* Esquivas: dos patrullas que van a tocarse, a ESQUIVA profundidades o menos, se apartan. La más alta sube y la más baja baja; la más cercana se acerca un poco y la otra se aleja.
     Cede la de menos peso; a igual peso, las dos. Una formación ligera rodea a una nave pesada: cada una, por el lado que tiene más a mano. Se decide al salir cada grupo, porque las rutas ya se saben.
     PILOTA: L y H, largo y media altura; entra, segundos que tarda en apartarse; tope, cuánto cede como mucho; giro y pica, cuánto se ladea y se inclina. Los cazas veteranos apuran y los novatos se apartan antes */
  const ESQUIVA = 2, AIRE = 7, PILOTA = {
    caza: { L: 60, H: 13, entra: 1.7, tope: 30, giro: 1, pica: 0.42, peso: 1 }, explorador: { L: 54, H: 14, entra: 2.1, tope: 30, giro: 0.8, pica: 0.36, peso: 1 },
    carguero: { L: 118, H: 16, entra: 3.6, tope: 28, giro: 0.34, pica: 0.13, peso: 3 }, acorazado: { L: 170, H: 30, entra: 5.5, tope: 36, giro: 0.2, pica: 0.06, peso: 9 }
  };
  const mando = f => f.sitios.reduce((a, p) => PILOTA[p[2]].peso > PILOTA[a].peso ? p[2] : a, f.sitios[0][2]);
  const contorno = f => { const l = f.sitios.map(([x, y, k]) => [x - PILOTA[k].L / 2, x + PILOTA[k].L / 2, y - PILOTA[k].H, y + PILOTA[k].H]); return [Math.min, Math.max, Math.min, Math.max].map((g, i) => g(...l.map(a => a[i])) * f.e); };
  const ceder = (v, t) => fino((t - v.t0 + v.entra * 0.75) / v.entra) * (1 - fino((t - v.t1 + v.entra * 0.1) / (v.entra * 1.15)));
  // Lo que se aparta un grupo en el instante t (en segundos): { dy, de: tamaño }
  const desvio = (f, t) => (f.esquivas || []).reduce((a, v) => { const k = ceder(v, t); return { dy: a.dy + (v.lados ? 0 : v.dy * k), de: a.de + v.de * k }; }, { dy: 0, de: 0 });
  // Devuelve cuánto se seguirían pisando a pesar de apartarse (0: nada). seco: solo lo calcula
  function encontrar(a, b, m, ahora = ahoraMs() / 1000, seco) {
    if (Math.abs(a.d - b.d) > ESQUIVA) return 0;
    const A = contorno(a), B = contorno(b), en = (f, c, t) => { const q = trayecto(f, t - f.t0 / 1000, m.izq, m.der), z = q && desvio(f, t); return q && { y: q.y + z.dy, x0: f.s > 0 ? q.x + c[0] : q.x - c[1], x1: f.s > 0 ? q.x + c[1] : q.x - c[0] }; };
    const desde = Math.max(ahora, a.t0 / 1000, b.t0 / 1000); let t0 = null, t1 = null, sobre = 0, hueco = 1e9, yA, yB;
    for (let t = desde; t < desde + 150; t += 0.25) {
      const p = en(a, A, t), q = en(b, B, t); if (!p || !q) break; if (p.x1 < q.x0 || q.x1 < p.x0) { if (t0 === null) continue; break; }
      if (t0 === null) { t0 = t; sobre = p.y <= q.y ? 1 : -1; yA = p.y; yB = q.y; } t1 = t; hueco = Math.min(hueco, sobre > 0 ? q.y + B[2] - p.y - A[3] : p.y + A[2] - q.y - B[3]);
    }
    if (t0 === null || hueco >= AIRE) return 0; if (seco && a.s === b.s) return AIRE - hueco;
    const l = [a, b], K = l.map(f => PILOTA[mando(f)]), en2 = l.map(f => f.acro && f.acro.r), cerca = (b.e - a.e || TALLA[b.k] - TALLA[a.k]) <= 0 ? 0 : 1; if (!seco) l.forEach(f => { if (f.acro && !f.acro.r) delete f.acro; });
    let parte = K[1].peso / (K[0].peso + K[1].peso); parte = en2[0] ? 0 : en2[1] ? 1 : parte < 0.3 ? 0 : parte > 0.7 ? 1 : parte; const q = [parte, 1 - parte], falta = AIRE - hueco + 0.24 * (lado0 => lado0 > 0 ? [A, B][cerca][3] : -[A, B][cerca][2])(cerca ? -sobre : sobre) * (K[cerca].peso > 5 ? 0.6 : 1);
    const tope = l.map((f, i) => K[i].tope * (f.sitios.length > 1 ? 1.5 : 1) * (q[i] === 1 ? 1.5 : 1)), lado = [-sobre, sobre], sitio = l.map((f, i) => { const c = [A, B][i], y = [yA, yB][i]; return Math.max(0, lado[i] < 0 ? y + c[2] - 14 : 275 + BAJAN[capaDe(f.d)] - y - c[3]); });
    let d = q.map((x, i) => Math.min(falta * x, tope[i], sitio[i])); [0, 1].forEach(i => { const queda = falta - d[0] - d[1]; if (queda > 0 && !en2[i] && (q[i] || sitio[1 - i] < falta * q[1 - i])) d[i] = Math.min(d[i] + queda, tope[i], sitio[i]); });   // si una no tiene sitio, se aparta más la otra
    let queda = Math.max(0, falta - d[0] - d[1]);
    l.forEach((f, i) => {
      if (d[i] <= 0) return; const k = mando(f), des = k !== "caza" || f.vet === undefined ? 1 : f.vet ? 0.8 : 1.45, entra = K[i].entra * (f.sitios.length > 1 ? 1.35 : 1) * des, ini = Math.max(t0, ahora + entra * 0.75);
      const v = { t0: ini, t1: Math.max(ini, t1), entra, dy: lado[i] * d[i], de: (i === cerca ? 0.24 : -0.2) * (K[i].peso > 5 ? 0.6 : 1), c: i === cerca ? 1 : -1, giro: f.vet === undefined ? 1 : f.vet ? 1.15 : 0.8 };
      if (q[i] === 1 && K[i].peso < K[1 - i].peso && f.sitios.length > 1) {   // rodea: los de arriba, por arriba; los de abajo, por abajo
        const C = [A, B][1 - i], yo = [yA, yB][i] - [yA, yB][1 - i], E = f.e * (1 + Math.max(0, v.de)), pone = f.sitios.map(([, y, k]) => { const p = y * f.e + yo, u = p < (C[2] + C[3]) / 2 ? -1 : 1; return { p, u, n: (u < 0 ? p + PILOTA[k].H * E - C[2] : C[3] - p + PILOTA[k].H * E) + AIRE }; });
        const sale = u => Math.max(0, ...pone.filter(z => z.u === u).map(z => z.n)), arriba = sale(-1), abajo = sale(1), Y = [yA, yB][i], F = [A, B][i];
        if (arriba <= Y + F[2] - 14 && abajo <= 275 + BAJAN[capaDe(f.d)] - Y - F[3] && Math.max(arriba, abajo) < 95) { v.lados = pone.map(z => z.u * (z.u < 0 ? arriba : abajo)); queda = 0; }
      }
      // Cuanto más se aparta, más tarda: nada de volantazos
      v.entra *= Math.max(1, Math.max(...(v.lados || [v.dy]).map(Math.abs)) / 38); v.t0 = Math.max(t0, ahora + v.entra * 0.75); v.t1 = Math.max(v.t0, t1); if (seco) return;
      (f.esquivas = f.esquivas || []).push(v);
    });
    return queda;
  }
  // Una vez por pareja de grupos; si cambia lo que se ve (al girar el móvil o entrar en el modo observador), se vuelve a decidir todo
  let marco = "";
  function esquivar() {
    const l = vuelos.filter(f => !f.pistas && !f.cruce && !f.fuga && f.t0), m = (l.length > 1 || l.some(f => f.entreno)) && medir(document.querySelector("[data-vuelos]")); if (!m) return; const id = Math.round(m.izq) + "," + Math.round(m.der); if (id !== marco) { marco = id; l.forEach(f => { f.esquivas = null; f.vistas = null; }); }
    // Al salir, si no iba a haber sitio para apartarse, el grupo toma otra altura: la mejor de varias. Y si tampoco, otra distancia
    l.forEach(f => { if (f.entreno && f.entreno.fijo && (!f.parada || f.parada.id !== id)) { pararse(f, m); f.parada.id = id; } });
    l.forEach((b, j) => {
      if (b.fijada || b.y0 === undefined) return; b.fijada = 1; if (ahoraMs() > b.t0 + 1000 || b.k === "escolta") return; const t = ahoraMs() / 1000, choca = y => { const antes = b.y; b.y = y; const r = l.slice(0, j).reduce((n, a) => n + encontrar(a, b, m, t, true), 0); b.y = antes; return r; };
      let mejor = choca(b.y); for (let n = 0; n < 14 && mejor > 0; n++) { const y = b.y0 + (b.y1 - b.y0) * Math.random(), c = choca(y); if (c < mejor) { mejor = c; b.y = y; } }
      // Ni a otra altura: sale a otra distancia
      for (let n = 0; n < 24 && mejor > 0; n++) { const { d, e, v, y, y0, y1 } = b, D = 1 + Math.floor(10 * Math.random()), E = talla(D), z = franjaDe(b.k, b.sitios, D); Object.assign(b, { d: D, e: E, v: v * e / E, ...z, y: z.y0 + (z.y1 - z.y0) * Math.random() }); const c = choca(b.y); if (c < mejor) mejor = c; else Object.assign(b, { d, e, v, y, y0, y1 }); }
    });
    l.forEach((b, j) => l.slice(0, j).forEach(a => { b.vistas = b.vistas || new Set(); if (!b.vistas.has(a.i)) { b.vistas.add(a.i); encontrar(a, b, m); } }));
  }
  /* Entrenamiento: rara vez, un caza vuela delante de un acorazado de su misma patrulla, que le dispara para que practique. La potencia va con el piloto: poca hasta el nivel 5, media hasta el 10 y fuerte desde el 11 y para los de élite.
     El acorazado apunta a donde estará el caza si sigue igual, y él cambia de altura a tiempo, así que ninguna bala le da. Al acabar saluda con las alas. Todo se decide al empezar: no se calcula nada más.
     POTENCIAS: n, salvas; r, balas por salva y segundos entre ellas; cada, segundos entre salvas; v, velocidad de la bala; L y w, su largo y su grosor; quita, cuánto tarda en quitarse; salto, cuánto se aparta; tonel, si lo hace girando */
  const ENTRENO = 0.05, POTENCIAS = [
    { n: 6, r: [1, 0], cada: 2.1, v: 115, L: 11, w: 2.2, quita: 1.05, salto: [40, 52], tonel: 0 }, { n: 5, r: [2, 0.62], cada: 2.5, v: 190, L: 16, w: 2.6, quita: 0.72, salto: [33, 44], tonel: 0.4 }, { n: 5, r: [3, 0.5], cada: 2.7, v: 300, L: 28, w: 4, quita: 0.52, salto: [28, 40], tonel: 1 }
  ], DIANA = [178, -28], CALLES = [-88, 22], CANONES = [[25, -10], [52, -8.5]], potenciaDe = c => c.b === 2 || c.l > 10 ? 2 : c.l > 5 ? 1 : 0;
  // Se repite el sorteo hasta que todas las balas pasen a PASA unidades del caza o más
  const PASA = 17; function entrenar(pot, desde, az = Math.random) {
    let mejor, libre = -1; for (let i = 0; i < 40 && libre < PASA; i++) { const D = sesion(pot, desde, az), m = Math.min(...D.tiros.map(b => { let m = 1e9; for (let u = b.t1 - 50 / D.P.v; u < b.t1 + (50 + D.P.L) / D.P.v; u += 0.02) for (const q of [0, 0.5, 1]) { const d = (u - b.t0) * D.P.v - q * D.P.L; m = Math.min(m, Math.hypot(Math.max(0, Math.abs(b.de[0] - desde[0] + b.u[0] * d - D.x(u)) - 22), b.de[1] - desde[1] + b.u[1] * d - D.alto(u))); } return m; })); if (m > libre) { libre = m; mejor = D; } } return mejor;
  }
  function sesion(pot, [ox, oy], az) {
    const P = POTENCIAS[pot], saltos = [], tiros = []; let y = DIANA[1], t = 1.6, dir = az() < 0.5 ? 1 : -1;
    for (let i = 0; i < P.n; i++) { for (let j = 0; j < P.r[0]; j++) {
      const d = P.salto[0] + (P.salto[1] - P.salto[0]) * az(); if (y + dir * d < CALLES[0] || y + dir * d > CALLES[1]) dir = -dir; const t1 = t + j * P.r[1], a = y; y = Math.max(CALLES[0], Math.min(CALLES[1], y + dir * d)); saltos.push({ t0: t1 - P.quita * 0.98, d: P.quita, a, b: y }); tiros.push({ t1, a }); if (az() < 0.55) dir = -dir; } t += P.cada * (0.85 + 0.3 * az()); }
    const fin = t - P.cada + 1.2, giros = P.tonel ? Array.from({ length: P.n }, (_, i) => saltos[i * P.r[0]]).filter(() => az() < P.tonel).map(s => [s.t0, Math.max(1.1, P.r[0] * P.r[1]), s.b > s.a ? 1 : -1]) : [];
    const x = t => DIANA[0] + 20 * Math.sin(t * 0.8) * fino(t / 1.5) * (1 - fino((t - fin) / 2)), alto = (t, hasta = saltos.length) => saltos.slice(0, hasta).reduce((a, s) => a + (s.b - s.a) * fino((t - s.t0) / s.d), DIANA[1]) + (hasta === saltos.length ? (DIANA[1] - y) * fino((t - fin) / 2.2) : 0);
    tiros.forEach((b, i) => { const c = CANONES[i % 2], A = [x(b.t1), alto(b.t1, i)]; b.de = [ox + c[0], oy + c[1]]; const dx = A[0] - b.de[0], dy = A[1] - b.de[1], l = Math.hypot(dx, dy); b.u = [dx / l, dy / l]; b.t0 = b.t1 - l / P.v; b.l = l; });
    return { P, pot, tiros, giros, fin, dura: fin + 3.6, x, alto, saltos };
  }
  /* La otra versión: el acorazado frena, se queda parado sobre sus chorros y el caza revolotea delante en zigzag, en un trozo pequeño de cielo (ZONA: centro y medio ancho y alto), sin parar de cambiar de dirección. Cada bala va a donde iría el caza si no
     virase, así que se queda siempre atrás. VUELO, según el piloto: v, velocidad; vira, segundos de cada giro; tramo, los que sigue recto, y cada, los que pasan entre balas. El recorrido va a 60 pasos por segundo: [x, y, rumbo, ladeo, morro] */
  const ZONA = [208, -38, 74, 50], VUELO = [{ v: 72, vira: 0.56, tramo: [0.25, 0.95], cada: 1.25 }, { v: 98, vira: 0.44, tramo: [0.15, 0.8], cada: 0.8 }, { v: 128, vira: 0.36, tramo: [0.08, 0.62], cada: 0.42 }], FRENAZO = 4, ARRANCA = 1.6, REVUELO = 14;
  /* Cada tramo lleva un rumbo (a un lado o al otro) y una inclinación, al azar; entre uno y otro vira, unas veces de cara a quien mira y otras de espaldas, o cambia de golpe de subir a bajar. La posición sale de sumar velocidades, así que va
     siempre hacia donde apunta. De varios tramos al azar, el que no se sale de la zona y queda más repartido */
  function zigzag(pot, az = Math.random) {
    const P = POTENCIAS[pot], { v: V, vira, tramo, cada } = VUELO[pot], [cx, cy, A, H] = ZONA, l = []; let x = cx, y = cy, th = 0, fi = 0, t = 0, suma = 0, antes = null;
    const hacer = (x, y, th, fi, T, F, largo, rueda) => { const r = [], a = Math.round(vira * 60), n = a + Math.round(largo * 60); let fuera = 0; for (let i = 1; i <= n; i++) { const p = Math.min(1, i / a), k = fino(p), c = th + (T - th) * k, e = fi + (F - fi) * k; x += V * Math.cos(c) * Math.cos(e) / 60; y -= V * Math.sin(e) / 60; fuera = Math.max(fuera, Math.abs(x - cx) - A, Math.abs(y - cy) - H); r.push([x, y, c, 1.1 * Math.sign(T - th) * Math.sin(Math.PI * k) + (rueda ? VUELTA * fino(i / n) : 0), e]); } return { r, x, y, T, F, fuera }; };
    while (t < REVUELO) {
      const quedan = REVUELO - t; let mejor = null, nota = 1e9;
      for (let j = 0; j < 24; j++) {
        const vuelve = az() < 0.58, T = vuelve ? th + (az() < 0.5 ? 1 : -1) * Math.PI : th, F = vuelve ? 1.9 * (az() - 0.5) : -Math.sign(fi || az() - 0.5) * (0.4 + 0.6 * az()), largo = tramo[0] + (tramo[1] - tramo[0]) * az() ** 1.4, c = hacer(x, y, th, fi, T, F, largo, 0);
        const z = Math.max(0, c.fuera) * 10 + (quedan < 2.5 ? Math.hypot(c.x - cx, c.y - cy) : 0) + (antes && Math.hypot(c.x - antes[0], c.y - antes[1]) < 30 ? 25 : 0) + 20 * az(); if (z < nota) { nota = z; mejor = { ...c, largo }; }
      }
      if (pot && mejor.largo + vira > 0.75 && az() < [0, 0.25, 0.5][pot]) mejor = { ...mejor, ...hacer(x, y, th, fi, mejor.T, mejor.F, mejor.largo, 1) };
      antes = [x, y]; l.push(...mejor.r); x = mejor.x; y = mejor.y; th = mejor.T; fi = mejor.F; t += mejor.r.length / 60;
    }
    { const T = Math.round(th / Math.PI) % 2 ? th + Math.PI : th, c = hacer(x, y, th, fi, T, Math.max(-0.9, Math.min(0.9, (y - cy) / 50)), 0.35, 0); l.push(...c.r); x = c.x; y = c.y; }
    const n = l.length, m = Math.min(n, 110); for (let i = 0; i < m; i++) { const k = fino((i + 1) / m), o = l[n - m + i]; o[0] += (cx - x) * k; o[1] += (cy - y) * k; o[4] *= 1 - k * k * k; }   // y termina justo en su puesto
    const dura = (n - 1) / 60, real = dura + ARRANCA, paso = u => Math.max(0, Math.min(n - 1, 60 * (u < ARRANCA ? u * u / 2 / ARRANCA : u > real - ARRANCA ? dura - Math.max(0, real - u) ** 2 / 2 / ARRANCA : u - ARRANCA / 2)));   // arranca y termina poco a poco
    const en = u => { const k = paso(u), i = Math.min(n - 2, Math.floor(k)), a = l[i], b = l[i + 1]; return a.map((v, j) => j === 3 ? v + Math.atan2(Math.sin(b[j] - v), Math.cos(b[j] - v)) * (k - i) : v + (b[j] - v) * (k - i)); }, tiros = [];
    const sitio = u => l[Math.round(paso(u))];
    for (let t = 1.2, i = 0; t < real - 1.4; i++) {
      let t0 = t; for (let j = 0; j < 30; j++) {   // de varios momentos y punterías, el primero que pasa cerca sin tocar
        t0 = t + 0.03 * j; const de = CANONES[i % 2], a = sitio(t0), b = sitio(t0 + 0.1), v = [(b[0] - a[0]) * 10, (b[1] - a[1]) * 10], viaje = Math.hypot(a[0] + v[0] * 0.3 - de[0], a[1] - de[1]) / P.v, A = [a[0] + v[0] * viaje * 0.8, a[1] + v[1] * viaje + (j % 2 ? 1 : -1) * j * 2.2 * az()];
        const L = Math.hypot(A[0] - de[0], A[1] - de[1]), u = [(A[0] - de[0]) / L, (A[1] - de[1]) / L]; let m = 1e9, t1 = t0 + viaje; for (let w = (100 - de[0]) / P.v; w < (330 + P.L) / P.v && m >= PASA; w += 2.5 / P.v) { const c = sitio(t0 + w), X = de[0] + u[0] * w * P.v - c[0]; if (X < -50 || X > 50 + P.L) continue; for (const q of [0, 0.5, 1]) { const d = w * P.v - q * P.L, z = Math.hypot(Math.max(0, Math.abs(X - u[0] * q * P.L) - 22), de[1] + u[1] * d - c[1]); if (z < m) { m = z; t1 = t0 + w; } } }
        if (m >= PASA && m < 62) { tiros.push({ t0, t1, de, u }); break; }
      }
      t = t0 + cada * (0.8 + 0.4 * az());
    }
    return { P, pot, tiros, en, fin: real, dura: real + 3.4, fijo: 1 };
  }
  // El tiempo de una patrulla que se para: frena, espera y arranca. f.parada: { t: cuándo frena, dura: lo que está parada }
  const reloj = (f, t) => { const S = f.parada; if (!S || t < S.t) return t; const u = t - S.t, k = z => z - z * z / 2 / FRENAZO; if (u < FRENAZO) return S.t + k(u); const v = u - FRENAZO - S.dura; return S.t + FRENAZO / 2 + (v < 0 ? 0 : v < FRENAZO ? v * v / 2 / FRENAZO : v - FRENAZO / 2); };
  // Dónde va a pararse: con el acorazado de cabeza a poco más de la cuarta parte de lo que se ve. Se sabe desde que sale, para que las demás patrullas lo tengan en cuenta
  function pararse(f, m) {
    if (f.parada && (ahoraMs() - f.t0) / 1000 > f.parada.t) return; f.parada = null; const X = f.s > 0 ? m.izqV + 0.29 * (m.derV - m.izqV) : m.derV - 0.29 * (m.derV - m.izqV); let a = 0, b = 200; for (let i = 0; i < 24; i++) { const n = (a + b) / 2, q = trayecto(f, n, m.izq, m.der); if (!q || f.s * (q.x - X) > 0) b = n; else a = n; }
    f.parada = { t: Math.max(0, a - FRENAZO / 2), dura: f.entreno.fin + 0.8 };
  }
  function moverFijo(f, t) {
    const D = f.entreno, S = f.parada, u = t - S.t - FRENAZO + 0.6; f.chorro = suave((t - S.t - 1) / 2.5) * (1 - suave((t - S.t - FRENAZO - S.dura) / 2.5)); if (u < 0) return; if (u > D.dura) { if (!f.chorro) delete f.entreno; return; }
    const [x, y, gira, ladeo, morro] = D.en(u), rumbo = Math.atan2(Math.sin(gira), Math.cos(gira)), ini = suave(u / 0.8) * (1 - suave((u - D.fin + 0.8) / 0.8)), k = lim((u - D.fin) / 2), g = 1 + 0.1 * Math.sin(rumbo), saluda = 0.75 * Math.sin(k * 3 * VUELTA) * Math.sin(Math.PI * k), giro = { rumbo: rumbo * ini, ladeo: ladeo * ini + saluda, morro: morro * ini, empuje: 1 + 0.35 * ini };
    Object.assign(f.n[D.i], { x, y, sx: g, sy: g, giro: desviada(giro) > 0.001 ? giro : null }); const l = []; if (u < D.fin) for (let w = Math.max(0.6, u - 0.8); w < u; w += 0.05) { const [X, Y, r, , mo] = D.en(w); l.push([X - 17 * Math.cos(r) * Math.cos(mo), Y + 17 * Math.sin(mo)]); } f.rayas = [{ l, w: 1.1, o: 0.3 }]; volanBalas(f, u);
  }
  function moverEntreno(f, q, t, m) {
    if (f.entreno.fijo) { if (f.parada) moverFijo(f, t); return; } const D = f.entreno, n = f.n[D.i]; if (!D.t) { const a = f.s > 0 ? (q.x - m.izqV) / (m.derV - m.izqV) : (m.derV - q.x) / (m.derV - m.izqV); if (a < 0.2) return; if (a > 0.5 || asalto) { delete f.entreno; return; } D.t = t; }
    const u = t - D.t, { P, x, alto } = D; if (u > D.dura) { delete f.entreno; return; }
    const vy = (alto(u + 0.04) - alto(u - 0.04)) / 0.08, vira = D.saltos.reduce((a, s) => { const k = (u - s.t0) / s.d; return k > 0 && k < 1 ? a + Math.sign(s.b - s.a) * Math.sin(2 * Math.PI * k) : a; }, 0), rueda = D.giros.reduce((a, [t0, d, s]) => a + s * VUELTA * (u < t0 + d ? fino((u - t0) / d) : 0), 0), k = lim((u - D.fin - 1.2) / 2), saluda = 0.75 * Math.sin(k * 3 * VUELTA) * Math.sin(Math.PI * k);
    const giro = { rumbo: 0.28 * vira, ladeo: 0.75 * vira + rueda + saluda, morro: -Math.atan(vy / 130), empuje: 1 + 0.5 * Math.min(1, Math.abs(vy) / 60) }; Object.assign(n, { x: x(u), y: alto(u), giro: desviada(giro) > 0.001 ? giro : null });
    volanBalas(f, u);
  }
  function volanBalas(f, u) {
    const { tiros, P } = f.entreno; f.balas = tiros.filter(b => u > b.t0 - 0.02 && u < b.t1 + 1.1).map(b => { const d = (u - b.t0) * P.v, a = Math.max(0, d - P.L); return { l: [[b.de[0] + b.u[0] * a, b.de[1] + b.u[1] * a], [b.de[0] + b.u[0] * d, b.de[1] + b.u[1] * d]], w: P.w, o: 1 - fino((u - b.t1 - 0.25) / 0.8), de: b.de, boca: 1 - lim((u - b.t0) / 0.16) }; });
  }
  // Las balas de entrenamiento, de luz: un halo y un núcleo claro. boca: el fogonazo del cañón
  const TIRO = "#8fe6ff"; function pintarBala(x, { l: [a, b], w, o, de, boca, c: color }) {
    const DE_LUZ = color ? Estampas.color(color) : TIRO;
    x.lineCap = "round"; [[DE_LUZ, 2.6, 0.25], [DE_LUZ, 1.4, 0.75], ["#ffffff", 0.7, 1]].forEach(([c, g, k]) => { x.strokeStyle = c; x.globalAlpha = k * o; x.lineWidth = w * g; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); });
    if (boca > 0) [[DE_LUZ, 3.4, 0.4], ["#ffffff", 1.6, 0.95]].forEach(([c, g, k]) => { x.fillStyle = c; x.globalAlpha = k * boca; x.beginPath(); x.arc(de[0], de[1], w * g, 0, 7); x.fill(); }); x.globalAlpha = 1;
  }
  // Una patrulla de acorazados, de uno a tres, con el caza c de alumno
  function adiestrar(f, c, az, fijo = az() < 0.5) {
    if (fijo) { if (f.d > 7 || f.d < 3) { const D = 3 + Math.floor(5 * az()), e = talla(D); f = { ...f, d: D, v: f.v * f.e / e, e }; } }
    const jefe = f.sitios.reduce((a, s) => s[0] > a[0] || s[0] === a[0] && s[1] < a[1] ? s : a), alta = 20 + 105 * f.e, { y1 } = franjaDe("acorazado", f.sitios, f.d); return { ...f, k: "escolta", y: Math.max(alta, Math.min(y1, alta + 50 * az())), sitios: f.sitios.concat([[...(fijo ? [ZONA[0], ZONA[1]] : DIANA), "caza", c.b || 0]]), entreno: { i: f.sitios.length, ...(fijo ? zigzag(potenciaDe(c), az) : entrenar(potenciaDe(c), jefe, az)) }, en: 0 };
  }
  // Cuánto se aparta una postura del vuelo recto, en radianes
  const desviada = ({ rumbo = 0, ladeo = 0, morro = 0 }) => Math.max(...[rumbo, ladeo, morro].map(a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a)))));
  // Postura de cada nave mientras se aparta: abre el morro hacia ti, o lo aleja, y se ladea hacia dentro de la curva
  function moverEsquiva(f, t, m) {
    f.esquivas = f.esquivas.filter(v => t < v.t1 + v.entra * 1.3); const l = f.esquivas.filter(v => t > v.t0 - v.entra), vel = (m.der - m.izq + 255) / f.v; if (!l.length) return;
    // Si esquiva a varios a la vez, las posturas se suman: con la de uno solo, al acabar se enderezaría de golpe
    const R = l.map(v => { const g = (ceder(v, t + 0.05) - ceder(v, t - 0.05)) / 0.1; return { v, g, k: ceder(v, t), r: g * v.entra / 1.9 }; });
    f.sitios.forEach(([, y, k], i) => {
      if (f.acro && f.acro.i === i) return; const K = PILOTA[k]; let gi = 0, sube = 0, dy = 0; R.forEach(({ v, g, k: k0, r }) => { gi += v.c * r * K.giro * v.giro; sube += (v.lados ? v.lados[i] : v.dy) * g; if (v.lados) dy += v.lados[i] * k0 / f.e; });
      const giro = { rumbo: gi * 0.5, ladeo: gi * 0.95, morro: -K.pica * Math.tanh(sube / vel / K.pica) }; Object.assign(f.n[i], { giro: desviada(giro) > 0.001 ? giro : null, y: y + dy });
    });
  }
  /* Escapadas: a veces, uno o varios cazas dejan su patrulla y ponen rumbo al centro de un planeta o de la luna. Se ladean, dan la espalda y aceleran hasta perderse: como van derechos hacia ese punto,
     encogen y se acercan a él a la par, igual que se ve algo que se aleja. Al final queda una estela de luz y un brillo. De 30 a 120 segundos después hacen el camino contrario y se van por un lado.
     VIRA, segundos del viraje; PIERDE, los que tarda en perderse de vista. fuera: los que están de viaje; no gastan nada hasta que vuelven */
  const ESCAPADA = 1 / 2, VIRA = 1.5, PIERDE = 3.4, VIAJE = [30, 120], REPARTO = 0.5; let fuera = [];
  const alejado = u => u <= 0 ? 0 : 0.12 * u * u + 0.9 * Math.max(0, u - 1.2) ** 4, avance = u => { if (u <= 0) return u; const q = Math.min(1, u / VIRA); return Math.min(u, VIRA) - VIRA * q ** 4 * (q * q - 3 * q + 2.5); };
  /* Solo se va a un astro que se vea al 100%, anillo incluido: entero en pantalla y sin nubes, montañas, edificios ni otro astro delante. Se mira en unos 90 puntos suyos.
     Como las órbitas, las nubes y el tiempo dependen del reloj, se sabe también cómo se verá a la vuelta (dt, segundos desde ahora) */
  const MUNDOS = ["luna", "gigante", "morado", "verde"], DELANTE = ["mando", "escudo", "planta"]; let lapiz = null, trazas = null;
  const siluetaDe = k => { const o = PLANETAS[k], l = [[0, 0]], a = n => Array.from({ length: n }, (_, i) => i * 2 * Math.PI / n); [0.5, 0.8, 1].forEach(q => a(20).forEach(t => l.push([q * (o ? o.r : LUNA) * Math.cos(t), q * (o ? o.r : LUNA) * Math.sin(t)]))); if (o) { const g = o.giro * Math.PI / 180, e = o.r / 84; a(28).forEach(t => { const u = 156 * e * Math.cos(t), v = 36 * e * Math.sin(t); l.push([u * Math.cos(g) - v * Math.sin(g), u * Math.sin(g) + v * Math.cos(g)]); }); } return l; };
  function entero(k, m, dt = 0) {
    const ms = ahoraMs() + dt * 1000, h = horaLocal() + dt / 3600, p = posicion(k, h); if (!p.on || clima(ms).g > 0.02) return false;
    const l = siluetaDe(k).map(([x, y]) => [p.x + x, p.y + y]); if (l.some(([x, y]) => x < m.izqV || x > m.derV || y < -m.altoV)) return false;
    if (MUNDOS.slice(MUNDOS.indexOf(k) + 1).some(j => { const o = PLANETAS[j], q = posicion(j, h), g = o.giro * Math.PI / 180, e = o.r / 84; return q.on && l.some(([x, y]) => { const a = x - q.x, b = y - q.y; return Math.hypot(a, b) < o.r || Math.hypot((a * Math.cos(g) + b * Math.sin(g)) / e / 156, (b * Math.cos(g) - a * Math.sin(g)) / e / 36) < 1; }); })) return false;
    lapiz = lapiz || document.createElement("canvas").getContext("2d"); trazas = trazas || { sierra: LADERAS.map(d => new Path2D(d)), nube: new Path2D(BLANCA) };
    const s = ms / 1000; if (NUBES.some(([x, y, e, v]) => { const T = +(VIENTO / v).toFixed(1), X = -730 + VIENTO * ((s + (x + 730) / v) % T) / T; return Math.abs(X - p.x) < 260 && l.some(([a, b]) => lapiz.isPointInPath(trazas.nube, (a - X) / e, (b - y) / e)); })) return false;
    if (l.some(([x, y]) => y > 190 && trazas.sierra.some(d => lapiz.isPointInPath(d, x, y)))) return false;
    const g = document.querySelector("[data-idas]"), M = g && g.getCTM(); return !!M && !DELANTE.some(v => { const b = document.querySelector(`[data-a="edificio"][data-v="${v}"]`); if (!b) return false; const P = b.getCTM().inverse().multiply(M), d = new Path2D(Edificios.S[v](Reglas.nivel(dibujada.S, v))); return l.some(([x, y]) => lapiz.isPointInPath(d, P.a * x + P.c * y + P.e, P.b * x + P.d * y + P.f)); });
  }
  // A qué astros se puede ir ahora y cuándo volver: [astro, segundos]. Una escapada dura unos 5 segundos, a la ida y a la vuelta
  const destinos = m => MUNDOS.filter(k => entero(k, m) && entero(k, m, 6)).flatMap(k => { for (let i = 0; i < 8; i++) { const s = VIAJE[0] + (VIAJE[1] - VIAJE[0]) * Math.random(); if (entero(k, m, s - 1) && entero(k, m, s + 6)) return [[k, s]]; } return []; });
  // Suelta de la patrulla f, que está en q, las naves ids hacia el astro a. Cada una sale un poco después que la anterior
  function soltar(f, q, t, m, ids, a, espera) {
    const v = (m.der - m.izq + 255) / f.v, sitios = ids.map(i => f.sitios[i]); f.idos = (f.idos || []).concat(ids);
    const g = { i: ++serie, k: "caza", d: f.d, e: f.e, s: f.s, sitios, t0: t, luz: 1, fuga: { a, va: 1, v, p: sitios.map(([x, y], j) => [q.x + f.s * (f.e * x + v * (0.15 + 0.4 * j)), q.y + f.e * y, 0.15 + 0.4 * j]) } };
    const c = posicion(a, horaLocal() + espera / 3600), s = c.x < (m.izqV + m.derV) / 2 ? 1 : -1, { y0, y1 } = franjaDe("caza", formacion(ids.length).map(p => [...p, "caza"]), f.d), y = Math.max(y0, Math.min(y1, c.y + (60 + 70 * Math.random()) * (c.y > 170 ? -1 : 1))), x = c.x + s * (70 + 60 * Math.random());
    fuera.push({ i: ++serie, fija: !!f.forzada, k: "caza", d: f.d, e: f.e, s, sitios, t0: t + espera * 1000, luz: 1, fuga: { a, va: 0, v, p: formacion(ids.length).map(([X, Y], j) => [x + s * f.e * X, y + f.e * Y, 0.5 + 0.4 * j]) } }); return g;
  }
  function moverFuga(f, t, m) {
    const F = f.fuga, C = posicion(F.a, horaLocal()), E = f.e; let queda = false; f.haces = []; f.brillos = [];
    f.n = f.sitios.map(([, , k, b], i) => {
      const [X, Y, r] = F.p[i], u = F.va ? t - r : PIERDE + r - t, en = u => { const s = 1 / (1 + alejado(u)); return [C.x + (X + f.s * F.v * (F.va ? 1 : -1) * avance(u) - C.x) * s, C.y + (Y - C.y) * s, s]; };
      const [x, y, s] = en(u), q = fino(u / VIRA), z = F.va ? 1 : -1, dx = z * f.s * (C.x - x), R = 420, n = { k, b, x, y, sx: f.s * E * s, sy: E * s, giro: null, oculta: u > PIERDE || !F.va && t < r };
      if (q > 0) n.giro = { rumbo: -z * Math.atan2(R, dx) * q, ladeo: -z * 1.05 * Math.sin(Math.PI * q), morro: z * Math.atan2(y - C.y, Math.hypot(R, dx)) * q, empuje: 1 + 1.3 * fino((u - 0.8) / 0.8) };
      // La estela: por dónde ha pasado en el último medio segundo, ya con el acelerón
      const l = [], de = F.va ? u - 0.65 : u, a = F.va ? u : u + 0.65; for (let w = Math.max(1.25, de); w <= Math.min(PIERDE + 0.1, a) + 1e-6; w += 0.05) l.push(en(w)); if (l.length > 1 && (F.va ? u < PIERDE + 0.65 : t > r - 0.1)) f.haces.push({ l: F.va ? l : l.reverse(), b, va: F.va, w: 4.6 * E });
      const o = F.va ? (u - PIERDE) / 1.5 : (t - r + 0.75) / 1.5; if (o > 0 && o < 1) f.brillos.push({ x: C.x, y: C.y, o, b, i });
      if (F.va ? u < PIERDE + 1.6 : u > 0 || x > m.izq - 60 * E && x < m.der + 60 * E) queda = true; return n;
    });
    f.rayas = []; return queda;
  }
  // Estela y brillo de una escapada
  function pintarHaz(x, { l, b, w }) {
    const c = b ? BAHIAS[b].luz : "var(--nluz,#ffd9a0)", p = l[0], q = l[l.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.5) return; const g = x.createLinearGradient(p[0], p[1], q[0], q[1]); g.addColorStop(0, conAlfa(c, 0)); g.addColorStop(0.7, conAlfa(c, 0.6)); g.addColorStop(1, "rgba(255,255,255,.95)");
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d, lado = s => l.map(([X, Y, e], i) => { const a = s * Math.max(0.8, w * e / 2) * Math.min(1, i / l.length * 1.6); return [X + nx * a, Y + ny * a]; });
    x.fillStyle = g; x.beginPath(); lado(1).concat(lado(-1).reverse()).forEach(([X, Y], i) => i ? x.lineTo(X, Y) : x.moveTo(X, Y)); x.fill();
  }
  function pintarBrillo(x, { x: X, y: Y, o, b, z = 1 }) {
    const k = Math.sin(Math.PI * Math.sqrt(o)), R = 3.8 * z * k, L = R * 4.6, n = R * 0.55, c = b ? BAHIAS[b].luz : "var(--nluz,#ffd9a0)"; x.save(); x.translate(X, Y); const disco = (r, a, col) => { x.fillStyle = col; x.globalAlpha = a * k; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); };
    disco(R * 3, 0.25, conAlfa(c, 1)); disco(R * 1.8, 0.4, conAlfa(c, 1)); x.globalAlpha = k; x.fillStyle = "#fffaf0"; x.beginPath(); [[0, -L], [n, -n], [L, 0], [n, n], [0, L], [-n, n], [-L, 0], [-n, -n]].forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.fill(); disco(R * 0.8, 1, "#fff"); x.restore();
  }
  // Decide si una patrulla que acaba de entrar en lo que se ve tiene escapada. f.escapa: 1, pendiente de decidir; { ids, a, espera }, ya elegida
  function vigilarEscapada(f, q, t, m) {
    const p = f.s > 0 ? (q.x - m.izqV) / (m.derV - m.izqV) : (m.derV - q.x) / (m.derV - m.izqV); if (p < 0.3) return null; const E = f.escapa; delete f.escapa; f.forzada = E.a; if (p > 0.75 || asalto || f.esquivas && f.esquivas.length && !E.a) return null;
    const l = E.a ? [[E.a, E.espera]] : destinos(m); if (!l.length) return null;
    const N = f.sitios.length, n = E.n || 1 + Math.floor(Math.random() * Math.min(4, N - 1)), ids = f.sitios.map((_, i) => [i && Math.random() + (f.sitios[i][0] < f.sitios[0][0] ? 0.3 : 0), i]).slice(1).sort((a, b) => b[0] - a[0]).slice(0, n).map(a => a[1]);
    // Si hay varios destinos, la mitad de las veces se reparten: uno al menos a cada uno, y los de la izquierda al de más a la izquierda, para no cruzarse
    l.sort(() => Math.random() - 0.5); const van = Math.min(l.length, n) > 1 && Math.random() < REPARTO ? 2 + Math.floor(Math.random() * (Math.min(l.length, n) - 1)) : 1, x = k => posicion(k, horaLocal()).x, D = l.slice(0, van).sort((a, b) => x(a[0]) - x(b[0])), cortes = ids.slice(1).map((_, i) => i + 1).sort(() => Math.random() - 0.5).slice(0, van - 1).sort((a, b) => a - b);
    if (van > 1) ids.sort((a, b) => f.s * (f.sitios[a][0] - f.sitios[b][0])); return D.map(([a, espera], i) => soltar(f, q, t, m, ids.slice(i ? cortes[i - 1] : 0, cortes[i]), a, espera));
  }
  const TALLA = { cruce: 2, acorazado: 0, escolta: 0, carguero: 1, explorador: 2, caza: 2 };
  // Calcula dónde va cada patrulla y en qué postura, y las reparte por capas (capaDe). f.n: sus naves, { giro, x, y }; f.rayas: las estelas; f.q: el sitio del grupo, { x, y, e }
  function moverVuelos(m) {
    const t = ahoraMs(), capas = PLANOS.map(() => []), nuevas = []; vuelos.concat(carreras).forEach(f => { if (!f.luz && t >= f.t0) { f.luz = 1; if (t < f.t0 + 900) senal("patrulla"); } });
    const sigue = f => {
      const s = Math.max(0, (t - f.t0) / 1000); f.n = f.sitios.map(([x, y, k, b]) => ({ k, b, giro: null, x, y, sx: 1, sy: 1 })); f.rayas = []; f.balas = null;
      if (f.fuga) { if (!moverFuga(f, s, m)) return false; }
      else if (f.cruce) { f.q = { x: 0, y: 0, e: 0 }; if (!moverCruce(f, s, m, 1)) return false; }
      else {
        const q = (f.pistas ? corren : trayecto)(f, (t - f.t0) / 1000, m.izq, m.der); if (!q) return false;
        if (f.pistas) f.corre = q; else { const z = f.esquivas && f.esquivas.length ? desvio(f, t / 1000) : null; if (z) { q.y += z.dy; moverEsquiva(f, t / 1000, m); } f.q = { x: q.x, y: q.y, e: z ? f.e * (1 + z.de) : f.e }; if (f.entreno) moverEntreno(f, f.q, (t - f.t0) / 1000, m); if (f.acro) moverAcrobacia(f, q, (t - f.t0) / 1000, m); if (f.escapa) { const g = vigilarEscapada(f, q, t, m); if (g) nuevas.push(...g); } if (f.idos) f.idos.forEach(i => { f.n[i].oculta = true; }); }
      }
      capas[capaDe(f.d)].push(f); return true;
    };
    vuelos = vuelos.filter(sigue); if (nuevas.length) vuelos = vuelos.concat(nuevas.filter(sigue)); carreras = carreras.filter(sigue); capas.forEach(l => l.sort((a, b) => a.e - b.e || TALLA[a.k] - TALLA[b.k])); return capas;
  }
  // Si alguna nave de f puede estar en ese rectángulo de la escena. Por lo alto: sobra sitio para la nave y su estela
  function roza(f, x0, y0, x1, y1) {
    const e = (f.cruce || f.fuga ? 1 : f.pistas ? f.e : f.q.e) * 1.1, l = f.pistas ? f.corre.map(c => [c.x, c.y]) : f.n.map(n => f.cruce || f.fuga ? [n.x, n.y] : [f.q.x + f.s * f.q.e * n.x, f.q.y + f.q.e * n.y]);
    return l.some(([x, y]) => x > x0 - 150 * e && x < x1 + 150 * e && y > y0 - 60 * e && y < y1 + 60 * e);
  }
  // La franja de pantalla por la que vuelan las patrullas, [dónde empieza, alto], en tramos de 64 píxeles: el lienzo no ocupa más, y se gasta menos en pintarlo
  function bandaDe(capas, m) {
    let a = 1e9, b = -1e9; capas.forEach(k => k.forEach(f => { if (f.fuga) { f.n.forEach(n => { a = Math.min(a, n.y - 60 * n.sy); b = Math.max(b, n.y + 60 * n.sy); }); f.haces.forEach(h => h.l.forEach(p => { a = Math.min(a, p[1] - 5); b = Math.max(b, p[1] + 5); })); f.brillos.forEach(p => { a = Math.min(a, p.y - 20); b = Math.max(b, p.y + 20); }); (f.balas || []).forEach(r => r.l.forEach(p => { a = Math.min(a, p[1] - 6); b = Math.max(b, p[1] + 6); })); return; }
      const e = (f.cruce ? f.e : f.pistas ? f.e * 1.2 : f.q.e) * 75, y = v => { a = Math.min(a, v - e); b = Math.max(b, v + e); };
      if (f.pistas) f.corre.forEach(c => y(c.y)); else f.n.forEach(n => y(f.cruce ? n.y : f.q.y + f.q.e * n.y)); f.rayas.concat(f.balas || []).forEach(r => r.l.forEach(p => y(f.cruce ? p[1] : f.q.y + f.q.e * p[1]))); }));
    const y0 = Math.max(0, Math.min(m.largo - 64, Math.floor((m.oy + m.a * a) / 64) * 64)), y1 = Math.min(m.largo, Math.max(y0 + 64, Math.ceil((m.oy + m.a * b) / 64) * 64)); return [y0, y1 - y0];
  }
  // Pinta una patrulla, una carrera o un cruce
  function pintarVuelo(x, f) {
    const raya = ({ l, w, o }) => { if (l.length < 2) return; x.globalAlpha = o; x.strokeStyle = "#fff"; x.lineWidth = w; x.lineCap = x.lineJoin = "round"; x.beginPath(); l.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); x.globalAlpha = 1; };
    if (f.pistas) return f.corre.forEach((c, i) => {
      const p = f.pistas[i], e = c.e || f.e, luz = p.b ? BAHIAS[p.b].luz : "var(--nluz,#ffd9a0)", xs = c.cola.map(v => v[0]), g = x.createLinearGradient(Math.min(...xs), 0, Math.max(...xs), 0); g.addColorStop(0, conAlfa(luz, 0)); g.addColorStop(1, conAlfa(luz, 0.75));
      x.save(); x.translate(c.x, c.y); x.scale(f.s * e, e); x.fillStyle = g; x.fill(new Path2D(estela(c.cola))); x.rotate(c.g * Math.PI / 180); const h = Math.floor(horaLocal() * 6) / 6; Estampas.pintar(x, Estampas.trazos(["corre", p.b, p.f.toFixed(2), tonosEn(p.b).casco].join(), () => corredora(p, h)), largoLlama(i)); x.restore();
    });
    f.caras = f.caras || f.sitios.map(() => ({})); x.save(); if (f.fuga) f.haces.forEach(h => h.va || pintarHaz(x, h)); else if (!f.cruce) { x.translate(f.q.x, f.q.y); x.scale(f.s * f.q.e, f.q.e); } f.rayas.forEach(raya);
    f.n.forEach((n, i) => { if (n.oculta) return; x.save(); x.translate(n.x, n.y); x.scale(n.sx, n.sy); if (f.chorro && n.k === "acorazado") chorrosEn(x, n.k, 0.8 * f.chorro, j => f.chorro * (0.88 + 0.12 * Math.sin(ahoraMs() / 45 + i * 2 + j))); cuerpoEn(x, n.k, n.b, n.giro, f.caras[i], i + f.i * 7, (f.cruce || f.fuga ? n.sy : f.q.e) > 0.9, 1); x.restore(); }); if (f.balas) f.balas.forEach(b => pintarBala(x, b)); if (f.fuga) { f.haces.forEach(h => h.va && pintarHaz(x, h)); f.brillos.forEach(b => pintarBrillo(x, b)); } x.restore();
  }
  /* Borra del lienzo lo que tapan unos edificios (v), por su silueta. Se lee de la escena cada dos segundos, y solo si alguna nave vuela cerca */
  const tapas = {}; function tapar(x, g, v, naves) {
    const t = ahoraMs(); let z = tapas[v]; if (!naves.length || z && t - z.t < 2000 && !naves.some(f => roza(f, ...z.caja))) return; const b = document.querySelector(`[data-a="edificio"][data-v="${v}"]`); if (!b) return;
    if (!z || z.b !== b || t - z.t > 2000) {
      const M = g.getCTM().inverse(); z = tapas[v] = { b, t }; const q = b.getBBox(), P = M.multiply(b.getCTM()), c = [[q.x, q.y], [q.x + q.width, q.y + q.height]].map(([a, b]) => [P.a * a + P.e, P.d * b + P.f]); z.caja = [...c[0], ...c[1]];
      z.m = P; z.p = new Path2D(Edificios.S[v](Reglas.nivel(dibujada.S, v)));
    }
    x.save(); x.globalCompositeOperation = "destination-out"; x.fillStyle = "#000"; x.transform(z.m.a, z.m.b, z.m.c, z.m.d, z.m.e, z.m.f); x.fill(z.p); x.restore();
  }

  /* Llegada de una flota enemiga, según los segundos u que faltan (negativos) para el combate. Si alguien defiende, la escena es la de duelo.js. Si la frena el escudo, llega hasta él en 75 segundos,
     cada nave da media vuelta por su cuenta y se pierden de vista en 14; si nadie defiende, pasa por encima. Si el plan cambia a mitad (se toca el escudo), las naves pasan de un camino al otro en unos segundos. */
  const ASALTO = 75; let asalto = null;
  const suave = p => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); };
  // Cuántas naves representan a cada bando: un caza por flotilla completa, hasta 10; un acorazado por cada 20, hasta 5; siempre uno al menos
  const seVen = (nave, n) => Math.max(1, nave === "acorazado" ? Math.min(5, Math.floor(n / 20)) : Math.min(10, Math.floor(n / 10)));
  // info: { id, faltan (segundos), N (rivales), n (tus cazas), modo: "lucha", "frena" o "robo" }, o null si no hay ninguna cerca
  function asediar(info) {
    const t = ahoraMs(); if (quieto.matches) { asalto = null; return; }
    if (!info) { if (asalto && t < asalto.t1 - 2000) asalto = null; return; }
    if (!asalto || asalto.id !== info.id) asalto = { id: info.id, t1: t + info.faltan * 1000, i: ++serie, plan: info.modo === "lucha" ? 1 : 0, cambio: 0 };
    if (Math.abs(asalto.t1 - t - info.faltan * 1000) > 1500) asalto.t1 = t + info.faltan * 1000;
    if (info.modo === "lucha" && !asalto.luz && info.faltan <= 45) { asalto.luz = 1; if (info.faltan > 43) senal(true); }   // los defensores despegan
    const nave = info.nave || "caza", lucha = info.modo === "lucha" ? 1 : 0; if (asalto.modo && (asalto.modo === "lucha" ? 1 : 0) !== lucha) { asalto.desde = duelan(t); asalto.cambio = t; asalto.plan = lucha; }
    Object.assign(asalto, { modo: info.modo, nave, N: seVen(nave, info.N), estilo: info.estilo }); if (info.n) asalto.n = seVen(nave, info.n);
  }
  // Cuánto manda el plan de combatir, de 0 a 1
  const PASO_PLAN = 5000, duelan = t => { const f = asalto; return f.cambio ? f.desde + (f.plan - f.desde) * suave((t - f.cambio) / PASO_PLAN) : f.plan; };
  // Al observar a pantalla completa puede haber cielo de más por encima (hueco): las naves que suben lo recorren entero antes de perderse
  /* En el modo observador la escena se desliza con el dedo: en vertical, hacia los llanos; en horizontal, hacia el cielo. Se mueve el origen del viewBox (mira); lo demás no se entera.
     medir: a, escala; izq, der y alto, hasta dónde se puede llegar a ver, a lo ancho y por encima de la escena; izq0, der0 y alto0, lo que se ve sin deslizar; izqV, derV y altoV, lo que se ve ahora.
     Lo que vuela usa lo primero, para que no aparezca ni desaparezca a la vista de quien desliza */
  const mira = { x: 0, y: 0 }, PANORAMA = [-385, 1025], CIELO = 700, observa = () => document.body.classList.contains("mirar");
  function tomarMedidas(g) {
    const m = g && g.ownerSVGElement.getScreenCTM(); if (!m || !m.a) return null; const v = g.ownerSVGElement.viewBox.baseVal, si = observa(), izqV = -m.e / m.a, derV = (innerWidth - m.e) / m.a, altoV = m.f / m.a, izq0 = izqV - v.x, der0 = derV - v.x, alto0 = Math.max(0, altoV + v.y);
    const caja = g.ownerSVGElement.parentNode.getBoundingClientRect();
    return { ox: m.e - caja.left, oy: m.f - caja.top, ancho: caja.width, largo: caja.height, a: m.a, izqV, derV, altoV: si ? Math.max(0, altoV) : 0, izq0, der0, alto0: si ? alto0 : 0, izq: si ? Math.min(izq0, PANORAMA[0]) : izq0, der: si ? Math.max(der0, PANORAMA[1]) : der0, alto: si ? Math.max(alto0, CIELO) : 0 };
  }
  // Preguntar por la posición obliga al navegador a recalcular la escena, así que se hace una vez por fotograma
  let medida = null, medidaDe = "";
  function medir(g) {
    if (!g || !g.ownerSVGElement) return null; const v = g.ownerSVGElement.viewBox.baseVal, id = [document.timeline.currentTime, v.x, v.y, v.width, v.height, innerWidth, innerHeight, observa()].join();
    if (id !== medidaDe || !medida) { medidaDe = id; medida = tomarMedidas(g); } return medida && { ...medida };
  }
  // Desliza la escena dx, dy píxeles, sin pasar de los bordes. Devuelve lo que se ha movido de verdad
  function deslizar(dx, dy) {
    const g = document.querySelector("[data-idas]"), m = observa() && medir(g); if (!m) return [0, 0]; const { x, y } = mira;
    const [w, h] = margen(m); mira.x = Math.max(-w / m.a, Math.min(w / m.a, x - dx / m.a)); mira.y = Math.max(-h / m.a, Math.min(0, y - dy / m.a)); encuadrar(); return [(x - mira.x) * m.a, (y - mira.y) * m.a];
  }
  const encuadre = () => `${mira.x.toFixed(2)} ${mira.y.toFixed(2)} 640 ${FONDO}`, encuadrar = () => { const v = encuadre(); document.querySelectorAll(".escena>svg").forEach(e => { if (e.getAttribute("viewBox") !== v) e.setAttribute("viewBox", v); }); };
  const centrar = () => { mira.x = mira.y = 0; encuadrar(); }, mirada = p => { if (p) { [mira.x, mira.y] = p; encuadrar(); } return [mira.x, mira.y]; };   // hacia dónde se mira, para volver al mismo sitio
  // Edificio que hay en un punto de la pantalla. En el modo observador la escena está inerte y el navegador no lo dice
  const edificioEn = (x, y) => { const g = [...document.querySelectorAll('.escena [data-a="edificio"]')].reverse().find(g => { const t = g.querySelector(".toca,.et"), r = t && t.getBoundingClientRect(); return r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }); return g ? g.dataset.v : ""; };
  // Cuánto se puede deslizar, en píxeles: [a lo ancho, a lo alto]. En vertical, solo a los lados; en horizontal, solo hacia el cielo, y a los lados únicamente si las plataformas no caben enteras
  const margen = (m = observa() && medir(document.querySelector("[data-idas]"))) => { if (!m) return [0, 0]; const ancha = innerWidth > innerHeight; return [ancha && m.izq0 < -340 ? 0 : (m.izq0 - m.izq) * m.a, ancha ? (m.alto - m.alto0) * m.a : 0]; };
  const hueco = m => m.alto;
  const alto = (y, h) => y - h * (Math.max(0, 100 - y) / 230) ** 2;
  // Dónde está la punta de la flota enemiga cuando nadie sale a su encuentro: [x, y, escala]
  function llegada(u, modo, izq, der, mas = 0) {
    const q = suave((u + ASALTO) / 55); let x = der + 190 + mas * 0.4 + (455 - der - 190 - mas * 0.4) * q, y = 62 + 73 * q + Math.sin(u * 0.9) * 3;
    if (modo !== "frena" && u > 0) { const z = Math.min(1, u / 10); x += (izq - 260 - mas - 455) * z * z; y += 40 * Math.sin(z * Math.PI); } return [x, y, 0.4 + 0.6 * q];
  }
  /* Media vuelta ante el escudo: cada nave avanza hasta donde giró su puntera y da la vuelta alejándose. Se ve de lado, así que al girar se estrecha, queda de frente un instante
     y se abre hacia el otro lado, más pequeña y más alta. z: cuánto llevan (0-1). sale: distancia hasta el borde. Devuelve [x, y, escala, ancho, giro en radianes] de cada puesto; x positiva, hacia el planeta */
  function mediaVuelta(nave, sitios, z, sale) {
    const L = nave === "acorazado" ? 75 : 42, lejos = 0.6, avance = (z < 0.3 ? z * z / 0.6 : z - 0.15) / 0.85 * (Math.PI * L - Math.min(...sitios.map(p => p[0])) + sale / lejos);
    return sitios.map(([px, py]) => {
      const s = avance + px, a = lim(s / L / Math.PI) * Math.PI, h = (1 - Math.cos(a)) / 2, k = 1 - (1 - lejos) * h, c = Math.cos(a);
      return [s <= 0 ? s : L * Math.sin(a) - Math.max(0, s - Math.PI * L) * lejos, py * k - 62 * h, k, Math.sign(c || 1) * Math.max(0.12, Math.abs(c)), a];
    });
  }
  // La escena entera en el instante t, como una patrulla más para pintarVuelo. Se pinta en el lienzo de las naves. Devuelve null si ya ha acabado
  function escenaAsalto(m) {
    const f = asalto, t = ahoraMs(), u = (t - f.t1) / 1000, L = duelan(t), h = hueco(m); if (u > (f.plan || L > 0 ? Duelo.FIN[f.nave] : f.modo === "frena" ? 14 : 10)) { asalto = null; return null; }
    const n = f.n && (f.plan || L > 0) ? f.n : 0, alza = Math.min(560, m.alto0), g = { cx: 320, y: 128 - 0.32 * alza, cima: 46 - 0.72 * alza }, clave = [n, f.N, f.nave, f.estilo, Math.round(alza)].join();
    if (f.clave !== clave) {
      const k = MUNDOS.slice(1).find(k => { const p = posicion(k, horaLocal()); return p.on && p.x > 90 && p.x < 550 && p.y < 190 && p.y > -m.altoV; }), p = k && posicion(k, horaLocal()); g.nido = p ? [p.x, p.y] : [470, g.cima];
      f.D = n ? Duelo.crear({ id: f.id, nave: f.nave, n, N: f.N, estilo: f.estilo }, g, formacion) : null; f.clave = clave; f.caras = null;
    }
    const D = f.D, W = f.nave === "acorazado" ? 260 : 0, S = formacion(f.N, f.nave), zona = m.der0 + 90, caza = f.nave === "caza", peso = PESO[f.nave] || 1;
    const sola = (i, u) => { const [x, y, e] = llegada(u, f.modo, m.izq0, m.der0, W), v = f.modo === "frena" ? mediaVuelta(f.nave, S, lim(u / 14), zona - x)[i] : [S[i][0], S[i][1], 1]; return [x - e * v[0], alto(y, h) + e * v[1], e * v[2]]; };
    const cuanto = u => f.cambio ? f.desde + (f.plan - f.desde) * suave((f.t1 + u * 1000 - f.cambio) / PASO_PLAN) : f.plan, fuera = i => [320 - 250 - 20 * (i % 3), 430, 0.7];
    const rival = (i, u) => { const k = D ? cuanto(u) : 0; return k >= 1 ? D.pos(1, i, u) : k <= 0 ? sola(i, u) : Duelo.entre(sola(i, u), D.pos(1, i, u), k); }, mia = (i, u) => { const k = cuanto(u); return k >= 1 ? D.pos(0, i, u) : Duelo.entre(fuera(i), D.pos(0, i, u), k); };
    const pares = caza ? [-12.4, -11.6] : [-4, 0], firme = (u, s) => s * 70 * Duelo.fino((u + 46) / 18) * (1 - Duelo.fino((u - pares[0]) / (pares[1] - pares[0]))) * (caza ? 1 : 1.6), quieta = u => -70 * (1 - Duelo.fino(u / 1.5)), motor = 0.9 + (caza ? 1.4 * Duelo.onda(u, -12.8, -9) + 0.7 * Duelo.fino((u + 7) / 3) : 0.9 * Duelo.fino((u + 5) / 4));
    f.giros = f.giros || {}; const lista = [], haces = [], brillos = []; [[1, f.N, rival], [0, L > 0 ? n : 0, mia]].forEach(([b, N, pos]) => { for (let i = 0; i < N; i++) {
      const [x, y, e, giro] = Duelo.nave(u => pos(i, u), D && L > 0 ? v => L * D.extra(b, i, v) : () => 0, u, v => { const k = D ? cuanto(v) : 0; return b ? k * firme(v, -1) + (1 - k) * quieta(v) : firme(v, 1); }, peso), sale = D && L > 0.5 ? D.final(b, i) : 1e9;
      const id = b * 100 + i, g1 = f.giros[id] = Duelo.girar(giro, u >= f.u ? f.giros[id] : null, u - f.u), ahora = { rumbo: g1.rumbo, morro: g1.morro, ladeo: g1.ladeo + g1.tonel, empuje: motor };
      lista.push({ k: f.nave, b: b ? 2 : 0, x, y, sx: e, sy: e, giro: ahora, oculta: u > sale });
      // Estelas, desde que se lanzan
      if (caza && L > 0.5 && u > -11.6) { const l = []; for (let w = Math.max(-11.6, u - 0.55); w <= Math.min(u, sale) + 1e-6; w += 0.055) l.push(pos(i, w)); if (l.length > 2) haces.push({ l, b: b ? 2 : 0, va: 0, w: 3.2 * Math.min(1, (u + 11.6) * 2) }); }
      if (caza && L > 0.5 && u > -12.3 && u < -11.3) brillos.push({ x: x - (b ? -1 : 1) * 19 * e, y, o: u + 12.3, b: b ? 2 : 0, z: 0.55 });   // encienden los motores a la vez
      if (u > sale - 0.1 && u < sale + 0.8) { const p = pos(i, sale); brillos.push({ x: p[0], y: p[1], o: lim((u - sale + 0.1) / 0.9), b: b ? 2 : 0, z: 0.6 }); }
    } });
    if (D && L > 0.5) { if (D.M < f.N && u > -14.4 && u < -12.9) brillos.push({ x: g.nido ? g.nido[0] : D.g.nido[0], y: D.g.nido[1], o: (u + 14.4) / 1.5, b: 2, z: 1.3 }); D.chispas.forEach(c => { if (u > c.t && u < c.t + 0.5) brillos.push({ x: c.x, y: c.y, o: 0.25 + 1.5 * (u - c.t), b: 1, z: 0.5 }); }); }
    f.u = u; if (!f.caras || f.caras.length !== lista.length) f.caras = lista.map(() => ({}));
    // El escudo la frena: disparan al llegar y antes de dar la vuelta, y las celdas paran cada tiro
    if (f.modo === "frena" && u > -1.5 && u < 5 && t > (f.tiro || 0)) { f.tiro = t + 260 + Math.random() * 260; const e = campoActivo(), a = 0.35 + 0.95 * Math.random(), r = 0.8 + 0.17 * Math.random(); if (e && aLaVista()) Campo.parar(e, encuadre(), 470 + 120 * Math.random(), alto(125 + 40 * Math.random(), h), 320 + 386 * r * Math.cos(a), 484 - 335 * r * Math.sin(a)); }
    return { i: f.i, e: 1, k: f.nave, fuga: 1, sitios: lista, caras: f.caras, n: lista, haces, brillos, rayas: [], balas: D && L > 0.5 ? Duelo.balasEn(D, u).map(b => ({ ...b, c: b.b ? "#ff5a4a" : "var(--nluz,#ffd9a0)" })) : [], capa: u < -24 || L < 1 ? 0 : 1 };
  }
  /* Mientras dura la batalla, de vez en cuando se ve un destello diminuto en lo alto, del color de uno de los bandos. Van en la escena y se apagan solos: no hace falta el lienzo */
  let guerra = null, proximo = 0; const combatir = id => { if (id !== guerra) { guerra = id; proximo = 0; } };
  function destellar() {
    const g = document.querySelector("[data-asalto]"), t = ahoraMs(); if (!g || !guerra || asalto || quieto.matches || document.hidden || !aLaVista() || t < proximo) return; proximo = t + 900 + 3800 * Math.random(); const m = medir(g); if (!m) return;
    const y0 = 46 - 0.72 * Math.min(560, m.alto0), X = 320 + 110 * (Math.random() - 0.5); for (let j = 0; j < 1 + 3 * Math.random(); j++) { const e = document.createElementNS("http://www.w3.org/2000/svg", "g"), x = (X + 26 * (Math.random() - 0.5)).toFixed(1), y = (y0 + 30 * (Math.random() - 0.5)).toFixed(1), c = Math.random() < 0.5 ? "#ff5a4a" : "var(--nluz,#ffd9a0)", r = 1 + Math.random(); e.setAttribute("class", "destello-lejos"); e.style.animationDelay = (j * 0.16 * (1 + Math.random())).toFixed(2) + "s"; e.innerHTML = `<circle cx="${x}" cy="${y}" r="${(r * 3).toFixed(1)}" style="fill:${c}" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="#fff"/>`; e.addEventListener("animationend", () => e.remove()); g.append(e); }
  }
  /* Despegues y regresos de las misiones. Salen todas las naves, en oleadas de hasta 10 en formación, con los cazas de las bahías detrás. Cada misión tiene su silueta,
     los segundos que se ve cada oleada, los que tarda en salir la siguiente y su recorrido: de detrás de las montañas (p = 0) hasta perderse por arriba (p = 1); i: oleada.
     El regreso es el mismo camino al revés. Todos salen por arriba, así que se ven igual en vertical y en horizontal. */
  const curva = (a, b, c) => p => [0, 1].map(k => (1 - p) * (1 - p) * a[k] + 2 * p * (1 - p) * b[k] + p * p * c[k]);
  // Cinco puntos de salida y llegada, repartidos tras las montañas. Cada oleada elige el suyo al aparecer (elegirPunto). x: el punto, visto desde el lado hacia el que se inclina
  // Los cuatro últimos llevan a las plataformas de los llanos (LLANOS), a los lados de las colinas. Enteras, solo se ven en horizontal
  const PUNTOS_IDA = [50, 185, 320, 455, 590, -302, 942, -72, 712], CENTRO = [[0, 1], [1, 1], [2, 1], [2, -1], [3, -1], [4, -1]], FONDOS = [[5, 1], [6, -1], [7, -1], [8, 1]], HOLGURA = 12;   // FONDOS: tras el horizonte de los llanos, si no queda otro sitio
  const IDAS = {
    combate: ["caza", 14, 3.2, (p, i, x) => curva([x, 420], [x + 60, 150], [x + 200, -170])(p)],                                                                                     // todas las oleadas, una tras otra
    exploracion: ["caza", 15, 3.8, (p, i, x) => { const d = i ? (i * 0.618 + 0.5) % 1 : 0.6; return curva([x, 420], [x + d * 60, 170], [x + d * 420, -170])(p); }],   // cada oleada, hacia un lado
    hallazgo: ["caza", 18, 4.5, (p, i, x) => [x + 70 * Math.sin(2 * Math.PI * p), 420 - 590 * p]],                         // serpenteando
    investigacion: ["explorador", 22, 4.6, (p, i, x) => [x + 120 * p + 50 * Math.sin(2 * Math.PI * p), 420 - 590 * p]],   // serpenteando en diagonal
    piratas: ["caza", 14, 3.2, (p, i, x) => curva([x, 420], [x + 60, 150], [x + 200, -170])(p)],
    armada: ["caza", 14, 3.2, (p, i, x) => curva([x, 420], [x + 60, 150], [x + 200, -170])(p)],
    gcarga: ["carguero", 30, 18, (p, i, x) => curva([x, 400], [x + 130, 130], [x + 420, -380])(p)],
    ghalla: ["explorador", 22, 4.6, (p, i, x) => [x + 120 * p + 50 * Math.sin(2 * Math.PI * p), 420 - 590 * p]],
    convoy: ["caza", 14, 3.2, (p, i, x) => curva([x, 420], [x - 60, 150], [x - 200, -170])(p)],
    transporte: ["carguero", 30, 18, (p, i, x) => curva([x, 400], [x + 130, 130], [x + 420, -380])(p)],                                                                              // caravanas
    asedio: ["acorazado", 42, 25, (p, i, x) => curva([x, 440], [x + 130, 140], [x + 440, -430])(p)]                                                                                  // despacio
  };
  let idas = []; const vistos = new Map();
  /* Horario de los vuelos de las misiones: [{ id, k, n: cuántas naves o [tuyas, cazas rescatados, cazas de élite], vuelve, t }]. t, en milisegundos: cuándo asoma la primera nave
     que despega o cuándo termina de posarse la última que vuelve. Nadie espera a que se mire el planeta: cada vuelo ocurre a su hora. nuevo: es otra partida */
  /* Luces y humos: fabrica (la planta crea naves), repara (el taller tiene una en marcha) y alarma (vienen enemigos). Son clases de la escena, sin redibujarla; el humo tarda 0,8 segundos en disiparse */
  const obra = { fabrica: 0, repara: 0, alarma: 0 }, cesa = {};
  function obras(que) {
    const e = document.querySelector(".escena"), n = ahoraMs();
    Object.keys(obra).forEach(k => { if (obra[k] && !que[k]) cesa[k] = n; obra[k] = que[k] ? 1 : 0; if (!e) return; e.classList.toggle(k, !!obra[k]); const va = !obra[k] && n - (cesa[k] || 0) < 800; if (va && !e.classList.contains(k + "-cesa")) { e.style.setProperty("--cesa", `-${n - cesa[k]}ms`); e.classList.add(k + "-cesa"); } else if (!va) e.classList.remove(k + "-cesa"); });
  }
  // Baliza del astillero: un destello de un segundo por flotilla, azul marino al despegar (sube), verde al aterrizar y amarillo si sale a patrullar (sube = "patrulla"). Si coinciden, uno detrás de otro
  let destellos = [];
  function senal(sube, t = ahoraMs()) { if (destellos.length < 4) destellos.push({ sube, t: Math.max(t, ...destellos.map(d => d.t + 1100)) }); }
  function balizar() {
    const t = ahoraMs(); destellos = destellos.filter(d => t < d.t + 1000); const d = destellos.find(d => t >= d.t), e = d && document.querySelector(".aviso-vuelo"); if (!e || d.e === e) return;
    d.e = e; e.classList.toggle("sube", d.sube === true); e.classList.toggle("patrulla", d.sube === "patrulla"); e.animate([{ opacity: 0, transform: "scale(.5)" }, { opacity: 1, transform: "scale(1.15)", offset: 0.2 }, { opacity: 1, transform: "scale(1)", offset: 0.7 }, { opacity: 0, transform: "scale(.8)" }], { duration: 1000, easing: "ease-in-out" }).currentTime = t - d.t;
  }
  function trafico(plan, nuevo) {
    if (nuevo) { idas = []; vistos.clear(); }
    const ahora = ahoraMs(), ids = new Map(plan.map(f => [f.id, f]));
    vistos.forEach((_, id) => { if (!ids.has(id)) vistos.delete(id); });
    // Un aterrizaje que deja de estar en el horario es que se ha aplazado: la misión acude a defender el planeta. Las naves que ya bajaban terminan de bajar
    idas = idas.filter(f => f.vuelve ? (ids.has(f.flota) || f.ini < ahora) && f.hora > ahora - (f.llano ? 1000 * (DESCARGA + MONTA) : 1000) : ahora < f.hora + 2000 * IDAS[f.k][1]);
    plan.forEach(({ id, k, n, vuelve, t, gana }) => {
      if (vistos.has(id)) { const d = t - vistos.get(id); if (Math.abs(d) > 500) { vistos.set(id, t); idas.forEach(f => { if (f.flota === id) { f.hora += d; f.ini += d; } }); } return; }   // el reloj de la partida se ha ajustado
      if (quieto.matches) return; const [a, r = 0, e = 0] = [].concat(n); if (!(a + r + e > 0) || !IDAS[k]) return;
      if (vuelve && t > ahora + 420000) return;   // todavía falta: puede cambiar
      vistos.set(id, t); const [nave, dura, cada] = IDAS[k], l = escuadras(a, r, e);
      l.forEach((q, j) => { const hora = t + (vuelve ? j - l.length + 1 : j) * cada * 1000; if (vuelve ? hora > ahora : ahora < hora + 1500 * dura) idas.push({ i: ++serie, flota: id, j, k, sitios: puestos(nave, ...q), vuelve, s: 1, hora, ini: hora - (vuelve ? 2800 : 700) * dura, fiesta: gana && vuelve && !j && nave === "caza" ? { cadena: Math.random() < RAREZA } : null }); });
    });
  }
  // Segundos que tarda en posarse una flota entera desde que asoma la primera nave
  const baja = {}, tarda = (k, n) => {
    const N = [].concat(n).reduce((a, x) => a + x, 0);
    if (!baja[k]) baja[k] = Math.max(...[0, 400, 735].map(h => { const f = { k, sitios: puestos(IDAS[k][0], 10, 0, 0), vuelve: true, s: 1 }, c = carril(f, h); let p = 0; while (p < c.fin && !f.sitios.some(s => sitioIda(f, p, s, h).y > -h - 60)) p += 0.01; return (c.fin - p) * IDAS[k][1]; }));
    return baja[k] + 0.8 * (VERTICAL[IDAS[k][0]].seg + 138 / VERTICAL[IDAS[k][0]].cae) + Math.max(0, Math.ceil(N / 10) - 1) * IDAS[k][2];
  };
  const enCielo = () => { const t = ahoraMs(); return idas.some(f => t >= f.ini); };
  // Reparte la flota en oleadas de hasta 10: [tuyas, rescatados, élite] de cada una. Las tuyas van delante, pero guardando un capitán para cada oleada que venga detrás
  function escuadras(t, r, e) {
    t = Math.min(100, t); const l = [];
    for (let resto = t + r + e; resto > 0;) {
      const N = Math.min(10, resto), detras = Math.ceil((resto - N) / 10), T = Math.min(N, Math.max(t ? 1 : 0, t - detras)), E = Math.min(e, N - T), q = N - T - E;
      l.push([T, q, E]); t -= T; e -= E; r -= q; resto -= N;
    }
    return l;
  }
  /* Cada nave sigue el recorrido por su cuenta, como un coche detrás de otro: pasa por donde pasó la puntera y gira al llegar a la curva, no cuando gira la puntera.
     carril: el recorrido de una oleada (f.j) en 500 puntos, con lo andado hasta cada uno en unidades de la formación, que encoge al alejarse. Antes de 0 y después de 1 sigue recto.
     fin: cuándo se ha perdido de vista la última nave; asoma: cuándo aparece la primera tras las montañas */
  /* Cuánto hay que correr un punto de salida o llegada para que la oleada entera, con lo que se abre su ruta, no roce el borde de lo que se ve: las del centro caben en la pantalla en vertical;
     las de los llanos, en horizontal, con sitio para la muesca del móvil. Se calcula una vez por cada combinación */
  const corridos = {}, correr = (f, h0) => {
    if (f.punto === undefined || f.fijo || f.llano && !f.vuelve) return 0; const id = [f.k, f.vuelve ? 1 : 0, f.k === "exploracion" ? f.j : 0, f.punto, f.s, f.llano ? f.llano.lado : 0, f.sitios.length, f.prof, f.vira, Math.round(h0 / 40)].join(); if (id in corridos) return corridos[id];
    const c = { ...f, fijo: true, azar: null, carril: null }, [izq, der] = bordes(f); let a = 1e9, b = -1e9;
    for (let p = -0.3; p < 2.2; p += 0.04) f.sitios.forEach(s => { const q = sitioIda(c, p, s, h0); if (!q.suelo && q.y > -h0 - 20 && q.y < 320) { a = Math.min(a, q.x); b = Math.max(b, q.x); } });
    const falta = izq - a, sobra = b - der; return corridos[id] = b < a ? 0 : falta > 0 && sobra > 0 ? (falta - sobra) / 2 : falta > 0 ? Math.min(falta, -sobra) : sobra > 0 ? -Math.min(sobra, -falta) : 0;
  };
  /* Cada oleada que despega tiene su profundidad (prof: 1, la de siempre; menos, más lejos; más, más cerca) y su rumbo (vira: cuánto se inclina a un lado), y nadie esquiva a nadie al subir: elegirPunto busca la combinación
     que menos se cruza con las demás y, si dos se cruzan, una pasa claramente por delante. Salen todas del mismo tamaño y la profundidad se nota según suben */
  const PROFS = [0.58, 0.76, 1, 1.28], VIRAS = [-1, -0.5, 0, 0.5, 1], VIRA_X = 170;
  const PASOS = 500, tamDe = f => { const D = (f.prof || 1) - 1; return D ? q => (1 - 0.45 * lim(q)) * (1 + D * suave((q - 0.12) / 0.5)) : q => 1 - 0.45 * lim(q); };
  function carril(f, h0 = 0) {
    if (f.carril && f.carril.h0 === h0) return f.carril;
    const ruta = IDAS[f.k][3], x0 = PUNTOS_IDA[f.punto === undefined ? 2 : f.punto] + correr(f, h0), X0 = f.s > 0 ? x0 : 640 - x0, P = q => { const [x, y] = ruta(q, f.j || 0, X0); return [x + (f.vira || 0) * VIRA_X * q * q, alto(y, h0)]; }, tam = tamDe(f), D = 0.002, A = P(0), A1 = P(D), B = P(1), B1 = P(1 - D);
    const via = q => q < 0 ? [0, 1].map(k => A[k] + (A1[k] - A[k]) / D * q) : q > 1 ? [0, 1].map(k => B[k] + (B[k] - B1[k]) / D * (q - 1)) : P(q);
    const U = [0]; let a = via(-2); for (let i = 1; i <= PASOS; i++) { const q = -2 + 5 * i / PASOS, b = via(q); U.push(U[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]) / tam(q)); a = b; }
    const c = f.carril = { h0, via, U, tam, lado: B[0] < A[0] ? -1 : 1, fin: 9 };
    for (let p = 0.3; p < 4; p += 0.01) if (f.sitios.every(s => { const y = sitioIda(f, p, s, h0).y; return f.vuelve ? f.llano ? sitioIda(f, p, s, h0).suelo : y > 330 : y < -h0 - 70; })) { c.fin = p; break; }
    if (f.llano && f.vuelve) { c.toca = 0; while (c.toca < c.fin && !f.sitios.some(s => sitioIda(f, c.toca, s, h0).suelo)) c.toca += 0.01; }
    c.asoma = 0; if (!f.vuelve && !f.llano) while (c.asoma < 0.9 && !f.sitios.some(s => sitioIda(f, c.asoma, s, h0).y < 330)) c.asoma += 0.005;
    return c;
  }
  // Cuándo empieza el recorrido para cumplir el horario de la oleada
  const inicio = (f, h) => { const c = carril(f, h); return f.hora - (f.vuelve ? c.fin : c.asoma) * IDAS[f.k][1] * 1000; };
  // Dónde está la nave que ocupa el puesto [x, y] cuando la puntera va por p: { x, y, g: grados, e: escala, l: hacia qué lado mira }
  function rutaIda(f, p, [px, py] = [0, 0], h0 = 0) {
    const { via, U, lado, tam } = carril(f, h0), v = f.vuelve ? -1 : 1, n = Math.max(0, Math.min(PASOS - 0.001, ((f.vuelve ? 1 - p : p) + 2) / 5 * PASOS)), i = Math.floor(n), u = U[i] + (U[i + 1] - U[i]) * (n - i) + v * px;
    let a = 0, b = PASOS; while (b - a > 1) { const m = (a + b) >> 1; if (U[m] <= u) a = m; else b = m; }
    const q = -2 + 5 * (a + (u - U[a]) / (U[b] - U[a])) / PASOS, A = via(q - 0.01), B = via(q + 0.01), g = Math.atan2(v * (B[1] - A[1]), v * (B[0] - A[0])), e = tam(q), l = lado * v, [x, y] = via(q);
    const X = x - Math.sin(g) * l * py * e; return { x: f.s > 0 ? X : 640 - X, y: y + Math.cos(g) * l * py * e, g: g * 180 / Math.PI, e, l };
  }
  /* Aterrizaje vertical, como un F-35. Al bajar de la altura TOMA, cada nave deja el recorrido: frena levantando el morro, se queda en horizontal y desciende recta tras las
     montañas sobre los chorros de su panza. seg: lo que tarda en frenar; cae: velocidad al descender; abre: cuánto se separan las que llegan a la par. chorro: fuerza, de 0 a 1 */
  const TOMA = 70, POSAR = 188, VERTICAL = { caza: { seg: 4.6, cae: 36, abre: 1.45 }, explorador: { seg: 5.4, cae: 32, abre: 1.45 }, carguero: { seg: 7.5, cae: 25, abre: 2.7 }, acorazado: { seg: 9, cae: 22, abre: 2 } };
  /* La mitad de las oleadas se posan o despegan en formación; en la otra mitad (libre), cada nave va por su cuenta: deja la formación antes o después, frena y desciende a su ritmo y se aparta un poco;
     al despegar, espera su momento y abre el rumbo. azar: cuatro números de -1 a 1 por nave. En vuelo, lejos del suelo, los regresos siempre van en formación */
  const JUNTAS = [0, 0, 0, 0], suyo = (f, s) => f.azar && f.azar[s[0] + "," + s[1]] || JUNTAS, sorteo = f => Object.fromEntries(f.sitios.map(s => [s[0] + "," + s[1], JUNTAS.map(() => 2 * Math.random() - 1)]));
  const tomaDe = (f, s) => TOMA + 58 * suyo(f, s)[0] - 8 * Math.abs(suyo(f, s)[0]);
  const ritmo = (f, s) => { const V = VERTICAL[IDAS[f.k][0]], [, b, c] = f.vuelve ? suyo(f, s) : JUNTAS; return { seg: V.seg * (1 + 0.3 * b), cae: V.cae * (1 + 0.35 * c), abre: V.abre }; };
  const aguarda = (f, s) => f.turnos ? f.turnos[s[0] + "," + s[1]] : f.azar ? (1 + suyo(f, s)[1]) / 2 * 0.75 * VERTICAL[IDAS[f.k][0]].seg : 0;   // segundos de más antes de despegar
  /* Turnos y carriles de una oleada que despega, para que sus naves no se crucen: tras las colinas, las de delante salen antes y cada una se abre hacia el lado en el que ya está; en las plataformas, cada nave sube por
     su propio carril, así que da igual el turno (al azar si van por su cuenta; si no, en punta de flecha). Las grandes, que comparten carril, salen por filas */
  const FILA = { carguero: 5, acorazado: 6.5 };
  function ordenar(f) {
    const n = f.sitios.length, id = s => s[0] + "," + s[1], pos = (l, s) => n > 1 ? 2 * l.indexOf(s) / (n - 1) - 1 : 0; f.azar = null;
    if (f.llano) { const P = plazas(f), nave = IDAS[f.k][0], seg = 0.75 * VERTICAL[nave].seg, X0 = LLANOS[f.llano.lado]; f.turnos = Object.fromEntries(f.sitios.map(s => { const [X, Y] = P[id(s)]; return [id(s), FILA[nave] ? FILA[nave] * (2 - FILAS.indexOf(Y)) + Math.abs(X - X0) / 111 : f.libre ? Math.random() * seg : Math.abs(X - X0) / 25 * 0.3]; })); return f; }
    f.turnos = null; if (!f.libre || n < 2) return f; const delante = [...f.sitios].sort((a, b) => b[0] - a[0]), { lado } = carril(f), ancho = [...f.sitios].sort((a, b) => lado * (a[1] - b[1]) || a[0] - b[0]);
    f.azar = Object.fromEntries(f.sitios.map(s => [id(s), [0, 0.8 * pos(delante, s), 0, 0.75 * pos(ancho, s)]])); f.carril = null; return f;
  }
  // Lo que se ve en cada caso: las del centro, en vertical; las de los llanos, en horizontal. frenar: lo que puede apartarse una nave (d) desde x, cada vez menos cuanto más cerca del borde, y en qué proporción
  const bordes = f => { const r = 8 + 0.7 * RADIO[IDAS[f.k][0]], [a, b] = (f.punto === undefined ? 2 : f.punto) < 5 ? [0, 640] : [-350, 990]; return [a + r, b - r]; };
  const frenar = (f, x, d) => { const [a, b] = bordes(f), sitio = Math.max(1, d < 0 ? x - a : b - x), c = Math.exp(-Math.abs(d) / sitio); return [Math.sign(d) * sitio * (1 - c), c]; };
  const abrirse = (f, s, q, u) => { const d = suyo(f, s)[3]; if (!d || u <= 0) return q; const w = d * 110, k = Math.min(u, 1.5), [x, c] = frenar(f, q.x, f.s * w * k * k); return { ...q, x: q.x + x, g: q.g + Math.atan2(2 * w * k * c, 590) * 180 / Math.PI }; };   // u: recorrido desde que se abre
  /* Plataformas de los llanos: una a cada lado (-1, izquierda; 1, derecha), con tres filas. Una oleada de cazas o exploradores ocupa una fila; una de naves grandes, toda la plataforma.
     Las naves bajan hasta el suelo, descargan DESCARGA segundos y un montacargas las lleva al hangar subterráneo, o las sube antes de despegar. e: tamaño en el suelo; b: de la nave al suelo */
  // Entre el escudo y el borde de la pantalla en horizontal, con sitio para la muesca del móvil
  const LLANOS = { "-1": -182, 1: 822 }, FILAS = [326, 345, 364], EN_SUELO = { caza: { e: 0.64, b: 9 }, explorador: { e: 0.66, b: 8.6 }, carguero: { e: 0.55, b: 8.55 }, acorazado: { e: 0.47, b: 11.8 } }, DESCARGA = 10, MONTA = 2.5, GRANDES = { carguero: 1, acorazado: 1 };
  const huecos = f => { const x0 = LLANOS[f.llano.lado]; return GRANDES[f.sitios[0][2]] ? [[-88, 0], [0, 0], [88, 0], [-111, 1], [-37, 1], [37, 1], [111, 1], [-88, 2], [0, 2], [88, 2]].map(([x, j]) => [x0 + x, FILAS[j]]) : Array.from({ length: 10 }, (_, i) => [x0 + (i - 4.5) * 25, FILAS[f.llano.fila] + (i % 2 ? 4 : -4)]); };
  // Reparte los huecos sin que se crucen las naves: por orden de izquierda a derecha. Las oleadas incompletas ocupan los del medio
  // pads: las de una oleada que despega; van por el orden de la formación, o son las mismas en las que se posaron
  function plazas(f, h0) {
    if (f.pads) return f.pads; const c = f.vuelve ? carril(f, h0) : {}; if (c.plazas) return c.plazas; const l = huecos(f).sort((a, b) => Math.abs(a[0] - LLANOS[f.llano.lado]) - Math.abs(b[0] - LLANOS[f.llano.lado])).slice(0, f.sitios.length).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (!f.vuelve) { const P = f.pads = {}; [...f.sitios].sort((a, b) => a[1] - b[1] || a[0] - b[0]).forEach((s, i) => { P[s[0] + "," + s[1]] = l[i]; }); return P; }
    c.plazas = {}; f.sitios.map(s => [s[0] + "," + s[1], cruce(f, s, h0).q.x]).sort((a, b) => a[1] - b[1]).forEach(([id], i) => { c.plazas[id] = l[i]; }); return c.plazas;
  }
  // Recorrido de una nave que despega de una plataforma: el de su oleada, desde su hueco. Van en paralelo, separándose a la par que crecen, y no se cruzan nunca
  function rutaFila(f, p, s, h0) {
    const c = carril(f, h0), cx = LLANOS[f.llano.lado], X = plazas(f, h0)[s[0] + "," + s[1]][0], G = EN_SUELO[IDAS[f.k][0]].e; if (c.x0 === undefined) { let a = -1, b = 2; for (let i = 0; i < 20; i++) { const n = (a + b) / 2; if (c.via(n)[1] > POSAR) a = n; else b = n; } c.x0 = c.via(a)[0]; c.q0 = a; }
    const tam = q => G + (c.tam(q) - G) * suave((q - c.q0) / 0.6);
    const en = q => { const [x, y] = c.via(q); return [cx + f.s * (x - c.x0) + (X - cx) * tam(q) / G, y]; }, [x, y] = en(p), A = en(p - 0.01), B = en(p + 0.01); return { x, y, g: Math.atan2(B[1] - A[1], f.s * (B[0] - A[0])) * 180 / Math.PI, e: tam(p), l: c.lado };
  }
  // Por dónde y a qué velocidad pasa una nave por la altura TOMA: donde deja el recorrido la que aterriza y lo toma la que despega
  function cruce(f, s, h0) {
    const c = carril(f, h0), id = s[0] + "," + s[1], ya = (c.cruces = c.cruces || {})[id]; if (ya) return ya; const sube = !f.vuelve, ruta = sube && f.llano ? rutaFila : rutaIda;
    const toma = tomaDe(f, s); let a = sube ? -1 : 0, b = sube ? 3 : 4; for (let i = 0; i < 18; i++) { const n = (a + b) / 2; if (ruta(f, n, s, h0).y < toma !== sube) a = n; else b = n; }
    const d = 0.05 / IDAS[f.k][1], q = ruta(f, b, s, h0), z = ruta(f, b - d, s, h0); return c.cruces[id] = { p: b, q, vx: (q.x - z.x) / 0.05, vy: (q.y - z.y) / 0.05 };
  }
  const hermite = (k, T) => (a, va, b, vb) => (2 * k ** 3 - 3 * k * k + 1) * a + (k ** 3 - 2 * k * k + k) * va * T + (3 * k * k - 2 * k ** 3) * b + (k ** 3 - k * k) * vb * T;
  // Subida o bajada vertical entre el suelo y la altura POSAR, a u segundos de tocar suelo: velocidad constante, menos los últimos FRENA
  const FRENA = 26, tramoV = (alto, v) => 2 * FRENA / v + (alto - FRENA) / v, altura = (u, alto, v) => { const T = 2 * FRENA / v; return u <= 0 ? 0 : u < T ? FRENA * (u / T) ** 2 : FRENA + (u - T) * v; };
  // Nave que usa una plataforma. suelo: ya está posada; monta: cuánto ha bajado en el montacargas, de 0 a 1; aire: altura sobre el suelo, para la sombra
  function sitioLlano(f, p, s, h0) {
    const [nave, dura] = IDAS[f.k], V = ritmo(f, s), G = EN_SUELO[nave], m = cruce(f, s, h0), [X, Y] = plazas(f, h0)[s[0] + "," + s[1]], y1 = Y - G.b, { q } = m, recto = q.l > 0 ? 0 : 180, g0 = q.l < 0 && q.g < 0 ? q.g + 360 : q.g, T = V.seg, tv = tramoV(y1 - POSAR, V.cae), base = { x: X, y: y1, g: recto, e: G.e, l: q.l, chorro: 0, Y, aire: 0 };
    if (f.vuelve) {
      if (p <= m.p) return { ...rutaIda(f, p, s, h0), Y, X, aire: 400 };
      const t = (p - m.p) * dura, k = Math.min(1, t / T), H = hermite(k, T), falta = T + tv - t; if (falta <= 0) return { ...base, suelo: true, desde: -falta };
      const y = k < 1 ? H(q.y, m.vy, POSAR, V.cae) : y1 - altura(falta, y1 - POSAR, V.cae); return { ...base, x: H(q.x, m.vx, X, 0), y, g: g0 + (recto - g0) * suave(k) - q.l * 11 * Math.sin(Math.PI * k ** 1.6), e: q.e + (G.e - q.e) * k, chorro: lim((k - 0.35) / 0.4), aire: y1 - y };
    }
    const c = carril(f, h0); if (c.primera === undefined) c.primera = Math.min(...f.sitios.map(z => cruce(f, z, h0).p + aguarda(f, z) / dura));
    const t = (p - (m.p - c.primera)) * dura - aguarda(f, s); if (t <= 0) return { ...base, suelo: true, antes: p * dura, chorro: lim((t + 0.8) / 0.8) };   // la primera despega a la hora; las demás, según su puesto
    if (t >= T + tv) return { ...rutaFila(f, m.p + (t - T - tv) / dura, s, h0), Y, X, aire: 400 };
    const k = lim((t - tv) / T), H = hermite(k, T), y = k > 0 ? H(POSAR, -V.cae, q.y, m.vy) : y1 - altura(t, y1 - POSAR, V.cae);
    return { ...base, x: H(X, 0, q.x, m.vx), y, g: recto + (g0 - recto) * suave(k) - q.l * 6 * Math.sin(Math.PI * k), e: G.e + (q.e - G.e) * k, chorro: 1 - lim(k / 0.6), aire: y1 - y };
  }
  // Las que usan las pistas de detrás de las colinas están más lejos que las plataformas: cuanto más cerca del suelo, más pequeñas, hasta quedar por debajo de las posadas en los llanos (LEJOS)
  const LEJOS = 0.82, alejar = (f, q) => { const k = suave(lim((q.y + 60) / 270)); return { ...q, e: q.e + (EN_SUELO[IDAS[f.k][0]].e * LEJOS - q.e) * k }; };
  const sitioIda = (f, p, s = [0, 0], h0 = 0) => f.llano ? sitioLlano(f, p, s, h0) : alejar(f, sitioColinas(f, p, s, h0));
  function sitioColinas(f, p, s, h0) {
    if (!f.vuelve) { const u = p - aguarda(f, s) / IDAS[f.k][1]; return abrirse(f, s, rutaIda(f, u, s, h0), u - 0.1); }
    const c = carril(f, h0), [, dura] = IDAS[f.k], V = ritmo(f, s), toma = tomaDe(f, s), id = s[0] + "," + s[1]; let m = (c.toma = c.toma || {})[id];
    if (!m) {   // dónde y a qué velocidad deja el recorrido, y sobre qué punto se posa
      let a = 0, b = 4; for (let i = 0; i < 17; i++) { const n = (a + b) / 2; if (rutaIda(f, n, s, h0).y < toma) a = n; else b = n; }
      const q = rutaIda(f, b, s, h0), d = 0.05 / dura, r = rutaIda(f, b - d, s, h0), eje = rutaIda(f, b, [s[0], 0], h0), vx = (q.x - r.x) / 0.05, vy = (q.y - r.y) / 0.05;
      m = c.toma[id] = { p: b, q, vx, vy, x: q.x + f.s * q.l * (12 + 0.2 * V.seg * Math.hypot(vx, vy)) + (V.abre - 1) * (q.x - eje.x) }; m.x += frenar(f, m.x, suyo(f, s)[3] * 45)[0];
    }
    if (p <= m.p) return rutaIda(f, p, s, h0);
    const t = (p - m.p) * dura, T = V.seg, k = Math.min(1, t / T), { q } = m, { e } = q, recto = q.l > 0 ? 0 : 180, sua = k * k * (3 - 2 * k), g0 = q.l < 0 && q.g < 0 ? q.g + 360 : q.g;
    const cur = (a, va, b, vb) => (2 * k ** 3 - 3 * k * k + 1) * a + (k ** 3 - 2 * k * k + k) * va * T + (3 * k * k - 2 * k ** 3) * b + (k ** 3 - k * k) * vb * T;
    return { x: cur(q.x, m.vx, m.x, 0), y: cur(q.y, m.vy, POSAR, V.cae) + V.cae * Math.max(0, t - T), g: g0 + (recto - g0) * sua - q.l * 11 * Math.sin(Math.PI * k ** 1.6), e, l: q.l, chorro: lim((k - 0.35) / 0.4) };
  }
  // Chorros de aire hacia abajo de cada tipo: [x, y, ancho, largo] en el dibujo de la nave
  const PANZA = { caza: [[-13, 4, 5, 24], [7, 4, 5, 22]], explorador: [[-13, 4, 5, 24], [7, 4, 5, 22]], carguero: [[-44, 13, 9, 34], [-4, 13, 9, 34], [38, 10, 8, 32]], acorazado: [[-76, 17, 13, 46], [-30, 21, 13, 46], [22, 21, 13, 46], [62, 15, 11, 42]] };
  const chorros = k => { const E = SILUETAS[k].e || 1; return `<g display="none">${PANZA[k].map(([x, y, a, L]) => `<g transform="translate(${x * E} ${y * E})"><path fill="#eaf6ff" opacity=".3" d="M${-a * 0.5 * E} 0L${-a * 1.1 * E} ${L * E}Q0 ${L * 1.25 * E} ${a * 1.1 * E} ${L * E}L${a * 0.5 * E} 0Z"/><path fill="#ffffff" opacity=".75" d="M${-a * 0.38 * E} 0L0 ${L * 0.72 * E}L${a * 0.38 * E} 0Z"/></g>`).join("")}</g>`; };

  // Cuánto tiempo ocupa una oleada su sitio en la plataforma
  const ocupa = (f, h) => f.vuelve ? [inicio(f, h) + (carril(f, h).toca * IDAS[f.k][1] - 4) * 1000, f.hora + (DESCARGA + MONTA) * 1000] : [f.hora - 5000, f.hora + (GRANDES[IDAS[f.k][0]] ? 24000 : 18000)];
  /* Punto y lado de una oleada: el camino que pasa más lejos de las que ya los tienen; entre los despejados, al azar. Los de fuera se inclinan hacia dentro. Todas las naves usan todas las pistas:
     en el modo observador, el centro y los llanos por igual, con algo de preferencia por los llanos en horizontal, que se ven sin deslizar; fuera de él, donde no se ven, solo si el centro está ocupado.
     ancho: 0, fuera del modo observador; 1, en vertical; 2, en horizontal */
  const RADIO = { caza: 21, explorador: 21, carguero: 34, acorazado: 52 };
  function* elegirPunto(f, h, t, ancho) {
    // Las que acaban de descargar en una plataforma vuelven a salir desde allí
    const queda = f.vuelve || f.j ? null : idas.find(o => o.vuelve && o.lista && o.llano && !o.releva && o.k === f.k && o.sitios.length === f.sitios.length && o.hora <= t && f.hora - o.hora < DESCARGA * 1000 + 2500);
    const otras = idas.filter(o => o !== f && o.lista && o !== queda), [nave, dura] = IDAS[f.k], r = RADIO[nave], dt = Math.max(1, (f.hora + (f.vuelve ? 0 : 1100 * dura) - t) / 36); let mejor = -1e9, elegido, holgado = false; if (f.libre === undefined) f.libre = Math.random() < 0.5; f.azar = null;   // 36 muestras de lo que queda de recorrido
    const visible = q => !q.suelo && q.y > -h - 60 && q.y < 330, fotos = Array.from({ length: 36 }, (_, n) => otras.flatMap(o => { const z = traza(o, h, t), k = Math.round((t + n * dt) / TIC) - z.t0, l = k < 0 ? [] : z.l.map(a => a[k]).filter(Boolean); return l.length ? [{ l, a: Math.min(...l.map(q => q.x - q.r)), b: Math.max(...l.map(q => q.x + q.r)), c: Math.min(...l.map(q => q.y - q.r)), d: Math.max(...l.map(q => q.y + q.r)) }] : []; }));
    // Lo más cerca que pasa una oleada de las demás
    const despeje = c => { const t0 = inicio(c, h); let libre = 80; c.roces = 0; fotos.forEach((l, n) => { if (l.length) c.sitios.forEach(x => {
      const q = sitioIda(c, (t + n * dt - t0) / 1000 / dura, x, h); if (!visible(q)) return; const R = r * q.e; if (!f.vuelve) { const [a, b] = bordes(c), fuera = Math.max(a - q.x, q.x - b); if (fuera > 0) c.roces += fuera / 400; }
      for (const g of l) if (q.x > g.a - R - 80 && q.x < g.b + R + 80 && q.y > g.c - R - 80 && q.y < g.d + R + 80) for (const o of g.l) { const d = Math.hypot(q.x - o.x, q.y - o.y) - R - o.r, lejos = !f.vuelve && Math.max(q.e / o.e, o.e / q.e) > 1.22; if (d < 0) c.roces += (1 - d / (R + o.r)) * (lejos ? 0.25 : 1); libre = Math.min(libre, d); }
    }); }); return libre; };
    // Lo más cerca que pasan entre sí las naves de una oleada
    const aire = c => { const t0 = inicio(c, h); let m = 80; for (let n = 0; n < 36; n++) { const l = c.sitios.map(x => sitioIda(c, (t + n * dt - t0) / 1000 / dura, x, h)).filter(visible); l.forEach((a, i) => { for (let j = 0; j < i; j++) m = Math.min(m, Math.hypot(a.x - l[j].x, (a.y - l[j].y) * 1.6) - 1.5 * r * a.e); }); } return m; };
    const lado = l => [[l < 0 ? 5 : 6, l < 0 ? 1 : -1], [l < 0 ? 7 : 8, l < 0 ? -1 : 1]].flatMap(([punto, s]) => {
      if (queda) return queda.llano.lado === l ? [[punto, s, queda.llano]] : [];
      const c = { ...f, punto, s, carril: null, llano: { lado: l, fila: 0 } }, [a, b] = ocupa(c, h), usan = otras.filter(o => o.llano && o.llano.lado === l && (([x, y]) => x < b && y > a)(ocupa(o, h)));
      const fila = GRANDES[nave] ? usan.length ? -1 : 0 : usan.some(o => GRANDES[IDAS[o.k][0]]) ? -1 : [0, 1, 2].findIndex(j => !usan.some(o => o.llano.fila === j)); return fila < 0 ? [] : [[punto, s, { lado: l, fila }]];
    }), llanos = lado(-1).concat(lado(1));
    // Las que despegan: otra profundidad que las que ya están subiendo, si queda alguna, y un rumbo cualquiera
    const suben = new Set(otras.filter(o => !o.vuelve && t < o.hora + 1100 * IDAS[o.k][1]).slice(-3).map(o => o.prof)), todas = PROFS.slice(0, GRANDES[nave] ? 3 : 4), quedan = todas.filter(D => !suben.has(D)), uno = l => l[Math.floor(Math.random() * l.length)];
    const rumbo = c => c.vuelve ? c : ordenar(Object.assign(c, { prof: uno(quedan.length ? quedan : todas), vira: uno(VIRAS), pads: queda && c.llano ? plazas(queda, h) : null }));
    yield; for (const grupo of queda ? [llanos] : ancho ? [CENTRO.concat(llanos), FONDOS] : [CENTRO, llanos, FONDOS]) { if (!holgado) for (const [punto, s, llano] of grupo) {
      const c = rumbo({ ...f, punto, s, llano, carril: null }), libre = despeje(c);
      const nota = (c.roces ? -1000 * c.roces : libre) + (libre < HOLGURA ? 0 : Math.random() * 20 + (llano && ancho > 1 ? 6 : 0));   // con sitio, algo de preferencia por las plataformas
      if (nota > mejor) { mejor = nota; elegido = c; }
      if (libre >= HOLGURA) holgado = true; yield;
    } }
    // Y del mejor sitio, varias profundidades y rumbos
    if (!f.vuelve && elegido.roces) for (let i = 0; i < 10 && elegido.roces; i++) { const c = rumbo({ ...elegido, carril: null }); despeje(c); if (c.roces < elegido.roces) elegido = c; yield; }
    // Con todos los caminos ocupados, las oleadas de en medio salen o llegan hasta segundo y medio antes o después. Las que marcan el horario de la misión (la primera que sale y la última que llega) no se mueven
    if (elegido.roces && !elegido.llano && !queda && (f.vuelve ? idas.some(o => o.flota === f.flota && o.j > f.j) : f.j > 0)) {
      const hora = f.hora; let menos = elegido.roces; for (const [punto, s] of [[elegido.punto, elegido.s], [2, elegido.s]]) for (const d of [-1500, -750, 750, 1500]) { const c = { ...f, punto, s, llano: undefined, hora: hora + d, carril: null }; if (!f.vuelve) { Object.assign(c, { prof: elegido.prof, vira: elegido.vira }); ordenar(c); } despeje(c); if (c.roces < menos - 0.5) { menos = c.roces; elegido = c; } yield; }
    }
    // Las que van por su cuenta: de varios sorteos, el que deja más espacio entre todas
    if (f.vuelve && f.libre && f.sitios.length > 1) { let nota = -1e9, base = elegido; for (let i = 0; i < 5; i++) { const c = { ...base, azar: sorteo(f), carril: null }, n = Math.min(aire(c), despeje(c)) - 1000 * c.roces; if (n > nota) { nota = n; elegido = c; } yield; } }
    Object.assign(f, elegido, { lista: 1, releva: 0 }); if (queda) { const mira = o => o.s * carril(o, h).lado * (o.vuelve ? -1 : 1); f.releva = mira(f) === mira(queda) ? 1 : 2; }   // 2: tiene que darse la vuelta
    if (queda) idas = idas.filter(o => o !== queda);
  }
  /* Esquiva de las misiones: al prepararse una oleada, cada piloto prevé con quién se cruzará de aquí a que acabe su vuelo y los dos se abren lo justo, hacia donde ya se separaban; si van derechos uno al otro, el más alto
     sube y el más bajo baja. Las naves pesadas ceden menos. Las que despegan no se apartan: ya salen con su propio carril (ordenar). Solo entre naves de tamaño parecido, y nunca cerca del suelo: el sitio y la hora de posarse no cambian. f.cede: por nave, [desde, hasta, lo que tarda, x, y] */
  const TIC = 300, RONDAS = 14, NADA = [0, 0], LEJANA = 1.4, CEDE = 62, ONDA = { caza: 2.1, explorador: 2.4, carguero: 4, acorazado: 5.6 };
  function traza(f, h, desde) {
    if (f.traza && f.traza.h === h) return f.traza; const t0 = Math.ceil(Math.max(desde, f.ini) / TIC), dura = IDAS[f.k][1], ini = inicio(f, h), r = RADIO[IDAS[f.k][0]], l = f.sitios.map(() => []), ult = Math.min(t0 + 400, Math.ceil((ini + carril(f, h).fin * dura * 1000) / TIC));
    for (let n = t0; n <= ult; n++) f.sitios.forEach((s, i) => { const q = sitioIda(f, (n * TIC - ini) / 1000 / dura, s, h); l[i].push(q.suelo || q.y < -h - 90 || q.y > 335 ? null : { x: q.x, y: q.y, e: q.e, r: r * q.e, v: !(q.chorro > 0.3) }); });
    // Entre qué momentos puede apartarse cada una: en el aire y lejos de los chorros
    const cajas = l.map(a => { const c = []; for (let n = 0; n < a.length; n++) { const q = a[n], k = Math.floor((n + t0) / 8) - Math.floor(t0 / 8), b = c[k] = c[k] || [1e9, -1e9, 1e9, -1e9]; if (q) { b[0] = Math.min(b[0], q.x - q.r); b[1] = Math.max(b[1], q.x + q.r); b[2] = Math.min(b[2], q.y - q.r); b[3] = Math.max(b[3], q.y + q.r); } } return c; });
    return f.traza = { h, t0, ult, l, cajas, libre: l.map(a => { const i = a.findIndex(q => q && q.v), j = a.length - 1 - [...a].reverse().findIndex(q => q && q.v); return i < 0 ? null : [f.vuelve ? -1e15 : (t0 + i) * TIC, f.vuelve ? (t0 + j) * TIC : 1e15]; }) };
  }
  function apartar(f, i, t) {
    const l = f.cede && f.cede[i], z = f.traza && f.traza.libre[i]; if (!l || !l.length || !z) return null; let x = 0, y = 0;
    for (const [c0, c1, m, dx, dy] of l) { const u = t < c0 ? (t - c0) / m : t > c1 ? (t - c1) / m : 0; if (u > -1 && u < 1) { const k = Math.cos(u * Math.PI / 2) ** 2; x += dx * k; y += dy * k; } } if (!x && !y) return null;
    const k = suave((t - z[0]) / 2200) * suave((z[1] - t) / 2200), a = Math.hypot(x, y), w = k * (a > 1 ? CEDE * Math.tanh(a / CEDE) / a : 1); return [x * w, y * w];
  }
  function* separar(f, h, t) {
    const T0 = traza(f, h, t).t0, todas = idas.filter(o => o === f || o.lista && o.traza && o.traza.h === h && o.traza.ult > T0), peso = o => PILOTA[IDAS[o.k][0]].peso; f.cede = f.sitios.map(() => []);
    // Una ficha por nave. o: su oleada; z: lo que hará; d: desde dónde cuenta; corre: lo que ya se aparta en cada momento
    const naves = todas.flatMap(o => o.sitios.map((s, i) => ({ o, i, z: o.traza, l: o.traza.l[i], c: o.traza.cajas[i], b0: Math.floor(o.traza.t0 / 8), corre: [], n: 0 }))), va = (a, n) => a.corre[n - a.z.t0] || (a.corre[n - a.z.t0] = apartar(a.o, a.i, n * TIC) || NADA);
    let tocadas = new Set(naves.filter(a => a.o === f));
    for (let ronda = 0; ronda < RONDAS && tocadas.size; ronda++) {
      const nuevas = new Set();
      for (const A of tocadas) { yield; for (const B of naves) {
        if (A === B || !A.o.vuelve && !B.o.vuelve || tocadas.has(B) && naves.indexOf(B) < naves.indexOf(A)) continue; const ini = Math.max(T0, A.z.t0, B.z.t0), fin = Math.min(A.z.ult, B.z.ult); let peor = 1, en = 0, desde = 0, hasta = 0;
        for (let n = ini; n <= fin; n++) {
          if (n === ini || n % 8 === 0) { const k = Math.floor(n / 8), g = A.c[k - A.b0], z = B.c[k - B.b0]; if (!g || !z || g[0] > z[1] + CEDE || z[0] > g[1] + CEDE || g[2] > z[3] + CEDE || z[2] > g[3] + CEDE) { n = k * 8 + 7; continue; } }
          const p = A.l[n - A.z.t0], q = B.l[n - B.z.t0]; if (!p || !q || !p.v && !q.v) continue; const D = p.r + q.r; if (Math.abs(p.x - q.x) > D + 2 * CEDE || Math.abs(p.y - q.y) > D + 2 * CEDE || Math.max(p.e / q.e, q.e / p.e) > (A.o.vuelve && B.o.vuelve ? LEJANA : 1.22)) continue;
          const u = va(A, n), w = va(B, n), k = Math.hypot(p.x + u[0] - q.x - w[0], (p.y + u[1] - q.y - w[1]) * 1.5) / D; if (k < 1) { if (!desde) desde = n; hasta = n; } if (k < peor) { peor = k; en = n; }
        }
        if (peor > 0.95) continue; const n = en, p = A.l[n - A.z.t0], q = B.l[n - B.z.t0], u = va(A, n), w = va(B, n), D = p.r + q.r; let x = p.x + u[0] - q.x - w[0], y = (p.y + u[1] - q.y - w[1]) * 1.5, d = Math.hypot(x, y);
        if (peor < 0.2) {   // van derechos: de través a como se acercan, el más alto hacia arriba
          const g = A.l[n - 1 - A.z.t0] || A.l[n + 1 - A.z.t0] || p, e = B.l[n - 1 - B.z.t0] || B.l[n + 1 - B.z.t0] || q, vx = p.x - g.x - q.x + e.x, vy = p.y - g.y - q.y + e.y, v = Math.hypot(vx, vy); x = v ? -vy / v : 0; y = v ? vx / v : 1; if (y > 0 === p.y < q.y && Math.abs(y) > 0.1) { x = -x; y = -y; } d = 1;
        }
        // Puede apartarse la que vuela y tiene tiempo de verla venir
        const falta = (1.04 - peor) * D, dura = a => 1000 * ONDA[IDAS[a.o.k][0]], ma = dura(A), mb = dura(B), puede = (a, s, m) => s.v && a.n < 9 && (a.o === f || desde * TIC - t > 0.5 * m), si = A.o.vuelve && puede(A, p, ma), so = B.o.vuelve && puede(B, q, mb); if (!si && !so) continue;
        const parte = !so ? 1 : !si ? 0 : peso(B.o) / (peso(A.o) + peso(B.o)), X = x / d * falta, Y = y / d * falta / 1.5, da = (a, m, k) => { a.o.cede = a.o.cede || a.o.sitios.map(() => []); a.o.cede[a.i].push([desde * TIC, hasta * TIC, m, X * k, Y * k]); a.corre = []; a.n++; nuevas.add(a); };
        if (parte) da(A, ma, parte); if (parte < 1) da(B, mb, parte - 1);
      } }
      tocadas = nuevas;
    }
  }
  // El sitio de la nave con lo que se aparta: vira y se ladea hacia donde va
  function esquivando(f, i, q, t) {
    const a = q.suelo ? null : apartar(f, i, t); if (!a) return q; const b = apartar(f, i, t - 100) || [0, 0], c = apartar(f, i, t + 100) || [0, 0], z = f.traza.l[i], n = Math.floor(t / TIC) - f.traza.t0, p0 = z[n], p1 = z[n + 1], k = 1 - lim((q.chorro || 0) / 0.3), [izq, der] = bordes(f), x = Math.max(Math.min(izq, q.x), Math.min(Math.max(der, q.x), q.x + a[0]));
    if (!p0 || !p1 || !k) return { ...q, x, y: q.y + a[1] }; const vx = (p1.x - p0.x) * 1000 / TIC, vy = (p1.y - p0.y) * 1000 / TIC, ux = vx + (c[0] - b[0]) / 0.2, uy = vy + (c[1] - b[1]) / 0.2; let g = Math.atan2(uy, ux) - Math.atan2(vy, vx); g = Math.atan2(Math.sin(g), Math.cos(g));
    return { ...q, x, y: q.y + a[1], g: q.g + f.s * 0.8 * k * g * 180 / Math.PI, ladeo: (q.ladeo || 0) + q.l * f.s * 0.9 * k * g * PILOTA[IDAS[f.k][0]].giro };
  }
  /* Las naves de las misiones, en el lienzo que va encima de la escena. x: el lienzo; q: dónde está la nave; k: tipo; b: bahía; giro y resto, como en voltear. Sin giro, va de lado. o: dónde se recuerda su última estampa */
  const TONOS = new Map(); let tonosDe = "";
  function tonosEn(b) { const h = Math.floor(horaLocal() * 6) / 6, id = h + tuyo[0]; if (id !== tonosDe) { tonosDe = id; TONOS.clear(); } let T = TONOS.get(b); if (!T) TONOS.set(b, T = tonos(h, BAHIAS[b])); return T; }
  const largoLlama = i => { const p = (performance.now() + i * 97) % 283 / 141.5, k = p < 1 ? p : 2 - p; return 0.7 + 0.3 * suave(k); };
  const mezclado = new Map(), matrizDe = s => { let m = mezclado.get(s); if (!m) { if (mezclado.size > 400) mezclado.clear(); m = new DOMMatrix(s.replace(/matrix\(([^)]*)\)/, (_, a) => `matrix(${a.trim().split(/ +/).join()})`).replace(/rotate\(([-\d.]+)\)/, "rotate($1deg)").replace(/scale\(([-\d.]+) ([-\d.]+)\)/, "scale($1,$2)")); mezclado.set(s, m); } return m; };
  const conMatriz = (x, s) => { if (s) { const m = matrizDe(s); x.transform(m.a, m.b, m.c, m.d, m.e, m.f); } };
  // grande: se pinta con sus trazos, sin estampa. fuego: fuerza de la llama cuando va de lado
  // funde: cuánto asoma ya la silueta, de 0 a 1, en una nave que se posa o despega; resto: su colocación
  function cuerpoEn(x, k, b, giro, o, i, grande, fuego = 0, funde = 0, resto = "") {
    // Casi recta, la silueta aparece poco a poco encima del cuerpo: así no se nota el paso de un dibujo al otro
    if (giro && funde > 0) { x.save(); cuerpoEn(x, k, b, giro, o, i, grande); x.restore(); x.save(); x.globalAlpha = funde; conMatriz(x, resto); cuerpoEn(x, k, b, null, {}, i, grande); x.restore(); return; }
    if (giro && fuego) { const q = 1 - suave(desviada(giro) / 0.06); if (q > 0) { x.save(); cuerpoEn(x, k, b, giro, o, i, grande); x.restore(); x.save(); x.globalAlpha = q; x.rotate(-(giro.morro || 0)); cuerpoEn(x, k, b, null, {}, i, grande, 1e-9); x.restore(); return; } }
    const T = tonosEn(b), L = largoLlama(i), id0 = ["plana", k, b, T.casco].join(), hacer = () => silueta(k, Math.floor(horaLocal() * 6) / 6, BAHIAS[b]); if (!giro) { const id = id0; if (grande) return Estampas.pintar(x, Estampas.trazos(id, hacer), L, fuego); if (fuego < 1) return Estampas.pegar(x, o.z = Estampas.estampa(fuego ? id : id + ",apagada", k, () => fuego ? hacer() : hacer().replace(/<ellipse[^>]*>/g, ""), null), L, 0);   // posada: ni llamas ni bocas encendidas
      const n = Math.round(L * 20); return Estampas.pegar(x, o.z = Estampas.estampa(id + "," + n, k, hacer, null, n / 20), 1); }   // siete largos de llama
    const [id, d, , morro] = Cuerpo.dibuja(k, T, giro), gira = m => x.rotate((m - (giro.morro || 0)) * Math.cos(giro.rumbo || 0)); if (grande) { gira(morro); return Estampas.pintar(x, Estampas.trazos(id, () => d), L); }
    const z = Estampas.estampa(id, k, () => d, o.z && o.z.id.startsWith("plana") ? null : o.z); o.z = z; if (z.id === id) o.morro = morro; gira(o.morro); Estampas.pegar(x, z, L);
  }
  // Chorros de aire hacia abajo. largo: función con el largo de cada uno
  function chorrosEn(x, k, op, largo) {
    const E = SILUETAS[k].e || 1, o = x.globalAlpha; PANZA[k].forEach(([X, Y, a, L], j) => {
      const l = L * E * largo(j), X0 = X * E, Y0 = Y * E, A = a * E; x.fillStyle = "#eaf6ff"; x.globalAlpha = o * op * 0.3; x.beginPath(); x.moveTo(X0 - A * 0.5, Y0); x.lineTo(X0 - A * 1.1, Y0 + l); x.quadraticCurveTo(X0, Y0 + l * 1.25, X0 + A * 1.1, Y0 + l); x.lineTo(X0 + A * 0.5, Y0); x.fill();
      x.fillStyle = "#fff"; x.globalAlpha = o * op * 0.75; x.beginPath(); x.moveTo(X0 - A * 0.38, Y0); x.lineTo(X0, Y0 + l * 0.72); x.lineTo(X0 + A * 0.38, Y0); x.fill();
    }); x.globalAlpha = o;
  }
  const ovalo = (x, cx, cy, rx, ry) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); };
  function polvoEn(x, X, y, ch = 0, aire, e, i) {
    const k = ch * lim(1 - aire / 46), t = ahoraMs() / 1000; if (k < 0.03) return; x.fillStyle = mezcla("#efe2cf", "#8d8aa0", momento(horaLocal()).est);
    for (let n = 0; n < 8; n++) { const f = (t * 0.9 + n * 0.377 + i * 0.21) % 1, d = n % 2 ? 1 : -1; x.globalAlpha = 0.75 * k * (1 - f) * Math.min(1, f * 6); ovalo(x, X + d * (4 + f * (20 + n * 2.5)) * e, y + ((n % 3 - 1) * 2 - f * 3) * e, (3 + f * 7) * e, (1.6 + f * 3.4) * e); } x.globalAlpha = 1;
  }
  // Oleada que usa una plataforma: va delante de las colinas, con patas y sombra. El recorte del suelo solo se aplica en el montacargas
  function moverLlano(f, p, h, x, ve) {
    const [nave, dura] = IDAS[f.k], G = EN_SUELO[nave], t = ahoraMs(), Q = f.sitios.map((s, i) => celebra(f, i, esquivando(f, i, sitioIda(f, p, s, h), t), p, h, ve)); if (!f.orden) f.orden = Q.map((q, i) => i).sort((a, b) => Q[a].Y - Q[b].Y); f.caras = f.caras || f.sitios.map(() => ({}));
    dorar(f, Q, x);
    f.orden.forEach(i => {
      const q = Q[i]; if (q.y > -h - 60 && (!q.suelo || f.vuelve || q.antes > -4)) f.vista = 1; const seg = q.suelo && f.vuelve ? (t - f.hora) / 1000 - DESCARGA : 0, b = f.sitios[i][3];
      // El montacargas espera a que se pose y descargue la última. Al despegar, sube; si la nave ya estaba en la plataforma, se da la vuelta
      const monta = !q.suelo ? 0 : f.vuelve ? suave(lim(seg / MONTA)) : f.releva ? 0 : 1 - suave(lim((q.antes + 4) / MONTA)), gira = !f.vuelve && q.suelo && f.releva > 1 ? -Math.cos(Math.PI * suave(lim((q.antes + 3.6) / 2))) : 1; if (q.y <= -h - 90 || monta >= 1) return;
      const [X] = plazas(f, h)[f.sitios[i][0] + "," + f.sitios[i][1]], sombra = 0.5 * lim(1 - q.aire / 130) + 0.35 * Math.min(1, monta * 3); if (sombra > 0.01) { x.globalAlpha = sombra; x.fillStyle = "#1d1730"; const [A, B, R, r] = Edificios.caida(X, q.Y, { caza: 13, explorador: 12, carguero: 27, acorazado: 36 }[nave], 3, 8); ovalo(x, A, B, R, r); x.globalAlpha = 1; }
      polvoEn(x, q.x, q.Y, monta ? 0 : q.chorro, q.aire, G.e * POLVO[nave], i);
      const pos = !q.suelo && !monta && postura(q, !f.vuelve, nave), gi = estrecha(gira), cs = Math.cos(q.g * Math.PI / 180), cara = cs * f.s * gira, [giro, resto] = pos || (gira < 1 && Math.abs(gira) < 0.9995 ? [{ rumbo: Math.acos(Math.max(-1, Math.min(1, cara))), fuego: 0 }, `scale(${(f.s * gi * Math.sign(cs)).toFixed(3)} 1)`] : []);
      x.save(); if (monta) { x.beginPath(); x.rect(-600, -700, 1840, 701 + Math.round(q.Y)); x.clip(); } x.translate(q.x, q.y + monta * 60 * G.e);
      if (giro) x.scale((pos ? f.s : 1) * q.e, q.e); else { x.scale(f.s * gi, 1); x.rotate(q.g * Math.PI / 180); x.scale(q.e, q.l * q.e); }
      const patas = lim(1 - q.aire / 90); if (q.chorro > 0.02 && !monta || patas > 0.01) {
        x.save(); conMatriz(x, resto); if (q.chorro > 0.02 && !monta) chorrosEn(x, nave, Math.min(1, q.chorro * 1.5), j => q.chorro * lim(0.25 + q.aire / 30) * (0.88 + 0.12 * Math.sin(t / 45 + i * 2 + j)));
        if (patas > 0.01) { x.globalAlpha = patas; x.strokeStyle = "#2a2340"; x.lineWidth = 2.4; x.lineCap = "butt"; x.beginPath(); PATAS[nave].forEach(([a, y]) => { x.moveTo(a, y - 2); x.lineTo(a, G.b / G.e); x.moveTo(a - 3, G.b / G.e); x.lineTo(a + 3, G.b / G.e); }); x.stroke(); x.globalAlpha = 1; } x.restore();
      }
      cuerpoEn(x, nave, b, giro, f.caras[i], i + f.i * 7, 0, 0, pos ? 1 - suave(q.aire / 9) : 0, resto); x.restore();
    });
  }
  // Las dos plataformas, con sus luces
  const plataformas = (h, A) => { const c = mezcla("#b3a6b4", "#e6ecf6", 0.6 * nieva(A, 3));
    return tinte(Object.values(LLANOS).map(x => `<ellipse cx="${x}" cy="348" rx="152" ry="33" fill="#7d7088" opacity=".5"/><ellipse cx="${x}" cy="345" rx="152" ry="32" fill="${c}"/><ellipse cx="${x}" cy="345" rx="143" ry="28" fill="none" stroke="#fff6ea" stroke-width="1.6" opacity=".7"/>${Array.from({ length: 18 }, (_, j) => { const a = j * Math.PI / 9; return `<rect x="${(x + 148 * Math.cos(a) - 1.6).toFixed(1)}" y="${(343 + 30.5 * Math.sin(a)).toFixed(1)}" width="3.2" height="3.2" rx="1.2" fill="#5b2740"/>`; }).join("")}`).join(""), h, true); };
  /* Tonel de victoria: al volver de un combate ganado, el capitán de la primera oleada hace un doble tonel con estela dorada; rara vez (RAREZA) lo hacen todos en cadena, uno detrás de otro.
     Cada nave gira entre que entra en lo que se ve y que empieza a frenar; a la que no le da tiempo, no lo hace. ve: a partir de qué altura se ve. Depende solo del recorrido y de la hora: quien entra a la mitad lo ve por donde vaya */
  const RAREZA = 1 / 5;
  function festejar(f, h, ve) {
    const A = f.fiesta, dura = IDAS[f.k][1]; if (A.van && A.h === h && A.ve === ve && A.punto === f.punto + "," + f.s) return A.van; Object.assign(A, { h, ve, punto: f.punto + "," + f.s, cola: [] });
    const l = f.sitios.map((_, i) => i).sort((a, b) => f.sitios[b][0] - f.sitios[a][0]), d = A.cadena ? 2.1 : 3, cada = Math.min(0.5, 3 / l.length), jefe = l[0]; let t0 = null; A.van = [];
    (A.cadena ? l : [jefe]).forEach((i, n) => {
      let a = null, b = null; for (let s = -1.5 * dura; s < 2.5 * dura; s += 0.1) { const q = sitioIda(f, s / dura, f.sitios[i], h); if (a === null) { if (q.y > ve + 22) a = s; } else if (q.y > 300 || q.chorro > 0.02 || q.suelo) { b = s; break; } }
      if (a === null || b === null || b - a < d * 0.45) return; const D = Math.min(d, b - a); if (t0 === null) t0 = a + Math.min(1, (b - a - D) / 2); A.van[i] = { t: Math.max(a, Math.min(b - D, t0 + n * cada)), d: D, alto: A.cadena ? 13 : 24, n: A.cadena ? 1 : 2, lado: f.sitios[i][1] > 0 ? 1 : -1, guia: i === jefe ? 16 : 0 };
    });
    return A.van;
  }
  // El sitio q de la nave i, con lo que añade su tonel: se aparta un poco del camino mientras gira. ladeo: cuánto ha girado
  function celebra(f, i, q, p, h, ve) {
    if (!f.fiesta) return q; const z = festejar(f, h, ve)[i], dura = IDAS[f.k][1], k = z && (p * dura - z.t) / z.d; if (!z || k <= 0 || k >= 1) return q;
    const o = sitioIda(f, p - 0.1 / dura, f.sitios[i], h), v = Math.max(20, Math.hypot(q.x - o.x, q.y - o.y) / 0.1), g = q.g * Math.PI / 180, c = Math.cos(g), s = Math.sin(g), w = z.lado * z.alto * q.e * Math.sin(Math.PI * k) ** 2, a = z.guia * q.e * Math.sin(Math.PI * k) ** 2;
    return { ...q, x: q.x + f.s * (c * a - s * q.l * w), y: q.y + s * a + c * q.l * w, g: q.g + q.l * Math.atan(z.lado * z.alto * q.e * Math.PI / z.d * Math.sin(2 * Math.PI * k) / v) * 180 / Math.PI, ladeo: (q.ladeo || 0) - z.lado * z.n * VUELTA * fino(k), oro: 1 };
  }
  // Estela dorada: lo recorrido durante el tonel en el último segundo y medio. l: dónde está cada nave; e: el dibujo de la oleada
  function dorar(f, l, x) {
    const A = f.fiesta, t = ahoraMs(); if (!A || !A.cola) return;
    l.forEach((q, i) => {
      const c = A.cola[i] = A.cola[i] || []; if (c.length && t - c[c.length - 1][2] > 400) c.length = 0; while (c.length && t - c[0][2] > 1600) c.shift();
      if (q.ladeo && q.oro) { const g = q.g * Math.PI / 180; c.push([q.x - f.s * 17 * q.e * Math.cos(g), q.y - 17 * q.e * Math.sin(g), t]); }
      if (c.length < 2) return; x.globalAlpha = 0.9; x.strokeStyle = "#ffd98a"; x.lineWidth = 1.5; x.lineCap = x.lineJoin = "round"; x.beginPath(); c.forEach(([a, b], n) => n ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); x.globalAlpha = 1;
    });
  }
  /* Prepara las oleadas que están a punto de verse, de una en una y a ratos: unos milisegundos por fotograma, para que no dé tirones. Las que ya deberían verse (al abrir el planeta) van más deprisa.
     Al girar el móvil, las que aún no se ven vuelven a elegir */
  let plan = null; function* preparar(f, h, t, ancho) {
    f.lista = 0; f.llano = null; f.panorama = ancho; f.traza = f.cede = null;
    yield* elegirPunto(f, h, t, ancho); yield; yield* separar(f, h, t);
  }
  function planear(h, t, ancho) {
    const t0 = performance.now(); let tope = 3;
    do {
      if (plan && (!idas.includes(plan.f) || plan.h !== h || plan.ancho !== ancho)) { plan.f.lista = 0; plan = null; }
      if (!plan) { const f = idas.find(f => t >= f.ini && (!f.lista || !f.vista && !f.releva && f.panorama !== ancho)); if (!f) return; plan = { f, h, ancho, va: preparar(f, h, t, ancho) }; }
      if (t > plan.f.ini + 2500) tope = Math.max(tope, 8); if (plan.va.next().done) plan = null;
    } while (performance.now() - t0 < tope);
  }
  let SIERRAS = null;
  function moverIdas() {
    const cieloG = document.querySelector("[data-idas]"), t = ahoraMs(), m = medir(cieloG); if (!m) return;
    const h = hueco(m), ancho = !observa() ? 0 : m.der0 - m.izq0 > 900 ? 2 : 1, paso = f => (t - inicio(f, h)) / 1000 / IDAS[f.k][1];
    idas.forEach(f => { if (!f.luz && t >= f.hora - (f.vuelve ? 150 : 0)) { f.luz = 1; if (t < f.hora + 900) senal(!f.vuelve); } }); balizar();
    idas = idas.filter(f => !f.lista || paso(f) < carril(f, h).fin + (f.llano && f.vuelve ? (DESCARGA + MONTA) / IDAS[f.k][1] : 0));
    planear(h, t, ancho);
    const capas = moverVuelos(m), F = asalto && escenaAsalto(m), c = document.querySelector("[data-lienzo]"); if (F) capas[F.capa].push(F); if (!c) return; const l = idas.filter(f => t >= f.ini && f.lista); if (!l.length && !capas.some(k => k.length)) { if (c.lleno) { c.width = c.height = 1; c.lleno = 0; c.style.display = "none"; } return; }
    const d = Math.min(2.5, devicePixelRatio || 1), W = Math.round(m.ancho * d), [alto, largo] = l.length ? [0, m.largo] : bandaDe(capas, m), H = Math.round(largo * d), raiz = document.documentElement.style; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } if (c.banda !== alto + "," + largo) { c.banda = alto + "," + largo; c.style.top = alto + "px"; c.style.height = largo + "px"; } if (!c.lleno) { c.lleno = 1; c.style.display = "block"; }
    const x = c.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(d * m.a, 0, 0, d * m.a, d * m.ox, d * (m.oy - alto)); Estampas.preparar(d * m.a * 0.85, ["--nluz", "--nmot", "--nven"].map(n => raiz.getPropertyValue(n)).join() + tuyo[0]);
    // Las misiones y las patrullas de detrás de las montañas, de la más lejana a la más cercana
    const dibujos = capas[0].map(f => [f.e, () => pintarVuelo(x, f)]); l.forEach(f => {
      if (f.llano) return; const [nave] = IDAS[f.k], p = paso(f), Q = f.sitios.map((s, i) => celebra(f, i, esquivando(f, i, sitioIda(f, p, s, h), t), p, h, -m.altoV)); f.caras = f.caras || f.sitios.map(() => ({})); Q.forEach(q => { if (q.y > -h - 60 && q.y < 330) f.vista = 1; });
      dibujos.push([Q.reduce((a, q) => a + q.e, 0) / Q.length, () => { dorar(f, Q, x); Q.forEach((q, i) => {
        if (q.y <= -h - 90 || q.y >= 440) return; const [giro, resto] = postura(q, !f.vuelve, nave);
        x.save(); x.translate(q.x, q.y); x.scale(f.s * q.e, q.e); if (q.chorro && f.vuelve) { x.save(); conMatriz(x, resto); chorrosEn(x, nave, Math.min(1, q.chorro * 1.5), j => q.chorro * (0.88 + 0.12 * Math.sin(t / 45 + i * 2 + j))); x.restore(); } cuerpoEn(x, nave, f.sitios[i][3], giro, f.caras[i], i + f.i * 7); x.restore();
      }); }]);
    });
    dibujos.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
    // Las de detrás de las colinas se borran por donde las tapa la sierra; las de las plataformas van delante
    x.globalCompositeOperation = "destination-out"; x.fillStyle = "#000"; if (!SIERRAS) { SIERRAS = new Path2D(); LADERAS.forEach(d => SIERRAS.addPath(new Path2D(d))); } if (l.length || capas[0].some(f => roza(f, -600, 190, 1240, 700))) x.fill(SIERRAS); x.globalCompositeOperation = "source-over"; l.sort((a, b) => (a.prof || 1) - (b.prof || 1)).forEach(f => { if (f.llano) moverLlano(f, paso(f), h, x, -m.altoV); });
    // Después, las patrullas cercanas: delante de las montañas, del Mando, y del escudo y la planta
    const detras = []; [["mando"], ["escudo", "planta"], []].forEach((v, i) => { capas[i + 1].forEach(f => pintarVuelo(x, f)); detras.push(...capas[i + 1]); v.forEach(k => tapar(x, cieloG, k, detras)); });
  }
  /* Viajeros: cada 30 a 60 minutos, una nave o una formación que no es tuya cruza a lo lejos lo alto del cielo, por detrás de las nubes. El tipo, cuántas son
     y sus colores (librea) salen al azar, de todo el espectro. Tamaños elegidos por el autor. Pasan a su hora: si nadie mira el planeta, se pierden */
  const demora = () => (30 + Math.random() * 30) * 60000; let viajero = ahoraMs() + Math.random() * demora(), lejos = [];
  /* Colores de una flotilla ajena, viajera o visitante: casco, cristales y llamas, cada uno por su lado y de todo el espectro. Salen de un número al azar de 0 a 1, así que la misma flotilla lleva siempre los mismos */
  const matiz = (h, s, l) => { const a = s * Math.min(l, 1 - l); return "#" + [0, 8, 4].map(n => { const k = (n + h * 12) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); }).join(""); };
  function librea(c) {
    let n = Math.floor(c * 4294967296) >>> 0; const az = () => { n = n + 0x6d2b79f5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const casco = matiz(az(), 0.25 + 0.65 * az(), 0.2 + 0.42 * az()), ven = matiz(az(), 0.5 + 0.5 * az(), 0.4 + 0.38 * az()), luz = matiz(az(), 0.65 + 0.35 * az(), 0.52 + 0.24 * az());
    return { cas: [casco, mezcla(casco, "#0a0820", 0.5)], luz, mot: mezcla(luz, "#ffffff", 0.5), ven };
  }
  function pasaViajero(az = Math.random) {
    const ks = Object.keys(VUELOS), k = ks[Math.floor(az() * ks.length)], n = 1 + Math.floor(az() * 10), sitios = formacion(n, k);
    lejos.push({ i: ++serie, t0: ahoraMs(), k, sitios, ...librea(Math.random()), e: 1 / { caza: 3, explorador: 3, carguero: 4, acorazado: 5 }[k] / (k === "acorazado" ? SILUETAS[k].e : 1), v: 50 + 30 * az(), alto: az(), s: az() < 0.5 ? 1 : -1 });
  }
  function moverLejos() {
    const g = lejos.length && document.querySelector("[data-lejos]"), m = medir(g); if (!m) return;
    const t = ahoraMs(), { izq, der } = m, techo = -m.alto0;
    lejos = lejos.filter(f => {
      const p = (t - f.t0) / 1000 / f.v; let e = g.querySelector(`[data-f="${f.i}"]`); if (p >= 1) { if (e) e.remove(); return false; }
      const y = techo + 34 + f.alto * (66 - techo * 0.45);
      // osc: en vertical, lo alto del cielo es oscuro incluso de día, y el casco lleva un filo claro
      if (!e) { f.osc = lim(-y / 260); g.insertAdjacentHTML("beforeend", `<g data-f="${f.i}">${f.sitios.map(([x, y]) => `<g transform="translate(${x} ${y})">${silueta(f.k, horaLocal(), f)}</g>`).join("")}</g>`); e = g.lastElementChild; }
      const largo = (110 - Math.min(...f.sitios.map(q => q[0])) + 110) * f.e, W = der - izq + largo + 110 * f.e, x = f.s > 0 ? izq - 110 * f.e + p * W : der + 110 * f.e - p * W;
      e.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(f.s * f.e).toFixed(3)} ${f.e.toFixed(3)})`); return true;
    });
  }
  /* Pista de visitantes, en primer plano y a todo lo ancho, con 10 plazas en dos filas. Solo está cuando hay visitantes, posados o de camino; si no, crece el campo (VEGA). Los que llegan mientras se mira el planeta, o hasta un minuto antes, bajan de uno en uno (bajada). e: tamaño en la pista; b: de la nave al suelo; seg: lo que tarda desde que frena */
  const FONDO = 650, PLAZA = j => j < 5 ? [58 + 117 * j, 611] : [115 + 117 * (j - 5), 639], POSADA = { caza: { e: 1, b: 14, seg: 8 }, explorador: { e: 1, b: 13, seg: 8 }, carguero: { e: 0.78, b: 12.15, seg: 10 }, acorazado: { e: 0.74, b: 18.5, seg: 12 } }, bajan = new Map(), posados = new Set();
  /* Dónde está, a los s segundos, quien baja a la plaza X (y1: altura ya posado; seg: lo que tarda desde que frena; H: cielo de más). Cruza el cielo en zigzag, girando en cada extremo,
     llega desde el centro de la pista, frena con el morro alto, se vuelve hacia la derecha y se posa recto sobre los chorros. gira: hacia dónde mira, de -1 a 1; rumbo: lo mismo, en radianes (0, derecha; π/2, de frente); ang: grados, morro abajo */
  const TRAMO = 7, ANCHO = 200, CADA = 3500;
  function bajada(X, y1, seg, s, H) {
    const d = X < 320 ? -1 : 1, vx = ANCHO * Math.PI / TRAMO, Dx = seg * 0.6, X0 = X - d * vx * Dx / 2.5, Q = y1 - 170, y0 = -H - 80, tramos = Math.max(3, Math.round((Q - y0) / 170)), ida = tramos * TRAMO, vy = (Q - y0) / ida, sua = q => q * q * (3 - 2 * q);
    if (s < ida) {
      const o = Math.PI * (ida - s) / TRAMO, pos = o => X0 + (320 - X0) * sua(Math.min(1, o / (0.62 * Math.PI))) - d * ANCHO * Math.sin(o), v = (pos(o - 0.02) - pos(o + 0.02)) / 0.04 * Math.PI / TRAMO;
      return { px: pos(o), py: y0 + s * vy, ang: Math.atan2(vy, Math.abs(v) + 45) * 180 / Math.PI, ch: 0, ...(g => ({ gira: g, rumbo: Math.PI * (1 - sua((g + 1) / 2)) }))(Math.max(-1, Math.min(1, v / (0.4 * vx)))) };
    }
    const k = Math.min(1, (s - ida) / seg), kx = Math.min(1, k / 0.6), h = (k, a, va, b, D) => (2 * k ** 3 - 3 * k * k + 1) * a + (k ** 3 - 2 * k * k + k) * va * D + (3 * k * k - 2 * k ** 3) * b;
    return { px: h(kx, X0, d * vx, X, Dx), py: h(k, Q, vy, y1, seg), ang: k < 1 ? Math.atan2(vy, vx + 45) * 180 / Math.PI * (1 - sua(Math.min(1, k / 0.3))) - 10 * Math.sin(Math.PI * Math.min(1, k / 0.6)) : 0,
      ch: lim((k - 0.1) / 0.2) * lim((1 - k) / 0.04), gira: d > 0 ? 1 : -Math.cos(Math.PI * sua(lim((k - 0.5) / 0.3))), rumbo: d > 0 ? 0 : Math.PI * (1 - sua(lim((k - 0.5) / 0.3))), fin: k >= 1 };
  }
  const PATAS = { caza: [[-9, 4], [9, 5]], explorador: [[-8, 4], [8, 5]], carguero: [[-38, 11.7], [32, 9.9]], acorazado: [[-45, 15], [28, 15]] };
  let asoma = 0;   // cuándo empezó a verse la pista
  function pista(S, h, A, L) {
    const l = S.hue ? S.hue.l : [], n = ahoraMs(), nuevos = l.filter(x => !posados.has(x.i) && (S.t - x.lle) * 60 < 60); l.forEach(x => posados.add(x.i)); nuevos.forEach((x, j) => bajan.set(x.i, n + 600 + j * CADA)); bajan.forEach((_, i) => { if (!l.some(x => x.i === i)) bajan.delete(i); });
    if (nuevos.length && nuevos.length === l.length) asoma = n; const va = n - asoma < 2500 && !quieto.matches, tr = va ? `style="animation-delay:-${n - asoma}ms"` : "";
    const campo = l.length && !va ? "" : `<g pointer-events="none" ${va ? `class="cede" ${tr}` : ""}>${tinte(pradera(L, A, PRADO) + jardin(L, A, VEGA), h)}</g>`; if (!l.length) return campo;
    const asfalto = mezcla("#b3a6b4", "#e6ecf6", 0.6 * nieva(A, 3)), raya = "#fff6ea", orden = l.slice().sort((a, b) => a.pl - b.pl);
    const suelo = `<path d="M-600 592H1240V${FONDO + 1}H-600Z" fill="${asfalto}"/><path d="M-600 592H1240" stroke="${raya}" stroke-width="2" opacity=".6"/>` + Array.from({ length: PLAZAS }, (_, j) => { const [x, y] = PLAZA(j); return `<ellipse cx="${x}" cy="${y}" rx="50" ry="7" fill="#7d7088" opacity=".45"/><ellipse cx="${x}" cy="${y}" rx="50" ry="7" fill="none" stroke="${raya}" stroke-width="1.6" opacity=".7"/>`; }).join("")
      + `<path d="${Array.from({ length: 47 }, (_, j) => j * 39 - 594).filter(x => x < -10 || x > 645).map(x => `M${x} 622h20`).join("")}" stroke="${raya}" stroke-width="2.6" opacity=".7"/>` + Array.from({ length: 47 }, (_, j) => `<rect x="${j * 39 - 596}" y="589" width="4" height="4" rx="1.5" fill="#5b2740"/>`).join("");
    const naves = orden.map(x => { const [a, b] = PLAZA(x.pl), T = POSADA[x.k], baja = bajan.has(x.i) && !quieto.matches, e = SILUETAS[x.k].e || 1;
      return `<g data-h="${x.i}"><ellipse ${Edificios.huella(a, b, { caza: 20, explorador: 18, carguero: 38, acorazado: 52 }[x.k], 4, T.b)} fill="#1d1730" opacity=".5"/><g data-polvo></g><g transform="translate(${a} ${b - T.b}) scale(${T.e})">${chorros(x.k)}<path d="${PATAS[x.k].map(([p, q]) => `M${p} ${q - 2}V${T.b / T.e}m-3 0h6`).join("")}" stroke="#2a2340" stroke-width="2" fill="none"/>${silueta(x.k, h, { ...librea(x.c || 0), osc: 0.4 })}</g></g>`.replace('data-h=', baja ? 'display="none" data-h=' : 'class="posada" data-h='); }).join("");
    return `${campo}<g ${va ? `class="asoma" ${tr}` : ""} role="button" tabindex="0" data-a="edificio" data-v="pista" aria-label="Pista de visitantes: ${l.length} de ${PLAZAS} plazas ocupadas">${tinte(suelo, h, true)}<rect class="et" x="-600" y="592" width="1840" height="58" style="fill:transparent"/></g><g data-pista pointer-events="none">${naves}</g>`;
  }
  const PLAZAS = 10;
  function moverPista() {
    const g = bajan.size && document.querySelector("[data-pista]"), m = medir(g); if (!m) return; const t = ahoraMs(), H = hueco(m), S = dibujada.S;
    bajan.forEach((t0, i) => {
      const c = g.querySelector(`[data-h="${i}"]`), x = S.hue.l.find(y => y.i === i); if (!c || !x) return; if (quieto.matches) { bajan.delete(i); return; }
      const [X, Y] = PLAZA(x.pl), T = POSADA[x.k], y1 = Y - T.b, s = (t - t0) / 1000, nave = c.lastElementChild, sombra = c.firstElementChild; if (s < 0) return;
      c.removeAttribute("display"); const { px, py, ang, ch, gira, rumbo, fin } = bajada(X, y1, T.seg, s, H), en = `scale(${estrecha(gira).toFixed(3)} 1) rotate(${ang.toFixed(2)})`;
      if (fin) { bajan.delete(i); c.setAttribute("class", "posada"); }
      // Se ladea hacia dentro de la curva, según lo deprisa que gira; ya sobre los chorros, no
      const de = !fin && rumbo > DE_LADO && rumbo < Math.PI - DE_LADO, vira = de ? (bajada(X, y1, T.seg, s + 0.05, H).rumbo - bajada(X, y1, T.seg, s - 0.05, H).rumbo) * 10 : 0;
      const vuelta = voltear(nave, [x.k, { ...librea(x.c || 0), osc: 0.4 }], de && { rumbo, ladeo: 0.3 * (PESO[x.k] || 1) * lim(1 - ch * 1.5) * Math.max(-1.8, Math.min(1.8, vira)), morro: -ang * Math.PI / 180, fuego: 1 - ch }, en);
      nave.setAttribute("transform", `translate(${px.toFixed(2)} ${py.toFixed(2)}) ${vuelta ? "" : en} scale(${T.e})`); sombra.setAttribute("opacity", (0.5 * lim(1 - (y1 - py) / 160)).toFixed(2));
      polvo(c.children[1], px, Y, fin ? 0 : ch, y1 - py, T.e * POLVO[x.k], i % 10);
      const a = nave.firstElementChild; if (ch) { a.removeAttribute("display"); a.setAttribute("opacity", ch.toFixed(2)); [...a.children].forEach((z, j) => z.lastElementChild.setAttribute("transform", `scale(1 ${(ch * (0.88 + 0.12 * Math.sin(t / 45 + i * 2 + j))).toFixed(3)})`)); } else a.setAttribute("display", "none");
      nave.querySelectorAll("[data-llama],[data-boca]").forEach(z => z.setAttribute("opacity", (0.95 * (1 - ch)).toFixed(2)));
    });
  }
  function vigilarViajero(t) {
    let pasa = false; while (t >= viajero) { pasa = t - viajero < 3000; viajero += demora(); }
    if (pasa && !document.hidden && !document.querySelector("dialog[open]")) pasaViajero();
  }
  /* Si el paisaje se ve: ni la página está bajada ni lo tapa una batalla o el radar. Si no, las naves siguen su camino, pero se calculan una vez por segundo (volar) y no 60 */
  let asomado = true, miradoEn = 0; function aLaVista() {
    const t = ahoraMs(); if (t - miradoEn > 500 || t < miradoEn) { miradoEn = t; const e = document.querySelector(".escena"), z = e && e.getBoundingClientRect(); asomado = !z || z.bottom > 0 && z.top < innerHeight; }
    return asomado && !(window.Batalla && Batalla.abierta()) && !(window.Radar && Radar.abierto());
  }
  function mover(ts) { cuadro = 0; alFotograma(ts); try { moverTodo(); } finally { fotograma = 0; } }
  function moverTodo() { if (!document.querySelector("[data-vuelos]")) return; moverIdas(); moverLejos(); moverPista(); if (!aLaVista()) return; if (destellos.length || vuelos.length || carreras.length || enCielo() || asalto || lejos.length || bajan.size) cuadro = requestAnimationFrame(mover); }
  // Quita del cielo las naves que ya no vuelan. Hace falta al volver al juego: la escena se conserva y sus vuelos caducan mientras no se mira
  function limpiar() {
    const vivas = new Set(vuelos.concat(carreras, idas, lejos).map(f => String(f.i)));
    document.querySelectorAll(["idas", "llano", "lejos"].map(k => `[data-${k}]>[data-f]`).join()).forEach(e => { if (!vivas.has(e.dataset.f)) e.remove(); });
  }
  // Se llama cada segundo. Una salida cada 30 a 60 segundos; la primera, a los 10 segundos de entrar
  function volar(libres) {
    const t = ahoraMs(); if (!toca) toca = t + 10000; vuelos = vuelos.filter(f => t - f.t0 < 300000);
    if (quieto.matches) { vuelos = []; carreras = []; lejos = []; } limpiar();
    if (quieto.matches || !document.querySelector("[data-vuelos]")) return;
    vigilarFugaz(t); vigilarRayos(t); vigilarViajero(t); latir(t); destellar();
    // A la hora de una patrulla se sortea, haya o no otras en el cielo y sin límite de grupos. Durante un ataque no sale ninguna; las normales esperan también a que acaben de despegar o aterrizar las misiones
    // en: las naves libres que no están ya volando, para que ninguna salga dos veces a la vez
    const en = () => { const q = libres(); q.cazas = q.cazas.slice(); vuelos.concat(carreras, fuera).forEach(f => (f.pistas || f.sitios).forEach((p, i) => { if (f.idos && f.idos.includes(i)) return; const s = f.sitios[i], k = s[2], b = (f.pistas ? p.b : s[3]) || 0; q[k] = Math.max(0, (q[k] || 0) - 1); if (k !== "caza") return;
      if (b) q["r" + b] = Math.max(0, q["r" + b] - 1); let j = q.cazas.findIndex(c => c.b === b && c.v === p.v); if (j < 0) j = q.cazas.findIndex(c => c.b === b); if (j >= 0) q.cazas.splice(j, 1); })); return q; };
    const sale = (l, van) => { l.forEach(f => { f.t0 = t + f.en * 1000; }); toca = t + 30000 + Math.random() * 30000; if (van) pendiente = false; return l; };
    if (t >= toca) { const l = despegar(en()); if (l.length && l[0].pistas && !asalto) carreras = carreras.concat(sale(l, true)); else { sale([]); pendiente = true; } }
    if (pendiente && !asalto && !enCielo()) vuelos = vuelos.concat(sale(despegar((q => ({ ...q, cazas: [], pilotos: q.cazas }))(en())), true));
    // Vuelven los de las escapadas. Si se ha dejado de mirar mucho rato, ya han llegado. Si el astro ya no se ve entero (se ha girado el móvil o deslizado la escena), vuelven por un lado, como una patrulla
    if (fuera.length && !asalto) { fuera.filter(f => t >= f.t0 && t < f.t0 + 60000).forEach(f => { f.t0 = t; const m = medir(document.querySelector("[data-vuelos]")); if (m && !f.fija && !entero(f.fuga.a, m)) { const sitios = puestos("caza", f.sitios.length).map((p, i) => [p[0], p[1], "caza", f.sitios[i][3]]), { y0, y1 } = franjaDe("caza", sitios, f.d); Object.assign(f, { fuga: null, sitios, y0, y1, y: (y0 + y1) / 2, sube: 0, v: 22 * MEDIA / f.e }); } vuelos.push(f); }); fuera = fuera.filter(f => t < f.t0 && !vuelos.includes(f)); }
    esquivar();
    if ((vuelos.length || carreras.length || enCielo() || asalto || lejos.length || bajan.size) && !cuadro) cuadro = requestAnimationFrame(mover);
  }

  /* Estrellas fugaces: una cada 10 o 20 minutos con el cielo oscuro, de noche o en un eclipse, por detrás de los astros y las montañas.
     Cada una pasa a su hora: si es de día, o nadie mira el planeta, se pierde. Verla durante un eclipse es raro */
  const espera = () => (10 + Math.random() * 10) * 60000; let fugaz = ahoraMs() + Math.random() * espera();
  const oscuro = h => momento(h).ast > 0.8;
  function estrellaFugaz() {
    const g = document.querySelector("[data-fugaz]"), m = medir(g); if (!m) return;
    const x0 = m.izqV, W = m.derV - m.izqV, H = m.altoV, s = Math.random() < 0.5 ? 1 : -1, a = 18 + Math.random() * 22, largo = 90 + Math.random() * 70, rad = a * Math.PI / 180;
    const p = 0.05 + Math.random() * 0.5, x = x0 + W * (s > 0 ? p : 1 - p), y = 12 - H * 0.8 * Math.random() + Math.random() * 60, via = Math.min(230 + Math.random() * 130, W * (0.94 - p) / Math.cos(rad), (225 - y) / Math.sin(rad)), id = "cola" + ahoraMs();
    g.innerHTML = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s} 1) rotate(${a.toFixed(1)})"><g opacity="0"><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${-largo}" x2="0"><stop stop-color="#cfe4ff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff"/></linearGradient><path d="M${-largo} 0L0 -1.7A1.7 1.7 0 0 1 0 1.7Z" fill="url(#${id})"/><circle r="5" fill="#dcecff" opacity=".35"/><circle r="2.3" fill="#ffffff"/></g></g>`;
    const e = g.firstChild.firstChild, dura = 1100 + Math.random() * 500;
    e.animate([{ transform: "translate(0,0)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.6 }, { transform: `translate(${via}px,0)`, opacity: 0 }], { duration: dura, easing: "ease-out" }).onfinish = () => { g.innerHTML = ""; };
    // Al apagarse, un destello de color donde acaba su camino, siempre a la vista: ni fuera de la pantalla ni tras las montañas
    const b = document.querySelector("[data-brillos]"); if (b) setTimeout(() => destello(b, x + s * Math.cos(rad) * via, y + Math.sin(rad) * via, 3.6, COLORES[Math.floor(Math.random() * COLORES.length)], 1), dura * 0.72);
  }
  function vigilarFugaz(t, h = horaLocal()) {
    let pasa = false; while (t >= fugaz) { pasa = t - fugaz < 3000; fugaz += espera(); }
    if (pasa && !document.hidden && !document.querySelector("dialog[open]") && oscuro(h)) estrellaFugaz();
  }

  /* Rayos: con tormenta, uno cada 30 a 120 segundos. Caen tras las montañas e iluminan la escena una vez, sin parpadeos bruscos */
  let rayo = 0;
  function caeRayo() {
    const g = document.querySelector("[data-rayo]"), m = medir(g); if (!m) return;
    const x0 = m.izqV, W = m.derV - m.izqV, y0 = 60 - m.altoV * 0.35 * Math.random(), y1 = 330; let x = x0 + W * (0.1 + 0.8 * Math.random()), y = y0;
    const quiebro = (x, y, fin, dx) => { let d = `M${x.toFixed(1)} ${y.toFixed(1)}`; const p = []; while (y < fin) { y += 14 + Math.random() * 22; x += (Math.random() - 0.5) * 38 + dx; p.push([x, y]); d += `L${x.toFixed(1)} ${y.toFixed(1)}`; } return { d, p }; };
    const t = quiebro(x, y, y1, 0), ramas = [0.25, 0.5].map(k => { const [a, b] = t.p[Math.floor(t.p.length * (k + 0.15 * Math.random()))]; return quiebro(a, b, b + 60 + Math.random() * 50, Math.random() < 0.5 ? 13 : -13).d; }).join("");
    g.innerHTML = `<g opacity="0"><path d="M-600 -3000h1840v3400h-1840z" fill="#cdd9ff" opacity=".3"/><g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${t.d}" stroke="#a9c1ff" stroke-width="12" opacity=".35"/><path d="${ramas}" stroke="#dfe8ff" stroke-width="1.8"/><path d="${t.d}" stroke="#ffffff" stroke-width="3.6"/></g></g>`;
    g.firstChild.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0.75, offset: 0.35 }, { opacity: 0 }], { duration: 750, easing: "ease-out" }).onfinish = () => { g.innerHTML = ""; };
    const e = document.querySelector(".lluvia"); if (e) e.animate([{ backgroundColor: "rgba(205,217,255,0)" }, { backgroundColor: "rgba(205,217,255,.16)", offset: 0.1 }, { backgroundColor: "rgba(205,217,255,0)" }], { duration: 750 });
  }
  function vigilarRayos(t) {
    const w = clima(t); if (w.tipo !== "tormenta" || w.agua < 0.5) { rayo = 0; return; }
    if (!rayo || t - rayo > 5000) rayo = t + (30 + Math.random() * 90) * (rayo ? 1 : 0.4) * 1000;   // el primero, algo antes; si no se estaba mirando, se vuelve a sortear
    if (t < rayo) return;
    rayo = t + (30 + Math.random() * 90) * 1000; if (!document.hidden) caeRayo();
  }

  // Relieve, del fondo al primer plano
  const LADERAS = ["M-600 300q300 -60 600 -10q60 -70 120 -30t110 -10q70 -60 140 0t130 -14t140 30q300 20 600 0v200h-1840z", "M-600 340q400 -40 640 -8q80 -46 160 -6t190 -4t250 4q300 -10 600 10v300h-1840z", "M-600 392q500 -44 900 -26t940 20v300h-1840z", "M-600 470q600 -34 1000 -14t840 10v500h-1840z"];
  const nieva = (A, k) => lim(A.nieve * 1.6 - 0.2 * k);
  // Nieve de las cumbres: baja y sube con la estación
  const cumbres = A => {
    const n = lim(A.nieve * 1.15); if (!n) return ""; const y = 205 + 165 * n, d = [9, -13, 16, -8, 12, -17, 7, -11];   // borde irregular, con lenguas de nieve
    return `<clipPath id="sierra"><path d="${LADERAS[0]}"/></clipPath><g clip-path="url(#sierra)"><path d="M-600 100H1240V${y.toFixed(1)}${Array.from({ length: 40 }, (_, k) => `q-${10 + k % 3 * 4} ${d[k % 8] * 2} -46 ${k % 2 ? 6 : -6}`).join("")}z" fill="#f6f9fe"/></g>`;
  };

  /* Sombras tendidas en el suelo: los edificios con su silueta; las casas, los árboles y las farolas, con formas sencillas y en un solo trazo */
  const POLIGONO = { arbol: [[-2, 0], [-2, 26], [-20, 30], [-23, 40], [-16, 52], [0, 66], [16, 52], [24, 40], [20, 30], [2, 26], [2, 0]], pelado: [[-2, 0], [-2, 27], [-13, 48], [-1, 34], [0, 58], [2, 34], [12, 49], [2, 27], [2, 0]], pino: [[-3, 0], [-3, 12], [-22, 12], [0, 78], [22, 12], [3, 12], [3, 0]], arbusto: [[-22, 0], [-22, 12], [-8, 24], [8, 23], [22, 12], [22, 0]], farol: [[-1, 0], [-1, 20], [-3, 20], [-3, 27], [3, 27], [3, 20], [1, 20], [1, 0]] };
  function sombras(S, L, A) {
    const l = HUERTO.filter(c => c.n < L && POLIGONO[c.k]).map(c => [POLIGONO[c.k === "arbol" && A.hojas < 0.3 ? "pelado" : c.k], c.x, c.y, c.e * Math.min(1, 0.45 + (L - c.n) * 0.2)]);
    Villas.SITIOS.forEach(([k, x, y, e]) => { const [w, a] = Villas.CASAS[k], m = w / 2; l.push([[[-m, 0], [-m, a * 0.62], [-m * 0.35, a * 0.96], [m * 0.35, a * 0.96], [m, a * 0.62], [m, 0]], x, y, e]); }); Villas.FAROLES.forEach(([x, y, e]) => l.push([POLIGONO.farol, x, y, e]));
    return Edificios.capa(Edificios.juntas(l) + Object.keys(POS).map(k => Edificios.sombra(k, Reglas.nivel(S, k), ...POS[k])).join(""));
  }
  /* La transparencia de una pieza suelta va en su relleno o en su trazo, no en la pieza: se ve igual y el navegador no le reserva una capa aparte, que con cientos de piezas era lo que más gastaba */
  const ligero = svg => svg.replace(/<(?:path|circle|ellipse|rect) [^>]*?\/>/g, e => / opacity="/.test(e) && !/class=/.test(e) ? /fill="none"/.test(e) ? e.replace(" opacity=", " stroke-opacity=") : / stroke="/.test(e) ? e : e.replace(" opacity=", " fill-opacity=") : e);
  const horaLocal = () => { const d = new Date(ahoraMs()); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600 + d.getMilliseconds() / 3.6e6; };
  // El campo del escudo, encima de las naves. data-f: lo que cambia su dibujo, para no rehacerlo en balde
  function campoDe(S, on, h, A) {
    const sol = posicion("sol", h), a = sol.on ? sol : posicion("luna", h), noche = Math.round(10 * momento(h).ast) / 10, w = { noche, x: Math.round(a.x / 20) * 20, astro: Math.round(10 * (sol.on ? 1 : 0.5) * (1 - 0.85 * clima().g)) / 10, nieve: nieva(A, 3) > 0.5, orbe: [POS.escudo[0], POS.escudo[1] - 62 - 2 * Edificios.radio(Reglas.nivel(S, "escudo"))] };
    return `<svg class="suelo campo" data-campo viewBox="${encuadre()}" aria-hidden="true" data-f="${on ? Object.values(w).join() : ""}">${on ? Campo.delante(w) : ""}</svg>`;
  }
  const campoActivo = () => { const e = document.querySelector("[data-campo]"); return e && e.dataset.f ? e : null; };
  let latido = 0; function latir(t) { if (t < latido) return; latido = t + 15000; const e = campoActivo(); if (e && aLaVista() && !document.hidden) Campo.latir(e, encuadre()); }
  /* Un edificio suelto, para las tarjetas de Planificación: de día y con la luz de la izquierda */
  const MARCOS = { mando: l => { const h = Edificios.torre(l) + 66; return [-84, -h, 168, h + 8]; }, astillero: l => { const n = Math.min(2, Edificios.fase(l)); return [-96, -116, 98 + 60 * n, 124]; }, planta: () => [-72, -116, 166, 124], taller: () => [-68, -96, 152, 104], observatorio: () => [-64, -96, 126, 104], escudo: l => { const h = 70 + 2 * Edificios.radio(l); return [-60, -h, 120, h + 8]; } };
  function retrato(k, l, on) {
    const antes = Edificios.ahora(); Edificios.poner(Edificios.luz(0.3, 1)); const s = `<svg class="retrato" viewBox="${MARCOS[k](l).join(" ")}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>${Edificios.degradados({ [k]: [320] })}</defs>${Edificios.dibujar(k, l, on, 320).replace(/<g class="humo.*?<\/g><\/g>/g, "")}</svg>`; Edificios.poner(antes); return s;
  }
  function planeta(S, on, h = horaLocal(), dia = ahoraMs()) {
    Edificios.poner(foco(h)); const A = estacion(dia); dibujada = { S, on, d: eclipse(h).d, w: clima().cubre };
    /* El humo va aparte, al final de todo: cada bocanada se mueve en su propia capa, y entre los edificios partiría el resto del dibujo en otras tantas */
    const humos = [], b = k => {
      const [x, y] = POS[k], ast = !Reglas.EDIFICIOS[k], nv = Reglas.nivel(S, k);
      return `<g role="button" tabindex="0" data-a="edificio" data-v="${k}" aria-label="${k === "escudo" ? (on ? "Apagar" : "Encender") + " el escudo. " : ""}${ast ? `Puesto de mando, nivel ${nv}` : `${Reglas.EDIFICIOS[k].n}, ${Reglas.PIEZAS[Reglas.EDIFICIOS[k].t].toLowerCase()} de nivel ${nv}`}" transform="translate(${x} ${y})"><rect class="toca" x="-90" y="-120" width="180" height="140" rx="12" fill="transparent"/>${tinte(Edificios.dibujar(k, nv, on, x).replace(/<g class="humo.*?<\/g><\/g>/g, e => { humos.push(`<g transform="translate(${x} ${y})">${e}</g>`); return ""; }).replace(/stroke="#fff1e8"/g, `stroke="${mezcla("#fff1e8", "#7f8299", 0.8 * A.nieve)}"`) + tejado(k, nv, A), h, true)}</g>`;
    };
    const eds = Object.keys(Reglas.EDIFICIOS), L = eds.reduce((a, k) => a + Reglas.nivel(S, k), 0) / eds.length, q = L / 15, suelo = (a, m, v) => q < 0.5 ? mezcla(a, m, 2 * q) : mezcla(m, v, 2 * q - 1);   // tierra roja, ocre y verde
    // El verde del suelo cambia con la estación; la nieve cuaja antes, y se va después, cuanto más arriba
    const suelos = [["#d9705f", "#d9935a", "#b5b064"], ["#b9505a", "#b98549", "#7fa455"], ["#a14054", "#93803f", "#569350"], ["#873450", "#75703c", "#3a7f4d"]].map((c, k) => {
      let v = mezcla(c[2], "#8fce5f", 0.3 * A.brote); v = mezcla(v, "#d2b25c", A.seco * [0.6, 0.5, 0.2, 0.05][k]); v = mezcla(v, "#a8743c", A.otono * [0.5, 0.5, 0.45, 0.4][k]);
      return mezcla(suelo(c[0], c[1], v), ["#f6f9fe", "#dde6f3", "#e8eef8", "#f1f5fc"][k], 0.93 * nieva(A, k) * (k ? 1 : 0.25));
    });
    const [arriba, abajo] = aire(L, h), techo = mezcla(arriba, abajo, 0.5 * (1 - q)), mo = momento(h), brillan = mo.ast * (0.45 + 0.55 * q), tapa = Math.max(0, 1 - 1.3 * clima().g), cima = mezcla(ESPACIO, mezcla(techo, "#141824", 0.35), 0.9 * clima().g);
    document.documentElement.style.setProperty("--cima", cima);   // lo más alto del cielo: lo siguen el fondo del modo observador y la franja de la hora
    const llano = ligero(`${tinte(LADERAS.map((d, k) => `<path d="${d}" fill="${suelos[k]}"/>${k ? "" : cumbres(A)}`).join("") + `<g opacity="${((1 - q) * (1 - 0.8 * A.nieve)).toFixed(2)}"><ellipse cx="600" cy="462" rx="30" ry="8" fill="#6c2b3e"/><ellipse cx="22" cy="560" rx="40" ry="10" fill="#6c2b3e"/></g>`, h)}
<g pointer-events="none">${plataformas(h, A)}</g><g data-llano pointer-events="none"></g>
${tinte(`<g pointer-events="none">${Villas.calles(mezcla(mezcla(suelos[2], "#d8c0a0", 0.72), "#e3e6f0", 0.7 * A.nieve))}${pradera(L, A)}${estanque(L, A, suelos[2])}</g>`, h)}${sombras(S, L, A)}${tinte(`<g pointer-events="none">${jardin(L, A)}</g>`, h)}
${tinte(Villas.dibujo(A, L, velada(h), x => Edificios.en(x).lat / 0.42), h, true)}<g data-fuegos pointer-events="none"></g>
${on ? Campo.detras() : ""}${b("mando")}${["escudo", "planta"].map(b).join("")}${["observatorio", "astillero", "taller"].map(b).join("")}
`) + pista(S, h, A, L) + ligero(`
<g data-humos pointer-events="none">${tinte(humos.join("").replace(/stroke="#fff1e8"/g, `stroke="${mezcla("#fff1e8", "#7f8299", 0.8 * A.nieve)}"`), h)}</g>`);
    return `<svg viewBox="${encuadre()}" aria-label="Tu planeta">
<defs><linearGradient id="espacio" x2="0" y1="1" y2="0">${[[0, 0], [0.25, 0.22], [0.5, 0.58], [0.75, 0.88], [1, 1]].map(([o, k]) => `<stop offset="${o}" stop-color="${mezcla(techo, cima, k)}"/>`).join("")}</linearGradient>${COLORES.map((c, i) => `<linearGradient id="altas${i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="-600"><stop stop-color="${c}" stop-opacity="${brillan.toFixed(2)}"/><stop offset=".35" stop-color="${c}" stop-opacity="${Math.max(0.12 * tapa, brillan).toFixed(2)}"/><stop offset="1" stop-color="${c}" stop-opacity="${(0.95 * tapa).toFixed(2)}"/></linearGradient>`).join("")}<linearGradient id="cielo" x2="0" y2="1"><stop stop-color="${aire(L, h)[0]}"/><stop offset="1" stop-color="${aire(L, h)[1]}"/></linearGradient>${Object.entries(PLANETAS).map(([k, { c }]) => `<linearGradient id="cuerpo-${k}" x2="1" y2="1"><stop stop-color="${c[7]}"/><stop offset="1" stop-color="${c[8]}"/></linearGradient>`).join("")}${tinte(Edificios.degradados(POS), h)}</defs>
${cielo(L, h, cima)}
<g data-vuelos pointer-events="none"></g><g data-idas pointer-events="none"></g><g data-asalto pointer-events="none"></g>
</svg><svg class="suelo" viewBox="${encuadre()}" aria-label="Tu colonia">
${llano}
</svg><canvas class="lienzo" data-lienzo aria-hidden="true"></canvas>${campoDe(S, on, h, A)}<div class="hojas" aria-hidden="true" data-n="${clima().viento && clima().agua ? clima().tipo : ""}" style="opacity:${Math.min(1, clima().agua * 6).toFixed(2)}">${hojarasca(clima(), h)}</div><div class="lluvia${clima().nieve ? " copos" : clima().sol ? " brilla" : ""}${clima().tipo === "tormenta" ? " ventisca" : ""}" aria-hidden="true" style="${estiloLluvia(clima())}" ${clima().agua ? "" : "hidden"}><i></i><i></i><i></i></div>`;
  }

  window.Escena = { combatir, entrenar, adiestrar, zigzag, entero: (k, dt) => entero(k, medir(document.querySelector("[data-vuelos]")), dt), talla, fugaces, retocar, obras, senal, balizar, carrera, corren, cruza, deslizar, centrar, mirada, edificioEn, margen, jornada, SILUETAS, COLORES, PLANETAS, estrellas, brillar, BAHIAS, puestos, escuadras, seVen, planeta, retrato, fase, girar, eclipse, estacion, estrellaFugaz, sembrar, clima, lluviaDe, caeRayo, posicion, volar, despegar, trayecto, FIGURAS, pirueta, piloto, encontrar, desvio, esquivar: l => { vuelos = l; esquivar(); return vuelos; }, exhibir, pasada, silueta, tonos, librea, pintarCasco, aire, asediar, ASALTO, trafico, tarda, bajada, sitioIda, IDAS, formacion, pasaViajero };
})();
