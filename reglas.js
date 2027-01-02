/* Reglas del juego: sin interfaz, para poder simularlas. El tiempo se mide en minutos de juego. */
(function (raiz) {
  // Tablas heredadas de Fusion Fleet
  const TABLA = [
    [100, 150, 200, 250, 300, 600, 700, 800, 900, 1000, 2000, 4000, 6000, 8000, 10000],
    [100, 200, 300, 400, 500, 1200, 1400, 1600, 1800, 2000, 6000, 7000, 8000, 9000, 10000],
    [1000, 2000, 3000, 4000, 5000, 12000, 14000, 16000, 18000, 20000, 60000, 70000, 80000, 90000, 100000],
    [2, 4, 6, 8, 10, 14, 18, 22, 26, 30, 36, 42, 48, 54, 60],
    [4, 8, 12, 16, 20, 26, 32, 38, 44, 50, 60, 70, 80, 90, 100]
  ];
  const PIEZAS = ["Propulsor", "Motor", "Chasis", "Alas", "Electrónica"], DATO = ["Velocidad", "Ataque", "Vida", "Esquive", "Escaneo"];
  const PESOS_NIVEL = [100, 90, 80, 70, 60, 18, 16, 14, 12, 10, 5, 4, 3, 2, 1];
  const LIGAS = [["Novatos de hierro", 0], ["Pilotos de bronce", 1e6], ["Pilotos de plata", 2e6], ["Pilotos de oro", 3e6], ["Comandantes de platino", 4e6], ["Comandantes de diamante", 5e6], ["Piratas espaciales", 6e6], ["Destructores supremos", 7e6]];
  const ESCANEO = [52, 54, 56, 58, 60, 63, 66, 69, 72, 75, 80, 85, 90, 95, 100];
  const PESOS = [100, 60, 30, 15, 5];          // estrellas, y nivel dentro de cada subgrupo
  const MULT = [0.5, 0.75, 1, 1.1, 1.2];       // multiplicador por estrellas

  const SECTORES = ["Alfa", "Beta", "Gamma", "Delta", "Épsilon", "Zeta", "Iota", "Kappa", "Lambda", "Ómicron", "Rho", "Sigma", "Tau", "Psi", "Omega"];
  const NIVEL_MAX = 15, PRECIO_CAJA = 100, BLOQUEO = 240, TEMPORADA = 30 * 1440, ATAQUES_DIA = 10;
  const NAVES = {
    caza: { n: "Caza", pl: "Cazas", d: "Nave principal: exploración, combate, hallazgos y defensa" },
    carguero: { n: "Carguero", pl: "Cargueros", d: "Transporta plasma y aleaciones" },
    explorador: { n: "Explorador", pl: "Exploradores", d: "Investiga zonas de guerra: piezas y naves abandonadas" },
    acorazado: { n: "Acorazado", pl: "Acorazados", d: "Asedia sectores: diez veces la vida y el ataque de un caza" }
  };
  const MATERIAS = [
    { k: "base", n: "Materia base", coste: 100, rango: "1-5" },
    { k: "avanzada", n: "Materia avanzada", coste: 400, rango: "6-10" },
    { k: "divina", n: "Materia divina", coste: 1200, rango: "11-15" }
  ];
  // Los edificios no tienen niveles: los mejoran tus piezas de un tipo (t), sueltas o montadas, sin gastarlas, y lo conseguido no se pierde.
  // Hacen falta 5: cuenta la quinta mejor, es decir, el rendimiento que alcanzan 5 piezas a la vez
  const JUEGO = 5;
  const EDIFICIOS = {
    planta: { n: "Planta de procesamiento", t: 1, tope: 15, d: "Convierte materias en contenedores de naves" },
    taller: { n: "Taller", t: 2, tope: 18, d: "Repara las naves de una en una" },
    observatorio: { n: "Observatorio", t: 4, tope: 120, d: "Estima la calidad de los planetas y encuentra otros mejores" },
    escudo: { n: "Escudo planetario", t: 3, tope: 18, d: "Con plasma, frena los ataques. Sus alas refuerzan a las naves que defienden" },
    astillero: { n: "Astillero", t: 0, tope: 18, d: "Acorta las misiones de los puntos que encuentra el radar: convoyes, piratas y agujeros de gusano" }
  };
  // Las misiones vuelan en flotillas de 10, con 100 naves como máximo, igual que en Fusion Fleet
  const FLOTILLA = 10, MAX_NAVES = 100, HUECOS = 10;
  const MISIONES = {
    exploracion: { n: "Exploración", v: "Explorar", ic: "🔎", nave: "caza", d: "Piezas, materia y partes de hallazgo. Cada flotilla completa rinde según la exploración de su insignia." },
    combate: { n: "Combate", v: "Combatir", ic: "⚔️", nave: "caza", d: "Escombros por cada nave rival destruida, y materia si ganas." },
    hallazgo: { n: "Hallazgo", v: "Hallazgo", ic: "🛸", nave: "caza", d: "Flota de élite. Si ganas, consigues una nave del nivel del sector." },
    transporte: { n: "Transporte", v: "Transportar", ic: "📦", nave: "carguero", d: "Recogen plasma para el escudo o aleaciones para reparar." },
    investigacion: { n: "Investigación", v: "Investigar", ic: "🛰️", nave: "explorador", larga: 1, d: "Rastrean zonas de guerra recientes. Cada explorador puede hallar una pieza (su % en 🔎) y también una nave abandonada (su % en ⚔️)." },
    asedio: { n: "Asedio", v: "Asediar", ic: "🏰", nave: "acorazado", larga: 1, d: "Contra flotas de acorazados: tantas naves como en un combate, con diez veces más vida y ataque. Si ganas, los escombros se multiplican por 10." },
    convoy: { n: "Convoy abandonado", v: "Recoger", ic: "♻️", nave: "caza", pto: 1, d: "Cargueros medio destruidos tras una batalla. Una flotilla de cazas lo trae todo, sin combatir." },
    piratas: { n: "Flota pirata", v: "Combatir", ic: "🏴‍☠️", nave: "caza", pto: 1, d: "Piratas que se recuperan de una batalla: cuanto antes llegues, menos serán. Si ganas, el doble de escombros." },
    armada: { n: "Armada pirata", v: "Combatir", ic: "☠️", nave: "caza", naves: ["caza", "acorazado"], pto: 1, d: "Una flota completa desde el principio, que puede llevar acorazados. Puedes enviar hasta 100 cazas y 100 acorazados juntos." },
    gcarga: { n: "Agujero de gusano", v: "Cargar", ic: "🌀", nave: "carguero", larga: 1, pto: 1, d: "Al otro lado hay recursos de sobra: los cargueros vuelven con varias veces su carga. Va cualquier nivel." },
    ghalla: { n: "Agujero de gusano", v: "Explorar", ic: "🌀", nave: "explorador", larga: 1, pto: 1, d: "Al otro lado hay piezas y naves abandonadas. Cada explorador puede encontrarlas de hasta su propio nivel: envía a los mejores." }
  };

  const navesDe = k => MISIONES[k].naves || [MISIONES[k].nave];
  const especial = k => MISIONES[k].nave !== "caza";   // transporte, investigación y asedio

  const sortear = pesos => {
    let r = Math.random() * pesos.reduce((a, b) => a + b), i = 0;
    while (i < pesos.length - 1 && (r -= pesos[i]) >= 0) i++;
    return i;
  };
  const mult = h => MULT[h.s - 1];
  // Poder de un caza de nivel l con las cinco piezas de 3★
  const ref = l => Math.sqrt(TABLA[1][l - 1] * TABLA[2][l - 1] / (1 - TABLA[3][l - 1] / 100));
  const valor = (t, l, s) => TABLA[t][l - 1] * MULT[s - 1];
  const SIN = [0, 0, 0, 0, 0];
  const datos = (h, b = SIN) => { const v = h.p.map(([l, s], t) => valor(t, l, s) * (1 + b[t])); v[3] = Math.min(95, v[3]); v[4] = Math.min(100, v[4]); return v; };
  function fuerza(h, b = SIN) {
    if (h.k === "caza") { const v = datos(h, b); return Math.sqrt(v[1] * v[2] / (1 - v[3] / 100)); }
    return ref(h.l) * mult(h) * (1 + (b[1] + b[2]) / 2) * ({ acorazado: 10, carguero: 0.2, explorador: 0 })[h.k];
  }
  // Velocidad, ataque, vida, esquive y escaneo de cualquier nave en combate
  const PERFIL = { acorazado: [10, 10, 1], carguero: [0.1, 0.4, 1] };
  // El explorador es un escáner: no lucha. Su nivel, y también el del acorazado, marca hasta qué sector llega, tenga las estrellas que tenga
  function unidad(h, b = SIN) {
    if (h.p) return datos(h, b);
    if (h.k === "explorador") return [TABLA[0][h.l - 1], 0, 0, 0, escaneo(h)];
    const [a, v, e] = PERFIL[h.k], T = t => TABLA[t][h.l - 1], m = mult(h);
    return [h.k === "acorazado" ? T(0) : T(0) * Math.max(1, m) * (1 + b[0]), T(1) * m * a * (1 + b[1]), T(2) * m * v * (1 + b[2]), Math.min(95, T(3) * m * (1 + b[3])), Math.min(100, T(4) * m * e * (1 + b[4]))];
  }
  // Los dos escaneos de Fusion Fleet, por nivel y estrellas: en exploración (pieza) y en combate (nave abandonada)
  const explora = h => h.p ? ESCANEO[h.p[4][0] - 1] * MULT[h.p[4][1] - 1] : h.k === "explorador" ? ESCANEO[h.l - 1] * mult(h) : 0;
  // Plasma o aleaciones por viaje, sin decimales. La marca el sector: 5 por nivel (Alfa, 5; Omega, 75), y encima se aplica el bonus de estrellas del carguero. Sin sector, la del más alto al que llega
  const carga = (h, sn = h.l) => Math.round(5 * sn * mult(h) + 1e-9);
  const escaneo = h => TABLA[4][h.l - 1] * mult(h);
  const seguro = p => Math.min(1, p / 100);     // a partir del 100%, hallazgo asegurado
  const grupo = sector => sector <= 5 ? 0 : sector <= 10 ? 1 : 2;

  function nuevo(online) {
    const S = {
      v: 1, t: 0, id: 1, esc: 600, ale: 60, plasma: TOPES.plasma, mat: [180, 0, 0],
      escudoOn: true, cont: [], mis: [], naves: [], diario: []
    };
    completar(S); S.ale = TOPES.ale;   // almacén lleno para empezar: las naves especiales cuestan aleaciones
    if (online) { S.online = true; S.fin = TEMPORADA; }
    // Una nave de nivel 1 y 3★ de cada tipo
    caza(S, PIEZAS.map(() => [1, 3])); ["carguero", "explorador", "acorazado"].forEach(k => nave(S, k, 1, 3)); numerar(S);
    return S;
  }
  // Añade lo que falte a partidas guardadas con versiones anteriores
  function completar(S) {
    if (!S.piezas) S.piezas = Array(375).fill(0);
    S.naves.forEach(h => { if (!h.n) h.n = NAVES[h.k].n; });
    if (!S.dfs) S.dfs = [];
    if (!S.esp) S.esp = {};
    if (!S.rad) S.rad = { u: {}, p: [] };
    if (S.tut === undefined) S.tut = 0;   // paso del tutorial (guia.js); en las partidas ya empezadas no sale
    if (!S.con) S.con = S.naves.filter(h => h.k === "caza").length < 50 ? {} : { no: 1 };   // avisos sueltos ya leídos (guia.js); a las flotas hechas no les salen
    if (!S.cl) S.cl = 1 + azar(2147483646);   // semilla del tiempo: cada planeta tiene su propio calendario de lluvias (escena.js)
    if (!S.hue) S.hue = { n: S.t + PRIMERA, l: [] };
    if (S.ola && S.ola.a && !S.ola.a.v) { aplazar(S, BATALLA); S.ola.a.v = 1; }   // flota detectada antes de que la batalla durase 5 minutos
    if (!S.radar) {                             // antes los transportes no tenían sector y los ataques se escaneaban gratis
      const l = new Map(S.naves.map(h => [h.i, h.l]));
      S.mis.forEach(m => { if (m.k === "transporte") m.sn = Math.max(1, Math.min(15, ...m.ids.map(i => l.get(i) || 15))); });
      [S.ola, S.ola2].forEach(o => { if (o && o.a) o.a.es = 1; }); S.radar = 1;
    }
    if (S.cajas === undefined) S.cajas = 100;
    if (!S.prox) S.prox = (Math.floor(S.t / REPARTO) + 1) * REPARTO;
    if (S.ed) {                                 // los edificios ya no tienen niveles: se devuelven las obras en curso
      const C = { mando: [160, 25], planta: [120, 18], taller: [90, 15], escudo: [110, 22], astillero: [130, 20] };
      (S.obras || []).forEach(o => { const f = Math.pow(1.7, S.ed[o.k] - 1), c = C[o.k]; S.esc += Math.round(c[0] * f); S.ale += Math.round(c[1] * f); });
      delete S.ed; delete S.obras;
    }
    if (S.naves.filter(h => h.rep).length > 1) S.naves.forEach(h => { delete h.rep; });   // antes se reparaban todas a la vez
    S.cont.filter(c => !c.l).forEach(c => { S.cont.splice(S.cont.indexOf(c), 1); nave(S, c.k, ...suerte(c.g)); });   // contenedores de antes, ya pagados: pasan a la flota
    if (S.bloq === undefined) S.bloq = 0;
    if (S.pmax === undefined) S.pmax = 0;
    if (S.puntos === undefined) S.puntos = 0;
    S.naves.forEach(h => { if (h.k === "caza" && !h.p) h.p = PIEZAS.map(() => [h.l, h.s]); });
    if (S.pi === undefined) { S.pi = 0; S.rp = []; S.inf = []; S.an = []; S.sn = []; S.vis = S.t; }
    // Misiones lanzadas con las reglas anteriores: regresan a su hora con el resultado ya decidido
    S.mis.forEach(m => { if (!m.fl) { m.fl = [{ s: m.ids, f: 0 }]; m.enc = 0; m.dec = "c"; m.win = Math.random() < m.p; m.lost = []; m.t2 = m.t1; m.tv = m.t1; m.gan.hallazgo = m.gan.hallazgo || 0; } });
    if (!S.ola) { S.plasma = TOPES.plasma; if (S.t >= S.bloq) S.escudoOn = true; S.ola = {}; S.pl6 = S.pl7 = 1; vigilar(S); }   // almacén lleno al estrenar los ataques
    if (!S.ola2) S.ola2 = {};   // ataques de acorazados
    if (!S.al2) { if (S.t || S.ale !== 60) { S.ale = Math.min(TOPES.ale, Math.round(S.ale / 10)); if (S.riv) S.riv.l.forEach(r => { r.ale = Math.round(r.ale / 10); }); } S.al2 = 1; }   // almacén y reparación, diez veces menores
    if (!S.pl6) { S.plasma /= 10; S.mis.forEach(m => { if (m.gan && m.gan.plasma) m.gan.plasma = Math.round(m.gan.plasma / 2); }); if (!S.ola.a) vigilar(S); S.pl6 = 1; }   // almacén y gasto, diez veces menores
    if (!S.pl7) { S.plasma = Math.min(TOPES.plasma, S.plasma * 10); S.pl7 = 1; }   // almacén diez veces mayor y gasto por nivel: igual de lleno que estaba
    if (S.rp && S.rp.length) S.rp.splice(0).forEach(p => rescatar(S, p));   // antes esperaban un hueco
    // Nombres por puesto: los que no eran automáticos ni de posición pasan a ser propios
    if (!S.nm) { S.naves.forEach(h => { if (!AUTO.test(h.n) && !S.sn.includes(h.n)) h.prop = h.n; }); S.nm = 1; }
    numerar(S);
    return S;
  }
  function nave(S, k, l, s, n) { const h = { i: S.id++, k, l, s, n: n || NAVES[k].n }; S.naves.push(h); return h; }
  // Nombre propio de una nave (h.prop). Vacío, o igual a uno automático, vuelve a llevar su número
  const AUTO = /^(Caza|Carguero|Explorador|Acorazado)( \d+| rescatado| hallado)?$/;
  function renombrar(S, i, n) {
    const h = S.naves.find(x => x.i === i); n = String(n).replace(/[<>"'&]/g, "").trim().slice(0, 24); if (!h) return false;
    if (n && !AUTO.test(n)) h.prop = n; else delete h.prop; numerar(S); return true;
  }
  // El número de cada nave es su puesto por poder entre las de su tipo: la más fuerte es la 1
  const valia = h => h.k === "explorador" ? explora(h) + escaneo(h) : h.k === "carguero" ? h.l * mult(h) : fuerza(h);
  const porValia = (a, b) => valia(b) - valia(a) || a.i - b.i;
  function numerar(S) {
    for (const k in NAVES) S.naves.filter(h => h.k === k && !h.r).sort(porValia).forEach((h, j) => { h.n = k === "caza" && S.sn[j] || h.prop || NAVES[k].n + " " + (j + 1); });
    S.naves.forEach(h => { if (h.r) h.n = h.prop || (h.r === 1 ? "Caza rescatado" : "Caza hallado"); });
  }
  // El nivel y las estrellas de un caza son la media de sus piezas
  const resumir = h => { const m = j => h.p.reduce((a, x) => a + x[j], 0) / 5; h.l = Math.floor(m(0)); h.s = Math.round(m(1)); return h; };
  const caza = (S, p, n) => { const h = nave(S, "caza", 1, 1, n); h.p = p; return resumir(h); };
  const anotar = (S, x) => { S.diario.unshift({ t: S.t, x }); S.diario.length = Math.min(S.diario.length, 30); };

  // Cuántas piezas hay de un tipo por nivel y estrellas, sueltas o montadas
  function recuento(S, t) { const c = S.piezas.slice(t * 75, t * 75 + 75); S.naves.forEach(h => { if (h.p) c[(h.p[t][0] - 1) * 5 + h.p[t][1] - 1]++; }); return c; }
  // Rendimiento de una pieza: nivel por estrellas. La planta solo mira el nivel para saber qué naves puede crear, pero su velocidad ("montaje") también cuenta las estrellas; el observatorio, el escaneo de Fusion Fleet
  const rinde = (k, l, s) => k === "planta" ? l : (k === "observatorio" ? ESCANEO[l - 1] : l) * MULT[s - 1];
  const ORDEN = {}, tipoDe = k => EDIFICIOS[k === "montaje" ? "planta" : k].t;
  [...Object.keys(EDIFICIOS), "montaje"].forEach(k => { ORDEN[k] = Array.from({ length: 75 }, (_, j) => [Math.floor(j / 5) + 1, j % 5 + 1, rinde(k, Math.floor(j / 5) + 1, j % 5 + 1), j]).sort((a, b) => b[2] - a[2] || b[0] - a[0] || b[1] - a[1]); });
  // Lo que alcanzan las piezas que hay ahora: [nivel, estrellas, rendimiento, piezas que lo superan] de la quinta mejor
  function piezaAhora(S, k) {
    const c = recuento(S, tipoDe(k)); let n = 0;
    for (const [l, s, r, j] of ORDEN[k]) if (c[j] && (n += c[j]) >= JUEGO) { let m = 0; for (const o of ORDEN[k]) { if (o[2] <= r) break; m += c[o[3]]; } return [l, s, r, m]; }
    return [0, 0, 0, n];
  }
  /* Las mejoras no se pierden: S.mej guarda, por edificio, la mejor marca [nivel, estrellas, rendimiento, nivel más alto], aunque luego se fusionen o desmonten sus piezas.
     piezaDe da la mejor entre la marca y lo que hay ahora; afianzar la apunta */
  function piezaDe(S, k) {
    const v = piezaAhora(S, k), q = S.mej && S.mej[k]; if (!q || v[2] >= q[2]) return v;
    const c = recuento(S, tipoDe(k)); return [q[0], q[1], q[2], ORDEN[k].reduce((a, o) => a + (o[2] > q[2] ? c[o[3]] : 0), 0)];
  }
  function afianzar(S) { S.mej = S.mej || {}; for (const k in ORDEN) { const [l, s, r] = piezaDe(S, k), q = S.mej[k]; if (l && (!q || r > q[2] || l > q[3])) S.mej[k] = [l, s, r, Math.max(l, q ? q[3] : 0)]; } }
  const nivelDe = (S, k) => Math.max(piezaDe(S, k)[0], S.mej && S.mej[k] ? S.mej[k][3] : 0);
  // Nivel de cada edificio. El del puesto de mando es la media de los otros cinco, sin decimales: uno por tipo de pieza
  const nivel = (S, k) => k !== "mando" ? nivelDe(S, k) : Math.floor(Object.keys(EDIFICIOS).reduce((a, e, i, l) => a + nivelDe(S, e) / l.length, 1e-9));
  const rend = (S, k) => S.rd && S.rd[k] !== undefined ? S.rd[k] : piezaDe(S, k)[2];   // S.rd fuerza un valor en comparaciones y pruebas

  /* Misiones a la vez: 3 por nivel del puesto de mando a partir del 2; con el 15, 42, las que dan de sí las bahías llenas. Cuentan todas las que están fuera.
     Las automáticas conservan su sitio al repetirse. S.cupo fuerza un valor en las pruebas */
  const CUPO = 3, cupo = S => S.cupo !== undefined ? S.cupo : CUPO * Math.max(0, nivel(S, "mando") - 1);
  const sinSitio = S => { const n = cupo(S); return !n ? "El puesto de mando necesita nivel 2" : S.mis.length >= n ? `Sin huecos: ${S.mis.length} de ${n} misiones` : ""; };
  const TOPE_MAT = [20000, 100000, 500000], TOPES = { esc: 1e8, ale: 150000, plasma: 100000, mat: TOPE_MAT };   // escombros, como en Fusion Fleet; materias, diez veces más
  const topes = () => TOPES;
  function sumar(S, k, n) {
    const t = topes(S);
    if (typeof k === "number") S.mat[k] = Math.min(Math.max(TOPE_MAT[k], S.mat[k]), S.mat[k] + n);
    else S[k] = Math.min(Math.max(t[k], S[k]), S[k] + n);
  }
  const BAHIA = 100, REMATE = 25, LEVE = 0.2, costeReparar = h => Math.round((h.lis ? REMATE : 100) * h.l * (h.leve ? LEVE : 1));   // aleaciones por nivel de la nave (la quinta parte si son averías leves, h.leve, los de un agujero de gusano): al instante o, si ya está reparada (lis), para reincorporarla
  const bahia = () => BAHIA;
  const ocupadas = (S, k) => S.naves.filter(h => h.k === k && !h.r).length + S.cont.filter(c => c.k === k).length;
  const lista = (S, h) => !h.rota && !h.mis;
  const gastoEscudo = S => 100 * Math.max(1, nivel(S, "escudo"));   // plasma por hora: 100 por nivel del escudo
  const escudoActivo = S => S.escudoOn && S.plasma > 0;
  const bonusEscudo = S => 0.05 + 0.01 * rend(S, "escudo");  // 5% de base y 1% por nivel de alas

  // Qué da un edificio con cierto rendimiento, para comparar
  function efectos(S, k, e, v = rend(S, "montaje")) {   // v: en la planta, lo que rinden los motores para la velocidad
    const X = { ...S, rd: { ...S.rd, [k]: e } }, pc = x => String(Math.round(x * 10) / 10).replace(".", ",") + "%";
    return {
      planta: () => [["Naves que puedes crear", e < 1 ? "ninguna" : "hasta nivel " + (5 * grupo(e) + 5)], ["Velocidad de construcción", (v ? "+" : "") + pc(2 * v)]],
      taller: () => [["Tiempo de reparación", (e ? "−" : "") + pc(2 * e)]],
      observatorio: () => [["Escaneo", pc(e)], ["Informes equivocados", pc(Math.max(0, EXACTO - e) > 100 ? 100 : Math.max(0, EXACTO - e))]],
      astillero: () => [["Velocidad en las misiones de radar", (e ? "+" : "") + pc(2 * e)]],
      escudo: () => [["Defensa extra", pc(100 * bonusEscudo(X))]]
    }[k]();
  }

  // Planta: se elige el tipo de nave; nivel y estrellas salen al azar
  const motores = (S, g) => S.rd && S.rd.planta !== undefined ? (S.rd.planta > 5 * g ? JUEGO : 0) : nivel(S, "planta") > 5 * g ? JUEGO : recuento(S, 1).slice(25 * g).reduce((a, b) => a + b, 0);
  function puedeCrear(S, k, g) {
    if (motores(S, g) < JUEGO) return "Faltan motores: " + motores(S, g) + " de " + JUEGO;
    if (S.mat[g] < MATERIAS[g].coste) return "Falta materia";
    if (ocupadas(S, k) >= bahia(S, k)) return "Bahía llena";
    return "";
  }
  const maxCrear = (S, k, g) => puedeCrear(S, k, g) ? 0 : Math.min(bahia(S, k) - ocupadas(S, k), Math.floor(S.mat[g] / MATERIAS[g].coste));
  /* S.cont: naves en la planta. Se construyen de una en una, por orden de pedido, un minuto por nivel (c.rep, como en el taller), con un 2% más de velocidad por nivel de motores. Una vez montada (c.lis), espera a que se paguen 25 aleaciones por nivel
     para entrar en la flota; por 100 por nivel se termina al instante, sin pagar nada más. El nivel se sabe desde el principio; las estrellas, c.s, no se enseñan hasta que está montada */
  const suerte = g => [5 * g + sortear(PESOS) + 1, sortear(PESOS) + 1];
  function crear(S, k, g, n = 1) {
    n = Math.min(n, maxCrear(S, k, g)); if (n <= 0) return 0;
    S.mat[g] -= n * MATERIAS[g].coste;
    for (let j = 0; j < n; j++) { const [l, s] = suerte(g); S.cont.push({ i: S.id++, k, g, l, s }); }
    montaje(S); return n;
  }
  const montadas = S => S.cont.filter(c => c.lis), porMontar = S => S.cont.filter(c => !c.lis);
  const brio = S => 1 + 0.02 * rend(S, "montaje");
  function montaje(S) { if (S.cont.some(c => c.rep)) return; const c = porMontar(S)[0]; if (c) c.rep = { t0: S.t, t1: S.t + c.l / brio(S) }; }
  // Naves por construir en orden, con la hora a la que se terminará cada una
  function colaPlanta(S) { let t = S.t; const v = brio(S); return porMontar(S).map(c => { t = c.rep ? c.rep.t1 : t + c.l / v; return { c, t }; }); }
  // Paga y entrega las naves de la lista que alcancen las aleaciones. Devuelve las que entran en la flota
  function entregar(S, l) {
    const { hs, coste } = pagables(S, l); S.ale -= coste; S.cont = S.cont.filter(c => !hs.includes(c));
    const r = hs.map(c => nave(S, c.k, c.l, c.s)); montaje(S); if (r.length) numerar(S); return r;
  }

  // Piezas: S.piezas guarda cuántas hay de cada tipo, nivel y estrellas
  const ix = (t, l, s) => t * 75 + (l - 1) * 5 + s - 1;
  const cuantasHay = (S, t, l, s) => S.piezas[ix(t, l, s)];
  const totalPiezas = S => S.piezas.reduce((a, b) => a + b, 0);
  function abrirCajas(S, n) {
    n = Math.min(n, S.cajas); S.cajas -= n; const r = [];
    for (let j = 0; j < n; j++) {
      const p = [Math.floor(Math.random() * 5), sortear(PESOS_NIVEL) + 1, sortear(PESOS) + 1];
      S.piezas[ix(...p)]++; r.push(p);
    }
    afianzar(S); return r;
  }
  // Como en Fusion Fleet: qué piezas recién obtenidas entran entre las 100 mejores de su tipo, contando las sueltas y las
  // montadas en la flota principal. La electrónica vale por cualquiera de sus dos escaneos. En los empates, antes las que ya había.
  // lote: piezas [tipo, nivel, estrellas] ya guardadas. Devuelve 1 o 0 por cada una
  function punteras(S, lote) {
    const n = S.piezas.slice(), ya = new Array(n.length).fill(0), nuevas = ya.slice(), escaneos = (t, l, s) => ESCANEO[l - 1] * MULT[s - 1];
    S.naves.forEach(h => { if (h.p && !h.r) h.p.forEach(([l, s], t) => { n[ix(t, l, s)]++; }); });
    lote.forEach(p => { nuevas[ix(...p)]++; });
    return lote.map(([t, l, s]) => {
      const entra = f => {
        const v = f(t, l, s); let c = 0;
        for (let a = 1; a <= NIVEL_MAX; a++) for (let b = 1; b <= 5; b++) { const i = ix(t, a, b), w = f(t, a, b); if (n[i] && w >= v - 1e-9) c += w > v + 1e-9 ? n[i] : n[i] - nuevas[i] + ya[i]; }
        return c < BAHIA;
      }, r = entra(valor) || t === 4 && entra(escaneos);
      ya[ix(t, l, s)]++; return r ? 1 : 0;
    });
  }
  const mejorAntes = (a, b) => b[1] - a[1] || b[2] - a[2];
  function comprarCajas(S, n) { n = Math.min(n, Math.floor(S.esc / PRECIO_CAJA)); S.esc -= n * PRECIO_CAJA; S.cajas += n; return n; }
  // Fusiona unas estrellas concretas, p. ej. [3, 3]. Devuelve las estrellas de la pieza nueva
  function fusionarPiezas(S, t, l, est, veces = 1) {
    if (l >= NIVEL_MAX || est.length !== cuantas(l)) return 0;
    const c = {}; est.forEach(s => { c[s] = (c[s] || 0) + veces; });
    if (Object.keys(c).some(s => cuantasHay(S, t, l, +s) < c[s])) return 0;
    Object.keys(c).forEach(s => { S.piezas[ix(t, l, +s)] -= c[s]; });
    const s = estrellas(est.map(x => ({ s: x })));
    S.piezas[ix(t, l + 1, s)] += veces;
    sumar(S, "esc", veces * est.reduce((a, x) => a + l + 5 * x, 0));
    return s;
  }
  // Solo usa piezas sueltas: las montadas en cazas no se tocan
  function fusionAuto(S, max, est, mezclar) {
    let n = 0;
    for (let l = 1; l <= Math.min(max, NIVEL_MAX - 1); l++) for (let t = 0; t < 5; t++) n += fusionCelda(S, t, l, est, mezclar);
    return n;
  }
  function fusionCelda(S, t, l, est, mezclar) {
      let n = 0; const q = cuantas(l);
      est.forEach(s => { const v = Math.floor(cuantasHay(S, t, l, s) / q); if (v) { fusionarPiezas(S, t, l, Array(q).fill(s), v); n += v; } });
      if (mezclar) for (;;) {
        const g = est.flatMap(s => Array(cuantasHay(S, t, l, s)).fill(s)).sort((a, b) => a - b).slice(0, q);
        if (g.length < q) break;
        fusionarPiezas(S, t, l, g); n++;
      }
    return n;
  }

  // Fusión automática por casillas, como en Fusion Fleet: marcas = ["tipo-nivel", ...]
  function fusionMarcada(S, marcas, est, mezclar) {
    let n = 0; const ya = new Set(marcas);
    for (let l = 1; l < NIVEL_MAX; l++) for (let t = 0; t < 5; t++) if (ya.has(t + "-" + l)) n += fusionCelda(S, t, l, est, mezclar);
    return n;
  }
  const fusionesPosibles = (S, t, l, est, mezclar) => { const q = cuantas(l), c = est.map(s => cuantasHay(S, t, l, s)); return c.reduce((a, x) => a + Math.floor(x / q), 0) + (mezclar ? Math.floor(c.reduce((a, x) => a + x % q, 0) / q) : 0); };
  // Prueba la fusión sobre una copia para enseñar el resultado antes de hacerla
  function verFusion(S, marcas, est, mezclar) { const X = { ...S, piezas: S.piezas.slice(), esc: 0 }, tope = topes(S).esc; const n = fusionMarcada(X, marcas, est, mezclar); return { n, esc: X.esc, cabe: S.esc + X.esc <= tope }; }

  // Astillero: no tiene niveles, admite cualquier pieza desde el principio
  const orden = (S, t) => {
    const r = [];
    for (let l = 1; l <= NIVEL_MAX; l++) for (let s = 1; s <= 5; s++) { const n = cuantasHay(S, t, l, s); if (n) r.push({ l, s, n, v: valor(t, l, s) }); }
    return r.sort((a, b) => b.v - a.v || b.l - a.l);
  };
  const montables = S => Math.min(BAHIA - ocupadas(S, "caza"), ...PIEZAS.map((_, t) => orden(S, t).reduce((a, x) => a + x.n, 0)));
  function montar(S, n, nombres = []) {
    n = Math.min(n, montables(S)); if (n <= 0) return 0;
    const cola = PIEZAS.map((_, t) => orden(S, t).flatMap(x => Array(Math.min(x.n, n)).fill([x.l, x.s])).slice(0, n));
    for (let j = 0; j < n; j++) { cola.forEach((c, t) => { S.piezas[ix(t, ...c[j])]--; }); const h = caza(S, cola.map(c => c[j].slice())); if (nombres[j]) h.prop = nombres[j]; }
    registrar(S); return n;
  }
  const suelta = h => h && h.k === "caza" && !h.mis && !h.rota;
  function desmontar(S, i) {
    const h = S.naves.find(x => x.i === i); if (!suelta(h)) return false;
    h.p.forEach(([l, s], t) => { S.piezas[ix(t, l, s)]++; }); S.naves = S.naves.filter(x => x !== h); return true;
  }
  // Rehace los cazas libres con las mejores piezas disponibles
  function mejorFlota(S) {
    const l = S.naves.filter(h => suelta(h) && !h.r).sort((a, b) => fuerza(b) - fuerza(a)); l.forEach(h => desmontar(S, h.i));
    return montar(S, BAHIA, l.map(h => h.prop));                    // los nombres propios se conservan por orden de poder
  }
  function cambiarPieza(S, i, t, l, s) {
    const h = S.naves.find(x => x.i === i);
    if (!suelta(h) || !cuantasHay(S, t, l, s)) return false;
    S.piezas[ix(t, ...h.p[t])]++; S.piezas[ix(t, l, s)]--; h.p[t] = [l, s]; resumir(h); registrar(S); return true;
  }
  // Montar una nave eligiendo sus cinco piezas: [[nivel, estrellas], ...]
  function montarCon(S, p) {
    if (ocupadas(S, "caza") >= BAHIA || PIEZAS.some((_, t) => !p[t] || !cuantasHay(S, t, ...p[t]))) return null;
    p.forEach((x, t) => { S.piezas[ix(t, ...x)]--; }); const h = caza(S, p.map(x => x.slice())); registrar(S); return h;
  }
  // Nombres por posición en la flota principal
  const principales = S => S.naves.filter(h => h.k === "caza" && !h.r).sort(porValia);
  function nombrePuesto(S, i, n) { S.sn[i] = String(n).replace(/[<>"'&]/g, "").trim().slice(0, 24); numerar(S); }

  // Bahías de rescate (r = 1) y de hallazgos (r = 2): 10 huecos cada una, fuera de las 100 naves
  const enBahia = (S, r) => S.naves.filter(h => h.r === r);
  const nueva = (S, p, r) => { const h = caza(S, p, r === 1 ? "Caza rescatado" : "Caza hallado"); h.r = r; return h; };
  /* Un caza nuevo (p: sus cinco piezas) llega a la bahía r: rescate (1) o hallazgos (2). Si está llena, sustituye al más débil de los que hay si lo supera; el que
     sobra se desmonta y sus piezas van a Piezas. Los que están en misión o averiados no se tocan. m: misión que vuelve; si el sustituido
     volaba en ella y es automática, el nuevo ocupa su sitio, siempre que alcance la velocidad del sector.
     x: informe (su: sustituidos, dc: desmontados al llegar). Devuelve si se queda */
  function rescatar(S, p, x = {}, m = null, r = 1) {
    if (enBahia(S, r).length < HUECOS) { nueva(S, p, r); return true; }
    const c = resumir({ k: "caza", p }), vuela = h => m && m.au && m.fl.some(f => f.s.includes(h.i));
    const v = enBahia(S, r).filter(h => suelta(h) && fuerza(h) < fuerza(c) && (!vuela(h) || unidad(c)[0] >= velocidad(m.sn))).sort((a, b) => fuerza(a) - fuerza(b))[0];
    if (!v) { p.forEach((y, t) => { S.piezas[ix(t, ...y)]++; }); x.dc = (x.dc || 0) + 1; return false; }
    const sitio = vuela(v); desmontar(S, v.i); const h = nueva(S, p, r); x.su = (x.su || 0) + 1;
    if (sitio) { const pon = i => i === v.i ? h.i : i; m.fl = m.fl.map(f => ({ ...f, s: f.s.map(pon), f: pon(f.f) })); m.ids = m.ids.map(pon); }
    return true;
  }
  function incorporar(S, i) {
    const h = S.naves.find(x => x.i === i); if (!h || !h.r || h.mis || ocupadas(S, "caza") >= BAHIA) return false;
    delete h.r; registrar(S); return true;
  }
  function desmontarBahias(S) { let n = 0; for (;;) { const h = S.naves.find(x => x.r && suelta(x)); if (!h) return n; desmontar(S, h.i); n++; } }

  /* Visitantes: pilotos sin rumbo que aterrizan cada 12 a 24 horas, de 1 a 10, en una pista de 10 plazas. S.hue: n, cuándo llegan los próximos; l, los que esperan,
     fuera de S.naves (pl: plaza; lle: cuándo llegaron; c: número del que salen sus colores, de 0 a 1). Primero se sortea qué tipos vienen, en cualquier combinación, y luego cada nave.
     Niveles y estrellas salen como en los contenedores. Si la pista está llena, pasan de largo */
  const PLAZAS = 10, PRIMERA = 10;
  function visita(S) {
    const u = S.hue, libres = Array.from({ length: PLAZAS }, (_, j) => j).filter(j => !u.l.some(h => h.pl === j)), n = Math.min(1 + azar(10), libres.length); u.n += 720 + azar(721); if (!n) return 0;
    const X = { id: S.id, naves: [] }, bolsa = 1 + azar(15), ks = Object.keys(NAVES).filter((_, j) => bolsa >> j & 1), suerte = () => [sortear(PESOS_NIVEL) + 1, sortear(PESOS) + 1], c = Math.random();
    for (let j = 0; j < n; j++) { const k = ks[azar(ks.length)]; if (k === "caza") caza(X, PIEZAS.map(suerte)); else nave(X, k, ...suerte()); }
    S.id = X.id; X.naves.forEach((h, j) => { u.l.push({ ...h, pl: libres[j], lle: S.t, c }); });
    anotar(S, n === 1 ? "Un piloto sin rumbo ha aterrizado en la pista." : n + " pilotos sin rumbo han aterrizado en la pista."); return 1;
  }
  const visitante = (S, i) => S.hue.l.find(h => h.i === i), despedir = (S, h) => { S.hue.l = S.hue.l.filter(x => x !== h); };
  function acoger(S, i) {
    const h = visitante(S, i), llena = h && ocupadas(S, h.k) >= BAHIA; if (!h || llena && h.k === "caza") return false;
    despedir(S, h); if (llena) { esperar(S, h.k, h.l, h.s); sumar(S, "esc", ordenarEspera(S).esc); return true; }   // las especiales, a la bahía de espera
    const { pl, lle, c, ...x } = h; S.naves.push(x); registrar(S); return true;
  }
  // Un caza deja sus cinco piezas; las demás naves, los escombros de su desguace
  function despiezar(S, i) {
    const h = visitante(S, i); if (!h) return false; despedir(S, h);
    if (h.p) h.p.forEach((y, t) => { S.piezas[ix(t, ...y)]++; }); else sumar(S, "esc", precioDesguace(h)); return true;
  }

  const precioDesguace = h => Math.round(24 * Math.pow(h.l, 1.6));
  function desguazar(S, i) {
    const h = S.naves.find(x => x.i === i);
    if (!h || h.k === "caza" || h.mis || h.rep) return false;
    S.naves = S.naves.filter(x => x !== h); sumar(S, "esc", precioDesguace(h)); return true;
  }

  // Laboratorio: usa siempre tus mejores piezas, sueltas o montadas, sin gastarlas
  const tiene = (S, t, l, s) => cuantasHay(S, t, l, s) > 0 || S.naves.some(h => h.p && h.p[t][0] === l && h.p[t][1] === s);
  function mejorPieza(S, t, dato) {
    let m = [0, 0, 0]; const ver = (l, s) => { const v = dato ? valor(t, l, s) : l * MULT[s - 1]; if (v > m[2]) m = [l, s, v]; };
    for (let l = 1; l <= 15; l++) for (let s = 1; s <= 5; s++) if (cuantasHay(S, t, l, s)) ver(l, s);
    S.naves.forEach(h => h.p && ver(...h.p[t])); return m;
  }
  const potenciador = S => PIEZAS.map((_, t) => mejorPieza(S, t)[2] / 100);
  const REPARTO = 240, reparto = S => S.prox;   // cada 4 horas, como en Fusion Fleet
  // Ajusta el próximo reparto a las 00:00, 04:00, 08:00… del dispositivo. minutos: los que van del día. Un desfase menor de un minuto no cuenta
  function ajustarReparto(S, minutos) {
    const n = S.t + REPARTO - minutos % REPARTO, d = Math.abs(n - S.prox); if (d > 1 && d < REPARTO - 1) S.prox = n;
  }
  function insignia(S) {
    let m = { n: 10 };
    for (let l = 15; l; l--) for (let s = 5; s; s--) {
      const n = Math.floor((5 * l + 5) * MULT[s - 1]);
      if (n > m.n || (n === m.n && !m.l)) if (PIEZAS.every((_, t) => tiene(S, t, l, s))) m = { n, l, s };
    }
    return m;
  }

  // Ligas: poder de tus 100 mejores cazas con el potenciador, como en Fusion Fleet
  function poder(S) {
    const b = potenciador(S), v = S.naves.filter(h => h.k === "caza").sort((x, y) => fuerza(y) - fuerza(x)).slice(0, 100).map(h => datos(h, b));
    if (!v.length) return 0;
    const m = t => v.reduce((a, x) => a + x[t], 0);
    return Math.round(Math.sqrt(m(1) * m(2) / Math.max(0.05, 1 - m(3) / v.length / 100)));
  }
  // Tabla de poder de Fusion Fleet: flota actual, potenciada y la mejor posible con todas tus piezas
  function tablaPoder(S) {
    const hs = S.naves.filter(h => h.k === "caza").sort((x, y) => fuerza(y) - fuerza(x)).slice(0, 100), b = potenciador(S);
    const con = v => { const n = v.length, m = t => v.reduce((a, x) => a + x[t], 0), D = n ? m(3) / n : 0, ms = n ? Math.min(...v.map(x => x[0])) : 0; return { n, atk: m(1), hp: m(2), dg: D, ec: n ? m(4) / n : 0, ve: n ? m(0) / n : 0, vm: ms, sec: TABLA[0].filter(x => x <= ms).length, P: n ? Math.sqrt(m(1) * m(2) / Math.max(0.05, 1 - D / 100)) : 0 }; };
    const todas = PIEZAS.map((_, t) => orden(S, t).flatMap(x => Array(Math.min(100, x.n)).fill(x.v)).concat(S.naves.filter(h => h.p).map(h => valor(t, ...h.p[t]))).sort((x, y) => y - x)), n = Math.min(100, ...todas.map(a => a.length));
    const act = con(hs.map(h => datos(h))), pot = con(hs.map(h => datos(h, b))); pot.sec = act.sec;
    return [act, pot, con(Array.from({ length: n }, (_, i) => todas.map(a => a[i])))];
  }
  const liga = P => LIGAS.reduce((r, l, i) => P >= l[1] ? i : r, 0);
  const registrar = S => { numerar(S); S.pmax = Math.max(S.pmax, poder(S)); };

  // Fusión de naves enteras idénticas (tipo, nivel y estrellas): 2, 3 o 4 según el nivel. Dan una de un nivel más con las mismas estrellas
  const cuantas = l => l <= 5 ? 2 : l <= 10 ? 3 : 4;
  // Solo para las piezas, que sí pueden mezclar estrellas: gana la estrella más repetida; si no hay una, la media a la baja
  function estrellas(hs) {
    const c = {}; hs.forEach(h => { c[h.s] = (c[h.s] || 0) + 1; });
    const m = Math.max(...Object.values(c)), g = Object.keys(c).filter(s => c[s] === m);
    return m > 1 && g.length === 1 ? +g[0] : Math.floor(hs.reduce((a, h) => a + h.s, 0) / hs.length);
  }
  // Grupo que se fusionaría: naves libres y sanas de ese nivel y esas estrellas; sin s, las de menos estrellas que lleguen
  function grupoFusion(S, k, l, s) {
    if (k === "caza" || l >= NIVEL_MAX) return null;
    const n = cuantas(l), hs = S.naves.filter(h => h.k === k && h.l === l && !h.rota && !h.mis);
    for (const e of s ? [s] : [1, 2, 3, 4, 5]) { const g = hs.filter(h => h.s === e); if (g.length >= n) return g.slice(0, n); }
    return null;
  }
  function fusionar(S, k, l, s) {
    const g = grupoFusion(S, k, l, s);
    if (!g) return null;
    S.naves = S.naves.filter(h => !g.includes(h));
    return nave(S, k, l + 1, g[0].s);
  }
  function fusionarTodo(S, k) { let n = 0; for (let l = 1; l < NIVEL_MAX; l++) while (fusionar(S, k, l)) n++; return n; }

  /* Bahía de espera: hasta 300 naves especiales que no caben en sus bahías. S.esp: cuántas hay de cada clase, por "tipo-nivel-estrellas".
     Cuando una nave de la flota vuelve de su misión, se fusiona con las idénticas que esperan (1, 2 o 3 según el nivel) y sube un nivel, sin perder su nombre ni su sitio */
  const ESPERA = 300, clase = (k, l, s) => k + "-" + l + "-" + s;
  const enEspera = S => Object.entries(S.esp).map(([c, n]) => { const [k, l, s] = c.split("-"); return { k, l: +l, s: +s, n }; }).sort((a, b) => b.l - a.l || b.s - a.s);
  const cuantasEsperan = S => Object.values(S.esp).reduce((a, b) => a + b, 0);
  function esperar(S, k, l, s, n = 1) { const c = clase(k, l, s), v = (S.esp[c] || 0) + n; if (v > 0) S.esp[c] = v; else delete S.esp[c]; }
  // Fusiona cada nave con las suyas mientras pueda, empezando por las de menos nivel. Devuelve cómo quedan las que han mejorado
  function mejorar(S, hs) {
    return hs.filter(h => h.k !== "caza" && !h.rota).sort((a, b) => a.l - b.l || b.s - a.s).filter(h => {
      const l0 = h.l; while (h.l < NIVEL_MAX && (S.esp[clase(h.k, h.l, h.s)] || 0) >= cuantas(h.l) - 1) { esperar(S, h.k, h.l, h.s, 1 - cuantas(h.l)); h.l++; }
      return h.l > l0;
    }).map(h => [h.k, h.l, h.s]);
  }
  // Si en la flota no queda ninguna de su tipo y estrellas con su nivel o menos, ya no encontrarán pareja: se fusionan entre sí. Si aun así no caben, lo hacen las demás y, por último, las más flojas van al desguace.
  // Devuelve los escombros de estas y cuántas son
  function ordenarEspera(S) {
    const min = {}; S.naves.forEach(h => { if (h.k !== "caza") min[h.k + h.s] = Math.min(min[h.k + h.s] || 99, h.l); }); let esc = 0, n = 0;
    const une = f => { for (let l = 1; l < NIVEL_MAX; l++) for (const x of enEspera(S)) if (x.l === l && x.n >= cuantas(l) && f(x)) { const v = Math.floor(x.n / cuantas(l)); esperar(S, x.k, l, x.s, -v * cuantas(l)); esperar(S, x.k, l + 1, x.s, v); } };
    une(x => x.l < (min[x.k + x.s] || 99)); if (cuantasEsperan(S) > ESPERA) une(() => cuantasEsperan(S) > ESPERA);
    while (cuantasEsperan(S) > ESPERA) { const x = enEspera(S).pop(); esperar(S, x.k, x.l, x.s, -1); esc += precioDesguace(x); n++; }
    return { esc, n };
  }
  /* A petición del jugador: fusiona las que esperan con sus idénticas libres de la flota, de menos a más nivel y mientras se pueda. En cada una hay una sola de la flota, que sube de nivel sin perder su nombre ni su sitio
     (así no quedan huecos en la bahía), y las demás son de la espera. Devuelve las fusiones: [{ k, l, s, e: cuántas de la espera en cada una, n: cuántas veces }] */
  function fusionarEspera(S) {
    const r = [];
    for (let l = 1; l < NIVEL_MAX; l++) for (const x of enEspera(S).filter(x => x.l === l)) {
      const g = S.naves.filter(h => h.k === x.k && h.l === l && h.s === x.s && lista(S, h)).sort((a, b) => (b.prop ? 1 : 0) - (a.prop ? 1 : 0)), e = cuantas(l) - 1, n = Math.min(g.length, Math.floor(x.n / e));
      if (n) { g.slice(0, n).forEach(h => { h.l++; }); esperar(S, x.k, l, x.s, -n * e); r.push({ k: x.k, l, s: x.s, e, n }); }
    }
    if (r.length) numerar(S); return r;
  }
  const verFusionEspera = S => fusionarEspera({ ...S, naves: S.naves.map(h => ({ ...h })), esp: { ...S.esp } });   // sobre una copia
  // A petición del jugador, con las naves libres: fusiona, completa las bahías y cambia las más flojas por las mejores que esperan.
  // Devuelve cuántas de cada (fu, en, ca) y el detalle por tipo; cambio: la primera que se cambia, que es la más floja por la mejor
  function reforzar(S) {
    const r = { fu: 0, en: 0, ca: 0, tipos: {} }, apunta = (q, k) => { const d = r.tipos[k] = r.tipos[k] || { fu: 0, en: 0, ca: 0 }; r[q]++; return ++d[q] === 1 && d; }, libres = k => S.naves.filter(h => h.k === k && lista(S, h)), funde = () => mejorar(S, S.naves.filter(h => lista(S, h))).forEach(([k]) => apunta("fu", k)); funde();
    ["carguero", "explorador", "acorazado"].forEach(k => {
      const mejor = () => enEspera(S).filter(x => x.k === k).sort((a, b) => valia(b) - valia(a))[0]; let x;
      while (ocupadas(S, k) < BAHIA && (x = mejor())) { esperar(S, k, x.l, x.s, -1); nave(S, k, x.l, x.s); apunta("en", k); }
      for (const h of libres(k).sort((a, b) => valia(a) - valia(b))) { x = mejor(); if (!x || valia(x) <= valia(h)) break; esperar(S, k, x.l, x.s, -1); esperar(S, k, h.l, h.s); const d = apunta("ca", k); if (d) d.cambio = { l: h.l, s: h.s, L: x.l, E: x.s }; h.l = x.l; h.s = x.s; }
    });
    funde(); sumar(S, "esc", ordenarEspera(S).esc); numerar(S); return r;
  }

  const verReforzar = S => reforzar({ ...S, naves: S.naves.map(h => ({ ...h })), esp: { ...S.esp } });   // sobre una copia

  // Taller: repara solo, de una en una, empezando por la más fuerte. Con aleaciones, al instante.
  // Al terminar, la nave espera (h.lis, aún con h.rota) a que el jugador pague el remate para volver a la flota.
  // Única salvedad: vuelve gratis si no puede pagarla ni tiene 10 cargueros con los que traer aleaciones. Sin ella, la partida se queda parada para siempre (medido con simular.js)
  const atascada = (S, h) => S.ale < costeReparar(h) && S.naves.filter(x => x.k === "carguero" && !x.rota).length < FLOTILLA;
  const alta = h => { delete h.rota; delete h.rep; delete h.lis; delete h.leve; };
  const minRep = (S, h) => h.l * (h.leve ? LEVE : 1) * (1 - 0.02 * rend(S, "taller"));   // un minuto por nivel de la nave, −2% por nivel de chasis
  const averiadas = S => S.naves.filter(h => h.rota).sort((a, b) => (b.rep ? 1 : 0) - (a.rep ? 1 : 0) || fuerza(b) - fuerza(a));
  const porReparar = S => averiadas(S).filter(h => !h.lis), reparadas = S => averiadas(S).filter(h => h.lis);
  function taller(S) {
    if (S.naves.some(h => h.rep)) return;
    const h = porReparar(S)[0]; if (h) h.rep = { t0: S.t, t1: S.t + minRep(S, h) };
  }
  // Naves averiadas en orden, con la hora a la que saldrá cada una
  function colaTaller(S) { let t = S.t; return porReparar(S).map(h => { t = h.rep ? h.rep.t1 : t + minRep(S, h); return { h, t }; }); }
  function repararYa(S, i) {
    const h = S.naves.find(x => x.i === i);
    if (!h || !h.rota || S.ale < costeReparar(h)) return false;
    S.ale -= costeReparar(h); alta(h); taller(S); return true;
  }
  // Si no alcanza para todas, empieza por las más fuertes
  // Lo que se puede pagar ahora, de la más fuerte a la más débil; las que no alcanzan se saltan
  function pagables(S, l = porReparar(S)) { let q = S.ale; const hs = l.filter(h => { const c = costeReparar(h); if (c > q) return false; q -= c; return true; }); return { hs, coste: S.ale - q }; }
  function repararYaTodas(S) {
    const { hs, coste } = pagables(S); S.ale -= coste; hs.forEach(alta); taller(S); return hs.length;
  }
  function reincorporarTodas(S) { const { hs, coste } = pagables(S, reparadas(S)); S.ale -= coste; hs.forEach(alta); return hs.length; }

  // Misiones por flotillas
  // Cazas, como en Fusion Fleet: hasta 5 minutos de ida, según el más lento, 10 de acción y otro tanto de vuelta.
  // Las demás naves tardan una hora en total
  const IDA = 5, ACCION = 10, LARGA = 50;
  const ida = (k, sn, vp) => MISIONES[k].larga ? IDA : Math.max(1 / 60, IDA * Math.min(1, velocidad(sn) / vp));
  const accion = k => MISIONES[k].larga ? LARGA : ACCION;
  const velocidad = sn => TABLA[0][sn - 1];                  // la que exige cada sector a los cazas
  const alcanza = (h, sn) => !sn || (h.p ? unidad(h)[0] >= velocidad(sn) : h.l >= sn);   // a las demás naves les pide su nivel
  const pesoCombate = h => { const v = unidad(h); return v[1] * v[2] / (1 - v[3] / 100); };
  const idsDe = fl => fl.flatMap(f => f.s);
  const busca = (S, ids) => { const c = new Set(ids); return S.naves.filter(h => c.has(h.i)); };
  function libresPara(S, k, sn, fl = []) {
    const u = new Set(idsDe(fl));
    return S.naves.filter(h => navesDe(k).includes(h.k) && lista(S, h) && !u.has(h.i) && alcanza(h, sn));
  }
  const criterio = k => k === "exploracion" || k === "investigacion" ? explora : k === "ghalla" ? h => explora(h) + escaneo(h) : k === "gcarga" ? h => carga(h) : k === "transporte" ? h => mult(h) * 100 - h.l : pesoCombate;   // cargueros: más estrellas y, a igualdad, los de menos nivel, que dejan libres a los altos
  const porValor = k => { const c = criterio(k); return (a, b) => c(b) - c(a); };
  const insigniaDe = (S, k, f) => { const hs = busca(S, f.s); return (hs.find(h => h.i === f.f) || hs.sort((a, b) => k === "exploracion" ? explora(b) - explora(a) : unidad(b)[4] - unidad(a)[4])[0] || {}).i; };
  const trocear = hs => { const r = []; for (let i = 0; i < hs.length; i += FLOTILLA) r.push({ s: hs.slice(i, i + FLOTILLA).map(h => h.i), f: 0 }); return r; };
  // "Seleccionar mejores": hasta 100 naves; en exploración, una buena insignia por flotilla
  function mejores(S, k, sn) {
    const p = libresPara(S, k, sn).sort(porValor(k));
    if (k === "exploracion") {
      const l = p.slice(0, MAX_NAVES), n = Math.floor(l.length / FLOTILLA); if (!n) return trocear(l);
      const fl = l.slice(0, n).map(h => ({ s: [h.i], f: h.i })); l.slice(n, n * FLOTILLA).forEach((h, j) => fl[j % n].s.push(h.i));
      return fl.concat(trocear(l.slice(n * FLOTILLA)));
    }
    return navesDe(k).flatMap(n => trocear(p.filter(h => h.k === n).slice(0, MAX_NAVES)));
  }
  // "Formar una flotilla": añade las 10 mejores que queden libres
  function flotilla(S, k, sn, fl, nave = MISIONES[k].nave) {
    fl = fl.filter(f => f.s.length); const van = busca(S, idsDe(fl)).filter(h => h.k === nave).length;
    return fl.concat(trocear(libresPara(S, k, sn, fl).filter(h => h.k === nave).sort(porValor(k)).slice(0, Math.min(FLOTILLA, MAX_NAVES - van))));
  }

  // Combate por rondas de Fusion Fleet. Aquí las naves vencidas vuelven averiadas en lugar de perderse
  const vivas = a => a.filter(x => x.hp > 0), empuje = (a, b) => (b.hp + b.atk * 10) - (a.hp + a.atk * 10);
  function batalla(mias, rivales) {
    const my = mias.map(x => ({ ...x })), en = rivales.map(x => ({ ...x })), log = []; let n = 0;
    const golpe = (A, B) => { const d = B.map(() => 0); let t = 0; A.forEach((a, i) => { const j = i % B.length; d[j] += a.atk * (1 - B[j].dg / 100); }); B.forEach((b, j) => { b.hp -= d[j]; t += d[j]; }); return t; };
    while (vivas(my).length && vivas(en).length && n < 400) {
      n++; const A = vivas(my).sort(empuje), x = golpe(A, vivas(en).sort(empuje)), C = vivas(en).sort(empuje), y = C.length ? golpe(C, A) : 0;
      log.push([Math.round(x), Math.round(y), vivas(my).length, vivas(en).length]);
    }
    return { win: vivas(my).length > 0 && !vivas(en).length, lost: my.filter(a => a.hp <= 0).map(a => a.i), kills: en.filter(a => a.hp <= 0).length, ev: en.filter(a => a.hp <= 0).reduce((a, x) => a + (x.lv || 0), 0), log };
  }
  const aUnidad = b => h => { const v = unidad(h, b); return { i: h.i, atk: v[1], hp: v[2], dg: v[3] }; };
  const riesgoDe = (r, n, N) => { const f = r.lost.length / (n || 1); return r.win ? (f === 0 ? 0 : f < 0.1 ? 1 : 2) : r.kills >= N / 2 ? 3 : 4; };
  const RIESGO = [["🟢", "Sin averías previstas"], ["🟡", "Pocas averías"], ["🟠", "Averías importantes"], ["🔴", "Derrota probable"], ["⚫", "Derrota segura"]];
  const azar = (n, az = Math.random) => Math.floor(az() * n);
  // Flota rival: [vida, ataque, esquive, nivel]
  // Los rivales de Fusion Fleet. En el asedio son los mismos que en el combate, pero acorazados: diez veces la vida y el ataque
  function naveRival(k, sn, az) {
    const el = k === "hallazgo", q = k === "asedio" ? 10 : 1, lv = el ? Math.min(15, sn + azar(2, az)) : sn === 1 || sn === 15 ? sn : sn - 1 + azar(3, az), m = () => MULT[el ? 4 : k === "exploracion" ? 2 + azar(3, az) : azar(5, az)];
    return [q * TABLA[2][lv - 1] * m(), q * TABLA[1][lv - 1] * m(), TABLA[3][lv - 1] * m(), lv];
  }
  function flotaRival(k, sn, az) {
    const ex = sn <= 5 ? azar(11, az) : sn <= 10 ? azar(31, az) - 10 : azar(46, az) - 15;
    return Array.from({ length: 5 * sn + ex }, () => naveRival(k, sn, az)).sort((a, b) => (b[0] + b[1] * 10) - (a[0] + a[1] * 10));
  }
  const rivalUnidad = e => ({ hp: e[0], atk: e[1], dg: e[2], lv: e[3] });
  const rivalesMedios = sn => 5 * sn + (sn <= 10 ? 5 : 7);
  /* Riesgo: se libran SIMULACROS batallas de prueba contra flotas como las que pueden aparecer y se cuenta lo que pasa. Un solo rival medio engañaba: el verde más alto fallaba a menudo.
     Verde es que no hay averías en ninguna. Los sorteos salen de una semilla fija: la misma flota da siempre el mismo resultado */
  const SIMULACROS = 100, dado = s => () => { s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  function simulacros(mias, rival, N = SIMULACROS) {
    const l = []; let ok = 0, der = 0, av = 0;
    for (let j = 0; j < N; j++) {
      if (j === 20 && l.every(x => x === 4)) { N = 20; break; }   // derrota segura: no hace falta seguir
      const en = rival(), r = prueba(mias, en); l.push(riesgoDe(r, mias.length, en.length)); if (!r.lost.length && r.win) ok++; else { av += r.lost.length; if (!r.win) der++; }
    }
    l.sort((a, b) => a - b); const medio = l[Math.floor(N / 2)];
    return { r: ok === N ? 0 : medio >= 3 ? medio : Math.max(1, Math.min(2, l[Math.floor(0.9 * N)])), N, ok, der, av: ok < N ? av / (N - ok) : 0 };   // av: averiadas de media cuando las hay
  }
  // La misma cuenta que batalla(), sin registro de rondas y mucho más rápida: cada bando se mantiene ordenado de una ronda a otra. a: tuyas; b: rivales [vida, ataque, esquive]
  function prueba(a, b) {
    const bando = (l, hp, atk, dg) => l.map((x, i) => ({ i, hp: hp(x), atk: atk(x), q: 1 - dg(x) / 100, v: 0 })), A0 = bando(a, x => x.hp, x => x.atk, x => x.dg), B0 = bando(b, x => x[0], x => x[1], x => x[2]); let A = A0, B = B0, n = 0;
    const orden = l => { for (const x of l) x.v = x.hp + x.atk * 10; for (let i = 1; i < l.length; i++) { const x = l[i]; let j = i - 1; while (j >= 0 && (l[j].v < x.v || l[j].v === x.v && l[j].i > x.i)) { l[j + 1] = l[j]; j--; } l[j + 1] = x; } return l; };
    const golpe = (X, Y) => { const d = new Float64Array(Y.length), m = Y.length; for (let i = 0, j = 0; i < X.length; i++) { d[j] += X[i].atk * Y[j].q; if (++j === m) j = 0; } for (let j = 0; j < m; j++) Y[j].hp -= d[j]; }, viva = x => x.hp > 0;
    orden(A); orden(B);
    while (A.length && B.length && n++ < 400) { golpe(A, B); B = orden(B.filter(viva)); if (B.length) { golpe(B, A); A = orden(A.filter(viva)); } }
    return { win: A.length > 0 && !B.length, lost: { length: a.length - A.length }, kills: b.length - B.length };
  }
  const firma = l => l.map(x => x.atk + "," + x.hp + "," + x.dg).join(";"), previos = new Map();
  // Riesgo de un sector antes de salir. Recuerda los últimos calculados
  function pronostico(S, k, sn, ids) {
    if (!ids.length || !probRival(k, sn)) return null;
    const a = busca(S, ids).map(aUnidad(potenciador(S))), c = k + sn + "|" + firma(a); if (previos.has(c)) return previos.get(c);
    if (previos.size > 60) previos.clear();
    const az = dado(sn * 7919 + k.length), v = simulacros(a, () => flotaRival(k, sn, az)); previos.set(c, v); return v;
  }
  const riesgoPrevio = (S, k, sn, ids) => { const v = pronostico(S, k, sn, ids); return v && v.r; };
  const probRival = (k, sn) => k === "exploracion" ? Math.min(0.99, 0.066 * sn) : k === "transporte" || k === "investigacion" ? 0 : 1;
  const costePartes = sn => 10 * sn;
  // Materia de Fusion Fleet: [grupo, mínimo, máximo] por misión lograda
  const materiaDe = sn => { const g = grupo(sn), lo = [10 * (sn - 1), 80 + 20 * (sn - 6), 400 + 100 * (sn - 11)][g]; return [g, lo, lo + [20, 40, 200][g]]; };
  // Escombros: 5 por nivel de cada rival destruido y un 5% más por sector (en exploración, sin extra). Un asedio ganado los multiplica por 10
  const escombrosDe = (k, sn, ev, gana) => Math.round((k === "asedio" && gana ? 10 : 1) * 5 * ev * (k === "exploracion" ? 1 : 1 + 0.05 * sn));

  const SIN_MATERIA = { transporte: 1, investigacion: 1, convoy: 1, piratas: 1, armada: 1, gcarga: 1, ghalla: 1 };
  function previsto(S, k, sn, fl, carg) {
    const M = MISIONES[k], ids = idsDe(fl), hs = busca(S, ids), b = potenciador(S), gan = {}, rq = velocidad(sn), llenas = fl.filter(f => f.s.length === FLOTILLA).length;
    const vel = hs.length ? Math.min(...hs.map(h => unidad(h)[0])) : 0, vp = hs.length ? Math.min(...hs.map(h => unidad(h, b)[0])) : rq;
    const min = accion(k) + 2 * ida(k, sn, vp), mat = SIN_MATERIA[k] ? null : materiaDe(sn); let naves = 0;
    if (k === "combate" || k === "hallazgo" || k === "asedio") gan.esc = escombrosDe(k, sn, rivalesMedios(sn) * sn, true);
    if (k === "transporte") gan[carg || "ale"] = hs.reduce((a, h) => a + carga(h, sn), 0);
    if (k === "investigacion") { gan.pz = hs.reduce((a, h) => a + seguro(explora(h)), 0); naves = hs.reduce((a, h) => a + seguro(escaneo(h)), 0); }
    if (k === "exploracion") gan.pz = Math.round(fl.filter(f => f.s.length === FLOTILLA).reduce((a, f) => a + Math.min(1, explora(hs.find(h => h.i === insigniaDe(S, k, f)) || hs[0]) / 100), 0));
    const av = !hs.length ? "Elige naves" : hs.length > MAX_NAVES ? "Máximo 100 naves" : hs.length !== ids.length || hs.some(h => !lista(S, h) || M.nave !== h.k) ? "Hay naves no disponibles"
      : hs.some(h => !alcanza(h, sn)) ? "Alguna nave no alcanza " + (M.nave === "caza" ? "la velocidad" : "el nivel del sector") : k === "exploracion" && !llenas ? "Necesitas una flotilla de 10 naves" : hs.length < FLOTILLA ? "Necesitas al menos 10 naves"
      : k === "hallazgo" && S.pi < costePartes(sn) ? "Faltan partes de hallazgo" : "";
    return { av, min, gan, mat, naves, vel, vp, rq, llenas, n: hs.length, prob: probRival(k, sn) };
  }
  // Transporte: el sector donde tus 100 mejores cargueros libres traen más carga
  const mejorSector = S => SECTORES.map((_, i) => { const q = previsto(S, "transporte", i + 1, mejores(S, "transporte", i + 1)); return q.av ? 0 : q.gan.ale; }).reduce((b, x, i, l) => x > l[b] ? i : b, 0) + 1;
  // o.au: contadores de la automatización. o.sigue: una automática que se repite, que ya tenía sitio
  function lanzar(S, k, sn, fl, o = {}) {
    fl = fl.filter(f => f.s.length).map(f => ({ s: f.s.slice(), f: insigniaDe(S, k, f) }));
    const q = previsto(S, k, sn, fl, o.carg); if (q.av || !o.sigue && sinSitio(S)) return null;
    const ids = idsDe(fl), m = { i: S.id++, k, sn, carg: o.carg, fl, ids, gan: q.gan, t0: S.t, t1: S.t + (q.min - accion(k)) / 2, enc: Math.random() < q.prob ? 1 : 0 };
    if (o.au) m.au = o.au;
    if (k === "hallazgo") { m.pp = costePartes(sn); S.pi -= m.pp; }
    if (m.enc) {
      m.en = flotaRival(k, sn);
      const b = potenciador(S), li = busca(S, fl.map(f => f.f)).sort((x, y) => unidad(y)[4] - unidad(x)[4])[0], e = li ? unidad(li, b)[4] / 100 : 0;
      m.fs = li && li.n; m.rv = m.en.map(() => Math.random() < e ? 1 : 0);
    }
    S.mis.push(m); busca(S, ids).forEach(h => { h.mis = m.i; }); return m;
  }
  const llegada = m => m.t1 - m.t0;
  const pendiente = (S, m) => !!m.enc && !m.dec && S.t >= m.t1;
  // Compara tu flota con lo que hayas escaneado; lo que falta se estima con lo visto
  const informe = (S, m) => comparar(busca(S, m.ids).map(aUnidad(potenciador(S))), m, m.k), vistos = new WeakMap();
  // Con toda la flota rival escaneada, el resultado es seguro; si falta alguna, se simula con naves del sector en el lugar de las que no se han visto
  function arriesga(a, m, k, vis) {
    const c = vis + "|" + firma(a), y = vistos.get(m); if (y && y.c === c) return y.v;
    const az = dado(m.en.length * 7919 + Math.round(m.t0 * 60)), v = simulacros(a, () => m.en.map((e, j) => m.rv[j] ? e : naveRival(k, m.sn, az)), vis === m.en.length ? 1 : SIMULACROS); vistos.set(m, { c, v }); return v;
  }
  function comparar(a, m, tipo) {
    const vis = m.en.filter((_, j) => m.rv[j]), k = vis.length, N = m.en.length; let u = 0;
    const en = k ? m.en.map((e, j) => rivalUnidad(m.rv[j] ? e : vis[u++ % k])) : [], S1 = (l, c) => l.reduce((x, y) => x + y[c], 0), sim = k ? arriesga(a, m, tipo, k) : null;
    return { sim, n: a.length, atk: S1(a, "atk"), hp: S1(a, "hp"), dg: S1(a, "dg") / (a.length || 1), N, k, eAtk: S1(en, "atk"), eHp: S1(en, "hp"), eDg: k ? S1(en, "dg") / N : 0, lv: k ? vis.reduce((x, e) => x + e[3], 0) / k : 0, r: sim && sim.r };
  }
  function combatir(S, i) {
    const m = S.mis.find(x => x.i === i); if (!m || !pendiente(S, m)) return false;
    const r = batalla(busca(S, m.ids).map(aUnidad(potenciador(S))), m.en.map(rivalUnidad));
    m.dec = "c"; m.win = r.win; m.lost = r.lost; m.kills = r.kills; m.ev = r.ev; m.log = r.log; m.pp = 0;
    m.tv = S.t + (r.win || m.k !== "exploracion" ? m.dura || accion(m.k) : 0); m.t2 = m.tv + llegada(m); return true;
  }
  function retirarse(S, i) {
    const m = S.mis.find(x => x.i === i); if (!m || !pendiente(S, m)) return false;
    m.dec = "r"; m.tv = S.t; m.t2 = S.t + llegada(m); return true;
  }
  function detener(S, i) { const m = S.mis.find(x => x.i === i); if (!m || !m.au) return false; resumen(S, m, "la has detenido tú; la misión en curso termina con normalidad."); delete m.au; return true; }
  // Todas las automáticas de un tipo, con un solo resumen que suma sus cuentas. Devuelve cuántas eran
  function detenerTipo(S, k) {
    const l = S.mis.filter(m => m.k === k && m.au), a = {}; if (l.length < 2) return l.length && detener(S, l[0].i) ? 1 : 0;
    l.forEach(m => { Object.entries(m.au).forEach(([x, n]) => { a[x] = (a[x] || 0) + n; }); delete m.au; });
    resumen(S, { k, sn: 0, n: l.length, au: a }, "las has detenido todas; las misiones en curso terminan con normalidad."); return l.length;
  }
  const resumen = (S, m, why) => { S.an.unshift({ k: m.k, sn: m.sn, why, a: m.au, ...(m.n ? { n: m.n } : {}) }); S.an.length = Math.min(S.an.length, 10); };

  // Regreso: botín, averías, rescates y hallazgos
  function volver(S, m) {
    const hs = busca(S, m.ids), lost = new Set(m.lost || []), gana = !m.enc ? m.win !== false : m.dec === "c" && m.win, x = { t: S.t, k: m.k, sn: m.sn, n: m.ids.length, dec: m.dec || "", enc: m.enc, win: gana, av: lost.size, ne: m.en ? m.en.length : 0, lv: m.en ? m.en.reduce((a, e) => a + e[3], 0) / m.en.length : 0, kills: m.kills || 0, b: {}, pz: [], res: 0, esp: 0, log: m.log };
    if (m.pt) x.pt = { n: m.pt.n, lv: m.pt.lv, ac: m.pt.ac, r: m.pt.r, carg: m.pt.carg };
    hs.forEach(h => { delete h.mis; if (lost.has(h.i)) { h.rota = 1; if (m.pt && m.pt.r) h.leve = 1; } });
    const dar = (k, n) => { if (!n) return; const a = typeof k === "number" ? S.mat[k] : S[k]; sumar(S, k, n); x.b[k] = (x.b[k] || 0) + Math.round((typeof k === "number" ? S.mat[k] : S[k]) - a); };
    if (m.ev) dar("esc", Math.round((m.pt && m.win ? botinPirata(m.pt.en) : escombrosDe(m.k, m.sn, m.ev, m.win)) * (1 + bonusMundo(S))));   // también en la derrota, por lo destruido
    if (gana) {
      const g = m.gan;
      if (m.p !== undefined) { dar("esc", g.esc); MATERIAS.forEach((_, n) => dar(n, g["m" + n])); }   // misión de una versión anterior
      else if (!SIN_MATERIA[m.k]) { const [q, lo, hi] = materiaDe(m.sn); dar(q, lo + azar(hi - lo + 1)); }
      if (m.pt && g.esc) dar("esc", Math.round(g.esc * (1 + bonusMundo(S))));
      dar("ale", g.ale); dar("plasma", g.plasma);
      const w = PESOS_NIVEL.slice(0, m.sn), pieza = () => [sortear(w) + 1, sortear(PESOS) + 1];
      if (m.k === "investigacion" || m.k === "ghalla") {
        // En un agujero de gusano, el tope es el nivel de cada explorador, y el riesgo mejora lo que se encuentra
        const halla = m.k === "ghalla" ? h => () => [sortear(mejora(PESOS_NIVEL, m.pt.r).slice(0, h.l)) + 1, sortear(mejora(PESOS, m.pt.r)) + 1] : () => pieza, suma = h => { const a = azar(5), p = halla(h)(); S.piezas[ix(a, ...p)]++; x.pz.push([a, ...p]); };
        x.nv = [];
        hs.forEach(h => {
          if (Math.random() < seguro(explora(h))) suma(h);
          if (Math.random() >= seguro(escaneo(h))) return;
          const k = Object.keys(NAVES)[azar(4)], p = halla(h)();
          if (k === "caza") {
            const q = PIEZAS.map(halla(h)), r = resumir({ p: q }); x.nv.push([k, r.l, r.s]); rescatar(S, q, x);
          } else { x.nv.push([k, ...p]); if (ocupadas(S, k) < bahia(S, k)) nave(S, k, ...p); else { esperar(S, k, ...p); x.es = (x.es || 0) + 1; } }
        });
      }
      const sanas = m.fl.filter(f => f.s.length === FLOTILLA && !f.s.some(i => lost.has(i)));
      if (m.k === "exploracion" && !m.p) {
        sanas.forEach(f => { const l = S.naves.find(h => h.i === f.f); if (l && Math.random() < explora(l) / 100) { const t = azar(5), p = pieza(); S.piezas[ix(t, ...p)]++; x.pz.push([t, ...p]); } });
        S.pi += m.sn; x.pi = m.sn;
      }
      if ((m.k === "exploracion" || m.k === "combate" || m.k === "asedio") && !m.p) sanas.forEach(() => {
        if (Math.random() >= (m.k === "exploracion" ? 0.3 : 0.2)) return;
        x.res++; rescatar(S, PIEZAS.map(pieza), x, m);
      });
      // Piratas: cada flotilla que vuelve entera puede traer una de las naves rivales, al azar
      if (m.pt && m.pt.en) sanas.forEach(() => {
        if (Math.random() >= 0.2) return; const [l, s, a] = m.pt.en[azar(m.pt.en.length)];
        if (!a) { x.res++; rescatar(S, PIEZAS.map(() => [l, s]), x, m); return; }
        (x.nv = x.nv || []).push(["acorazado", l, s]); if (ocupadas(S, "acorazado") < bahia(S, "acorazado")) nave(S, "acorazado", l, s); else { esperar(S, "acorazado", l, s); x.es = (x.es || 0) + 1; }
      });
      if (m.k === "hallazgo") {
        const p = PIEZAS.map(() => [m.sn, sortear(PESOS) + 1]); x.el = resumir({ p }).s; rescatar(S, p, x, m, 2);
      }
    }
    if (navesDe(m.k).some(k => k !== "caza")) {   // se fusionan con las que esperan las naves que vuelven y, si han llegado nuevas, también las que estén libres
      const suyas = new Set(m.ids), fu = mejorar(S, hs).concat(x.es ? mejorar(S, S.naves.filter(h => lista(S, h) && !suyas.has(h.i))) : []); if (fu.length) x.fu = fu;
      const q = ordenarEspera(S); if (q.n) { dar("esc", q.esc); x.dg = q.n; }
    }
    if (m.k === "hallazgo" && m.pp) { S.pi += m.pp; x.dev = m.pp; }
    if (x.pz.length) x.tp = punteras(S, x.pz);
    S.inf.unshift(x); {   // 30 informes de cazas y 30 de naves especiales; las rondas, solo en los 10 últimos de cada grupo
      const v = [0, 0]; S.inf = S.inf.filter(y => { const n = v[+especial(y.k)]++; if (n >= 10) delete y.log; return n < 30; });
    }
    if (!m.au) return;
    const a = m.au, mas = (k, n) => { if (n) a[k] = (a[k] || 0) + n; };
    mas("c", 1); mas("pz", x.pz.length); mas("res", x.res); mas("nv", (x.nv || []).length); mas("fu", (x.fu || []).length); mas("ds", (x.su || 0) + (x.dc || 0)); mas("av", x.av); mas("rt", x.dec === "r" ? 1 : 0); mas("w", x.dec === "c" && x.win ? 1 : 0); mas("pi", x.pi); mas("el", x.el ? 1 : 0); Object.keys(x.b).forEach(k => mas("b" + k, x.b[k]));
    let why = "";
    if (x.av) why = "hay " + x.av + (x.av > 1 ? " naves averiadas" : " nave averiada") + ", así que la flota vuelve al hangar.";
    else if (S.t - S.vis > 2880) why = "han pasado 48 horas sin que entraras.";
    else { const q = previsto(S, m.k, m.sn, m.fl, m.carg); if (q.av) why = q.av.toLowerCase() + "."; else lanzar(S, m.k, m.sn, m.fl, { carg: m.carg, au: a, sigue: 1 }); }
    if (why) resumen(S, m, why);
  }
  // Avanza las misiones hasta el instante actual. En automático solo se combate si no se prevén averías
  function moverMisiones(S) {
    let n = 0;
    S.mis.slice().forEach(m => {
      if (!m.t2 && S.t >= m.t1) {
        if (!m.enc) { if (m.pt && m.pt.r) m.lost = m.ids.filter(() => Math.random() < averiarse(m.pt.r)); m.tv = m.t1 + (m.dura || accion(m.k)); m.t2 = m.tv + llegada(m); n++; }
        else if (m.pt) { combatir(S, m.i); n++; }   // ya se sabía a quién iba a encontrar
        else if (m.au) { if (informe(S, m).r === 0) combatir(S, m.i); else retirarse(S, m.i); n++; }
        else if (!m.avi) { m.avi = 1; n++; anotar(S, MISIONES[m.k].n + " en el sector " + SECTORES[m.sn - 1] + ": flota rival detectada. Decide si combatir o retirarte."); }
      }
      if (m.t2 && S.t >= m.t2) { S.mis = S.mis.filter(x => x !== m); volver(S, m); n++; }
    });
    return n;
  }

  /* Puntos del radar: lo que encuentra el escáner fuera de los sectores. S.rad.u: cuándo se usó cada escaneo; S.rad.p: puntos sin visitar. Cada escaneo cuesta PLASMA_RADAR, se puede repetir
     a las 4 horas y encuentra de 1 a 3 puntos de cada clase (ESCANEOS), que duran de 90 a 120 minutos. Al enviarle una flota, el punto pasa a su misión (m.pt) y ya no desaparece. q: sitio en el mapa, distinto en cada punto */
  const PUNTOS = { convoy: convoyAlAzar, piratas: piratasAlAzar, armada: armadaAlAzar, agujero: agujeroAlAzar }, ESCANEOS = { piratas: ["piratas", "armada"], convoy: ["convoy"], anomalias: ["agujero"] }, ESPERA_RADAR = 240, PLASMA_RADAR = 1000, VIDA_PUNTO = [90, 120], NAVES_PUNTO = 400;
  const proximoRadar = (S, k) => S.rad.u[k] === undefined ? 0 : S.rad.u[k] + ESPERA_RADAR;
  // Escaneos posibles ahora, de todos los tipos o solo de uno
  const escaneables = (S, k) => Object.keys(ESCANEOS).filter(x => (!k || x === k) && S.t >= proximoRadar(S, x));
  const costeRadar = (S, k) => PLASMA_RADAR * escaneables(S, k).length;
  function escanearRadar(S, k) {
    const l = escaneables(S, k), c = costeRadar(S, k), r = []; if (!l.length || S.plasma < c) return null;
    S.plasma -= c;
    l.forEach(z => { S.rad.u[z] = S.t; ESCANEOS[z].forEach(x => { for (let n = 1 + azar(3); n > 0; n--) {
      const usados = new Set([...S.rad.p, ...S.mis.map(m => m.pt).filter(Boolean)].map(p => p.q)), libres = Array.from({ length: 24 }, (_, q) => q).filter(q => !usados.has(q)).slice(0, Math.max(1, 12 - usados.size));
      const p = { i: S.id++, k: x, q: libres[azar(libres.length)], t0: S.t, t1: S.t + VIDA_PUNTO[0] + (VIDA_PUNTO[1] - VIDA_PUNTO[0]) * Math.random(), ...PUNTOS[x]() }; S.rad.p.push(p); r.push(p);
    } }); });
    return r;
  }
  // De 1 a 400 cargueros de niveles parecidos. Escombros: los de destruirlos como si fueran cazas. Además, del 10 al 90% de lo que podían cargar, en plasma, en aleaciones o repartido
  function convoyAlAzar() {
    const n = 1 + azar(NAVES_PUNTO), base = 1 + azar(15), l = Array.from({ length: n }, () => ({ l: Math.max(1, Math.min(15, base - 2 + azar(5))), s: sortear(PESOS) + 1 })), nv = l.map(h => h.l);
    const hay = Math.round(l.reduce((a, h) => a + carga(h), 0) * (0.1 + 0.8 * Math.random())), parte = [0, 1, Math.random()][azar(3)], ale = Math.round(hay * parte);
    return { n, lv: nv.reduce((a, b) => a + b) / n, de: Math.min(...nv), a: Math.max(...nv), gan: { esc: 5 * nv.reduce((a, b) => a + b), ale, plasma: hay - ale } };
  }
  /* Piratas: de 1 a 400 cazas de niveles parecidos, más a menudo pocos que muchos. en: [nivel, estrellas] de cada uno. Empiezan la mitad y se incorporan hasta estar todos justo al desaparecer.
     Ninguna flota es invencible: si los 100 mejores cazas posibles no pudieran con ella al completo, lleva menos naves */
  const pirata = ([l, s, a]) => { const v = unidad(a ? { k: "acorazado", l, s } : { p: PIEZAS.map(() => [l, s]) }); return [v[2], v[1], v[3], l]; };
  const IDEAL = { b: PIEZAS.map((_, t) => mejorPiezaPosible(t) / 100) };
  function mejorPiezaPosible(t) { const S = { piezas: Array(375).fill(0), naves: [] }; S.piezas[ix(t, 15, 5)] = 1; return mejorPieza(S, t)[2]; }
  // Victoria: el doble de escombros, y los acorazados valen diez veces más, como en un asedio
  const botinPirata = en => 10 * en.reduce((a, [l, , q]) => a + l * (q ? 10 : 1), 0);
  const ideal = () => IDEAL.l = IDEAL.l || Array.from({ length: MAX_NAVES }, (_, i) => aUnidad(IDEAL.b)({ i, p: PIEZAS.map(() => [15, 5]) }));
  function piratasAlAzar() {
    const base = 1 + azar(15); let en = Array.from({ length: Math.ceil(NAVES_PUNTO * Math.random() ** 1.5) || 1 }, () => [Math.max(1, Math.min(15, base - 2 + azar(5))), azar(5) + 1]);
    while (!prueba(ideal(), en.map(pirata)).win) en = en.slice(0, Math.floor(en.length * 0.92));
    return { en };
  }
  // Armada: completa desde el principio y hasta con la mitad de acorazados. La medida son los 100 mejores cazas y los 100 mejores acorazados posibles
  function armadaAlAzar() {
    const base = 1 + azar(15), parte = Math.random() / 2; let en = Array.from({ length: Math.ceil(NAVES_PUNTO * Math.random() ** 1.5) || 1 }, () => { const e = [Math.max(1, Math.min(15, base - 2 + azar(5))), azar(5) + 1]; return Math.random() < parte ? [...e, 1] : e; });
    const mia = ideal().concat(IDEAL.a = IDEAL.a || Array.from({ length: MAX_NAVES }, (_, i) => aUnidad(IDEAL.b)({ i: 100 + i, k: "acorazado", l: 15, s: 5 })));
    while (!prueba(mia, en.map(pirata)).win) en = en.slice(0, Math.floor(en.length * 0.92));
    return { en, fija: 1 };
  }
  const hayPiratas = (p, t) => p.fija ? p.en : p.en.slice(0, Math.max(1, Math.round(p.en.length * (0.5 + 0.5 * Math.max(0, Math.min(1, (t - p.t0) / (p.t1 - p.t0)))))));
  // Piratas que habrá en un momento: cuántos, niveles y estrellas
  function censo(p, t) { const e = p.en ? hayPiratas(p, t) : null; return e ? { n: e.length, ac: e.filter(x => x[2]).length, lv: e.reduce((a, x) => a + x[0], 0) / e.length, de: Math.min(...e.map(x => x[0])), a: Math.max(...e.map(x => x[0])), s: e.reduce((a, x) => a + x[1], 0) / e.length } : p; }
  /* Agujeros de gusano: p.r, riesgo de 1 a 5. Cada nave tiene un 15% por estrella de volver con averías leves, aunque trae igualmente lo suyo.
     Los cargueros cargan de 4 a 8 veces lo de su nivel. Lo que hallan los exploradores mejora: cada nivel y cada estrella de más pesa un 5% más por cada punto de riesgo */
  const multiplo = r => r + 3, averiarse = r => 0.15 * r, mejora = (pesos, r) => pesos.map((x, i) => x * (1 + 0.05 * r * i));
  function agujeroAlAzar() { const r = 1 + azar(5); return Math.random() < 0.5 ? { k: "ghalla", r } : { k: "gcarga", r, carg: Math.random() < 0.5 ? "ale" : "plasma" }; }
  // La flotilla más débil: cuando no hay combate, los mejores pueden quedarse en casa
  const masDebil = (S, k) => trocear(libresPara(S, k, 0).sort(porValor(k)).slice(-FLOTILLA));
  // Propulsores del astillero: un 2% más de velocidad por nivel en las misiones a los puntos del radar, de principio a fin
  const prisa = S => 1 + 0.02 * rend(S, "astillero"), idaPunto = S => IDA / prisa(S);
  // Lo que pasará si sale ahora esta flota. Si hay combate, contra los que habrá al llegar
  function previstoPunto(S, p, fl) {
    const ids = idsDe(fl), hs = busca(S, ids), solo = p.k === "convoy", en = p.en ? hayPiratas(p, S.t + idaPunto(S)) : null, gan = solo ? p.gan : p.k === "gcarga" ? { [p.carg]: hs.reduce((a, h) => a + carga(h) * multiplo(p.r), 0) } : p.k === "ghalla" ? { pz: hs.reduce((a, h) => a + seguro(explora(h)), 0), nv: hs.reduce((a, h) => a + seguro(escaneo(h)), 0) } : { esc: botinPirata(en) }, dura = (hs.some(h => h.k === "acorazado") ? LARGA : accion(p.k)) / prisa(S);
    const av = S.t + idaPunto(S) > p.t1 ? "Desaparecerá antes de que llegues" : !ids.length ? "Elige naves" : hs.length !== ids.length || hs.some(h => !lista(S, h) || !navesDe(p.k).includes(h.k)) ? "Hay naves no disponibles" : navesDe(p.k).some(k => hs.filter(h => h.k === k).length > (solo ? FLOTILLA : MAX_NAVES)) ? solo ? "Basta con una flotilla" : "Máximo 100 naves" : ids.length < FLOTILLA ? "Necesitas 10 naves" : "";
    return { av, min: dura + 2 * idaPunto(S), dura, gan, en, averias: p.r ? ids.length * averiarse(p.r) : 0, arreglo: p.r ? Math.round(hs.reduce((a, h) => a + costeReparar({ l: h.l, lis: 1, leve: 1 }), 0) * averiarse(p.r)) : 0, llenas: fl.filter(f => f.s.length === FLOTILLA).length };
  }
  // Informe del combate: se conoce a todos los rivales, así que el resultado es seguro. Recuerda los últimos de cada punto
  const vistas = new WeakMap();
  function informePunto(S, p, ids) {
    const en = hayPiratas(p, S.t + idaPunto(S)), hs = busca(S, ids), a = hs.map(aUnidad(potenciador(S))), c = en.length + "|" + firma(a), y = vistas.get(p) || new Map(), con = r => ({ ...r, caen: r.caen.map(j => hs[j]) }); if (y.has(c)) return con(y.get(c));   // caen: las naves que volverían averiadas
    const m = { en: en.map(pirata), rv: en.map(() => 1), t0: 0 }, mal = new Set(batalla(a, m.en.map(rivalUnidad)).lost), r = { m, v: comparar(a, m, p.k), caen: a.map((x, j) => mal.has(x.i) ? j : -1).filter(j => j >= 0) }; if (y.size > 5) y.clear(); y.set(c, r); vistas.set(p, y); return con(r);
  }
  // Las mejores naves del jugador para un punto, estén libres, en misión o averiadas
  const todasPara = (S, k) => navesDe(k).flatMap(n => S.naves.filter(h => h.k === n).sort(porValor(k)).slice(0, MAX_NAVES)).map(h => h.i);
  function visitar(S, i, fl) {
    const p = S.rad.p.find(x => x.i === i); if (!p) return null; fl = (fl || masDebil(S, p.k)).filter(f => f.s.length).map(f => ({ s: f.s.slice(), f: insigniaDe(S, p.k, f) }));
    const q = previstoPunto(S, p, fl); if (q.av || sinSitio(S)) return null;
    const c = censo(p, S.t + idaPunto(S)), m = { i: S.id++, k: p.k, sn: 0, pt: { i: p.i, k: p.k, q: p.q, n: c.n, lv: c.lv, ac: c.ac, r: p.r, carg: p.carg }, dura: q.dura, fl, ids: idsDe(fl), gan: q.en || p.k === "ghalla" ? {} : q.gan, t0: S.t, t1: S.t + idaPunto(S), enc: q.en ? 1 : 0 };
    if (q.en) { m.pt.en = q.en; m.en = q.en.map(pirata); m.rv = m.en.map(() => 1); }
    S.rad.p = S.rad.p.filter(x => x !== p); S.mis.push(m); busca(S, m.ids).forEach(h => { h.mis = m.i; }); return m;
  }
  function moverRadar(S) { const n = S.rad.p.length; S.rad.p = S.rad.p.filter(p => S.t < p.t1); return n - S.rad.p.length; }

  // Observatorio: tandas de 10 planetas; se escanea uno y el resto se pierde
  const MUNDOS = ["Mundo oceánico", "Mundo de pantanos", "Mundo violeta", "Mundo dorado", "Mundo magenta"];
  const CALIDAD = ["muy baja", "baja", "media", "alta", "muy alta"], EXACTO = 120, DURA_MUNDO = 720;
  const escaneoObs = S => rend(S, "observatorio");   // la electrónica, medida como en Fusion Fleet
  function tanda(S) {
    if (!S.mun) S.mun = { b: null, cur: null };
    const m = S.mun;
    if (m.b && !m.bt) m.bt = S.t + DURA_MUNDO;                                       // partidas anteriores
    if (m.b && S.t >= m.bt) { m.b = null; m.cad = 1; }
    if (m.cad) return m;                                                              // caducada: espera a restablecer()
    const nueva = !m.b;
    if (!m.b && !(m.cur && S.t < m.cur.t1)) {
      // Mejor escáner, mejores planetas. Como mucho uno de 5★ y dos de 4★
      const q = Math.min(1, escaneoObs(S) / EXACTO), w = [40, 30, 18, 9, 3].map((a, i) => a + ([5, 15, 30, 30, 20][i] - a) * q), st = [];
      for (let i = 0; i < 10; i++) { const x = w.slice(); if (st.includes(5)) x[4] = 0; if (st.filter(k => k === 4).length > 1) x[3] = 0; st.push(sortear(x) + 1); }
      const min = q < 0.25 ? 1 : q < 0.75 ? 2 : 3, mx = st.indexOf(Math.max(...st)); st[mx] = Math.max(st[mx], min);
      m.b = st.map(s => ({ d: Math.floor(Math.random() * 5), s, u: [Math.random(), Math.floor(Math.random() * 4)] }));
    }
    if (nueva && m.b) { m.bt = (m.cur ? m.cur.t1 : S.t) + DURA_MUNDO; if (S.t >= m.bt) { m.b = null; m.cad = 1; } }
    return m;
  }
  const fallo = S => Math.min(1, Math.max(0, EXACTO - escaneoObs(S)) / 100);
  const calidad = (S, p) => p.u[0] < fallo(S) ? [1, 2, 3, 4, 5].filter(x => x !== p.s)[p.u[1]] : p.s;
  // Como en Fusion Fleet: sin escanear en 12 horas, los planetas se pierden y hay que pedir otros
  function restablecer(S) { const m = tanda(S); if (!m.cad) return false; const c = m.cur; m.cad = 0; m.cur = null; tanda(S); m.cur = c; return true; }
  function escanear(S, i) {
    const m = tanda(S), p = m.b && m.b[i]; if (!p) return null;
    const w = PESOS_NIVEL.slice(0, 3 * p.s);
    m.cur = { d: p.d, s: p.s, t1: S.t + DURA_MUNDO, fl: Array.from({ length: 20 * p.s }, () => PIEZAS.map(() => [sortear(w) + 1, sortear(PESOS) + 1])) };
    m.b = null; anotar(S, MUNDOS[p.d] + " de " + p.s + "★ escaneado: +" + 5 * p.s + "% de escombros en las misiones durante 12 horas."); return m.cur;
  }
  function transferir(S) {
    const c = S.mun && S.mun.cur; if (!c || c.tr) return 0;
    c.fl.forEach(h => h.forEach(([l, s], t) => { S.piezas[ix(t, l, s)]++; }));
    const n = c.fl.length * 5; c.tr = 1; c.fl = []; return n;
  }
  const bonusMundo = S => S.mun && S.mun.cur && S.t < S.mun.cur.t1 ? 0.05 * S.mun.cur.s : 0;

  // Flotas enemigas: cada 5 minutos sin ataques se sortea si viene una, y la probabilidad sube un 1% cada vez: una por hora de media. Se calcula de antemano cuándo.
  // Las de acorazados siguen las mismas reglas por separado: una cada 4 horas de media (la probabilidad sube un 0,08%), tardan de 70 a 90 minutos y no llegan hasta tener 10 acorazados
  const FLOTAS = {
    ola: { nave: "caza", k: "combate", riesgo: 0.01, llega: [20, 30], min: 0 },
    ola2: { nave: "acorazado", k: "asedio", riesgo: 0.0008, llega: [70, 90], min: FLOTILLA }
  };
  // S.ola (cazas) y S.ola2 (acorazados): desde (inicio de la cuenta), n (cuándo se detecta), a (flota en camino), fr (frenadas por el escudo)
  const ROBO = 0.1, PASO_OLA = 5;
  // desde: cuando se detectó la flota anterior, para que su viaje no retrase la siguiente
  function vigilar(S, desde = S.t, w = "ola") {
    const p = FLOTAS[w].riesgo; let n = Math.floor((S.t - desde) / PASO_OLA + 1e-9) + 1; while (n * p < 1 && Math.random() >= n * p) n++;
    S[w].desde = desde; S[w].n = desde + n * PASO_OLA; S[w].a = null;
  }
  // Con menos naves del mínimo no se cuenta el riesgo; al reunirlas, empieza de cero
  const expuesto = (S, w) => S.naves.filter(h => h.k === FLOTAS[w].nave).length >= FLOTAS[w].min;
  const contar = S => { if (!S.ola2.a && !S.ola2.n && expuesto(S, "ola2")) vigilar(S, S.t, "ola2"); };
  const riesgoOla = (S, w = "ola") => S[w].a ? 1 : !S[w].n ? 0 : Math.min(1, Math.floor((S.t - S[w].desde) / PASO_OLA + 1e-9) * FLOTAS[w].riesgo);
  const enemigo = (S, w = "ola") => S[w].a;
  const defiende = (h, w) => h.k === FLOTAS[w].nave && !h.r;           // de los cazas, solo los de la flota principal, no los de rescate y hallazgos
  const enPausa = (S, w) => S.mis.filter(m => m.def && MISIONES[m.k].nave === FLOTAS[w].nave);
  // La flota se forma como en un combate del sector que salga; los 15 son igual de probables. Tarda de 20 a 30 minutos.
  // Cinco minutos antes, lo que dura el viaje más largo, vuelven las misiones automáticas de ese tipo de nave: llamar()
  // La batalla dura 5 minutos: a.t2 (final), a.r (resultado) y a.ids (naves que combaten). Los libres quedan ocupados con mis = -1
  const BOTIN_OLA = 4, BATALLA = 5;
  // Flotas que pueden juntarse en un ataque: hasta 15 del sector Alfa, 14 del Beta… y una sola del Omega. Se sortea de una al máximo
  const maxFlotas = sn => SECTORES.length + 1 - sn;
  const flotasRivales = (k, sn, nf) => Array.from({ length: nf }, () => flotaRival(k, sn)).flat().sort((a, b) => (b[0] + b[1] * 10) - (a[0] + a[1] * 10));
  function oleada(S, w = "ola") {
    if (S[w].a) return S[w].a;
    const { k, llega: [t0, t1] } = FLOTAS[w], sn = azar(SECTORES.length) + 1, nf = azar(maxFlotas(sn)) + 1, a = { sn, nf, v: 1, en: flotasRivales(k, sn, nf), t0: S.t, t1: S.t + t0 + (t1 - t0) * Math.random() };
    // La escanea la mejor electrónica del jugador, montada o suelta
    const [l, s, v] = mejorPieza(S, 4, true), pc = Math.min(100, v * (1 + potenciador(S)[4])); a.sc = [l, s, pc]; a.rv = a.en.map(() => Math.random() * 100 < pc ? 1 : 0);
    S[w].a = a; S[w].n = 0; return a;
  }
  // Hasta que se escanea un ataque, el jugador solo conoce su sector. Cuesta 100 de plasma por nivel, vengan las flotas que vengan
  const ESCANEAR = 100, costeEscanear = a => ESCANEAR * a.sn;
  function escanearOla(S, w = "ola") {
    const a = S[w].a; if (!a || a.es || a.t2 || S.plasma < costeEscanear(a)) return false;
    S.plasma -= costeEscanear(a); a.es = 1; return true;
  }
  // Misiones automáticas que pueden volver en ese tiempo, con lo que tarda cada una
  const vuelta = (S, m) => S.t < m.t1 ? S.t - m.t0 : m.t2 && S.t >= m.tv ? m.t2 - S.t : llegada(m);
  const acuden = (S, falta, w) => S.mis.filter(m => !m.def && m.au && S.naves.some(h => h.mis === m.i && defiende(h, w)) && vuelta(S, m) <= falta + 1e-6);
  // Mueve el horario de las misiones en pausa; de las que ya volvían, solo la llegada
  const aplazar = (S, d, w = "ola") => enPausa(S, w).forEach(m => { (m.reg > S.t ? ["t0", "t1", "tv", "t2", "reg"] : ["t2"]).forEach(k => { if (m[k] !== undefined) m[k] += d; }); });
  function llamar(S, w) {
    const a = S[w].a, falta = a.t1 - S.t; a.ll = 1;
    acuden(S, falta, w).forEach(m => {
      const r = vuelta(S, m); m.def = 1;
      if (m.t2 && S.t >= m.tv) { m.t2 = a.t1 + BATALLA; delete m.reg; return; }            // ya volvía: termina al acabar la batalla
      const d = falta + BATALLA + r; m.reg = a.t1 + BATALLA + r; ["t0", "t1", "tv", "t2"].forEach(k => { if (m[k] !== undefined) m[k] += d; });
    });
  }
  // Naves que defienden, con el potenciador y el refuerzo de las alas. Las que ya han perdido en su misión no cuentan. todas: también las automáticas que acudirían
  function defensores(S, todas, w) {
    const pausa = enPausa(S, w).concat(todas ? acuden(S, IDA, w) : []), fuera = new Set(pausa.flatMap(m => m.lost || [])), ids = new Set(pausa.flatMap(m => m.ids)), B = 1 + bonusEscudo(S), u = aUnidad(potenciador(S));
    return S.naves.filter(h => defiende(h, w) && !h.rota && !fuera.has(h.i) && (!h.mis || ids.has(h.i))).map(h => { const x = u(h); x.atk *= B; x.hp *= B; return x; });
  }
  // Tu flota es superior si gana con menos del 10% de averías. Entonces el escudo se abre para que la combata
  const superior = (S, def, w) => riesgoDe(batalla(def, S[w].a.en.map(rivalUnidad)), def.length, S[w].a.en.length) <= 1;
  // Frenar un ataque cuesta 500 de plasma por nivel, vengan las flotas que vengan, además del gasto por hora. Si al llegar no hay bastante, el escudo no la frena y combaten las naves
  const FRENAR = 500, costeFrenar = a => FRENAR * a.sn;
  const puedeFrenar = (S, w = "ola") => escudoActivo(S) && S.plasma - gastoEscudo(S) * Math.max(0, S[w].a.t1 - S.t) / 60 >= costeFrenar(S[w].a) - 1e-6;
  // Quiénes combatirían: las naves libres y las de las misiones automáticas que acudan
  const previstos = (S, w) => defensores(S, !S[w].a.ll && S.t < S[w].a.t1 - IDA, w);
  // Con el escudo encendido solo salen si son superiores. null: nadie, la frena el escudo
  const salida = (S, w = "ola") => { const d = previstos(S, w); return superior(S, d, w) ? d : null; };
  const informeOla = (S, w = "ola") => comparar(previstos(S, w), S[w].a, FLOTAS[w].k);
  const enBatalla = (S, w = "ola") => S[w].a && S[w].a.t2 ? S[w].a : null;
  function moverOla(S, w) {
    const O = S[w], a = O.a, F = FLOTAS[w], N = NAVES[F.nave];
    if (!a) { if (!O.n || S.t < O.n) return 0; if (!expuesto(S, w)) { O.n = 0; return 0; } return oleada(S, w) ? 1 : 0; }
    if (S.t < a.t1) {
      if (a.ll || S.t < a.t1 - IDA - 1e-9) return 0;
      if (escudoActivo(S)) { if (a.visto) return 0; a.visto = 1; if (puedeFrenar(S, w) && !superior(S, defensores(S, true, w), w)) return 0; }   // no bastarían: la frenará el escudo
      llamar(S, w); return 1;
    }
    if (a.t2 && S.t < a.t2 - 1e-9) return 0;
    const def = a.t2 ? null : defensores(S, false, w), cerrado = def && escudoActivo(S) && !superior(S, def, w), frena = cerrado && puedeFrenar(S, w);
    if (cerrado && !frena) a.sin = 1;                                  // al escudo le falta plasma
    if (def && def.length && !frena) {                                 // empieza la batalla; con escudo, se abre hasta el final
      const ids = new Set(def.map(h => h.i)); a.t2 = a.t1 + BATALLA; a.ids = [...ids]; a.ab = escudoActivo(S) ? 1 : 0; a.r = batalla(def, a.en.map(rivalUnidad));
      S.naves.forEach(h => { if (ids.has(h.i) && !h.mis) h.mis = -1; });
      if (S.t < a.t2 - 1e-9) return 1;
    }
    const x = { t: S.t, sn: a.sn, N: a.en.length, lv: a.en.reduce((n, e) => n + e[3], 0) / a.en.length, sc: a.rv && a.es ? a.rv.filter(v => v).length : 0 }, pausa = enPausa(S, w), de = (a.nf > 1 ? a.nf + " flotas enemigas " : "una flota enemiga ") + (w === "ola2" ? "de acorazados " : "") + "del sector " + SECTORES[a.sn - 1];
    if (w === "ola2") x.ac = 1; if (a.nf > 1) x.nf = a.nf;
    // Sin batalla, las misiones en pausa no tienen que esperarla
    if (!a.t2) aplazar(S, -BATALLA, w);
    if (a.sin) x.sin = costeFrenar(a);
    if (frena) {
      O.fr = (O.fr || 0) + 1; x.on = 1; x.pl = costeFrenar(a); S.plasma = Math.max(0, S.plasma - x.pl);
      if (S.plasma < 1e-6) { S.plasma = 0; S.escudoOn = false; anotar(S, "El escudo se ha quedado sin plasma al frenar " + de + "."); }
    }
    else {
      if (a.ab) x.ab = 1;                                              // el escudo se abrió y vuelve a cerrarse
      const r = a.r || batalla([], a.en.map(rivalUnidad)), nd = a.t2 ? a.ids.length : 0; S.naves.forEach(h => { if (h.mis === -1 && h.k === F.nave) delete h.mis; });
      const mal = new Set(r.lost), e0 = S.esc;
      sumar(S, "esc", Math.round(BOTIN_OLA * escombrosDe(F.k, a.sn, r.ev, r.win) * (1 + bonusMundo(S)))); const gan = S.esc - e0;
      const esc = r.win ? 0 : Math.round(S.esc * ROBO), ale = r.win ? 0 : Math.round(S.ale * ROBO); S.esc -= esc; S.ale -= ale;
      S.naves.forEach(h => { if (mal.has(h.i)) { h.rota = 1; delete h.mis; } });
      // Las averiadas dejan su misión y van al taller; el resto la reanuda
      if (mal.size) pausa.forEach(m => {
        m.fl = m.fl.map(f => ({ ...f, s: f.s.filter(i => !mal.has(i)) })).filter(f => f.s.length).map(f => ({ s: f.s, f: insigniaDe(S, m.k, f) })); m.ids = idsDe(m.fl);
        if (m.ids.length) return;
        S.mis = S.mis.filter(x => x !== m); if (m.pp) S.pi += m.pp; if (m.au) resumen(S, m, "toda su flota quedó averiada al defender el planeta.");
      });
      anotar(S, (r.win ? "Victoria" : "Derrota") + " contra " + de + ": " + nd + (nd === 1 ? " " + N.n.toLowerCase() + " defendió" : " " + N.pl.toLowerCase() + " defendieron") + " y destruyeron " + r.kills + " de " + a.en.length + ". +" + gan.toLocaleString("es-ES") + " escombros. " + (r.win ? "" : "Robaron " + esc.toLocaleString("es-ES") + " escombros y " + ale.toLocaleString("es-ES") + " aleaciones. ") + "Averiadas: " + mal.size + ".");
      O.u = Object.assign(x, { win: r.win, n: nd, k: r.kills, gan, esc, ale, av: mal.size, log: r.log });
    }
    // Informe de defensa, también si la frena el escudo
    S.dfs.unshift(x); S.dfs.length = Math.min(S.dfs.length, 30); S.dfs.forEach((y, j) => { if (j >= 10) delete y.log; }); S.dn = Math.min(30, (S.dn || 0) + 1);
    pausa.forEach(m => { delete m.def; }); vigilar(S, a.t0, w); return 1;
  }

  // Rivales simulados: ocupan el sitio de otros jugadores hasta que haya servidor
  const NOMBRES = ["Vega", "Orión", "Lyra", "Kepler", "Nadir", "Altair", "Cénit", "Rigel", "Selene", "Tycho", "Ícaro", "Nébula"];
  const nombre = () => NOMBRES[Math.floor(Math.random() * NOMBRES.length)] + "-" + (10 + Math.floor(Math.random() * 90));
  function rivales(S) {
    if (!S.riv || S.t >= S.riv.t1) {
      const P = Math.max(poder(S), 5 * ref(1));
      S.riv = { t1: S.t + 720, l: [0.6, 0.8, 0.95, 1.1, 1.3].map(x => ({ n: nombre(), P: Math.round(P * x * (0.95 + 0.1 * Math.random())), esc: Math.round(P * x * (0.01 + 0.03 * Math.random())), ale: Math.round(Math.min(TOPES.ale, P * x * (0.001 + 0.002 * Math.random()))), on: Math.random() < 0.35 })) };
    }
    return S.riv;
  }
  const atacantes = S => S.naves.filter(h => h.k === "caza" && lista(S, h));
  const ataquesHoy = S => S.dia && S.dia[0] === Math.floor(S.t / 1440) ? S.dia[1] : 0;
  function previstoAtaque(S, r) {
    const b = potenciador(S), at = atacantes(S), x = at.reduce((a, h) => a + fuerza(h, b), 0) / (r.P * (r.on ? 1.1 : 1));
    const av = !S.online ? "Solo en el modo online" : r.hecho ? "Ya atacado" : ataquesHoy(S) >= ATAQUES_DIA ? "Límite diario alcanzado" : at.length < 3 ? "Necesitas 3 naves de ataque listas" : "";
    return { x, p: Math.pow(x, 3) / (1 + Math.pow(x, 3)), av, n: at.length };
  }
  // Atacar apaga el escudo e impide encenderlo durante 4 horas, se gane o se pierda
  function atacar(S, i) {
    const r = rivales(S).l[i], q = r && previstoAtaque(S, r); if (!q || q.av) return null;
    const gana = Math.random() < q.p, riesgo = gana ? Math.min(0.35, 0.12 / q.x) : 0.5, V = Math.max(1, Math.round(r.P / 1000)); let av = 0;
    atacantes(S).forEach(h => { if (Math.random() < riesgo) { h.rota = 1; av++; } });
    const f = gana && !r.on ? 0.3 : 0, esc = Math.round(r.esc * f), ale = Math.round(r.ale * f), pts = gana ? V : -Math.min(S.puntos, Math.round(V / 2));
    sumar(S, "esc", esc); sumar(S, "ale", ale); S.puntos += pts;
    r.hecho = gana ? 1 : 2; S.dia = [Math.floor(S.t / 1440), ataquesHoy(S) + 1];
    S.escudoOn = false; S.bloq = S.t + BLOQUEO;
    anotar(S, "Atacaste a " + r.n + ": " + (gana ? "victoria" + (r.on ? ", pero su escudo protegió los recursos" : ", +" + esc + " escombros y +" + ale + " aleaciones") : "derrota") + ". Puntos: " + (pts < 0 ? "" : "+") + pts + ". Averiadas: " + av + ".");
    return { gana, esc, ale, pts, av };
  }
  const puedeEscudo = S => S.t < S.bloq ? "Bloqueado" : S.plasma <= 0 ? "Sin plasma" : "";
  function escudo(S, on) { if (on && puedeEscudo(S)) return false; S.escudoOn = !!on; return true; }

  // Avanza el reloj resolviendo cada suceso en su orden
  function avanzar(S, min) {
    afianzar(S);
    taller(S); montaje(S); contar(S);
    const fin = S.online ? Math.min(S.fin, S.t + min) : S.t + min; let cambios = 0;
    for (;;) {
      let sig = fin;
      const ver = t => { if (t > S.t && t < sig) sig = t; };
      S.rad.p.forEach(p => ver(p.t1)); S.mis.forEach(m => { ver(m.t1); if (m.t2) ver(m.t2); }); S.naves.concat(S.cont).forEach(h => h.rep && ver(h.rep.t1)); [S.ola, S.ola2].forEach(({ n, a }) => { if (n) ver(n); if (a) { ver(a.t1); if (a.t2) ver(a.t2); ver(a.t1 - IDA); } });
      ver(S.prox); ver(S.bloq); ver(S.hue.n); if (S.escudoOn) ver(S.t + S.plasma / gastoEscudo(S) * 60); if (S.mun && S.mun.cur) ver(S.mun.cur.t1);
      if (S.escudoOn) {
        const antes = S.plasma; S.plasma = Math.max(0, S.plasma - gastoEscudo(S) * (sig - S.t) / 60);
        if (S.plasma < 1e-6) S.plasma = 0;
        if (antes > 0 && !S.plasma) { anotar(S, "El escudo se ha quedado sin plasma."); S.escudoOn = false; cambios++; }
      }
      const ant = S.t; S.t = sig;
      while (S.t >= S.prox) { S.cajas += insignia(S).n; S.prox += REPARTO; cambios++; }
      while (S.t >= S.hue.n) cambios += visita(S);
      if (ant < S.bloq && S.t >= S.bloq) { anotar(S, "Ya puedes volver a encender el escudo."); cambios++; }
      if (S.mun && S.mun.cur && ant < S.mun.cur.t1 && S.t >= S.mun.cur.t1) { anotar(S, "El observatorio ha encontrado una nueva tanda de planetas."); cambios++; }
      S.naves.forEach(h => { if (h.rep && h.rep.t1 <= S.t) { delete h.rep; h.lis = 1; cambios++; } if (h.lis && atascada(S, h)) { alta(h); cambios++; } });
      S.cont.forEach(c => { if (c.rep && c.rep.t1 <= S.t) { delete c.rep; c.lis = 1; cambios++; } });
      cambios += moverOla(S, "ola") + moverOla(S, "ola2") + moverMisiones(S) + moverRadar(S); taller(S); montaje(S); contar(S);
      if (S.t >= fin) { if (cambios) registrar(S); return cambios; }
    }
  }

  /* Los min minutos que el jugador ha estado fuera: si tenía el escudo apagado, cuenta como encendido desde el primer instante, y al volver queda como lo dejó (S.solo = false lo desactiva).
     No se enciende sin plasma; con el bloqueo por atacar o en plena batalla, espera a que terminen. Devuelve { c: cambios, solo: si se encendió, fr: flotas frenadas } */
  function ausencia(S, min) {
    const fin = S.t + min, frena = () => (S.ola.fr || 0) + (S.ola2.fr || 0), antes = frena(); let c = 0, solo = false;
    while (S.solo !== false && !S.escudoOn && S.plasma > 0 && S.t < fin) {
      const libre = Math.max(S.bloq, ...["ola", "ola2"].map(w => enBatalla(S, w) ? S[w].a.t2 : 0)), t = S.t;
      if (libre <= S.t) { S.escudoOn = solo = true; break; }
      c += avanzar(S, Math.min(libre, fin) - S.t); if (S.t <= t) break;
    }
    if (S.t < fin) c += avanzar(S, fin - S.t);
    if (solo) { S.escudoOn = false; ["ola", "ola2"].forEach(w => { if (enBatalla(S, w)) S[w].a.ab = 0; }); }
    return { c, solo, fr: frena() - antes };
  }

  raiz.Reglas = { nivel, afianzar, CUPO, cupo, sinSitio, prisa, brio, idaPunto, detenerTipo, PUNTOS, todasPara, multiplo, minRep, averiarse, mejora, navesDe, botinPirata, ESCANEOS, censo, masDebil, informePunto, pirata, PLASMA_RADAR, proximoRadar, escaneables, costeRadar, escanearRadar, previstoPunto, visitar, fusionarEspera, verFusionEspera, montadas, porMontar, colaPlanta, entregar, alcanza, mejorSector, ESCANEAR, costeEscanear, escanearOla, llegada, REMATE, porReparar, reparadas, reincorporarTodas, ESPERA, enEspera, cuantasEsperan, esperar, mejorar, ordenarEspera, reforzar, verReforzar, ausencia, visita, acoger, despiezar, PLAZAS, especial, FRENAR, costeFrenar, puedeFrenar, FLOTAS, expuesto, FLOTILLA, MAX_NAVES, HUECOS, RIESGO, unidad, explora, velocidad, libresPara, mejores, flotilla, insigniaDe, batalla, maxFlotas, flotasRivales, flotaRival, riesgoPrevio, pronostico, prueba, SIMULACROS, costePartes, pendiente, informe, combatir, retirarse, detener, montarCon, principales, nombrePuesto, enBahia, rescatar, incorporar, desmontarBahias, fusionMarcada, fusionesPosibles, verFusion, tablaPoder, tieneNave: suelta, SECTORES, MUNDOS, CALIDAD, tanda, fallo, calidad, escanear, transferir, bonusMundo, renombrar, numerar, porValia, NIVEL_MAX, NAVES, MATERIAS, EDIFICIOS, MISIONES, PESOS, nuevo, avanzar, topes, bahia, ocupadas, lista, JUEGO, restablecer, TOPE_MAT, motores, recuento, materiaDe, escombrosDe, rend, piezaDe, escaneoObs, costeReparar, pagables, gastoEscudo, escudoActivo, bonusEscudo, colaTaller, efectos, cuantas, estrellas, grupoFusion, fusionar, fusionarTodo, averiadas, repararYa, repararYaTodas, puedeCrear, maxCrear, crear, TABLA, PIEZAS, DATO, LIGAS, ATAQUES_DIA, PRECIO_CAJA, completar, valor, datos, cuantasHay, totalPiezas, abrirCajas, punteras, mejorAntes, comprarCajas, fusionarPiezas, fusionAuto, orden, montables, montar, desmontar, mejorFlota, cambiarPieza, precioDesguace, mejorPieza, potenciador, insignia, reparto, ajustarReparto, poder, liga, rivales, previstoAtaque, ataquesHoy, atacar, puedeEscudo, escudo, desguazar, previsto, lanzar, oleada, enemigo, informeOla, salida, enBatalla, BOTIN_OLA, vigilar, riesgoOla, ROBO, fuerza, carga, escaneo, grupo };
  if (typeof module !== "undefined") module.exports = raiz.Reglas;
})(typeof window !== "undefined" ? window : globalThis);
