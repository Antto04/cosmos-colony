/* Naves con volumen, para cuando maniobran: un cuerpo hecho de caras planas, pintado con los mismos tonos que las siluetas de escena.js.
   De lado coincide con la silueta; al girar enseña el morro, las alas y los motores. En vuelo recto se usa la silueta, que cuesta menos.
   Ejes de la nave: x, hacia el morro; y, hacia abajo; z, hacia quien mira cuando vuela a la derecha */
(() => {
  "use strict";
  const res = (a, b) => a.map((v, i) => v - b[i]), cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], pun = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], medio = p => [0, 1, 2].map(i => p.reduce((s, q) => s + q[i], 0) / p.length);
  // Una cara: tono, vértices y, si hace falta, hacia dónde mira (o)
  const cara = (t, ...p) => ({ t, p }), hacia = (o, f) => Object.assign(f, { o });
  // Pone la normal de cada cara (n) hacia fuera y su centro (m). eje: las caras rodean el eje x; si no, el centro de la pieza
  function pieza(l, eje) {
    const c = medio(l.flatMap(f => f.p));
    l.forEach(f => {
      const m = medio(f.p), s = [0, 0, 0]; f.p.forEach((p, i) => cruz(p, f.p[(i + 1) % f.p.length]).forEach((v, j) => { s[j] += v; }));
      const L = Math.hypot(...s) || 1, n = s.map(v => v / L); f.n = pun(n, f.o || res(m, eje ? [m[0], 0.2, 0] : c)) < 0 ? n.map(v => -v) : n; f.m = m;
    }); return l;
  }
  // Fuselaje por rebanadas [x, techo, hombro, costado, panza, medio ancho]: ocho caras entre cada dos. juntas: las que son líneas del casco
  const corte = ([x, t, h, c, p, w]) => [[x, t, w * 0.42], [x, h, w], [x, c, w], [x, p, w * 0.5], [x, p, -w * 0.5], [x, c, -w], [x, h, -w], [x, t, -w * 0.42]];
  const fuselaje = (R, juntas) => R.slice(1).flatMap((r, i) => { const a = corte(R[i]), b = corte(r); return a.map((p, j) => cara(juntas.includes(i) ? "junta" : "casco", p, a[(j + 1) % 8], b[(j + 1) % 8], b[j])); }).concat(hacia([-1, 0, 0], cara("tobera", ...corte(R[0]))));

  function caza() {
    const cuerpo = fuselaje([[-20, -3.4, -1.9, 1.7, 3.3, 3.7], [-16.6, -4.4, -2.3, 1.8, 3.5, 4.5], [-7.9, -4.8, -2.8, 2.2, 4, 4.9], [-7.2, -4.8, -2.8, 2.2, 4, 4.9], [-1, -4.9, -2.6, 2.2, 4.1, 4.6], [4, -4.2, -2.2, 2.1, 4.2, 4], [11, -2.9, -1.4, 1.9, 4.2, 2.8], [14.1, -1.9, -0.8, 1.8, 3.9, 2.1], [14.8, -1.7, -0.6, 1.8, 3.7, 1.95], [23, 1.35, 1.4, 1.5, 1.55, 0.12]], [0, 2, 7]);
    const ala = s => {
      const z = s * 4.75, zd = s * 3.2, Z = s * 17.5, P = [[6.5, 1.1, zd], [-7.6, 1.3, z], [-9.5, 1.3, z], [-18, 6.9, Z], [-15.9, 6.9, Z], [-12, 6.9, Z]], b = P.map(([x, y, w]) => [x, y + 0.7, w]), r = [[4.6, 1.72, zd + s * 1.5], [-8.55, 1.82, z + s * 1.4]], alto = [0, -1, 0];
      return [hacia(alto, cara("ala", r[0], r[1], P[4], P[5])), hacia(alto, cara("raiz", P[0], P[1], r[1], r[0])), hacia(alto, cara("junta", P[1], P[2], P[3], P[4])), hacia([0, 1, 0], cara("casco", b[0], b[2], b[3], b[5])), hacia([1, 0, 0], cara("canto", P[0], P[5], b[5], b[0])), hacia([-1, 0, 0], cara("junta", P[2], P[3], b[3], b[2])), hacia([0, 0, s], cara("canto", P[3], P[5], b[5], b[3]))];
    };
    const g = 0.55, C = [[-8, -4.7], [-11.2, -4.6], [-17, -4.3], [-19, -13.9], [-16.7, -13.9], [-15, -13.9]];
    const cola = [g, -g].flatMap(z => [cara("luz", ...[0, 1, 4, 5].map(i => [...C[i], i && i < 5 ? z : z * 0.3])), cara("cola", ...[1, 2, 3, 4].map(i => [...C[i], z]))]).concat([["canto", 0, 5], ["canto", 5, 3], ["junta", 2, 3]].map(([t, i, j]) => cara(t, [...C[i], -g], [...C[i], g], [...C[j], g], [...C[j], -g])));
    const [p, q] = [1, -1].map(s => [[1.8, -3.9, s * 2.7], [6.8, -3.2, s * 2.3], [1.6, -6.9, s], [5.4, -6.5, s]]), a = [-1, -5.2, 0], b = [11, -3, 0];
    const cabina = [p, q].flatMap(([c, d, e, f]) => [[c, d, f, e], [a, c, e], [d, b, f]]).concat([[p[2], p[3], q[3], q[2]], [a, p[2], q[2]], [b, p[3], q[3]]]).map(v => cara("cristal", ...v));
    return { cuerpo: pieza(cuerpo, 1), der: pieza(ala(1)), izq: pieza(ala(-1)), cola: pieza(cola), cabina: pieza(cabina), motores: [[-20, 0, 0, 2.5]] };
  }
  /* Explorador: el caza, un poco más pequeño (e), con una antena en el lomo. El plato es un cuenco hueco: por dentro y por fuera son piezas distintas.
     señal: por dónde sale, del foco hacia el cielo */
  function explorador() {
    const C = [-5.2, -14, 0], u = [0.97, -0.243, 0], n = [-0.243, -0.97, 0], dentro = [], fuera = [], foco = [-6.4, -18.9, 0];   // centro del borde, dirección de proa del plato y hacia dónde mira
    const aro = (r, h) => Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return [0, 1, 2].map(j => C[j] + u[j] * r * Math.cos(a) - n[j] * h + (j === 2 ? r * Math.sin(a) : 0)); }), A = [aro(6.6, 0), aro(4.5, 2.4), aro(0.05, 3.7)];
    A.slice(1).forEach((b, k) => b.forEach((p, i) => { const j = (i + 1) % 12, l = [A[k][i], A[k][j], b[j], p], o = res(foco, medio(l)); dentro.push(hacia(o, cara("plato", ...l))); fuera.push(hacia(o.map(v => -v), cara("casco", ...l))); }));
    const [a, b, z] = [-6.8, -5, 0.9], V = (x, y, w) => [x, y, w], lado = s => cara("casco", V(a, -4.4, s), V(b, -4.4, s), V(b, -10.6, s), V(a, -10.6, s)), canto = (x, t) => cara(t, V(x, -4.4, z), V(x, -4.4, -z), V(x, -10.6, -z), V(x, -10.6, z));
    return { ...caza(), e: 0.9, mastil: pieza([lado(z), lado(-z), canto(a, "cola"), canto(b, "junta")]), dentro: pieza(dentro), fuera: pieza(fuera), plato: C, eje: n, senal: [[-5.4, -14.2, 0], [-6.6, -18.2, 0]] };
  }
  /* Piezas de cajas. Una nave grande es un árbol: { eje, l: [[desde, hasta, pieza o árbol]...] } con tramos separados a lo largo de un eje; para pintarla basta con ordenar cada lista por lo lejos que queda de quien mira.
     Lo que va pintado sobre una cara (nervios, ventanas, faros) se pone detrás de ella en la lista */
  const arriba = [0, -1, 0], abajo = [0, 1, 0], proa = [1, 0, 0], popa = [-1, 0, 0], lados = [1, -1];
  const plano = (t, x, X, y, Y, s, w, W = w) => hacia([0, 0, s], cara(t, [x, y, s * w], [X, y, s * W], [X, Y, s * W], [x, Y, s * w]));                              // en un costado
  const frente = (t, x, y, Y, z, Z, o) => hacia(o, cara(t, [x, y, z], [x, y, Z], [x, Y, Z], [x, Y, z])), techo = (t, x, X, y, z, o) => hacia(o, cara(t, [x, y, -z], [X, y, -z], [X, y, z], [x, y, z]));   // en un extremo; arriba o abajo
  // Caja centrada en z = c, de medio ancho z. t: tono; a, el de arriba; d, el de proa; b, el de popa
  const caja = (x, X, y, Y, z, t, { c = 0, a = t, d = t, b = t } = {}) => pieza([techo(a, x, X, y, z, arriba), techo(t, x, X, Y, z, abajo), frente(d, X, y, Y, -z, z, proa), frente(b, x, y, Y, -z, z, popa), ...lados.map(s => plano(t, x, X, y, Y, s, z))].map(f => Object.assign(f, { p: f.p.map(([x, y, Z]) => [x, y, Z + c]) })));
  const cuatro = (M, x, h, w) => ({ eje: 1, l: [0, 2].map(i => [M[i][1] - h, M[i][1] + h, { eje: 2, l: [0, 1].map(j => { const [X, y, z] = M[i + j]; return [z - w, z + w, caja(X, x, y - h, y + h, w, "junta", { c: z, b: "tobera" })]; }) }]) });   // motores cuadrados
  /* Carguero: un autobús volador. Todo son cajas en fila, tan anchas como altas: cuatro motores, cuatro contenedores con sus enganches y la cabina, de morro casi plano */
  function carguero() {
    const W = 12.5, contenedor = x => [techo("tapa", x, x + 18, -14, W, arriba), techo("casco", x, x + 18, 13, W, abajo), ...[4.5, 8.55, 12.6].map(d => techo("nervio", x + d, x + d + 0.9, -14, W, arriba)),
      ...lados.flatMap(s => [["banda", -14, -10.8], ["casco", -10.8, 7.6], ["faldon", 7.6, 13]].map(([t, y, Y]) => plano(t, x, x + 18, y, Y, s, W)).concat([4.5, 8.55, 12.6].map(d => plano("junta", x + d, x + d + 0.9, -10.8, 7.6, s, W)))),
      ...[[x + 18, proa], [x, popa]].flatMap(([X, o]) => [["banda", -14, -10.8], ["casco", -10.8, 7.6], ["faldon", 7.6, 13]].map(([t, y, Y]) => frente(t, X, y, Y, -W, W, o)).concat([-6.6, -0.45, 5.7].map(z => frente("junta", X, -10.8, 7.6, z, z + 0.9, o))))];
    // Cabina: cortes [x, techo, suelo, medio ancho]
    const K = [[27, -9, 10, 10.4], [37, -9, 10, 10.4], [43, -7.3, 10, 10.2], [47.5, -3.2, 9.4, 9.8], [50.6, 1.2, 5.7, 9.3], [52, 4, 4, 9]], en = x => { const i = Math.max(1, K.findIndex(k => k[0] >= x)), a = K[i - 1], b = K[i], q = (x - a[0]) / (b[0] - a[0]); return a.map((v, j) => v + (b[j] - v) * q); };
    const costado = (t, x, X, y, Y, Z, V, s) => hacia([0, 0, s], cara(t, [x, y, s * en(x)[3]], [X, Y, s * en(X)[3]], [X, V, s * en(X)[3]], [x, Z, s * en(x)[3]])), cubre = (t, x, X, j, m, o) => { const a = en(x), b = en(X); return hacia(o, cara(t, [x, a[j], a[3] - m], [X, b[j], b[3] - m], [X, b[j], m - b[3]], [x, a[j], m - a[3]])); };
    const cabina = [frente("junta", 27, -9, 10, -10.4, 10.4, popa)];
    K.slice(1).forEach((b, i) => { const a = K[i], tope = (v, k) => Math.min(k[2], Math.max(k[1], v)); cabina.push(cubre(i ? "casco" : "tapa", a[0], b[0], 1, 0, i ? [0.7, -0.7, 0] : arriba), cubre("casco", a[0], b[0], 2, 0, i > 2 ? [0.6, 0.8, 0] : abajo)); lados.forEach(s => [["banda", -20, -6], ["casco", -6, 5.5], ["faldon", 5.5, 20]].forEach(([t, y, Y]) => { const l = [tope(y, a), tope(y, b), tope(Y, a), tope(Y, b)]; if (l[2] - l[0] + l[3] - l[1] > 0.1) cabina.push(costado(t, a[0], b[0], l[0], l[1], l[2], l[3], s)); })); });
    lados.forEach(s => cabina.push(costado("cristal", 36.5, 43, -6.6, -5.1, -4, -0.9, s), costado("cristal", 36.9, 43, -4, -4, -1.7, -0.9, s), costado("cristal", 43, 47.5, -5.1, -2.2, -0.9, -0.4, s), costado("cristal", 47.5, 49.6, -2.2, -0.2, -0.4, -0.1, s)));
    cabina.push(cubre("cristal", 43.4, 47.5, 1, 1.5, [0.7, -0.7, 0]), cubre("cristal", 47.5, 50.2, 1, 1.5, [0.7, -0.7, 0]));
    lados.forEach(s => cabina.push(hacia([0.8, 0.6, 0], cara("faro", [51.2, 5, s * 7.8], [51.2, 5, s * 4.6], [49.4, 7.2, s * 4.6], [49.4, 7.2, s * 7.8]))));
    const motores = [-6, 7].flatMap(y => [6.3, -6.3].map(z => [-57, y, z, 3]));
    return { e: 0.874, ancha: 1, lejos: 430, fino: 2, motores, arbol: { eje: 0, l: [[-57, -53, cuatro(motores, -53, 4, 4.6)], ...[-53, -33, -13, 7].flatMap(x => [[x, x + 18, pieza(contenedor(x))], [x + 18, x + 20, caja(x + 18, x + 20, -4, 5, 6, "junta")]]), [27, 52, { eje: 1, l: [[-17, -9, caja(29, 31, -17, -9, 1, "casco")], [-9, 10, pieza(cabina)]] }]] } };
  }
  /* Acorazado: un barco de guerra. Casco largo de proa afilada y quilla estrecha, con la popa más alta; encima, el puente escalonado con sus mástiles y dos torretas de doble cañón; debajo, otra torreta */
  function acorazado() {
    // Cortes del casco: [x, cubierta, hombro, costado, quilla, medio ancho]
    const corte = ([x, t, h, c, q, w]) => [[x, t, w * 0.84], [x, h, w], [x, c, w], [x, q, w * 0.42], [x, q, -w * 0.42], [x, c, -w], [x, h, -w], [x, t, -w * 0.84]], TONO = ["banda", "casco", "faldon", "faldon", "faldon", "casco", "banda", "cubierta"];
    const tramo = R => R.slice(1).flatMap((r, i) => { const a = corte(R[i]), b = corte(r), m = (R[i][1] + R[i][4] + r[1] + r[4]) / 4; return a.map((p, j) => { const k = (j + 1) % 8, f = cara(TONO[j], p, a[k], b[k], b[j]), c = medio(f.p); return hacia([0, c[1] - m, c[2]], f); }); });
    const P = [[-94, -15, -11, 12, 17, 12.5], [-79, -15, -11, 12, 17.3, 14.5], [-72, -7, -2.6, 12.9, 19.7, 15.5]], C = [P[2], [-66, -7, -2.6, 13.5, 21, 16], [44, -7, -2.6, 13.2, 21, 16], [74, -7, -2.3, 8.8, 13.2, 10.5], [91, 0, 1.9, 6, 8.7, 4.8], [104, 4.9, 5, 5.1, 5.2, 0.3]];
    const fila = (x, X, y, w, alto = 1.8) => lados.flatMap(s => Array.from({ length: Math.round((X - x + 5) / 8) }, (_, i) => plano("ventana", x + i * 8, x + i * 8 + 3, y - alto / 2, y + alto / 2, s, w)));
    const casco = pieza([...tramo(C), ...lados.flatMap(s => [-40, -5, 30].map(x => plano("junta", x, x + 0.9, -2.6, 13.3, s, 16))), ...fila(-60, 40, 2, 16), ...fila(-60, 24, 9, 16)]), popaAlta = pieza([...tramo(P), hacia(popa, cara("cola", ...corte(P[0])))]);
    // Un piso del puente: techo claro, franja, costado con el frente oscuro y ventanas; por delante, el mirador
    const piso = (x, X, y, Y, z, f, d, v) => pieza([techo("cubierta", x, X, y, z, arriba), ...lados.flatMap(s => [plano("casco", x, X, y, Y, s, z), plano("banda", x, X, y, y + f, s, z), plano("junta", X - d, X, y + f, Y, s, z)]), frente("cola", X, y, Y, -z, z, proa), frente("banda", X, y, y + f, -z, z, proa), frente("cola", x, y, Y, -z, z, popa), frente("banda", x, y, y + f, -z, z, popa), ...v, frente("cristal", X, y + f + 1, y + f + 3.2, 1.2 - z, z - 1.2, proa)]);
    // Torreta: cuerpo achaflanado y dos cañones
    const torreta = (x, X, y, Y, z, a, L, c, C) => {
      const q = [[x, z], [X, z], [X, -z], [x, -z]], n = [[0, 0, 1], proa, [0, 0, -1], popa], m = y + a, v = (k, i, h) => [q[i][0] + (i === 0 || i === 3 ? k : -k), h, q[i][1] * (1 - k / z * 0.8)], body = [hacia(arriba, cara("cubierta", ...[0, 1, 2, 3].map(i => v(a, i, y))))];
      n.forEach((o, i) => { const j = (i + 1) % 4; body.push(hacia(o, cara("casco", v(0, i, m), v(0, j, m), v(0, j, Y), v(0, i, Y))), hacia([o[0], -1, o[2]], cara("banda", v(a, i, y), v(a, j, y), v(0, j, m), v(0, i, m)))); });
      lados.forEach(s => body.push(plano("junta", X - z * 0.8, X, m + 0.6, Y, s, z))); return { eje: 0, l: [[x, X, pieza(body)], [X, L, { eje: 2, l: [-1, 1].map(s => [s * z * 0.42 - 1.1, s * z * 0.42 + 1.1, caja(X, L, c, C, 1.1, "casco", { c: s * z * 0.42, a: "banda", d: "junta" })]) }]] };
    };
    const puente = { eje: 1, l: [[-52, -30, { eje: 0, l: [[-44, -32, { eje: 1, l: [[-52, -37, caja(-39, -37, -52, -37, 1, "casco")], [-37, -30, piso(-44, -32, -37, -30, 4.6, 2, 3.5, [])]] }], [-32, -30.5, caja(-32, -30.5, -44, -30, 0.8, "casco")]] }], [-30, -18, piso(-50, -24, -30, -18, 7.2, 2.6, 4, fila(-42, -30, -26, 7.2))], [-18, -7, piso(-58, -12, -18, -7, 10.5, 2.6, 6, fila(-52, -22, -13, 10.5))]] };
    const abajoT = { eje: 0, l: [[-20, -3, pieza([[-20, -3, 20.9, 25, 6], [-17, -5, 25, 28, 4]].flatMap(([x, X, y, Y, z], i) => [...lados.map(s => plano("faldon", x, X, y, Y, s, z)), frente("faldon", X, y, Y, -z, z, proa), frente("faldon", x, y, Y, -z, z, popa), techo("faldon", x, X, Y, z, abajo)]))], [-3, 12, caja(-3, 12, 24, 26, 1.1, "faldon")]] };
    const motores = [-7.5, 8.5].flatMap(y => [6.2, -6.2].map(z => [-100, y, z, 3.5]));
    return { e: 0.735, ancha: 1, lejos: 760, fino: 3, motores, arbol: { eje: 0, l: [[-100, -94, cuatro(motores, -94, 4.5, 4.9)], [-94, -72, popaAlta], [-72, 104, { eje: 1, l: [[-52, -7, { eje: 0, l: [[-58, -12, puente], [-4, 34, torreta(-4, 14, -17, -7, 7.5, 3, 34, -14.5, -12)], [40, 70, torreta(40, 54, -14, -7, 6, 2.6, 70, -12, -10)]] }], [-7, 20.9, casco], [20.9, 28, abajoT]] }]] } };
  }
  const NAVES = { caza: caza(), explorador: explorador(), carguero: carguero(), acorazado: acorazado() };

  const ALTURA = 0.2;   // desde cuánto más arriba se mira, en radianes, y perspectiva
  const trazo = p => "M" + p.map(v => v[0].toFixed(2) + " " + v[1].toFixed(2)).join("L") + "Z";
  // Contorno que envuelve una nube de puntos
  function envuelve(P) {
    const l = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), h = [];
    for (const s of [l, l.slice().reverse()]) { const k = h.length; for (const p of s) { while (h.length > k + 1) { const a = h[h.length - 2], b = h[h.length - 1]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) h.pop(); else break; } h.push(p); } h.pop(); }
    return trazo(h);
  }
  /* Dibujo de una nave. En radianes: rumbo (0, a la derecha; π/2, hacia quien mira; π, a la izquierda), ladeo (positivo, baja el ala de quien mira cuando va a la derecha) y morro (positivo, arriba).
     T: los tonos de Escena.tonos. fuego: fuerza de los motores, de 0 a 1; empuje: largo de la llama */
  // ancha: de lado se mira a su altura y no desde arriba, porque se le vería el techo y no coincidiría con la silueta
  function hacer(k, T, rumbo, ladeo, morro, fuego, empuje) {
    const N = NAVES[k], E = N.e || 1, LEJOS = N.lejos || 190, mira = N.ancha ? ALTURA * Math.min(1, Math.abs(Math.sin(rumbo)) / 0.45) : ALTURA, cp = Math.cos(mira), sp = Math.sin(mira), { mezcla, casco: c, sol } = T, cr = Math.cos(rumbo), sr = Math.sin(rumbo), cl = Math.cos(ladeo), sl = Math.sin(ladeo), cm = Math.cos(morro), sm = Math.sin(morro);
    const gira = ([x, y, z]) => { const a = y * cl + z * sl, b = z * cl - y * sl, X = x * cm + a * sm; return [X * cr - b * sr, a * cm - x * sm, X * sr + b * cr]; };
    const ve = v => { const [x, y, z] = gira(v), e = LEJOS / (LEJOS - z * cp + y * sp); return [x * e * E, (y * cp + z * sp - 0.6) * e * E]; };
    const ojo = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => { const [, y, z] = gira(v); return z * cp - y * sp; }), lejos = ojo.map(v => v * LEJOS);   // dónde queda quien mira, en los ejes de la nave
    const som = q => mezcla(c, "#08040f", Math.min(1, q)), FIJO = { junta: T.junta, tobera: som(0.72), faldon: T.panza, faro: T.brillo, ventana: `color-mix(in srgb,${T.vent || "var(--nven,#ffdc82)"} ${Math.round(T.senal * 100)}%,${c})` }, BRILLO = { ala: 0.18, raiz: 0.47, canto: 0.5, casco: 0.42, plato: 0.62, tapa: 0.52, nervio: 0.3, cubierta: 0.5 };
    // Cada cara se aclara cuanto más mira al cielo, y un poco si mira a la derecha: así se distinguen los dos costados
    const color = f => {
      if (FIJO[f.t]) return FIJO[f.t]; const n = gira(f.n).map(v => Math.round(v * 8) / 8), alto = -n[1], lado = n[0] * T.lado;
      if (f.t === "cristal") { const q = 0.16 * (alto - 0.55) + lado * 0.9; return q > 0 ? `color-mix(in srgb,#dff3ff ${Math.round(q * 100)}%,${T.cristal})` : `color-mix(in srgb,#08040f ${Math.round(Math.max(0, -lado - alto * 0.1) * 100)}%,${T.cristal})`; }
      if (f.t === "luz") return mezcla(c, sol, 0.3 + lado); if (f.t === "banda") return mezcla(c, sol, 0.42 + lado); if (f.t === "cola") return som(0.18 - lado);
      const b = alto > 0 ? mezcla(c, sol, BRILLO[f.t] * alto) : mezcla(c, T.panza, Math.min(1, -alto * 1.35)); return lado > 0 ? mezcla(b, sol, lado) : mezcla(b, "#08040f", -lado * 1.5);
    };
    // Las caras de una pieza que quedan a la vista no se tapan entre sí: las del mismo color van en un solo trazo, que cuesta mucho menos de pintar
    const pinta = p => typeof p === "string" ? caras(N[p], p) : caras(p), caras = (l, p) => { const u = new Map(); l.filter(f => pun(f.n, res(lejos, f.m)) > 0).forEach(f => { const q = color(f); u.set(q, (u.get(q) || "") + trazo(f.p.map(ve))); }); const v = [...u].map(([q, d]) => [d, q]); return (T.filo && p !== "cabina" ? `<path d="${v.map(x => x[0]).join("")}" fill="none" stroke="${T.borde}" stroke-width="${T.grueso}" stroke-opacity="${T.filo}" stroke-linejoin="round"/>` : "") + v.map(([d, q]) => `<path d="${d}" ${q[0] === "#" ? `fill="${q}" stroke="${q}"` : `style="fill:${q};stroke:${q}"`} stroke-width=".18" stroke-linejoin="round"/>`).join(""); };
    // Llama: lo que envuelve el círculo del motor y la punta. De frente se acorta y de espaldas es un disco
    // El temblor la encoge a lo largo: cada una se dibuja desde la boca de su motor (o) y en su dirección (da)
    const llamas = N.motores.map(([mx, my, mz, r]) => {
      const o = ve([mx, my, mz]), po = ve([mx - 20, my, mz]), da = Math.atan2(po[1] - o[1], po[0] - o[0]), ca = Math.cos(da), sa = Math.sin(da), local = ([x, y]) => [(x - o[0]) * ca + (y - o[1]) * sa, (y - o[1]) * ca - (x - o[0]) * sa], en = `transform="translate(${o[0].toFixed(2)} ${o[1].toFixed(2)}) rotate(${(da * 180 / Math.PI).toFixed(1)})"`;
      const cono = (r, L) => envuelve(Array.from({ length: 14 }, (_, i) => ve([mx - 0.1, my + r * Math.cos(i * 0.4488), mz + r * Math.sin(i * 0.4488)])).concat([ve([mx - L, my, mz])]).map(local));
      return [`<g ${en}><g class="llamea"><path d="${cono(r, 7.6 * r * empuje)}" style="fill:${T.luz}"/><path d="${cono(r * 0.52, 4.6 * r * empuje)}" style="fill:color-mix(in srgb,${T.brillo} 50%,#fff)"/></g></g>`, `<path ${en} d="${cono(r * 0.96, 0.64 * r)}" style="fill:${T.brillo}"/>`];
    }), boca = llamas.map(l => l[1]).join(""), llama = fuego > 0.02 ? `<g opacity="${(T.llama * fuego).toFixed(2)}">${llamas.map(l => l[0]).join("")}</g>` : "", tras = lejos[0] > N.motores[0][0];   // tras: los motores quedan detrás de la nave
    /* De atrás adelante. Las piezas están separadas por planos, así que basta con saber a qué lado de cada uno está quien mira: las alas y el cuerpo, por el costado; lo del lomo, por encima de todo ello;
       y en el lomo, la cola, la antena y la cabina, por planos inclinados que pasan entre ellas */
    if (N.arbol) {
      const lejania = ([a, b], v) => Math.max(a - v, v - b, 0), dibuja = n => n.eje === undefined ? pinta(n) : n.l.slice().sort((a, b) => lejania(b, lejos[n.eje]) - lejania(a, lejos[n.eje])).map(x => dibuja(x[2])).join(""), todo = dibuja(N.arbol);
      return tras ? llama + boca + todo : todo + boca + llama;
    }
    const delante = (a, b, c) => a * lejos[0] + b * lejos[1] > c, [lejana, cercana] = ojo[2] > 0 ? ["izq", "der"] : ["der", "izq"], bajo = [lejana, "cuerpo", cercana].map(pinta).join("");
    let lomo;
    if (N.plato) {
      const haz = N.senal.map(ve), abierto = pun(N.eje, res(lejos, N.plato)) > 0, senal = `<path d="M${haz.map(v => v[0].toFixed(2) + " " + v[1].toFixed(2)).join("L")}" fill="none" style="stroke:${T.luz}" stroke-width="1.35" stroke-linecap="round" opacity="${T.senal}"/>`;
      const plato = abierto ? pinta("dentro") + senal + pinta("fuera") : senal + pinta("fuera"), antena = pun(N.eje, res(lejos, N.plato)) > -3.5 ? pinta("mastil") + plato : plato + pinta("mastil");
      const resto = delante(1, 0.6, -5.7) ? antena + pinta("cabina") : pinta("cabina") + antena; lomo = delante(9.2, -7, -35) ? pinta("cola") + resto : resto + pinta("cola");
    } else lomo = (ojo[0] > 0 ? ["cola", "cabina"] : ["cabina", "cola"]).map(pinta).join("");
    return (tras ? llama + boca : "") + (ojo[1] < 0 ? bajo + lomo : lomo + bajo) + (tras ? "" : boca + llama);
  }
  /* Las posturas se redondean (3° de rumbo y ladeo, 6° de morro) y las naves que coinciden comparten el dibujo. Devuelve [clave, dibujo, grados]: si la clave no cambia, no hay nada que repintar;
     grados: lo que falta de morro, que se consigue girando el dibujo ya hecho, casi gratis */
  const hechos = new Map(), PASO = [60, 60, 30].map(n => Math.PI / n);
  // El dibujo ya montado, para copiarlo: cuesta mucho menos que volver a leerlo
  const moldes = new Map(); function copia(id, d) {
    let m = moldes.get(id); if (!m) { if (moldes.size > 600) moldes.clear(); m = document.createElementNS("http://www.w3.org/2000/svg", "g"); m.innerHTML = d; moldes.set(id, m); } return [...m.cloneNode(true).childNodes];
  }
  function dibuja(k, T, { rumbo = 0, ladeo = 0, morro = 0, fuego = 1, empuje = 1 }) {
    const p = PASO.map(v => v / (NAVES[k].fino || 1)), a = [rumbo, ladeo, morro].map((v, i) => Math.round(v / p[i])), f = [Math.round(fuego * 5) / 5, Math.round(empuje * 3) / 3], id = [k, T.casco, T.luz, T.cristal, T.filo, T.sol, ...a, ...f].join();
    let d = hechos.get(id); if (!d) { if (hechos.size > 2500) hechos.clear(); hechos.set(id, d = hacer(k, T, ...a.map((v, i) => v * p[i]), ...f)); }
    return [id, d, (a[2] * p[2] - morro) * Math.cos(rumbo) * 180 / Math.PI, a[2] * p[2]];   // el último: con qué morro está dibujada
  }
  window.Cuerpo = { dibuja, copia, tiene: k => k in NAVES };
})();
