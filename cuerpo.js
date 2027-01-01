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
    return { cuerpo: pieza(cuerpo, 1), der: pieza(ala(1)), izq: pieza(ala(-1)), cola: pieza(cola), cabina: pieza(cabina), motor: [-20, 2.5] };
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
  const NAVES = { caza: caza(), explorador: explorador() };

  const ALTURA = 0.2, LEJOS = 190, cp = Math.cos(ALTURA), sp = Math.sin(ALTURA);   // desde cuánto más arriba se mira, en radianes, y perspectiva
  const trazo = p => "M" + p.map(v => v[0].toFixed(2) + " " + v[1].toFixed(2)).join("L") + "Z";
  // Contorno que envuelve una nube de puntos
  function envuelve(P) {
    const l = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), h = [];
    for (const s of [l, l.slice().reverse()]) { const k = h.length; for (const p of s) { while (h.length > k + 1) { const a = h[h.length - 2], b = h[h.length - 1]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) h.pop(); else break; } h.push(p); } h.pop(); }
    return trazo(h);
  }
  /* Dibujo de una nave. En radianes: rumbo (0, a la derecha; π/2, hacia quien mira; π, a la izquierda), ladeo (positivo, baja el ala de quien mira cuando va a la derecha) y morro (positivo, arriba).
     T: los tonos de Escena.tonos. fuego: fuerza de los motores, de 0 a 1; empuje: largo de la llama */
  function hacer(k, T, rumbo, ladeo, morro, fuego, empuje) {
    const N = NAVES[k], E = N.e || 1, { mezcla, casco: c, sol } = T, cr = Math.cos(rumbo), sr = Math.sin(rumbo), cl = Math.cos(ladeo), sl = Math.sin(ladeo), cm = Math.cos(morro), sm = Math.sin(morro);
    const gira = ([x, y, z]) => { const a = y * cl + z * sl, b = z * cl - y * sl, X = x * cm + a * sm; return [X * cr - b * sr, a * cm - x * sm, X * sr + b * cr]; };
    const ve = v => { const [x, y, z] = gira(v), e = LEJOS / (LEJOS - z * cp + y * sp); return [x * e * E, (y * cp + z * sp - 0.6) * e * E]; };
    const ojo = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => { const [, y, z] = gira(v); return z * cp - y * sp; }), lejos = ojo.map(v => v * LEJOS);   // dónde queda quien mira, en los ejes de la nave
    const som = q => mezcla(c, "#08040f", Math.min(1, q)), FIJO = { junta: T.junta, tobera: som(0.72) }, BRILLO = { ala: 0.18, raiz: 0.47, canto: 0.5, casco: 0.42, plato: 0.62 };
    // Cada cara se aclara cuanto más mira al cielo, y un poco si mira a la derecha: así se distinguen los dos costados
    const color = f => {
      if (FIJO[f.t]) return FIJO[f.t]; const n = gira(f.n).map(v => Math.round(v * 8) / 8), alto = -n[1], lado = n[0] * T.lado;
      if (f.t === "cristal") { const q = 0.16 * (alto - 0.55) + lado * 0.9; return q > 0 ? `color-mix(in srgb,#dff3ff ${Math.round(q * 100)}%,${T.cristal})` : `color-mix(in srgb,#08040f ${Math.round(Math.max(0, -lado - alto * 0.1) * 100)}%,${T.cristal})`; }
      if (f.t === "luz") return mezcla(c, sol, 0.3 + lado); if (f.t === "cola") return som(0.18 - lado);
      const b = alto > 0 ? mezcla(c, sol, BRILLO[f.t] * alto) : mezcla(c, T.panza, Math.min(1, -alto * 1.35)); return lado > 0 ? mezcla(b, sol, lado) : mezcla(b, "#08040f", -lado * 1.5);
    };
    // Las caras de una pieza que quedan a la vista no se tapan entre sí: las del mismo color van en un solo trazo, que cuesta mucho menos de pintar
    const pinta = p => { const u = new Map(); N[p].filter(f => pun(f.n, res(lejos, f.m)) > 0).forEach(f => { const q = color(f); u.set(q, (u.get(q) || "") + trazo(f.p.map(ve))); }); const v = [...u].map(([q, d]) => [d, q]); return (T.filo && p !== "cabina" ? `<path d="${v.map(x => x[0]).join("")}" fill="none" stroke="${T.borde}" stroke-width="${T.grueso}" stroke-opacity="${T.filo}" stroke-linejoin="round"/>` : "") + v.map(([d, q]) => `<path d="${d}" ${q[0] === "#" ? `fill="${q}" stroke="${q}"` : `style="fill:${q};stroke:${q}"`} stroke-width=".18" stroke-linejoin="round"/>`).join(""); };
    // Llama: lo que envuelve el círculo del motor y la punta. De frente se acorta y de espaldas es un disco
    const [mx, r] = N.motor, cono = (r, L) => envuelve(Array.from({ length: 14 }, (_, i) => ve([mx - 0.1, r * Math.cos(i * 0.4488), r * Math.sin(i * 0.4488)])).concat([ve([mx - L, 0, 0])]).map(p => local(p)));
    // El temblor de la llama la encoge a lo largo: se dibuja desde la boca del motor (o) y en su dirección (da)
    const o = ve([mx, 0, 0]), po = ve([mx - 20, 0, 0]), da = Math.atan2(po[1] - o[1], po[0] - o[0]), ca = Math.cos(da), sa = Math.sin(da), local = ([x, y]) => [(x - o[0]) * ca + (y - o[1]) * sa, (y - o[1]) * ca - (x - o[0]) * sa], enBoca = `transform="translate(${o[0].toFixed(2)} ${o[1].toFixed(2)}) rotate(${(da * 180 / Math.PI).toFixed(1)})"`;
    const llama = fuego > 0.02 ? `<g ${enBoca} opacity="${(T.llama * fuego).toFixed(2)}"><g class="llamea"><path d="${cono(r, 19 * empuje)}" style="fill:${T.luz}"/><path d="${cono(r * 0.52, 11.5 * empuje)}" style="fill:color-mix(in srgb,${T.brillo} 50%,#fff)"/></g></g>` : "", boca = `<path ${enBoca} d="${cono(r * 0.96, 1.6)}" style="fill:${T.brillo}"/>`;
    /* De atrás adelante. Las piezas están separadas por planos, así que basta con saber a qué lado de cada uno está quien mira: las alas y el cuerpo, por el costado; lo del lomo, por encima de todo ello;
       y en el lomo, la cola, la antena y la cabina, por planos inclinados que pasan entre ellas */
    const delante = (a, b, c) => a * lejos[0] + b * lejos[1] > c, [lejana, cercana] = ojo[2] > 0 ? ["izq", "der"] : ["der", "izq"], bajo = [lejana, "cuerpo", cercana].map(pinta).join("");
    let lomo;
    if (N.plato) {
      const haz = N.senal.map(ve), abierto = pun(N.eje, res(lejos, N.plato)) > 0, senal = `<path d="M${haz.map(v => v[0].toFixed(2) + " " + v[1].toFixed(2)).join("L")}" fill="none" style="stroke:${T.luz}" stroke-width="1.35" stroke-linecap="round" opacity="${T.senal}"/>`;
      const plato = abierto ? pinta("dentro") + senal + pinta("fuera") : senal + pinta("fuera"), antena = pun(N.eje, res(lejos, N.plato)) > -3.5 ? pinta("mastil") + plato : plato + pinta("mastil");
      const resto = delante(1, 0.6, -5.7) ? antena + pinta("cabina") : pinta("cabina") + antena; lomo = delante(9.2, -7, -35) ? pinta("cola") + resto : resto + pinta("cola");
    } else lomo = (ojo[0] > 0 ? ["cola", "cabina"] : ["cabina", "cola"]).map(pinta).join("");
    return (ojo[0] > 0 ? llama + boca : "") + (ojo[1] < 0 ? bajo + lomo : lomo + bajo) + (ojo[0] > 0 ? "" : boca + llama);
  }
  /* Las posturas se redondean (3° de rumbo y ladeo, 6° de morro) y las naves que coinciden comparten el dibujo. Devuelve [clave, dibujo, grados]: si la clave no cambia, no hay nada que repintar;
     grados: lo que falta de morro, que se consigue girando el dibujo ya hecho, casi gratis */
  const hechos = new Map(), PASO = [60, 60, 30].map(n => Math.PI / n);
  function dibuja(k, T, { rumbo = 0, ladeo = 0, morro = 0, fuego = 1, empuje = 1 }) {
    const a = [rumbo, ladeo, morro].map((v, i) => Math.round(v / PASO[i])), f = [Math.round(fuego * 5) / 5, Math.round(empuje * 3) / 3], id = [k, T.casco, T.luz, T.cristal, T.filo, T.sol, ...a, ...f].join();
    let d = hechos.get(id); if (!d) { if (hechos.size > 500) hechos.clear(); hechos.set(id, d = hacer(k, T, ...a.map((v, i) => v * PASO[i]), ...f)); }
    return [id, d, (a[2] * PASO[2] - morro) * Math.cos(rumbo) * 180 / Math.PI];
  }
  window.Cuerpo = { dibuja, tiene: k => k in NAVES };
})();
