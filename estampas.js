/* Estampas: las naves de las misiones se pintan en un lienzo, como en los videojuegos. Cada postura se dibuja una sola vez, se guarda en una hoja y desde ahí se copia: así el móvil no recompone la escena entera en cada imagen.
   Los dibujos son los mismos de escena.js y cuerpo.js: aquí se leen sus trazos */
(() => {
  "use strict";
  const LADO = 1024, CAJA = { caza: 31, explorador: 31, carguero: 62, acorazado: 98 }, HOJAS = { caza: 6, explorador: 3, carguero: 5, acorazado: 6 }, NUEVAS = 5;   // CAJA: medio lado de cada estampa; HOJAS: cuántas como mucho de cada tipo; NUEVAS: milisegundos por imagen para preparar estampas
  // Colores que dependen de Personalización (variables) o son mezclas: se preguntan una vez al navegador
  let sonda = null, colores = new Map(), firma = "";
  function color(c) {
    if (!c || c === "none" || c[0] === "#") return c; let v = colores.get(c); if (v) return v; if (!sonda) { sonda = document.createElement("i"); sonda.hidden = true; document.body.append(sonda); }
    sonda.style.color = ""; sonda.style.color = c; v = getComputedStyle(sonda).color; const m = v.match(/^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)/); if (m) v = `rgba(${m.slice(1, 4).map(x => Math.round(x * 255)).join()},${m[4] || 1})`; colores.set(c, v); return v;
  }
  // Lee un dibujo: [trazo, relleno, línea, grosor, opacidad, matriz, llama]. Solo lo que usan las naves: grupos, trazos y elipses
  const RE = /<(\/?)(\w+)([^>]*?)(\/?)>/g, AT = /([\w-]+)="([^"]*)"/g;
  function matriz(s, M) { const m = new DOMMatrix(M); for (const [, f, a] of (s || "").matchAll(/(\w+)\(([^)]*)\)/g)) { const v = a.split(/[ ,]+/).map(Number); if (f === "translate") m.translateSelf(v[0], v[1] || 0); else if (f === "rotate") m.rotateSelf(v[0]); else if (f === "scale") m.scaleSelf(v[0], v.length > 1 ? v[1] : v[0]); else if (f === "matrix") m.multiplySelf(new DOMMatrix(v)); } return m; }
  function leer(d) {
    const l = [], pila = [{ o: 1, m: new DOMMatrix(), ll: null }];
    for (const [, fin, et, at, solo] of d.matchAll(RE)) {
      if (et === "g") { if (fin) { pila.pop(); continue; } }
      else if (fin) continue;
      const a = {}; for (const [, k, v] of at.matchAll(AT)) a[k] = v; for (const [, k, v] of (a.style || "").matchAll(/([\w-]+):((?:[^;(]|\([^)]*(?:\([^)]*\)[^)]*)*\))+)/g)) a[k] = v;
      const p = pila[pila.length - 1], n = { o: p.o * (a.opacity === undefined ? 1 : +a.opacity), m: a.transform ? matriz(a.transform, p.m) : p.m, ll: p.ll }; if (/\bllame?a\b/.test(a.class || "")) n.ll = a.class;

      if (et === "g") { pila.push(n); if (solo) pila.pop(); continue; }
      let t, o = [0, 0]; if (et === "path") { t = new Path2D(a.d); if (n.ll === "llama") o = a.d.match(/^M([-\d.]+) /).slice(1).map(Number).concat(0); } else if (et === "ellipse") { t = new Path2D(); t.ellipse(+a.cx || 0, +a.cy || 0, +a.rx, +a.ry, 0, 0, 7); } else continue;
      l.push({ t, f: a.fill === "none" ? null : color(a.fill || "#000"), s: a.stroke && a.stroke !== "none" ? color(a.stroke) : null, w: +a["stroke-width"] || 1, so: a["stroke-opacity"] === undefined ? 1 : +a["stroke-opacity"], r: a["stroke-dasharray"] && a["stroke-dasharray"] !== "none" ? a["stroke-dasharray"].split(" ").map(Number) : null, c: a["stroke-linecap"] || "butt", antes: a["paint-order"] === "stroke", x0: o[0], ...n });
    }
    return l;
  }
  function trazar(x, q) {
    const A = x.globalAlpha; x.save(); const m = q.m; x.transform(m.a, m.b, m.c, m.d, m.e, m.f); x.lineJoin = "round"; x.lineCap = q.c; if (q.r) x.setLineDash(q.r);
    const linea = () => { if (q.s) { x.globalAlpha = A * q.o * q.so; x.strokeStyle = q.s; x.lineWidth = q.w; x.stroke(q.t); } }; if (q.antes) linea(); if (q.f) { x.globalAlpha = A * q.o; x.fillStyle = q.f; x.fill(q.t); } if (!q.antes) linea(); x.restore();
  }
  // Hojas de estampas de cada tipo. Cuando se llenan, se aprovecha la más antigua
  let escala = 0; const hojas = {}, hechas = new Map();
  function vaciar() { hechas.clear(); Object.values(hojas).forEach(h => h.l.forEach(c => { c.width = c.height = 0; })); Object.keys(hojas).forEach(k => delete hojas[k]); }
  // Antes de cada imagen. e: píxeles por unidad del dibujo al tamaño mayor
  let gasto = 0; function preparar(e, clave) { e = Math.round(e * 8) / 8; if (e !== escala || clave !== firma) { vaciar(); sueltos.clear(); colores.clear(); escala = e; firma = clave; } gasto = 0; }
  function sitio(k) {
    const lado = Math.ceil(CAJA[k] * 2 * escala) + 2, n = Math.max(1, Math.floor(LADO / lado)), h = hojas[k] = hojas[k] || { l: [], n: 0, de: [] }, total = n * n * HOJAS[k], j = h.n++ % total, p = Math.floor(j / (n * n)), i = j % (n * n);
    if (!h.l[p]) { const c = document.createElement("canvas"); c.width = c.height = n * lado; h.l[p] = c; h.l[p].x = c.getContext("2d"); } if (h.de[j]) hechas.delete(h.de[j].id); return { c: h.l[p], x: (i % n) * lado, y: Math.floor(i / n) * lado, lado, h, j };
  }
  /* La estampa de una postura. id: su clave; hacer: devuelve el dibujo. vieja: la que llevaba la nave, que sigue valiendo si en esta imagen ya no queda tiempo para hacer más */
  // largo: si se da, las llamas van ya pintadas en la estampa, con ese largo
  function estampa(id, k, hacer, vieja, largo) {
    let z = hechas.get(id); if (z) return z; if (gasto > NUEVAS && vieja && hechas.get(vieja.id) === vieja) return vieja;
    const t0 = performance.now(), l = leer(hacer()), s = sitio(k), x = s.c.x, r = s.lado / 2; z = { id, c: s.c, x: s.x, y: s.y, lado: s.lado, antes: [], tras: [] }; s.h.de[s.j] = z; hechas.set(id, z);
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(s.x, s.y, s.lado, s.lado); x.save(); x.beginPath(); x.rect(s.x, s.y, s.lado, s.lado); x.clip(); x.translate(s.x + r, s.y + r); x.scale(escala, escala); let hay = 0;
    for (const q of l) if (q.ll && largo) llama(x, q, largo, 1); else if (q.ll) (hay ? z.tras : z.antes).push(q); else { trazar(x, q); hay = 1; } x.restore(); gasto += performance.now() - t0; return z;
  }
  // Los trazos de una postura, para pintarla sin estampa: las naves grandes se ven más nítidas, y son pocas
  const sueltos = new Map(); function trazos(id, hacer) { let l = sueltos.get(id); if (!l) { if (sueltos.size > 400) sueltos.clear(); sueltos.set(id, l = leer(hacer())); } return l; }
  function llama(x, q, largo, fuerza) { const m = q.m; x.save(); x.transform(m.a, m.b, m.c, m.d, m.e, m.f); x.translate(q.x0, 0); x.scale(largo, 1); x.translate(-q.x0, 0); x.globalAlpha *= q.o * fuerza; x.fillStyle = q.f; x.fill(q.t); x.restore(); }
  function pintar(x, l, largo, fuerza = 1) { for (const q of l) if (!q.ll) trazar(x, q); else if (fuerza) llama(x, q, largo, fuerza); }
  // Copia la estampa z en el origen del lienzo x. largo: el temblor de las llamas; fuerza: su opacidad
  function pegar(x, z, largo, fuerza = 1) {
    const r = z.lado / 2 / escala;
    if (fuerza) z.antes.forEach(q => llama(x, q, largo, fuerza)); x.drawImage(z.c, z.x, z.y, z.lado, z.lado, -r, -r, 2 * r, 2 * r); if (fuerza) z.tras.forEach(q => llama(x, q, largo, fuerza));
  }
  window.Estampas = { preparar, estampa, pegar, trazos, pintar, color };
})();
