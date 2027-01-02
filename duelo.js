/* La escena de antes de una batalla en el planeta. Todo sale del reloj (u: segundos que faltan, en negativo, para que empiece) y de un sorteo fijo por ataque: quien entra a mitad la ve por donde vaya.
   Cazas: los rivales se acercan de lejos; los tuyos suben en dos grupos; cara a cara; las dos flotas se atraviesan; suben por parejas en espiral hasta perderse.
   Acorazados: lo mismo, sin prisa; en vez de atravesarse, se cruzan de costado a andanadas. Nadie cae: las bajas son las de la batalla real */
(() => {
  "use strict";
  const lim = x => Math.max(0, Math.min(1, x)), fino = p => { p = lim(p); return p * p * (3 - 2 * p); }, onda = (u, a, b) => u <= a || u >= b ? 0 : Math.sin(Math.PI * (u - a) / (b - a)), entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const LEJOS = 420;   // lo que cuesta cambiar de tamaño, en unidades de la escena: con ello se sabe hacia dónde apunta quien se acerca o se aleja
  const ESTILOS = ["frente", "tijera", "emboscada"], FIN = { caza: 7.5, acorazado: 11 };
  const azar = id => { let s = 7; for (const c of String(id)) s = (s * 31 + c.charCodeAt(0)) % 2147483647; s = s || 7; return () => (s = s * 16807 % 2147483647) / 2147483647; };
  // Curva suave por unos puntos con su hora: [u, x, y, e]
  function curva(P, u) {
    if (u <= P[0][0]) return P[0].slice(1); const n = P.length - 1; if (u >= P[n][0]) return P[n].slice(1); let i = 0; while (u > P[i + 1][0]) i++;
    const a = P[i], b = P[i + 1], T = b[0] - a[0], k = (u - a[0]) / T, v = j => j <= 0 || j >= n ? [0, 0, 0] : [1, 2, 3].map(c => (P[j + 1][c] - P[j - 1][c]) / (P[j + 1][0] - P[j - 1][0])), va = v(i), vb = v(i + 1);
    return [1, 2, 3].map((c, q) => (2 * k ** 3 - 3 * k * k + 1) * a[c] + (k ** 3 - 2 * k * k + k) * va[q] * T + (3 * k * k - 2 * k ** 3) * b[c] + (k ** 3 - k * k) * vb[q] * T);
  }
  /* o: { id, nave, n (tuyas), N (rivales), estilo }. g: { cx, y (altura del encuentro), cima (donde se pierden de vista), nido (de dónde sale la emboscada) }. formacion: la de escena.js
     Devuelve pos(bando, i, u): [x, y, tamaño], y las balas */
  function crear(o, g, formacion) {
    const az = azar(o.id), { nave, n, N } = o, caza = nave === "caza", { cx, y: Y, cima } = g; let estilo = o.estilo || ESTILOS[Math.floor(az() * 3)]; if (estilo === "emboscada" && N < 2) estilo = "frente"; az();
    const M = estilo === "emboscada" && caza ? Math.ceil(N / 2) : N, E = caza ? 0.86 - 0.027 * Math.max(n, N) : 0.6 - 0.035 * Math.max(n, N), R = E * (caza ? 0.92 : 0.86);
    const mias = formacion(n, nave), rivales = formacion(M, nave).concat(M < N ? formacion(N - M, nave) : []), dados = [n, N].map(k => Array.from({ length: k }, () => ({ a: az(), b: az(), c: az(), s: az() < 0.5 ? -1 : 1 }))), S = caza ? 185 : 215, P = Math.max(Math.min(n, N), Math.ceil(Math.max(n, N) / 3));
    const ida = caza ? [[[-46, cx - 250, 400, E], [-38, cx - 215, 262, E], [-31, cx - 232, Y + 46, E], [-24, cx - S - 14, Y, E]], [[-46, cx + 205, 410, E], [-39.5, cx + 120, 285, E * 1.04], [-34, cx - 60, Y + 88, E * 1.1], [-29.4, cx - S - 48, Y + 34, E * 1.02], [-24, cx - S - 14, Y, E]]] : [[[-50, cx - 190, 440, E], [-40, cx - 205, 285, E], [-30, cx - S - 22, Y + 62, E], [-24, cx - S - 14, Y + 40, E]]];
    // Las dos flotas, hasta que se deshacen las filas
    const CRUZA = caza ? 3.6 : 15, corre = u => { const t = Math.max(0, u + (caza ? 12 : 17)) / CRUZA; return caza ? 2 * S * t ** 1.8 : t < 1 ? (S + 150) * (t < 0.25 ? 2 * t * t : t - 0.125) / 0.875 : (S + 150) * (1 + (t - 1) / 0.875); }, flota = u => 1.2 * Math.max(0, Math.min(12, u + 24));
    function fila(b, i, u) {
      const D = dados[b][i], vaiven = Math.sin(u * 0.9 + D.a * 6) * 2.4 * fino((u + 34) / 8);
      if (!b) {
        const [sx, sy] = mias[i], par = i % 2; let p = curva(ida[caza && n > 1 ? par : 0], u); p = [p[0] + p[2] * sx, p[1] + p[2] * sy, p[2]];
        const t = onda(u, -12, -7.4); return [p[0] + flota(u) + corre(u), p[1] + vaiven + (!caza ? 0 : estilo === "tijera" ? (par ? 1 : -1) * 64 * t : 9 * t), p[2] * (1 + (caza ? 0.1 * t : 0))];
      }
      const [sx, sy] = rivales[i], q = lim((u + 75) / 51);
      if (i >= M) { const k = Math.max(0, (u + 13.6) / 5), w = k ** 1.7, e = 0.03 * (R * 1.15 / 0.03) ** Math.min(1, 1.25 * k ** 0.8), [nx, ny] = g.nido; return [nx + (cx - S * 0.7 - nx) * w - e * sx, ny + (Y + 34 - ny) * w + e * sy, e]; }
      const k = 1 - (1 - q) ** 1.5, e = 0.07 * (R / 0.07) ** k; return [cx + 300 + (S - 300) * k - e * sx - flota(u) - corre(u), 34 + (Y - (caza ? 6 : 40) - 34) * k + e * sy + vaiven - (cimaAlta * (1 - k)), e];
    }
    const cimaAlta = Math.max(0, 40 - cima) * 0.5;
    // La subida: cada pareja, tuya y rival, gira alrededor de un eje que se eleva y se aleja
    const sueltas = Array.from({ length: P }, (_, p) => ({ x: (p - (P - 1) / 2) * Math.min(52, 330 / P), f: az() * 6.28, v: 2.2 + 0.7 * az(), s: az() < 0.5 ? -1 : 1, t: az() * 1.3, y: (az() - 0.5) * 56, r: 27 + 9 * az(), fx: (az() - 0.5) * 70, fy: (az() - 0.5) * 26 }));
    const final = (b, i) => caza ? 4.2 + sueltas[i % P].t + 0.25 * Math.floor(i / P) + 0.15 * b : 8.2 + 0.35 * i + 0.2 * b;
    function sube(b, i, u) {
      const p = sueltas[i % P], q = lim((u + 7) / (final(b, i) + 7)), e = (b ? R : E) * Math.max(0.03, (1 - q) ** 1.25), a = p.f + p.s * p.v * (u + 7) + Math.PI * b + Math.floor(i / P) * 1.1, r = p.r * (1 - 0.35 * q) * (0.35 + 0.65 * (1 - q)), k = q * q * (1.6 - 0.6 * q);
      return [cx + p.x * (1 - k) + p.fx * k + Math.cos(a) * r, Y + p.y + (cima + p.fy - Y - p.y) * k + Math.sin(a) * r * 0.34, e * (1 + 0.09 * Math.sin(a) * (1 - q))];
    }
    function pos(b, i, u) {
      const D = dados[b][i];
      if (caza) { const w = (u + 8.3 - 0.5 * D.b) / 3.2, k = fino(w); if (k <= 0) return fila(b, i, u); if (k >= 1) return sube(b, i, u);
        const p = entre(fila(b, i, u), sube(b, i, u), k); p[2] *= Math.exp(0.17 * D.s * Math.sin(2 * Math.PI * w) * Math.sin(Math.PI * w)); return p; }   // al dar la vuelta se acercan o se alejan: viran, no se giran en el sitio
      const q = lim((u + 4 - 0.5 * i) / (final(b, i) + 4 - 0.5 * i)), p = fila(b, i, u); if (!q) return p; const k = q * q * (1.5 - 0.5 * q), z = sueltas[i % P]; return [p[0] + (cx + z.fx - p[0]) * q ** 2.6, p[1] + (cima + z.fy - p[1]) * k, p[2] * Math.max(0.03, (1 - q) ** 1.15)];
    }
    // Lo que gira cada una sobre sí misma, además de ladearse en las curvas
    function extra(b, i, u) {
      if (!caza) return 0; const D = dados[b][i], t = -11 + 1.1 * D.b; let r = D.a < 0.4 ? D.s * 2 * Math.PI * fino((u - t) / 1) : D.s * 1.25 * onda(u, -11.2, -8.2); if (!b && !i) r += 0.55 * Math.sin((u + 17.6) * 5) * onda(u, -17.6, -14.8); return r;
    }
    const balas = [], chispas = [], tira = (b, i, t0, j, falla, v, w, dx = 0) => {
      const a = pos(b, i, t0), de = [a[0] + dx * a[2], a[1]]; let d = [1, 0], T = 1; for (let k = 0; k < 2; k++) { const c = pos(1 - b, j, t0 + (k ? T : 0.3)), A = [c[0], c[1] + falla * Math.max(0.35, a[2] / E)]; T = Math.hypot(A[0] - de[0], A[1] - de[1]) / v; d = [(A[0] - de[0]) / (T * v), (A[1] - de[1]) / (T * v)]; }
      balas.push({ b, t0, T, de, d, v, w: w * (0.35 + 0.65 * a[2] / E), L: (caza ? 15 : 13) * (0.35 + 0.65 * a[2] / E) }); return [de[0] + d[0] * v * T, de[1] + d[1] * v * T, t0 + T];
    };
    [n, N].forEach((k, b) => { for (let i = 0; i < k; i++) {
      const otro = b ? n : N, D = dados[b][i];
      if (caza) {
        for (let t = -11.9 + 0.8 * D.c, r = 0; t < -9.8 && r < 2; t += 0.75 + 0.3 * az(), r++) { const j = Math.floor(az() * otro), f = (az() < 0.5 ? -1 : 1) * (20 + 14 * az()); for (let q = 0; q < 2 + Math.floor(2 * az()); q++) tira(b, i, t + 0.11 * q, j, f, 430, 1.7); }
        for (let t = -4.6 + 1.6 * D.c; t < final(b, i) - 2; t += 1.3 + 1.7 * az()) { const f = (az() < 0.5 ? -1 : 1) * (15 + 9 * az()); for (let q = 0; q < 2; q++) tira(b, i, t + 0.12 * q, (i % P) % otro, f, 330, 1.5); }
      } else for (let t = -14.6 + 1.4 * D.c; t < -4.2; t += 1.9 + 0.9 * az()) { const j = Math.floor(az() * otro); for (let q = 0; q < 3; q++) { const [x, y, c] = tira(b, i, t + 0.16 * q, j, (b ? -1 : 1) * (7 + 8 * az()), 210, 2.6, (b ? -1 : 1) * (40 - 38 * q)); chispas.push({ b, x, y, t: c }); } }
    } });
    return { ...o, g, estilo, E, pos, extra, balas, chispas, final, caza, fin: FIN[nave], M };
  }
  /* Lo que se ve en el instante u. pos y extra: las de una nave, ya mezcladas por escena.js con las de otro plan si el escudo ha cambiado a mitad. mira: hacia dónde miran cuando apenas se mueven, con su peso.
     Devuelve [x, y, tamaño, giro] */
  function nave(pos, extra, u, mira, peso) {
    const H = 0.09, v = t => { const a = pos(t - H), b = pos(t + H), e = (a[2] + b[2]) / 2, k = mira(t); return [(b[0] - a[0]) / (2 * H) / e + k, (b[1] - a[1]) / (2 * H) / e, LEJOS * (b[2] - a[2]) / (2 * H) / e / e]; };
    const [x, y, z] = v(u), a = v(u - 0.15), b = v(u + 0.15), r = Math.atan2(z, x), d = Math.atan2(b[2], b[0]) - Math.atan2(a[2], a[0]), viva = Math.min(1, Math.hypot(x, z) / 60), p = pos(u);
    return [...p, { rumbo: r, ladeo: peso * viva * Math.max(-1.25, Math.min(1.25, 1.5 * Math.atan2(Math.sin(d), Math.cos(d)))), tonel: extra(u), morro: Math.atan2(-y, Math.hypot(x, z)) }];
  }
  // Ninguna nave gira más deprisa de lo que puede: lleva el giro g hacia el que toca desde el que tenía en la imagen anterior (antes), en dt segundos. Si da la vuelta, pasa de frente o de espaldas
  function girar(g, antes, dt) {
    const r = { ...g }; if (antes && dt < 0.5) [["rumbo", 6.5], ["morro", 5], ["ladeo", 6]].forEach(([k, v]) => { const d = k === "rumbo" ? Math.atan2(Math.sin(g[k] - antes[k]), Math.cos(g[k] - antes[k])) : g[k] - antes[k]; r[k] = antes[k] + Math.max(-v * dt, Math.min(v * dt, d * Math.min(1, 14 * dt + 0.1))); }); return r;
  }
  const balasEn = (D, u) => D.balas.filter(b => u > b.t0 && u < b.t0 + b.T + 0.5).map(b => { const d = (u - b.t0) * b.v, a = Math.max(0, d - b.L), corta = D.caza ? 1e9 : b.T * b.v, k = z => [b.de[0] + b.d[0] * Math.min(z, corta), b.de[1] + b.d[1] * Math.min(z, corta)]; return { l: [k(a), k(d)], w: b.w * 0.62, o: a >= corta ? 0 : 1 - lim((u - b.t0 - b.T) / 0.45), de: b.de, boca: 1 - lim((u - b.t0) / 0.13), b: b.b }; }).filter(b => b.o > 0.02);
  window.Duelo = { crear, nave, girar, balasEn, onda, fino, lim, entre, FIN, ESTILOS };
})();
