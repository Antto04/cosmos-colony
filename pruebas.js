/* Comprueba las reglas acordadas: node planeta/pruebas.js */
const R = require("./reglas.js"), ok = require("assert");
const con = (n, k, l, s) => Array.from({ length: n }, (_, i) => ({ i: 1000 + i, k, l, s }));
// Las pruebas parten sin límite de misiones, salvo las del propio límite
const nuevo0 = R.nuevo; R.nuevo = (...a) => Object.assign(nuevo0(...a), { cupo: 1e9 });
let S;
// Inicio: una nave de nivel 1 y 3★ de cada tipo, sin misiones y con el plasma lleno
S = R.nuevo(); ok.deepEqual(S.naves.map(h => [h.k, h.l, h.s]), Object.keys(R.NAVES).map(k => [k, 1, 3])); ok.equal(S.mis.length, 0); ok.equal(S.plasma, 100000);
S.ola.n = 1e9; S.plasma = 10000; ok.equal(R.gastoEscudo(S), 100); R.avanzar(S, 60); ok(Math.abs(S.plasma - 9900) < 1e-6); R.avanzar(S, 99 * 60 - 1); ok(R.escudoActivo(S)); R.avanzar(S, 1); ok(!R.escudoActivo(S) && !S.escudoOn);
// Acorazado: un caza con diez veces la vida y el ataque
{ const [v, a, h, d, e] = R.unidad({ k: "acorazado", l: 7, s: 2 }), c = R.unidad({ k: "caza", p: R.PIEZAS.map(() => [7, 2]) }); ok.deepEqual([v, a, h, d, e], [R.velocidad(7), c[1] * 10, c[2] * 10, c[3], c[4]]); }
// Carguero: 5 por nivel y por las estrellas; igual en plasma que en aleaciones y en cualquier sector
ok.equal(R.carga({ l: 1, s: 3 }), 5); ok.equal(R.carga({ l: 15, s: 3 }), 75); ok.equal(R.carga({ l: 15, s: 5 }), 90); ok.equal(R.carga({ l: 15, s: 5 }, 1), 6); ok.equal(R.carga({ l: 1, s: 1 }), 3); ok.equal(R.carga({ l: 9, s: 3 }, 6), 30);
for (const [sn, c, g] of [[1, "ale", 60], [6, "plasma", 330]]) { S = R.nuevo(); S.naves = con(10, "carguero", 6, 4); const e = R.previsto(S, "transporte", sn, R.mejores(S, "transporte", sn), c); ok.equal(e.gan[c], g); ok(e.min > 10 && e.min <= 20); }
// Contenedores: un reparto cada 4 horas, también en las ausencias
S = R.nuevo(); R.avanzar(S, 239); ok.equal(S.cajas, 100); ok.equal(R.reparto(S), 240); R.avanzar(S, 1); ok.equal(S.cajas, 110); R.avanzar(S, 1440); ok.equal(S.cajas, 170);
S = R.nuevo(); R.ajustarReparto(S, 13 * 60 + 50); ok.equal(R.reparto(S), 130); R.avanzar(S, 130); ok(S.cajas === 110 && R.reparto(S) === 370);
R.ajustarReparto(S, 959.6); ok.equal(R.reparto(S), 370); R.ajustarReparto(S, 960.4); ok.equal(R.reparto(S), 370);      // un desfase de segundos no paga dos veces ni se salta uno
S = R.nuevo(); R.ajustarReparto(S, 0); ok.equal(R.reparto(S), 240); S = R.nuevo(); R.avanzar(S, 100); delete S.prox; R.completar(S); ok.equal(R.reparto(S), 240);
// Ataques: un sorteo cada 5 minutos, 1% más cada vez; uno por hora de media
{ let s = 0; for (let j = 0; j < 20000; j++) { const X = { t: 5, ola: {} }; R.vigilar(X); ok(X.ola.n >= 10 && X.ola.n <= 505); s += X.ola.n - 5; } ok(Math.abs(s / 20000 - 61) < 1.5, s / 20000); }
// Con escudo y sin naves de combate no pasa nada, ni en meses
S = R.nuevo(); S.naves = S.naves.filter(h => h.k === "carguero"); S.plasma = 1e9; R.avanzar(S, 30 * 1440); ok(S.ola.fr > 600 && S.ola.fr < 820 && S.esc === 600 && S.ale === 150000 && !S.naves.some(h => h.rota));
ok(S.dfs.length === 30 && S.dfs.every(x => x.on && x.N >= 5) && S.dn === 30);
// Con escudo también se anuncia y se escanea. Las automáticas siguen hasta 5 minutos antes; sin escudo, acuden
{ S = R.nuevo(); S.naves.push(...Array.from({ length: 20 }, (_, i) => ({ i: 900 + i, k: "caza", l: 9, s: 3, n: "D" + i, p: R.PIEZAS.map(() => [9, 3]) })));
  const m = R.lanzar(S, "combate", 1, R.mejores(S, "combate", 1), { au: { c: 0 } }); m.enc = 0; R.avanzar(S, 0.3); const a = R.oleada(S); ok(a && a.rv.length === a.en.length && !a.ll && !m.def);
  R.escudo(S, false); R.avanzar(S, a.t1 - 5.01 - S.t); ok(!a.ll && !S.mis.some(x => x.def)); const n = S.mis.length; R.avanzar(S, 0.02); ok(a.ll && n === 1 && S.mis[0].def); const x = S.mis[0], t1 = x.t1; R.avanzar(S, 0.1); ok.equal(x.t1, t1); R.avanzar(S, a.t1 + 5 - S.t + 1e-9); ok(!x.def && S.dfs.length === 1 && !S.dfs[0].on && S.dfs[0].n >= 21); }
// Con escudo: si la flota es superior sale, gana con menos del 10% de averías y cobra 4 veces los escombros; si no, el escudo la frena
{ let sale = 0, frena = 0, llama = 0;
  for (let j = 0; j < 500; j++) {
    S = R.nuevo(); S.naves.push(...Array.from({ length: 60 }, (_, i) => ({ i: 900 + i, k: "caza", l: 5, s: 3, n: "D", p: R.PIEZAS.map(() => [5, 3]) }))); const au = j % 2; let m;
    if (au) { m = R.lanzar(S, "combate", 1, R.mejores(S, "combate", 1), { au: { c: 0 } }); m.enc = 0; }
    const a = R.oleada(S), e = S.esc, d = S.ale; R.avanzar(S, a.t1 - 5.001 - S.t); const prev = R.salida(S), e1 = S.esc; ok(!S.mis.some(x => x.def)); R.avanzar(S, 0.002); const ll = S.mis.some(x => x.def); if (ll) llama++; ok.equal(ll, !!(au && prev)); const f0 = S.esc; R.avanzar(S, a.t1 + 5 - S.t + 1e-9); const x = S.dfs[0]; ok(R.escudoActivo(S)); ok(!S.mis.some(y => y.def));
    if (x.on) { frena++; ok(S.ola.fr === 1); } else { sale++; ok(x.ab && x.win && x.av < 0.1 * x.n && x.k === x.N); ok.equal(x.gan, 4 * R.escombrosDe("combate", a.sn, a.en.reduce((z, y) => z + y[3], 0)));  ok(S.ale === d); }
  } ok(sale > 50 && frena > 20 && llama > 20, [sale, frena, llama].join()); }
// Los 15 niveles son igual de probables. Frenar cuesta 500 de plasma por nivel; si no alcanza, defienden las naves y el plasma no se gasta
{ const c = {}; for (const w of ["ola", "ola2"]) for (let j = 0; j < 6000; j++) { const X = { ...R.nuevo(), ola: {}, ola2: {} }; const n = R.oleada(X, w).sn; c[n] = (c[n] || 0) + 1; } ok(Object.keys(c).length === 15 && Object.values(c).every(n => n > 660 && n < 940), JSON.stringify(c)); }
for (let sn = 1; sn <= 15; sn++) for (const w of ["ola", "ola2"]) for (const sobra of [1, 0, -1]) for (const naves of [0, 12]) {
  S = R.nuevo(); S.naves = con(naves, w === "ola" ? "caza" : "acorazado", 1, 1).map(h => w === "ola" ? { ...h, p: R.PIEZAS.map(() => [1, 1]) } : h); S.ola.n = 1e9; S.ola2 = {}; S.esc = 1000; const a = R.oleada(S, w); a.sn = sn; a.en = Array.from({ length: 60 }, () => [1e6, 1e6, 0, sn]);
  const g = R.gastoEscudo(S) * (a.t1 - S.t) / 60; S.plasma = 500 * sn + g + sobra; ok.equal(R.puedeFrenar(S, w), sobra >= 0); R.avanzar(S, a.t1 - S.t + 1e-9); const x = S.dfs[0];
  if (sobra >= 0) { ok(x.on && x.pl === 500 * sn && S.esc === 1000 && Math.abs(S.plasma - sobra) < 0.01, [sn, w, sobra, S.plasma].join()); ok.equal(R.escudoActivo(S), S.plasma > 0); }
  else { if (naves) { ok(R.enBatalla(S, w) && a.sin); R.avanzar(S, 5); } const y = S.dfs[0]; ok(!y.on && y.sin === 500 * sn && !y.win && y.esc === 100 && S.plasma > 500 * sn - 100 && R.escudoActivo(S)); }
}
// Encenderlo justo antes de que lleguen también vale
{ S = R.nuevo(); S.naves = []; S.escudoOn = false; S.ola.n = 1e9; const a = R.oleada(S), p = S.plasma; R.avanzar(S, a.t1 - S.t - 0.5); ok(R.escudo(S, true)); R.avanzar(S, 0.6); ok(S.dfs[0].on && Math.abs(p - S.plasma - 500 * a.sn) < 5); }
// Bahía de espera: las que vuelven se fusionan con las idénticas y la misión automática sigue con las mismas naves
{ const X = (n, l, s) => { const s0 = R.nuevo(); s0.ola.n = s0.ola2.n = s0.hue.n = 1e9; s0.naves = con(n, "carguero", l, s); return s0; }, v = (S, k, l, s) => S.esp[k + "-" + l + "-" + s] || 0;
  S = X(10, 3, 2); R.esperar(S, "carguero", 3, 2, 4); R.esperar(S, "carguero", 3, 3, 5); R.esperar(S, "acorazado", 3, 2, 5); let m = R.lanzar(S, "transporte", 1, R.mejores(S, "transporte", 1), { carg: "ale", au: { c: 0 } }); const ids = m.ids.slice().sort().join(); R.avanzar(S, m.t1 + 10 + m.t1 - S.t + 0.01);
  ok(S.inf[0].fu.length === 4 && S.naves.filter(h => h.l === 4 && h.s === 2).length === 4 && !v(S, "carguero", 3, 2) && S.naves.every(h => h.s === 2) && R.enEspera(S).some(x => x.k === "acorazado")); ok(S.mis.length === 1 && S.mis[0].ids.slice().sort().join() === ids && S.mis[0].au.fu === 4 && S.naves.length === 10);
  for (const [l, n] of [[5, 1], [6, 2], [10, 2], [11, 3], [14, 3]]) { S = X(1, l, 4); R.esperar(S, "carguero", l, 4, n - 1); ok(!R.mejorar(S, S.naves).length); R.esperar(S, "carguero", l, 4); ok.deepEqual(R.mejorar(S, S.naves), [["carguero", l + 1, 4]]); ok.equal(R.cuantasEsperan(S), 0); }
  S = X(1, 15, 4); R.esperar(S, "carguero", 15, 4, 9); ok(!R.mejorar(S, S.naves).length); S = X(1, 2, 4); S.naves[0].rota = 1; R.esperar(S, "carguero", 2, 4, 9); ok(!R.mejorar(S, S.naves).length);
  S = X(3, 4, 1); R.esperar(S, "carguero", 1, 5, 9); R.esperar(S, "carguero", 4, 1, 9); R.ordenarEspera(S); ok(v(S, "carguero", 4, 5) === 1 && v(S, "carguero", 1, 5) === 1 && v(S, "carguero", 4, 1) === 9);   // sin pareja posible en la flota, entre sí
  S = X(3, 4, 3); S.naves[0].l = 6; S.naves[0].s = 2; R.esperar(S, "carguero", 5, 2, 4); R.esperar(S, "carguero", 5, 3, 4); R.ordenarEspera(S); ok(v(S, "carguero", 6, 2) === 2 && v(S, "carguero", 5, 3) === 4);   // cuenta cada número de estrellas por separado
  S = X(1, 1, 1); for (let l = 1; l <= 15; l++) for (let s = 1; s <= 5; s++) for (const k of ["carguero", "explorador", "acorazado"]) R.esperar(S, k, l, s, 3); const q = R.ordenarEspera(S); ok(R.cuantasEsperan(S) <= 300 && q.n >= 0 && v(S, "acorazado", 15, 5) >= 3, R.cuantasEsperan(S) + " " + q.n);
  // Fusionar con iguales de flota: al menos una de cada lado, nunca con otras estrellas ni con naves en misión o averiadas, y la vista previa no toca nada
  S = X(1, 4, 5); S.naves[0].prop = "Lola"; R.esperar(S, "carguero", 4, 5, 1); R.esperar(S, "carguero", 4, 3, 5); { const a = JSON.stringify(S), v = R.verFusionEspera(S); ok.equal(JSON.stringify(S), a); ok.deepEqual(R.fusionarEspera(S), v); ok(v.length === 1 && v[0].n === 1 && v[0].e === 1 && S.naves[0].l === 5 && S.naves[0].n === "Lola" && R.cuantasEsperan(S) === 5); }
  S = X(2, 7, 4); R.esperar(S, "carguero", 7, 4, 1); ok.equal(R.fusionarEspera(S).length, 0); R.esperar(S, "carguero", 7, 4, 2); ok.equal(R.fusionarEspera(S)[0].n, 1); ok(S.naves.length === 2 && S.naves.filter(h => h.l === 8).length === 1 && R.cuantasEsperan(S) === 1);   // una sola de la flota: no quedan huecos
  S = X(1, 1, 2); R.esperar(S, "carguero", 1, 2, 1); R.esperar(S, "carguero", 2, 2, 1); ok.equal(R.fusionarEspera(S).length, 2); ok.equal(S.naves[0].l, 3);
  for (const q of ["rota", "mis"]) { S = X(1, 1, 2); S.naves[0][q] = 1; R.esperar(S, "carguero", 1, 2, 5); ok.equal(R.fusionarEspera(S).length, 0); ok.equal(R.cuantasEsperan(S), 5); }
  S = X(3, 15, 5); R.esperar(S, "carguero", 15, 5, 9); ok.equal(R.fusionarEspera(S).length, 0);
  S = X(100, 2, 1); S.naves[0].prop = "Lola"; R.esperar(S, "carguero", 9, 5, 2); R.esperar(S, "explorador", 5, 5, 1); const antesR = JSON.stringify(S), prevR = R.verReforzar(S); ok.equal(JSON.stringify(S), antesR); let r = R.reforzar(S); ok.deepEqual(r, prevR); ok.deepEqual(r.tipos.carguero.cambio, { l: 2, s: 1, L: 9, E: 5 }); ok.equal(r.tipos.explorador.en, 1); ok(r.ca === 2 && r.en === 1 && S.naves.length === 101 && S.naves.filter(h => h.l === 9).length === 2 && S.naves.some(h => h.prop === "Lola")); ok(R.cuantasEsperan(S) <= 2);
  S = X(100, 6, 3); S.hue.l = [{ i: 5000, k: "carguero", l: 6, s: 3, pl: 0, lle: 0, c: 0 }]; ok(R.acoger(S, 5000) && S.naves.length === 100 && v(S, "carguero", 6, 3) === 1); S = R.completar(JSON.parse(JSON.stringify(S))); ok(v(S, "carguero", 6, 3) === 1); delete S.esp; R.completar(S); ok.deepEqual(S.esp, {}); }
// Los cargueros no pasan del sector de su nivel, por muchas estrellas que tengan; el sector sugerido es el que más carga da
{ S = R.nuevo(); S.naves = con(10, "carguero", 6, 5).concat(con(15, "carguero", 2, 5).map((h, j) => ({ ...h, i: 3000 + j }))); ok.equal(R.libresPara(S, "transporte", 7).length, 0); ok.equal(R.libresPara(S, "transporte", 6).length, 10); ok.equal(R.mejorSector(S), 6); ok.equal(R.mejorSector(R.nuevo()), 1);
  ok(/nivel del sector/.test(R.previsto(S, "transporte", 7, [{ s: S.naves.slice(0, 10).map(h => h.i), f: 0 }], "ale").av)); ok(R.mejores(S, "transporte", 2)[0].s.every(i => i >= 3000));   // a igualdad de estrellas, primero los de menos nivel
  const m = R.lanzar(S, "transporte", 6, R.mejores(S, "transporte", 6), { carg: "ale", au: { c: 0 } }); m.sn = 1; delete S.radar; R.completar(S); ok(m.sn === 6 && S.radar); m.sn = 3; R.completar(S); ok.equal(m.sn, 3); }
// Escanear un ataque: 100 de plasma por nivel, una sola vez y antes de la batalla
{ S = R.nuevo(); S.plasma = 1e5; S.ola.n = 1; R.avanzar(S, 1.01); const a = S.ola.a; ok(a && !a.es); a.sn = 7; S.plasma = 699; ok(!R.escanearOla(S) && S.plasma === 699); S.plasma = 700; ok(R.escanearOla(S) && S.plasma === 0 && a.es); S.plasma = 5000; ok(!R.escanearOla(S) && S.plasma === 5000 && !R.escanearOla(S, "ola2"));
  delete a.es; a.t2 = S.t + 1; ok(!R.escanearOla(S)); delete a.t2; delete S.radar; R.completar(S); ok(a.es === 1); }
// Reincorporar: la nave reparada espera a que se paguen 25 aleaciones por nivel. Gratis solo si no se puede pagar y no hay 10 cargueros para traer aleaciones
{ const X = (c, ale) => { const s = R.nuevo(); s.ola.n = s.ola2.n = s.hue.n = 1e9; s.rd = { taller: 0 }; s.ale = ale; s.naves = con(c, "carguero", 1, 1).concat(con(3, "acorazado", 4, 3).map((h, j) => ({ ...h, i: 2000 + j, l: 4 + j, rota: 1 }))); R.avanzar(s, 0); return s; };
  S = X(9, 0); R.avanzar(S, 15.1); ok(!R.averiadas(S).length && S.ale === 0); S = X(9, 1e4); R.avanzar(S, 15.1); ok(R.reparadas(S).length === 3); S.ale = 130; R.avanzar(S, 0.1); ok(R.reparadas(S).length === 2 && S.ale === 130); S = X(10, 0); R.avanzar(S, 15.1); ok(R.reparadas(S).length === 3); S.naves[0].rota = 1; R.avanzar(S, 0.1); ok(!R.reparadas(S).length);
  S = X(50, 0); R.avanzar(S, 15.1); ok(R.reparadas(S).length === 3 && !R.porReparar(S).length && !S.naves.some(h => h.rep) && S.naves.filter(h => R.lista(S, h)).length === 50); ok(R.reincorporarTodas(S) === 0 && !R.repararYa(S, 2000));
  S.ale = 260; ok.equal(R.reincorporarTodas(S), 2); ok(S.ale === 10 && R.reparadas(S)[0].l === 5 && !S.naves.find(h => h.i === 2002).rota && !S.naves.find(h => h.i === 2002).lis); S.ale = 125; ok(R.repararYa(S, 2001) && S.ale === 0 && !R.averiadas(S).length);
  S = X(50, 1e4); ok(R.repararYa(S, 2002) && S.ale === 9400 && !R.reparadas(S).length); R.avanzar(S, 5.1); ok(R.reparadas(S).length === 1 && R.colaTaller(S).length === 1); }
// Riesgo: la cuenta rápida coincide con la batalla, el resultado es estable y el verde no falla
{ const caza = (n, l, s) => Array.from({ length: n }, (_, i) => ({ i: 5000 + i, k: "caza", l, s, p: R.PIEZAS.map(() => [l, s]) })), U = (s, hs) => hs.map(h => { const v = R.unidad(h, R.potenciador(s)); return { i: h.i, atk: v[1], hp: v[2], dg: v[3] }; }), E = l => l.map(e => ({ hp: e[0], atk: e[1], dg: e[2], lv: e[3] }));
  for (const [n, l, e] of [[30, 15, 4], [50, 8, 3], [100, 13, 2]]) { S = R.nuevo(); S.naves = caza(n, l, e); const ids = S.naves.map(h => h.i), a = U(S, S.naves); let verdes = 0, mal = 0;
    for (const k of ["combate", "exploracion", "hallazgo"]) for (let sn = Math.max(1, l - 5); sn <= l; sn++) {
      const v = R.pronostico(S, k, sn, ids); ok.equal(v.r, R.pronostico(S, k, sn, ids).r); ok(v.r === 0 === (v.ok === v.N) && v.ok + v.der <= v.N);
      for (let j = 0; j < 20; j++) { const en = R.flotaRival(k, sn), x = R.batalla(a, E(en)), y = R.prueba(a, en); ok(x.win === y.win && x.lost.length === y.lost.length && x.kills === y.kills); if (v.r === 0) { verdes++; if (x.lost.length) mal++; } }
      const en = R.flotaRival(k, sn), w = R.informe(S, { i: 1, k, sn, ids, en, t0: 0, rv: en.map(() => 1) }); ok(w.sim.N === 1 && w.r === 0 === !R.batalla(a, E(en)).lost.length);   // todo escaneado: seguro
      ok.equal(R.informe(S, { i: 1, k, sn, ids, en, t0: 0, rv: en.map(() => 0) }).r, null);
    }
    ok(verdes > 50 && mal / verdes < 0.03, "verde con averías: " + mal + " de " + verdes); } }
// Flotas por ataque: de 1 a (16 - nivel), y todas las cantidades salen
{ const v = {}; for (let j = 0; j < 9000; j++) { const w = j % 2 ? "ola2" : "ola", a = R.oleada({ ...R.nuevo(), ola: {}, ola2: {} }, w); (v[a.sn] = v[a.sn] || new Set()).add(a.nf); } for (let n = 1; n <= 15; n++) ok(v[n].size === 16 - n && Math.max(...v[n]) === 16 - n && Math.min(...v[n]) === 1, n + ""); }
// Escudo automático: encendido desde el primer instante de la ausencia y como estaba al volver
{ const g = R.gastoEscudo(R.nuevo()), X = o => { const s = R.nuevo(); s.escudoOn = false; s.ola.n = s.ola2.n = s.hue.n = 1e9; return Object.assign(s, o); };
  S = X(); let r = R.ausencia(S, 60); ok(r.solo && !S.escudoOn && Math.abs(1e5 - g - S.plasma) < 1e-6 && S.t === 60);
  S = X({ solo: false }); r = R.ausencia(S, 60); ok(!r.solo && S.plasma === 1e5 && S.t === 60);
  S = X({ escudoOn: true }); r = R.ausencia(S, 60); ok(!r.solo && S.escudoOn && Math.abs(1e5 - g - S.plasma) < 1e-6);
  S = X({ plasma: 0 }); r = R.ausencia(S, 60); ok(!r.solo && !S.escudoOn && S.t === 60);
  S = X({ bloq: 20 }); r = R.ausencia(S, 60); ok(r.solo && !S.escudoOn && Math.abs(1e5 - g * 40 / 60 - S.plasma) < 1e-6 && Math.abs(S.t - 60) < 1e-9);
  S = X({ bloq: 90 }); r = R.ausencia(S, 60); ok(!r.solo && S.plasma === 1e5 && Math.abs(S.t - 60) < 1e-9);
  S = X({ plasma: g / 2 }); r = R.ausencia(S, 60); ok(S.plasma === 0 && !S.escudoOn && Math.abs(S.t - 60) < 1e-9);
  S = X({ naves: [], esc: 1000 }); const a = R.oleada(S); a.t1 = 30; r = R.ausencia(S, 40); ok(r.fr === 1 && S.dfs[0].on && S.esc === 1000 && !S.escudoOn);
  S = X(); S.naves = con(60, "caza", 5, 3).map(h => ({ ...h, p: R.PIEZAS.map(() => [5, 3]) })); const b = R.oleada(S); b.t1 = 10; R.avanzar(S, 11); ok(R.enBatalla(S)); r = R.ausencia(S, 20); ok(r.solo && !R.enBatalla(S) && !S.dfs[0].on && Math.abs(S.t - 31) < 1e-9 && Math.abs(1e5 - R.gastoEscudo(S) * 16 / 60 - S.plasma) < 1e-6);
  S = R.nuevo(); S.escudoOn = false; for (let j = 0; j < 40; j++) R.ausencia(S, 1440 * Math.random()); ok(!S.escudoOn && S.dfs.length); }
// Visitantes: cada 12-24 h, de 1 a 10, en 10 plazas; niveles como en los contenedores. No cuentan en la flota hasta incorporarlos
{ const cuantos = {}, tipos = new Set(); let niv = [0, 0, 0], tot = 0;
  for (let j = 0; j < 4000; j++) { const X = R.nuevo(); X.hue.n = 0; R.visita(X); const l = X.hue.l; ok(X.hue.n >= 720 && X.hue.n <= 1440); cuantos[l.length] = (cuantos[l.length] || 0) + 1; tipos.add([...new Set(l.map(h => h.k))].sort().join()); ok.equal(new Set(l.map(h => h.pl)).size, l.length); ok.equal(X.naves.length, 4); ok.equal(new Set([...l, ...X.naves].map(h => h.i)).size, l.length + 4); l.filter(h => !h.p).forEach(h => { niv[Math.ceil(h.l / 5) - 1]++; tot++; }); }
  ok(Object.keys(cuantos).length === 10 && Object.values(cuantos).every(n => n > 300 && n < 500), JSON.stringify(cuantos)); ok.equal(tipos.size, 15); ok(Math.abs(niv[0] / tot - 400 / 485) < 0.02 && Math.abs(niv[2] / tot - 15 / 485) < 0.01, niv.join()); }
{ S = R.nuevo(); S.escudoOn = false; R.avanzar(S, 9.9); ok.equal(S.hue.l.length, 0); R.avanzar(S, 0.2); ok(S.hue.l.length > 0 && S.hue.n - S.t > 700); R.avanzar(S, 1440 * 40); ok.equal(S.hue.l.length, 10); ok(S.hue.n > S.t); R.avanzar(S, 3000); ok.equal(S.hue.l.length, 10);
  const l = S.hue.l.slice(), piezas = R.totalPiezas(S); l.forEach((h, j) => { const n = S.naves.length, z = R.totalPiezas(S), e = S.esc; if (j % 2) { ok(R.acoger(S, h.i)); const x = S.naves.find(y => y.i === h.i); ok(S.naves.length === n + 1 && x.k === h.k && x.l === h.l && x.pl === undefined && x.lle === undefined && x.c === undefined); ok(!R.acoger(S, h.i)); } else { ok(R.despiezar(S, h.i)); ok(S.naves.length === n && (h.p ? R.totalPiezas(S) === z + 5 && S.esc === e : R.totalPiezas(S) === z && S.esc > e)); ok(!R.despiezar(S, h.i)); } }); ok.equal(S.hue.l.length, 0); ok(piezas >= 0);
  S = R.nuevo(); S.hue.l = [{ i: 9001, k: "caza", l: 3, s: 2, n: "Caza", p: R.PIEZAS.map(() => [1, 1]), pl: 0, lle: 0, c: 0 }]; while (R.ocupadas(S, "caza") < 100) S.naves.push({ i: S.id++, k: "caza", l: 1, s: 1, n: "Caza", p: R.PIEZAS.map(() => [1, 1]) }); ok(!R.acoger(S, 9001) && S.hue.l.length === 1); S.naves.pop(); ok(R.acoger(S, 9001));
  const V = R.nuevo(); delete V.hue; V.t = 777; R.completar(V); ok(V.hue.n === 787 && !V.hue.l.length); }
// Sin escudo: ganar da escombros; perder cuesta el 10%. Encenderlo a tiempo la frena
{ let g = 0, p = 0; const niv = {};
  for (let j = 0; j < 400; j++) {
    S = R.nuevo(); S.escudoOn = false; S.esc = 1e6; S.ale = 1000; S.naves.push(...Array.from({ length: 20 }, (_, i) => ({ i: 900 + i, k: "caza", l: 4, s: 3, n: "D" + i, p: R.PIEZAS.map(() => [4, 3]) })));
    const a = R.oleada(S); niv[a.sn] = 1; ok(a.t1 - S.t >= 20 && a.t1 - S.t <= 30 && a.nf >= 1 && a.nf <= 16 - a.sn && a.en.length >= 5 * a.nf && a.en.length <= 105 * a.nf); ok.equal(R.oleada(S), a);
    if (j % 4 === 0) { R.escudo(S, true); R.avanzar(S, a.t1 + 5 - S.t + 1e-9); ok(S.dfs[0].on ? S.ola.fr === 1 && S.esc === 1e6 : S.dfs[0].ab && S.esc > 1e6); continue; }
    R.avanzar(S, a.t1 + 5 - S.t + 1e-9); const u = S.ola.u; ok(S.ola.a !== a); ok.equal(S.naves.filter(h => h.rota).length, u.av); ok(S.naves.every(h => !h.rota || h.k === "caza"));
    if (u.win) { g++; ok(S.esc === 1e6 + u.gan && u.gan > 0 && S.ale === 1000); } else { p++; ok.equal(S.esc, 1e6 + u.gan - Math.round((1e6 + u.gan) * 0.1)); ok.equal(S.ale, 900); }
  } ok(g > 5 && p > 10 && Object.keys(niv).length >= 8, g + " " + p); }
// Edificios: manda la quinta mejor pieza, suelta o montada, con el efecto de sus estrellas
const con5 = (t, ...ps) => { const S = R.nuevo(); S.naves = []; S.mis = []; ps.forEach(([l, s, n]) => { S.piezas[t * 75 + (l - 1) * 5 + s - 1] += n; }); return S; };
const def = (...ps) => +(R.bonusEscudo(con5(3, ...ps)) * 100).toFixed(2);
ok.equal(def(), 5); ok.equal(def([15, 5, 4]), 5); ok.equal(def([1, 3, 5]), 6); ok.equal(def([15, 3, 5]), 20); ok.equal(def([15, 1, 5]), 12.5); ok.equal(def([15, 2, 5]), 16.25); ok.equal(def([15, 4, 5]), 21.5); ok.equal(def([15, 5, 5]), 23);
ok.equal(def([15, 5, 4], [6, 3, 1]), 11); ok.equal(def([10, 1, 5], [6, 3, 5]), 11); ok.deepEqual(R.piezaDe(con5(3, [15, 5, 4], [6, 3, 1]), "escudo"), [6, 3, 6, 4]);
S = con5(3, [9, 3, 4]); S.naves = [{ i: 1, k: "caza", l: 1, s: 3, p: [[1, 3], [1, 3], [1, 3], [9, 3], [1, 3]] }]; ok.equal(Math.round(R.bonusEscudo(S) * 100), 14);
// Observatorio: escaneo de Fusion Fleet con electrónica. Exacto con 120%
ok.equal(R.escaneoObs(con5(4, [15, 5, 5])), 120); ok.equal(R.fallo(con5(4, [15, 5, 5])), 0); ok.equal(R.escaneoObs(con5(4, [1, 3, 5])), 52); ok.equal(R.fallo(con5(4, [15, 5, 4])), 1);
// Planta: 5 motores de cada grupo de niveles, sin contar estrellas
S = con5(1, [5, 5, 5], [6, 1, 4]); S.mat = [1e4, 1e4, 1e4]; ok.equal(R.puedeCrear(S, "acorazado", 0), ""); ok(R.puedeCrear(S, "acorazado", 1)); S.piezas[75 + 14 * 5]++; ok.equal(R.puedeCrear(S, "acorazado", 1), ""); ok(R.puedeCrear(S, "acorazado", 2));
// Fusión: 2, 3 o 4 naves según el nivel; nunca por encima de 15, ni cazas, ni averiadas
for (let l = 1; l <= 14; l++) {
  const n = l <= 5 ? 2 : l <= 10 ? 3 : 4;
  S = R.nuevo(); S.naves = con(n - 1, "carguero", l, 3); ok.equal(R.fusionar(S, "carguero", l), null);
  S.naves = con(n, "carguero", l, 3); const h = R.fusionar(S, "carguero", l); ok(h.l === l + 1 && h.s === 3 && S.naves.length === 1);
}
// Nunca se mezclan estrellas, ni una a una ni todas a la vez
S.naves = con(1, "carguero", 4, 2).concat(con(1, "carguero", 4, 3)); ok.equal(R.fusionar(S, "carguero", 4), null); ok.equal(R.fusionarTodo(S, "carguero"), 0); ok.equal(S.naves.length, 2);
S.naves = con(2, "carguero", 4, 2).concat(con(3, "carguero", 4, 5)); ok.equal(R.fusionar(S, "carguero", 4, 3), null); ok.equal(R.fusionar(S, "carguero", 4, 5).s, 5); ok.equal(S.naves.filter(h => h.s === 2 && h.l === 4).length, 2); ok.equal(R.fusionarTodo(S, "carguero"), 1);
S.naves = con(8, "carguero", 15, 3); ok.equal(R.fusionar(S, "carguero", 15), null);
S.naves = con(2, "carguero", 1, 3); S.naves[0].rota = 1; ok.equal(R.fusionar(S, "carguero", 1), null);
// Escudo: 100 de plasma por hora y por nivel. Una partida anterior conserva su almacén igual de lleno
for (const l of [1, 8, 15]) { S = R.nuevo(); S.ola.n = 1e9; S.naves = con(10, "caza", l, 3).map(h => ({ ...h, p: R.PIEZAS.map(() => [l, 3]) })); S.plasma = 5000; ok.equal(R.gastoEscudo(S), 100 * l); R.avanzar(S, 60); ok(Math.abs(S.plasma - 5000 + 100 * l) < 1e-6); }
S = R.nuevo(); S.plasma = 4200; R.completar(S); ok.equal(S.plasma, 4200); delete S.pl7; R.completar(S); R.completar(S); ok.equal(S.plasma, 42000);
// Taller: de una en una y sin pulsar nada. Un minuto por nivel
for (const [l, m] of [[1, 1], [5, 5], [6, 6], [10, 10], [11, 11], [15, 15]]) {
  S = R.nuevo(); S.rd = { taller: 0 }; S.mis = []; S.naves = con(4, "acorazado", l, 3); S.naves.forEach(h => { h.rota = 1; });
  R.avanzar(S, m - 0.01); ok.equal(R.averiadas(S).length, 4); ok.equal(S.naves.filter(h => h.rep).length, 1);
  R.avanzar(S, 0.02); ok.equal(R.porReparar(S).length, 3); ok.equal(R.reparadas(S).length, 1); ok(Math.abs(R.colaTaller(S)[2].t - 4 * m) < 1e-6); R.avanzar(S, 3 * m); ok.equal(R.reparadas(S).length, 4); ok.equal(R.reincorporarTodas(S), 4); ok.equal(R.averiadas(S).length, 0);
}
S.rd = { taller: 18 }; S.naves.forEach(h => { h.rota = 1; }); R.avanzar(S, 0); ok(Math.abs(R.colaTaller(S)[3].t - S.t - 4 * 15 * 0.64) < 1e-6);
// Una ausencia larga vacía toda la cola: 400 naves de nivel 5 son 2.000 minutos
S = R.nuevo(); S.rd = { taller: 0 }; S.mis = []; S.naves = con(400, "carguero", 5, 3); S.naves.forEach(h => { h.rota = 1; }); R.avanzar(S, 1999.5); ok.equal(R.porReparar(S).length, 1); R.avanzar(S, 1); ok.equal(R.porReparar(S).length, 0); ok(R.reparadas(S).length === 400 && !S.naves.some(h => R.lista(S, h)));
// Al instante: 100 aleaciones por nivel; si no alcanza, las más fuertes primero
S.naves = con(5, "carguero", 5, 3); S.naves[4].l = 9; S.naves.forEach(h => { h.rota = 1; }); S.ale = 1450; ok.equal(R.repararYaTodas(S), 2); ok(S.ale === 50 && !S.naves[4].rota && R.averiadas(S).length === 3);
ok(!R.repararYa(S, S.naves[1].i)); S.ale = 1550; ok.equal(R.repararYaTodas(S), 3); ok.equal(S.ale, 50);
S.naves = con(100, "carguero", 15, 3); S.naves.forEach(h => { h.rota = 1; }); S.ale = R.topes(S).ale; ok.equal(R.repararYaTodas(S), 100); ok.equal(S.ale, 0);
delete S.al2; S.ale = 60000; R.completar(S); R.completar(S); ok.equal(S.ale, 6000);
ok.equal(R.topes(S).ale, 150000);
// Partida antigua con todas en reparación a la vez: pasa a la cola
S.naves.forEach(h => { h.rota = 1; h.rep = { t0: S.t, t1: S.t + 40 }; }); R.completar(S); R.avanzar(S, 1); ok.equal(S.naves.filter(h => h.rep).length, 1);
// Motores: 2% más de velocidad por nivel, con estrellas; lo que se puede crear solo mira el nivel
{ const X = (...l) => { const s = R.nuevo(); s.naves = []; s.piezas.fill(0); l.forEach(([n, e, c]) => { s.piezas[75 + (n - 1) * 5 + e - 1] = c; }); s.ola.n = s.ola2.n = s.hue.n = 1e9; s.mat = [1e4, 1e4, 1e4]; return s; };
  const v = (...l) => Math.round(1000 * R.brio(X(...l))) / 1000; ok.deepEqual([v(), v([10, 3, 4]), v([10, 3, 5]), v([15, 5, 5]), v([10, 1, 5]), v([12, 1, 5], [10, 5, 5])], [1, 1, 1.2, 1.36, 1.1, 1.24]);
  S = X([12, 1, 5], [10, 5, 5]); ok.equal(R.nivel(S, "planta"), 12); ok(!R.puedeCrear(S, "carguero", 2)); ok.equal(R.crear(S, "carguero", 2, 2), 2); const [a, b] = S.cont, t = S.t; ok(Math.abs(a.rep.t1 - t - a.l / 1.24) < 1e-9);
  const q = R.colaPlanta(S); ok(Math.abs(q[1].t - t - (a.l + b.l) / 1.24) < 1e-9); R.avanzar(S, q[1].t - t + 1e-6); ok.equal(R.montadas(S).length, 2);
  ok.deepEqual(R.efectos(S, "planta", 12).map(x => x[1]), ["hasta nivel 15", "+24%"]); }
// Planta: de una en una, un minuto por nivel; montadas, 25 aleaciones por nivel, y al instante, 100
S = R.nuevo(); ok.equal(S.ale, 150000); ok.equal(R.nuevo(true).ale, 150000);
S.rd = { planta: 1 }; S.naves = []; S.mat[0] = 350; S.ola.n = S.ola2.n = S.hue.n = 1e9; ok.equal(R.crear(S, "acorazado", 0, 10), 3); ok.equal(S.mat[0], 50); ok.equal(R.ocupadas(S, "acorazado"), 3);
S.cont.forEach((c, j) => { c.l = j + 2; }); S.cont[0].rep.t1 = S.t + 2; ok.deepEqual(R.colaPlanta(S).map(x => Math.round(x.t - S.t)), [2, 5, 9]);
R.avanzar(S, 1.9); ok.equal(R.montadas(S).length, 0); R.avanzar(S, 0.2); ok.equal(R.montadas(S).length, 1); ok(S.cont[1].rep && !S.cont[2].rep && !S.naves.length);
S.ale = 49; ok.equal(R.entregar(S, R.montadas(S)).length, 0); S.ale = 50; ok.equal(R.entregar(S, R.montadas(S)).length, 1); ok(S.ale === 0 && S.naves.length === 1 && S.naves[0].l === 2);
S.ale = 1000; ok.equal(R.entregar(S, [S.cont[0]])[0].l, 3); ok.equal(S.ale, 700); ok(S.cont[0].rep); R.avanzar(S, 4.1); ok.equal(R.entregar(S, R.montadas(S)).length, 1); ok(S.ale === 600 && !S.cont.length && R.ocupadas(S, "acorazado") === 3);
S.cont = [{ i: S.id++, k: "acorazado", g: 1 }]; R.completar(S); ok(!S.cont.length && S.naves.length === 4 && S.naves[3].l > 5); S.naves.pop();   // contenedor de una versión anterior
S.mat[0] = 1e6; ok.equal(R.crear(S, "acorazado", 0, 100), 97); ok.equal(R.crear(S, "acorazado", 0), 0);
// Tiempos de Fusion Fleet: 5 minutos de ida como máximo, 10 de acción y la vuelta
// Bahías de 100 desde el principio
for (const k in R.NAVES) ok.equal(R.bahia(R.nuevo(), k), 100);
// Piezas: abrir, montar y desmontar no crea ni pierde ninguna
const total = S => R.totalPiezas(S) + 5 * S.naves.filter(h => h.p).length;
S = R.nuevo(); S.mis = []; S.naves.forEach(h => { delete h.mis; }); S.cajas = 5000; let n = total(S);
ok.equal(R.abrirCajas(S, 5000).length, 5000); ok.equal(total(S), n + 5000); n = total(S);
R.mejorFlota(S); ok.equal(total(S), n);
ok(S.naves.filter(h => h.p).length === 100 && S.naves.some(h => h.p && h.p.some(p => p[0] >= 11)));
const P1 = R.poder(S); R.mejorFlota(S); ok.equal(R.poder(S), P1);
// Fusión de piezas: conserva el valor esperado en unidades y nunca deja negativos
R.fusionAuto(S, 14, [1, 2, 3, 4, 5], true); ok(S.piezas.every(x => x >= 0));
for (let l = 1; l < 15; l++) for (let t = 0; t < 5; t++) ok([1, 2, 3, 4, 5].reduce((a, s) => a + R.cuantasHay(S, t, l, s), 0) < R.cuantas(l));
// Laboratorio: máximo de Fusion Fleet, 96 contenedores y +18%
S = R.nuevo(); S.naves.push({ i: 999, k: "caza", l: 15, s: 5, p: R.PIEZAS.map(() => [15, 5]) });
ok.equal(R.insignia(S).n, 96); ok.equal(R.potenciador(S)[1].toFixed(2), "0.18"); ok.equal(R.insignia(R.nuevo()).n, 10);
// Atacar apaga el escudo y lo bloquea 4 horas exactas, se gane o se pierda
for (let j = 0; j < 200; j++) {
  S = R.nuevo(true); S.naves.push(...con(5, "caza", 1, 3).map(h => ({ ...h, p: R.PIEZAS.map(() => [1, 3]) }))); S.ola.n = 1e9; S.plasma = 900;
  ok(R.atacar(S, 0)); ok(!R.escudoActivo(S) && !R.escudo(S, true)); R.avanzar(S, 239); ok(!R.escudo(S, true)); R.avanzar(S, 1); ok(R.escudo(S, true) && R.escudoActivo(S));
}
// Cada ataque reinicia el bloqueo; en el modo libre no se puede atacar
S.naves.forEach(h => { delete h.rota; }); R.avanzar(S, 60); S.naves.forEach(h => { delete h.rota; }); ok(R.atacar(S, 1)); ok.equal(S.bloq, S.t + 240); ok.equal(R.atacar(R.nuevo(), 0), null);
// La temporada se detiene a los 30 días
S = R.nuevo(true); R.avanzar(S, 60 * 24 * 40); ok.equal(S.t, S.fin);
// Partida antigua con niveles de edificios: se retiran y se devuelven las obras
S = R.nuevo(); S.pl4 = 1; S.ed = { mando: 2, planta: 1, taller: 1, escudo: 1, astillero: 1 }; S.obras = [{ k: "astillero", t0: 0, t1: 7 }, { k: "mando", t0: 0, t1: 9 }]; R.completar(S); R.avanzar(S, 10);
ok(!S.ed && !S.obras && S.esc === 600 + 130 + 272 && S.ale === 150000 + 20 + 43);
// Observatorio: un planeta por tanda, 20 naves por estrella, bonus de 12 horas y siguiente tanda al acabar
S = R.nuevo(); S.mis = []; R.tanda(S); ok.equal(S.mun.b.length, 10); S.rd = { observatorio: 120 }; ok.equal(R.fallo(S), 0); ok(S.mun.b.every(p => R.calidad(S, p) === p.s));
const p0 = S.mun.b[3].s, c0 = R.escanear(S, 3); ok(c0.s === p0 && c0.fl.length === 20 * p0 && c0.fl.every(h => h.every(x => x[0] <= 3 * p0)));
ok.equal(R.escanear(S, 0), null); n = R.totalPiezas(S); ok.equal(R.transferir(S), 100 * p0); ok.equal(R.totalPiezas(S), n + 100 * p0); ok.equal(R.transferir(S), 0);
ok.equal(R.bonusMundo(S), 0.05 * p0); R.avanzar(S, 719); ok(R.bonusMundo(S) > 0 && !R.tanda(S).b); R.avanzar(S, 1); ok(R.bonusMundo(S) === 0 && R.tanda(S).b.length === 10);
ok.equal(S.mun.bt, S.t + 720); ok(!R.restablecer(S)); R.avanzar(S, 720); ok(!R.tanda(S).b && S.mun.cad); ok.equal(R.escanear(S, 0), null); ok(R.restablecer(S)); ok(S.mun.b.length === 10 && S.mun.bt === S.t + 720);
R.escanear(S, 0); R.avanzar(S, 1440); ok(R.tanda(S).cad); ok(R.restablecer(S) && S.mun.b && S.mun.cur.fl.length && R.transferir(S) > 0);
for (let j = 0; j < 500; j++) { S.mun = null; const b = R.tanda(S).b.map(p => p.s); ok(b.filter(x => x === 5).length <= 1 && b.filter(x => x === 4).length <= 2 && Math.max(...b) >= 3); }
// Los nombres se conservan al rehacer la flota y se limpian al escribirlos
S = R.nuevo(); S.mis = []; S.naves.forEach(h => { delete h.mis; }); ok(R.renombrar(S, S.naves[0].i, "<b>Halcón</b>")); ok.equal(S.naves[0].n, "bHalcón/b"); R.mejorFlota(S); ok(S.naves.some(h => h.n === "bHalcón/b"));
// Numeración por poder: la 1 es la más fuerte de su tipo, también tras cambios, bajas y subidas
{ S = R.nuevo(); S.naves = [["carguero", 3], ["carguero", 9], ["explorador", 2], ["explorador", 8], ["acorazado", 1], ["acorazado", 4]].map(([k, l], j) => ({ i: 700 + j, k, l, s: 3, n: "x" })); S.cajas = 400; R.abrirCajas(S, 400); R.montar(S, 30);
  const orden = () => { for (const k in R.NAVES) { const l = S.naves.filter(h => h.k === k && !h.r).sort(R.porValia); l.forEach((h, j) => { ok.equal(h.n, h.prop || R.NAVES[k].n + " " + (j + 1)); if (j) ok(R.fuerza(l[j - 1]) >= R.fuerza(h) || k !== "caza"); }); } };
  orden(); ok.equal(S.naves.find(h => h.i === 701).n, "Carguero 1"); ok.equal(S.naves.find(h => h.i === 703).n, "Explorador 1"); ok.equal(S.naves.find(h => h.i === 705).n, "Acorazado 1");
  R.renombrar(S, 701, "Mula"); S.naves.find(h => h.i === 700).l = 12; R.numerar(S); ok.equal(S.naves.find(h => h.i === 701).n, "Mula"); ok.equal(S.naves.find(h => h.i === 700).n, "Carguero 1"); R.renombrar(S, 701, ""); ok.equal(S.naves.find(h => h.i === 701).n, "Carguero 2");
  R.desmontar(S, R.principales(S)[0].i); R.numerar(S); orden(); R.nombrePuesto(S, 0, "Líder"); const a = R.principales(S); ok(a[0].n === "Líder" && a[1].n === "Caza 2"); R.desmontar(S, a[0].i); R.numerar(S); ok(a[1].n === "Líder" && a[2].n === "Caza 2"); R.nombrePuesto(S, 0, ""); orden();
  // Partida anterior: los números de creación se corrigen y los nombres propios se conservan
  S.naves.forEach((h, j) => { h.n = R.NAVES[h.k].n + " " + (j + 300); }); a[5].n = "Halcón"; delete S.nm; R.completar(S); ok(a[5].prop === "Halcón" && a[5].n === "Halcón"); orden(); }
// Misiones por flotillas
const flota = (n, l = 5, s = 3) => { const S = R.nuevo(); S.mis = []; S.naves = Array.from({ length: n }, (_, i) => ({ i: 2000 + i, k: "caza", l, s, n: "C" + i, p: R.PIEZAS.map(() => [l, s]) })); S.mun = { b: null, cur: null }; S.ola.n = 1e9; S.ola2 = { n: 1e9 }; return S; };
const ids = fl => fl.flatMap(f => f.s);
S = flota(100); let fl = R.mejores(S, "combate", 1); ok(fl.length === 10 && fl.every(f => f.s.length === 10) && new Set(ids(fl)).size === 100);
fl = R.flotilla(S, "combate", 1, []); ok(fl.length === 1 && fl[0].s.length === 10); fl = R.flotilla(S, "combate", 1, fl); ok(new Set(ids(fl)).size === 20);
for (let j = 0; j < 12; j++) fl = R.flotilla(S, "combate", 1, fl); ok.equal(ids(fl).length, 100);
ok.equal(R.mejores(S, "combate", 6).length, 0);                                  // el nivel 5 no alcanza la velocidad del sector 6
S = flota(20, 5, 1); { const p = R.previsto(S, "combate", 5, R.mejores(S, "combate", 1)), v = R.previsto(S, "combate", 1, R.mejores(S, "combate", 1)); ok(p.av && p.min <= 20); ok(Math.abs(v.min - (10 + 10 * 100 / v.vp)) < 1e-9); }
S = flota(9); ok.equal(R.lanzar(S, "combate", 1, R.mejores(S, "combate", 1)), null); ok.equal(R.lanzar(S, "exploracion", 1, R.mejores(S, "exploracion", 1)), null);
// El informe espera: las naves no vuelven hasta decidir. Combatir y retirarse terminan siempre
for (let j = 0; j < 60; j++) for (const k of Object.keys(R.MISIONES).filter(k => !R.MISIONES[k].pto)) {
  S = flota(100, 8); S.pi = 1000; S.plasma = 0; S.escudoOn = false; S.naves.push(...["carguero", "explorador", "acorazado"].flatMap((k, a) => con(12, k, 8, 3).map((h, b) => ({ ...h, i: 100 + a * 20 + b, n: k + b }))));
  const e0 = total(S), n0 = S.naves.length, M = R.MISIONES[k], pi = S.pi, m0 = S.mat.slice(), esc0 = S.esc, m = R.lanzar(S, k, 3, R.mejores(S, k, 3)); ok(m, k); ok(S.naves.filter(h => h.mis).every(h => h.k === M.nave));
  ok(m.enc ? !["transporte", "investigacion"].includes(k) : M.larga || k === "exploracion" || k === "transporte");
  const ida = m.t1 - m.t0; if (M.larga) ok.equal(ida, 5);
  if (m.enc) ok(m.en.length >= 15 && m.en.length <= 25 && m.en.every(e => e[3] >= (k === "hallazgo" ? 3 : 2) && e[3] <= 4));
  R.avanzar(S, ida + 1e-9); ok.equal(R.pendiente(S, m), !!m.enc);
  if (m.enc) { R.avanzar(S, 5000); ok.equal(S.mis.length, 1); const v = R.informe(S, m); ok(v.N === m.en.length); if (j % 2) ok(R.retirarse(S, m.i)); else ok(R.combatir(S, m.i)); ok(!R.combatir(S, m.i)); }
  else ok(Math.abs(m.t2 - m.t0 - (M.larga ? 60 : 10 + 2 * ida)) < 1e-6);
  const ev = m.ev || 0; S.ale = 60; R.avanzar(S, 60); ok.equal(S.mis.length, 0); ok(S.naves.every(h => !h.mis)); const x = S.inf[0]; ok.equal(x.k, k);
  ok.equal(total(S), e0 + x.pz.length + 5 * (x.res + (x.el ? 1 : 0) + (x.nv || []).filter(y => y[0] === "caza").length));              // solo entran piezas halladas, rescates y élite
  ok.equal(S.esc - esc0, R.escombrosDe(k, 3, ev, x.win) + (k === "investigacion" ? x.b.esc || 0 : 0));
  const dm = S.mat[0] - m0[0]; if (!["transporte", "investigacion"].includes(k) && x.win) ok(dm >= 20 && dm <= 40); else ok.equal(dm, 0);
  if (k === "transporte") ok(x.b.ale > 0); if (k === "investigacion") { ok(x.pz.length <= 12 && x.nv.length <= 12 && x.nv.every(y => y[1] <= 3) && x.pz.every(y => y[1] <= 3)); ok.equal(S.naves.length, n0 + x.nv.length - (x.dc || 0) - (x.su || 0) - (x.es || 0)); }
  if (k === "hallazgo") { ok.equal(S.pi, x.dec === "r" ? pi : pi - 30); if (x.el) ok(R.enBahia(S, 2).length === 1 && R.enBahia(S, 2)[0].l === 3); }
  if (x.dec === "r") ok(!Object.keys(x.b).length && !x.res);
}
// Exploradores: solo dos escaneos. Desde el 100% el hallazgo es seguro; el sector pide su nivel y limita lo hallado
const ex1 = (l, s) => ({ k: "explorador", l, s }); ok.equal(R.explora(ex1(1, 3)), 52); ok.equal(R.escaneo(ex1(1, 3)), 4); ok.equal(R.explora(ex1(15, 5)), 120); ok.equal(R.escaneo(ex1(15, 1)), 50); ok.equal(R.fuerza(ex1(15, 5)), 0);
const inv = (n, l, s, sn) => { const S = R.nuevo(); S.mis = []; S.naves = con(n, "explorador", l, s); const m = R.lanzar(S, "investigacion", sn, R.mejores(S, "investigacion", sn)); if (!m) return null; R.avanzar(S, 61); return [S, S.inf[0]]; };
{ const [S1, x] = inv(80, 15, 3, 4); ok(x.pz.length === 80 && x.nv.length === 80 && !x.lost); ok(x.nv.every(y => y[1] <= 4) && x.pz.every(y => y[1] <= 4)); ok.equal(new Set(x.nv.map(y => y[0])).size, 4); const cz = x.nv.filter(y => y[0] === "caza").length; ok.equal(R.enBahia(S1, 1).length, Math.min(10, cz)); ok.equal(S1.naves.length, 80 + 80 - (x.dc || 0) - (x.su || 0) - (x.es || 0)); ok((x.dc || 0) + (x.su || 0) >= cz - 10 && ["carguero", "explorador", "acorazado"].every(k => R.ocupadas(S1, k) <= 100)); ok(S1.naves.filter(h => h.p).every(h => h.p.every(q => q[0] <= 4))); }
{ let a = 0, b = 0; for (let j = 0; j < 100; j++) { const x = inv(100, 5, 3, 5)[1]; a += x.pz.length; b += x.nv.length; } ok(Math.abs(a / 1e4 - 0.6) < 0.03 && Math.abs(b / 1e4 - 0.2) < 0.03, a + " " + b); }
ok.equal(inv(10, 5, 5, 6), null); ok(inv(10, 6, 1, 6));
// 🔝: entra entre las 100 mejores de su tipo. Se compara con la cuenta directa de Fusion Fleet
{ const X = (t, l, s, n) => { S.piezas[t * 75 + (l - 1) * 5 + s - 1] += n; };
  S = R.nuevo(); S.naves = []; X(0, 5, 3, 99); X(0, 1, 1, 1); ok.deepEqual(R.punteras(S, [[0, 1, 1]]), [1]); X(0, 1, 1, 1); ok.deepEqual(R.punteras(S, [[0, 1, 1]]), [0]); ok.deepEqual(R.punteras(S, [[0, 1, 1], [0, 1, 1]]), [1, 0]);
  S = flota(100, 5); X(2, 5, 3, 1); ok.deepEqual(R.punteras(S, [[2, 5, 3]]), [0]); X(2, 6, 3, 1); ok.deepEqual(R.punteras(S, [[2, 6, 3]]), [1]); S.naves[0].r = 1; ok.deepEqual(R.punteras(S, [[2, 5, 3]]), [0]); S.naves[1].r = 1; ok.deepEqual(R.punteras(S, [[2, 5, 3]]), [1]);
  const E = Array.from({ length: 15 }, (_, i) => R.explora({ k: "explorador", l: i + 1, s: 3 })), M = [1, 2, 3, 4, 5].map(s => R.explora({ k: "explorador", l: 1, s }) / E[0]);
  for (let j = 0; j < 60; j++) {
    S = flota(j % 3 * 30, 4); S.naves.slice(0, 5).forEach(h => { h.r = 1; }); S.cajas = 1e4; R.abrirCajas(S, [40, 400, 2000][j % 3]); const a = R.abrirCajas(S, 60).sort(R.mejorAntes), tp = R.punteras(S, a), todo = [];
    S.naves.filter(h => !h.r).forEach(h => h.p.forEach(([l, s], t) => todo.push([t, l, s]))); S.piezas.forEach((n, i) => { for (let q = 0; q < n; q++) todo.push([Math.floor(i / 75), Math.floor(i % 75 / 5) + 1, i % 5 + 1]); });
    a.forEach((p, i) => { const f = [q => R.valor(...q)].concat(p[0] === 4 ? [q => E[q[1] - 1] * M[q[2] - 1]] : []); ok.equal(tp[i], f.some(g => {
      const v = g(p), del = todo.filter(q => q[0] === p[0]), c = del.filter(q => g(q) > v + 1e-9).length + del.filter(q => Math.abs(g(q) - v) < 1e-9).length - a.slice(i).filter(q => q[0] === p[0] && Math.abs(g(q) - v) < 1e-9).length; return c < 100; }) ? 1 : 0); });
  } }
// La batalla dura 5 minutos: acuden también las automáticas aunque las libres basten, nadie puede usar esos cazas y al final quedan libres
{ let b = 0, w = 0; for (let j = 0; j < 200; j++) {
    S = flota(100, 9); if (j % 2) S.escudoOn = false; const a = R.oleada(S); a.t1 = S.t + 5.5; const m = R.lanzar(S, "combate", 1, [{ s: S.naves.slice(0, 10).map(h => h.i), f: 0 }], { au: { c: 0 } }); m.enc = 0; const e = S.esc;
    const sale = !!R.salida(S); R.avanzar(S, 0.6); ok.equal(!!m.def, sale || j % 2 === 1); R.avanzar(S, a.t1 - S.t + 0.01);
    if (!m.def) { ok(S.dfs[0].on && !R.enBatalla(S)); continue; } b++;
    ok(R.enBatalla(S) === a && a.ids.length === 100 && S.dfs.length === 0 && S.esc === e && S.naves.every(h => h.mis && !h.rota)); ok(!R.desmontar(S, S.naves[50].i) && R.mejores(S, "combate", 1).length === 0); ok.equal(R.escudoActivo(S), !(j % 2));
    S = R.completar(JSON.parse(JSON.stringify(S))); R.avanzar(S, 4.98); ok(R.enBatalla(S)); R.avanzar(S, 0.02); ok(!R.enBatalla(S) && S.dfs[0].n === 100 && S.dfs[0].k === a.r.kills && S.dfs[0].win === a.r.win); if (S.dfs[0].win) w++;
    ok(S.naves.every(h => h.mis !== -1) && S.naves.filter(h => h.rota).length === a.r.lost.length); ok(S.mis.every(x => !x.def));
  } ok(b > 110 && w > 50, b + " " + w); }
// Si al final la frena el escudo, las misiones en pausa siguen sin esperar a la batalla
{ S = flota(20, 9); S.escudoOn = false; const a = R.oleada(S); a.en = Array.from({ length: 100 }, () => [1e9, 1e9, 0, 15]); a.t1 = S.t + 8; const m = R.lanzar(S, "combate", 1, [{ s: S.naves.slice(0, 10).map(h => h.i), f: 0 }], { au: { c: 0 } }); m.enc = 0; const v = m.t1 - m.t0; R.avanzar(S, 3.01); ok(m.def); R.escudo(S, true); R.avanzar(S, 5); ok(S.dfs[0].on && !m.def); ok(v < 3 && Math.abs(m.reg - (a.t1 + v)) < 1e-6 && Math.abs(m.reg - m.t1 - (3 - v)) < 1e-6); }
// Partida anterior con misiones ya en pausa: se les suma lo que dura la batalla
{ S = flota(20, 9); S.escudoOn = false; const a = R.oleada(S); a.t1 = S.t + 5.5; const m = R.lanzar(S, "combate", 1, [{ s: S.naves.slice(0, 10).map(h => h.i), f: 0 }], { au: { c: 0 } }); m.enc = 0; R.avanzar(S, 0.6); ok(m.def); const t1 = m.t1; delete a.v; R.completar(S); ok.equal(m.t1, t1 + 5); R.completar(S); ok.equal(m.t1, t1 + 5); }
// Defensa: las automáticas que llegan a tiempo se pausan, defienden y reanudan justo donde estaban; las manuales y las lejanas siguen
{ let pausas = 0, lejos = 0;
  for (let j = 0; j < 400; j++) {
    S = flota(100, 12); S.escudoOn = false; const a = R.oleada(S); S.naves.push(...con(12, "acorazado", 12, 3).map((h, b) => ({ ...h, i: 500 + b, n: "A" + b })));
    const ids = S.naves.filter(h => h.p).map(h => h.i), f = a => [{ s: ids.slice(a, a + 10), f: 0 }], k = j % 2 ? "asedio" : "combate";
    const m = R.lanzar(S, k, 2, k === "asedio" ? R.mejores(S, k, 2) : f(0), { au: { c: 0 } }), man = R.lanzar(S, "combate", 2, f(20)); m.enc = 0; man.enc = 0; const largo = m.t1 - m.t0 + (k === "asedio" ? 50 : 10);
    { const u = Math.random() * (largo + m.t1 - m.t0 - 0.01), q = a.t1 - 5 - u; if (q < 0) a.t1 -= q; else S.mis.forEach(x => { x.t0 += q; x.t1 += q; }); S.t = a.t1 - 5 - u; S.mis.forEach(x => { const d = S.t - x.t0; x.t0 += d; x.t1 += d; }); R.avanzar(S, u - 1e-7); } const t = S.t, a0 = [man.t0, man.t1, man.t2], ida = m.t1 - m.t0, r = t < m.t1 ? t - m.t0 : t < m.tv ? ida : m.t2 - t, vol = m.t2 && t >= m.tv, resta = (m.t2 || m.t1 + (k === "asedio" ? 50 : 10) + ida) - t;
    const llega = k === "combate"; ok(!m.def); R.avanzar(S, 2e-7); ok.deepEqual([man.t0, man.t1, man.t2], a0); ok(!man.def); ok.equal(!!m.def, llega);
    const enMan = !man.t2 || man.t2 > a.t1; R.avanzar(S, a.t1 + 5 - t + 1e-9); const u = S.ola.u; S.ola.n = 1e9; ok(!m.def); ok.equal(u.n, 100 - 10 * enMan);
    if (!llega) { lejos++; continue; } pausas++;
    if (u.av || vol) continue;
    const fin = m.t2 || m.t1 + (k === "asedio" ? 50 : 10) + ida; ok(Math.abs(fin - (a.t1 + 5 + r + resta)) < 1e-5); ok(S.mis.includes(m) && m.au);
    m.au.c = 0; R.avanzar(S, fin - S.t + 1e-6); ok(S.inf.some(x => x.k === k && x.n === m.ids.length)); ok(S.mis.some(x => x.au && x !== m));   // termina y se relanza
  } ok(pausas === 200 && lejos === 200); }
// Las averiadas al defender dejan la misión y van al taller, sin quedarse atrapadas
for (let j = 0; j < 200; j++) {
  S = flota(30, 3); S.escudoOn = false; const m = R.lanzar(S, "combate", 1, R.mejores(S, "combate", 1), { au: { c: 0 } }); m.enc = 0; const a = R.oleada(S); a.t1 = S.t + 5.5; R.avanzar(S, a.t1 + 5 - S.t + 1e-9);
  const vivas = new Set(S.mis.map(x => x.i)), en = new Set(S.mis.flatMap(x => x.ids)); ok(S.naves.every(h => h.mis ? vivas.has(h.mis) && en.has(h.i) && !h.rota : !en.has(h.i))); ok(S.mis.every(x => x.fl.every(f => f.s.includes(f.f))));
  S.ola.n = 1e9; R.avanzar(S, 300); ok(!R.porReparar(S).length); R.reincorporarTodas(S); ok(S.naves.every(h => !h.rota));
}
// Partida anterior: almacén lleno y escudo encendido
S = R.nuevo(); delete S.ola; S.plasma = 0; S.escudoOn = false; S.atq = 5; R.completar(S); ok(S.plasma === 100000 && S.escudoOn && S.ola.n > S.t);
delete S.pl6; delete S.pl7; S.plasma = 60000; S.mis = [{ gan: { plasma: 800 } }]; R.completar(S); R.completar(S); ok(S.plasma === 60000 && S.mis[0].gan.plasma === 400);
// La flota enemiga se escanea con la mejor electrónica, montada o suelta
{ let v = 0, N = 0; for (let j = 0; j < 300; j++) {
    S = flota(20, 5); S.escudoOn = false; if (j % 2) { S.naves[7].p[4] = [12, 4]; } else R.TABLA && (S.piezas[4 * 75 + 11 * 5 + 3] = 1);
    const a = R.oleada(S), i = R.informeOla(S); ok.deepEqual(a.sc.slice(0, 2), [12, 4]); ok(i.n === 20 && i.N === a.en.length && i.k === a.rv.filter(x => x).length); ok(i.k ? i.r !== null : i.r === null); v += i.k / a.sc[2] * 100; N += i.N;
  } ok(Math.abs(v / N - 1) < 0.05, v / N); }
// Solo defienden los cazas de la flota principal, no los de las bahías; los acorazados no, ni sus asedios se pausan
{ S = R.nuevo(); S.escudoOn = false; S.naves = con(20, "acorazado", 15, 5); const a = R.oleada(S); ok.equal(R.informeOla(S).n, 0); R.avanzar(S, a.t1 + 5 - S.t + 1e-9); ok(!S.ola.u.win && S.ola.u.n === 0 && !S.naves.some(h => h.rota)); }
{ S = flota(100, 5); S.escudoOn = false; S.naves.slice(0, 6).forEach((h, j) => { h.r = 1 + j % 2; }); S.naves.push(...con(6, "acorazado", 9, 3).map((h, b) => ({ ...h, i: 500 + b }))); R.oleada(S); ok.equal(R.informeOla(S).n, 94); }
// Una misión automática solo con cazas de las bahías no se pausa; una mixta sí, y solo combaten los de la flota principal
for (const r of [10, 4]) { S = flota(100, 9); S.escudoOn = false; S.naves.slice(0, r).forEach(h => { h.r = 1; }); const a = R.oleada(S); a.t1 = S.t + 5.5; const m = R.lanzar(S, "combate", 1, [{ s: S.naves.slice(0, 10).map(h => h.i), f: 0 }], { au: { c: 0 } }); m.enc = 0;
  R.avanzar(S, 0.6); ok.equal(!!m.def, r === 4); R.avanzar(S, a.t1 + 5 - S.t + 1e-9); ok.equal(S.dfs[0].n, r === 4 ? 96 : 90); ok(!S.naves.some(h => h.r && h.rota)); }
// Ataques de acorazados: por separado, desde 10 acorazados, cada 4 horas de media y con 70-90 minutos de viaje
const aco = (n, l = 5, s = 3) => { const S = flota(0); S.escudoOn = false; S.naves = con(n, "acorazado", l, s).map((h, b) => ({ ...h, i: 500 + b })); S.ola2 = {}; return S; };
{ let s = 0; const K = 20000; for (let j = 0; j < K; j++) { const X = { t: 80 + 20 * Math.random(), ola2: {} }; R.vigilar(X, 0, "ola2"); ok(X.ola2.n > X.t); s += X.ola2.n; } ok(Math.abs(s / K - 240) < 6, s / K); }
{ S = aco(9); R.avanzar(S, 3000); ok(!S.ola2.a && !S.ola2.n && !S.dfs.length && R.riesgoOla(S, "ola2") === 0); S.naves.push(...con(1, "acorazado", 5, 3).map(h => ({ ...h, i: 900 }))); R.avanzar(S, 0.1); ok(S.ola2.n > S.t && !S.ola2.a);
  S.ola2.n = S.t + 1; S.naves.pop(); R.avanzar(S, 2); ok(!S.ola2.a && !S.ola2.n); }
{ S = aco(20); S.escudoOn = true; S.plasma = 1e9; S.naves.forEach(h => { h.l = 1; h.s = 1; }); R.avanzar(S, 60 * 1440); const n = S.ola2.fr + S.dfs.filter(x => !x.on).length; ok(n > 270 && n < 450, n); ok(S.dfs.every(x => x.ac)); }
for (const sn of [1, 6, 15]) { const m = k => { let a = 0, b = 0, n = 0; for (let j = 0; j < 400; j++) R.flotaRival(k, sn).forEach(e => { a += e[0]; b += e[1]; n++; }); return [a / n, b / n, n / 400]; }, c = m("combate"), d = m("asedio"); ok(Math.abs(d[0] / c[0] - 10) < 0.6 && Math.abs(d[1] / c[1] - 10) < 0.6 && Math.abs(d[2] / c[2] - 1) < 0.1); }
{ let gana = 0, pierde = 0; for (let j = 0; j < 300; j++) {
    S = aco(100, 6); S.naves.push(...flota(30, 6).naves); const a = R.oleada(S, "ola2"), v = a.t1 - S.t; ok(v >= 70 && v <= 90); ok.equal(R.informeOla(S, "ola2").n, 100); S.esc = 1000; S.ale = 1000;
    const c = j % 2 ? R.oleada(S) : null; if (c) { c.t1 = a.t1 + 2; c.sn = 1; c.en = R.flotaRival("combate", 1); }   // a la vez, también una de cazas
    R.avanzar(S, a.t1 + 1 - S.t); ok(R.enBatalla(S, "ola2") === a && a.ids.length === 100 && a.ids.every(i => i < 700)); R.avanzar(S, 3); ok.equal(!!R.enBatalla(S), !!c); R.avanzar(S, 1 + 1e-9);
    const x = S.ola2.u, ev = a.r.ev; ok(!R.enBatalla(S, "ola2") && x.ac && S.dfs[0] === x && x.n === 100); ok.equal(x.gan, 4 * R.escombrosDe("asedio", a.sn, ev, x.win)); ok(S.naves.filter(h => h.k === "acorazado").every(h => !h.mis && !!h.rota === a.r.lost.includes(h.i)));
    if (c) { ok(S.naves.filter(h => h.k === "caza").every(h => h.mis === -1)); R.avanzar(S, 2.001); ok(S.ola.u.win && !S.ola.u.ac && S.naves.every(h => h.mis !== -1)); } else ok(S.naves.every(h => h.k === "acorazado" || !h.mis && !h.rota));
    if (x.win) { gana++; ok(x.esc === 0); } else { pierde++; ok(x.ale === 100); }
  } ok(gana && pierde); }
{ S = aco(30, 12); const a = R.oleada(S, "ola2"); a.en = R.flotaRival("asedio", 1); a.t1 = S.t + 30; const m = R.lanzar(S, "asedio", 1, [{ s: S.naves.slice(0, 10).map(h => h.i), f: 0 }], { au: { c: 0 } }), man = R.lanzar(S, "asedio", 1, [{ s: S.naves.slice(10, 20).map(h => h.i), f: 0 }]); m.enc = man.enc = 0; R.avanzar(S, 24.9); ok(!m.def); const t2 = m.t2; R.avanzar(S, 0.2); ok(m.def && !man.def); R.avanzar(S, 5); ok.equal(a.ids.length, 20); R.avanzar(S, 5); ok(!m.def && S.ola2.u.win && S.ola2.u.n === 20); ok(Math.abs(m.t2 - t2 - 15) < 1e-6, m.t2 - t2); }   // el asedio automático vuelve en 5, combate 5 y regresa en 5
{ S = aco(100, 15, 5); S.escudoOn = true; S.plasma = 1e5; const a = R.oleada(S, "ola2"); a.en = R.flotaRival("asedio", 2); ok(R.salida(S, "ola2")); R.avanzar(S, a.t1 + 5 - S.t + 1e-9); ok(S.dfs[0].ab && S.dfs[0].win && R.escudoActivo(S)); }   // con escudo, se abre si es superior
// Con todo escaneado, el pronóstico acierta
for (let j = 0; j < 100; j++) { S = flota(100, 8); S.escudoOn = false; const a = R.oleada(S); a.rv.fill(1); const r = R.informeOla(S).r; R.avanzar(S, a.t1 + 5 - S.t + 1e-9); ok.equal(S.ola.u.win, r < 3); ok(r !== 0 || !S.ola.u.av); }
// Puesto de mando: 3 misiones a la vez por nivel a partir del 2
{ const X = (l, n = 420) => { const s = nuevo0(); s.ola.n = s.ola2.n = s.hue.n = 1e9; s.escudoOn = false; s.piezas.fill(0); for (let t = 0; t < 5; t++) if (l) s.piezas[t * 75 + (l - 1) * 5 + 2] = 5; s.naves = con(n, "carguero", 5, 3); return s; }, diez = (s, j) => [{ s: s.naves.slice(10 * j, 10 * j + 10).map(h => h.i), f: 0 }], va = (s, j, o) => R.lanzar(s, "transporte", 1, diez(s, j), { carg: "ale", ...o });
  ok.deepEqual([0, 1, 2, 3, 15].map(l => R.cupo(X(l))), [0, 0, 3, 6, 42]); ok.equal(va(X(1), 0), null); ok(/nivel 2/.test(R.sinSitio(X(1))));
  S = X(2); for (let j = 0; j < 3; j++) ok(va(S, j, j ? {} : { au: { c: 0 } })); ok.equal(va(S, 3), null); ok(/3 de 3/.test(R.sinSitio(S)));
  S.piezas.fill(0); delete S.mej; ok.equal(R.cupo(S), 0); R.avanzar(S, 25); ok(S.mis.length === 1 && S.mis[0].au && S.mis[0].au.c >= 1); ok.equal(va(S, 5), null);   // la automática conserva su sitio aunque no quepa otra
  S = X(15); let n = 0; for (let j = 0; j < 42; j++) n += !!va(S, j); ok.equal(n, 42);
  for (let j = 0; j < 500; j++) { S = nuevo0(); ok.equal(R.cupo(S), 0); R.abrirCajas(S, 100); ok(R.cupo(S) >= 3); } }   // abrir los contenedores de inicio siempre basta
// Las mejoras de los edificios no se pierden
{ S = nuevo0(); S.ola.n = S.ola2.n = S.hue.n = 1e9; S.naves = []; const pon = (l, s, n = 5) => { S.piezas.fill(0); for (let t = 0; t < 5; t++) S.piezas[t * 75 + (l - 1) * 5 + s - 1] = n; }, ed = Object.keys(R.EDIFICIOS), foto = () => JSON.stringify(ed.concat("mando").map(k => R.nivel(S, k)).concat(ed.map(k => R.rend(S, k)), R.cupo(S), R.brio(S), R.gastoEscudo(S), R.motores(S, 2)));
  pon(12, 3); R.avanzar(S, 0); const a = foto(); ok.equal(R.cupo(S), 33); S.piezas.fill(0); R.avanzar(S, 1); ok.equal(foto(), a); S = R.completar(JSON.parse(JSON.stringify(S))); ok.equal(foto(), a); S.mat[2] = 1e4; ok(!R.puedeCrear(S, "carguero", 2));
  pon(12, 5, 3); ok.equal(R.piezaDe(S, "taller")[3], 3); ok.equal(foto(), a);   // cuántas faltan para superar la marca
  pon(11, 5); R.avanzar(S, 0); ok.equal(R.nivel(S, "taller"), 12); ok(Math.abs(R.rend(S, "taller") - 13.2) < 1e-9); ok.equal(R.rend(S, "planta"), 12);   // rinde más con menos nivel: sube el rendimiento y el nivel no baja
  for (let j = 0; j < 30; j++) { S = nuevo0(); S.ola.n = S.ola2.n = S.hue.n = 1e9; R.abrirCajas(S, 100); let u = 0; for (let v = 0; v < 6; v++) { R.fusionAuto(S, 15, [1, 2, 3, 4, 5], true); R.avanzar(S, 0); const x = R.nivel(S, "mando"); ok(x >= u && R.cupo(S) >= 3); u = x; } } }
// Cada misión admite solo su tipo de nave
S = flota(100, 8); S.naves.push(...con(10, "carguero", 8, 3)); ok.equal(R.lanzar(S, "asedio", 1, [{ s: S.naves.slice(-10).map(h => h.i), f: 0 }]), null);
for (const k of Object.keys(R.MISIONES).filter(k => !R.MISIONES[k].pto)) for (const n of [1, 9, 10]) { const Z = flota(n, 9), q = R.MISIONES[k].nave; if (q !== "caza") Z.naves = con(n, q, 9, 3); Z.pi = 1000; Z.mis = []; ok.equal(!!R.lanzar(Z, k, 1, R.mejores(Z, k, 1)), n === 10); }   // 10 naves como mínimo en todas
{ const Z = R.nuevo(); Z.ola.n = 1e9; Z.naves = con(10, "carguero", 5, 3); Z.mis = []; const m = R.lanzar(Z, "transporte", 1, R.mejores(Z, "transporte", 1), { au: { c: 0 } }); m.ids.pop(); m.fl[0].s.pop(); R.avanzar(Z, 60); ok(!Z.mis.length && /al menos 10/.test(Z.an[0].why) && Z.inf.length === 1); }   // una automatización anterior con menos termina su viaje y se detiene
{ const Z = flota(1, 1); for (let l = 1; l <= 15; l++) for (let s = 1; s <= 5; s++) { Z.naves = con(1, "acorazado", l, s); Z.mis = []; for (let sn = 1; sn <= 15; sn++) ok.equal(R.mejores(Z, "asedio", sn).length, sn <= l ? 1 : 0); } }   // el acorazado llega al sector de su nivel
 ok.equal(R.lanzar(S, "combate", 1, [{ s: S.naves.slice(-10).map(h => h.i), f: 0 }]), null);
for (let j = 0; j < 10; j++) ok(R.lanzar(S, "combate", 1, R.flotilla(S, "combate", 1, []))); ok.equal(S.mis.length, 10);
// Bahía de rescate: 10 huecos. Llena, el más fuerte se queda y el que sobra pasa a piezas
{ const P = l => R.PIEZAS.map(() => [l, 3]), nb = () => R.enBahia(S, 1), n = l => R.PIEZAS.map((_, t) => S.piezas[t * 75 + (l - 1) * 5 + 2]);
  S = flota(99); S.piezas.fill(0); for (let l = 1; l <= 10; l++) ok(R.rescatar(S, P(l + 1))); ok(nb().length === 10 && !S.piezas.some(x => x));
  let x = {}; ok(!R.rescatar(S, P(1), x)); ok(x.dc === 1 && !x.su && nb().length === 10); ok.deepEqual(n(1), [1, 1, 1, 1, 1]);                 // más débil: se desmonta
  x = {}; ok(!R.rescatar(S, P(2), x)); ok(x.dc === 1); ok.deepEqual(n(2), [1, 1, 1, 1, 1]);                                                // empate: se queda el que estaba
  x = {}; ok(R.rescatar(S, P(12), x)); ok(x.su === 1 && !x.dc && nb().length === 10 && !nb().some(h => h.l === 2) && nb().some(h => h.l === 12)); ok.deepEqual(n(2), [2, 2, 2, 2, 2]);
  const d = nb().sort((a, b) => a.l - b.l); d[0].mis = 5; d[1].rota = 1; x = {}; ok(R.rescatar(S, P(6), x)); ok(nb().includes(d[0]) && nb().includes(d[1]) && !nb().includes(d[2])); delete d[0].mis; delete d[1].rota;   // en misión y averiados no se tocan
  ok(R.incorporar(S, nb()[0].i) && nb().length === 9 && R.ocupadas(S, "caza") === 100); ok(!R.incorporar(S, nb()[0].i)); R.desmontarBahias(S); ok(!nb().length);
  // Partida anterior con cazas en espera
  S.naves.push(...con(10, "caza", 3, 3).map((h, i) => ({ ...h, i: 7000 + i, r: 1, p: P(3) }))); S.rp = [P(8), P(1)]; S.piezas.fill(0); R.completar(S); ok(!S.rp.length && nb().length === 10 && nb().filter(h => h.l === 8).length === 1); ok(n(3)[0] === 1 && n(1)[0] === 1); }
// La bahía de hallazgos funciona igual, y llena no impide lanzar más
{ const nb = () => R.enBahia(S, 2), P = (l, s) => R.PIEZAS.map(() => [l, s]); let su = 0, dc = 0;
  for (let j = 0; j < 60; j++) { S = flota(100, 14, 5); S.pi = 1e6; S.piezas.fill(0); for (let q = 0; q < 10; q++) ok(R.rescatar(S, P(3, j % 2 ? 1 : 5), {}, null, 2));
    const m = R.lanzar(S, "hallazgo", 3, R.mejores(S, "hallazgo", 3)); ok(m); R.avanzar(S, m.t1 - S.t); if (R.pendiente(S, m)) R.combatir(S, m.i); R.avanzar(S, 60); const x = S.inf[0]; ok(x.k === "hallazgo" && nb().length === 10 && !R.enBahia(S, 1).length); if (!x.el) continue;
    ok((x.su || 0) + (x.dc || 0) === 1 && S.piezas.reduce((a, b) => a + b, 0) === 5); su += x.su || 0; dc += x.dc || 0; if (x.su) ok(nb().some(h => h.p.some(q => q[1] > 1))); }
  ok(su > 20 && dc > 20, su + " " + dc); }
// En automático, el sustituto ocupa el puesto del sustituido y la misión sigue completa
{ let su = 0, dc = 0, fin = 0; for (let j = 0; j < 60; j++) {
    S = flota(20, 9); S.escudoOn = false; S.naves.push(...Array.from({ length: 10 }, (_, i) => ({ i: 7000 + i, k: "caza", l: 1, s: 1, r: 1, n: "", p: R.PIEZAS.map((_, t) => [t ? 1 : 3, 3]) })));
    R.lanzar(S, "combate", 3, [{ s: S.naves.filter(h => h.r).slice(0, 5).concat(S.naves.slice(0, 5)).map(h => h.i), f: 0 }, { s: S.naves.slice(5, 15).map(h => h.i), f: 0 }], { au: { c: 0 } });
    for (let q = 0; q < 12; q++) { S.ola.n = 1e9; R.avanzar(S, 20); ok(R.enBahia(S, 1).length <= 10); const vivos = new Set(S.naves.map(h => h.i)); ok(S.mis.every(m => m.ids.length === 20 && m.ids.every(i => vivos.has(i)) && m.fl.every(f => f.s.includes(f.f) || !f.f))); }
    S.inf.forEach(x => { su += x.su || 0; dc += x.dc || 0; }); fin += S.mis.length;
  } ok(su > 50 && dc > 10, [su, dc, fin].join()); }
// Automatización: repite sola, solo combate sin averías previstas y se detiene a las 48 horas sin entrar
S = flota(100, 12, 4); S.vis = 0; R.lanzar(S, "combate", 2, R.mejores(S, "combate", 2), { au: { c: 0 } }); R.avanzar(S, 60 * 24 * 10);
ok(S.mis.length === 0 && S.an.length === 1 && S.an[0].a.c > 20 && S.t - S.vis > 2880 && /48 horas|averiada/.test(S.an[0].why));
S = flota(100, 12, 4); R.lanzar(S, "exploracion", 2, R.mejores(S, "exploracion", 2), { au: { c: 0 } }); ok(R.detener(S, S.mis[0].i)); R.avanzar(S, 400);
if (S.mis.length) { ok(R.pendiente(S, S.mis[0])); R.combatir(S, S.mis[0].i); R.avanzar(S, 400); } ok(!S.mis.length && S.an.length === 1);
// Detener de una vez todas las automáticas de un tipo: un solo resumen con las cuentas sumadas; lo demás sigue
S = flota(100, 12, 4); for (let j = 0; j < 3; j++) R.lanzar(S, "exploracion", 2, R.flotilla(S, "exploracion", 2, []), { au: { c: j, pz: 5 } }); R.lanzar(S, "exploracion", 2, R.flotilla(S, "exploracion", 2, [])); R.lanzar(S, "combate", 1, R.flotilla(S, "combate", 1, []), { au: { c: 9 } });
ok(S.mis.length === 5 && R.detenerTipo(S, "exploracion") === 3 && S.an.length === 1 && S.an[0].n === 3 && S.an[0].a.c === 3 && S.an[0].a.pz === 15 && S.mis.length === 5 && S.mis.filter(m => m.au).length === 1);
ok(R.detenerTipo(S, "exploracion") === 0 && R.detenerTipo(S, "combate") === 1 && S.an.length === 2 && !S.an[0].n && S.an[0].sn === 1);
// Misión guardada con las reglas anteriores
S = R.nuevo(); const v0 = S.naves.slice(0, 3); S.mis = [{ i: 77, k: "combate", sn: 1, ids: v0.map(h => h.i), p: 1, r: 1, ec: 0, gan: { esc: 50 }, t0: 0, t1: 20 }]; S.naves.forEach(h => { delete h.mis; }); v0.forEach(h => { h.mis = 77; }); R.completar(S); R.avanzar(S, 21); ok(!S.mis.length && S.esc === 650 && v0.every(h => !h.mis));
// Fusión por casillas: la vista previa coincide con el resultado
S = flota(0); S.cajas = 3000; R.abrirCajas(S, 3000); const mk = ["0-1", "1-1", "2-3"], vf = R.verFusion(S, mk, [1, 2, 3], true), e1 = S.esc; ok.equal(R.fusionMarcada(S, mk, [1, 2, 3], true), vf.n); ok.equal(S.esc - e1, vf.esc);
// Los informes de cazas no expulsan a los de naves especiales: 30 de cada grupo
{ const S = R.nuevo(); S.mis = []; S.naves = con(10, "explorador", 5, 3); const x = k => ({ k, t: S.t, log: [[1, 1, 1, 1]] });
  S.inf = [...Array.from({ length: 40 }, () => x("combate")), ...Array.from({ length: 40 }, () => x("asedio"))];
  const m = R.lanzar(S, "investigacion", 1, [{ s: S.naves.slice(0, 10).map(h => h.i), f: 0 }]); ok(m); R.avanzar(S, 400);
  const e = S.inf.filter(y => R.especial(y.k)), c = S.inf.filter(y => !R.especial(y.k)); ok.equal(e.length, 30); ok.equal(c.length, 30); ok.equal(e[0].k, "investigacion"); ok.equal(c.filter(y => y.log).length, 10); }
// Escáner del radar: coste, espera de 4 horas, de 1 a 3 puntos de 90 a 120 minutos, y convoyes que una flotilla recoge entera
{ const cuantos = new Set(), tam = []; for (let j = 0; j < 200; j++) {
    const S = flota(30, 9); S.ola.n = S.ola2.n = S.hue.n = 1e9; S.escudoOn = false; S.plasma = 999; ok(!R.escanearRadar(S, "convoy") && S.plasma === 999); S.plasma = 5000;
    const l = R.escanearRadar(S, "convoy"); ok(l.length >= 1 && l.length <= 3 && S.plasma === 4000); cuantos.add(l.length); ok(!R.escanearRadar(S, "convoy")); ok.equal(R.costeRadar(S), 1000 * (Object.keys(R.ESCANEOS).length - 1)); ok.equal(new Set(l.map(p => p.q)).size, l.length);
    l.forEach(p => { const v = p.t1 - p.t0; ok(v >= 90 && v <= 120 && p.n >= 1 && p.n <= 400 && p.de >= 1 && p.a <= 15 && p.gan.esc === Math.round(5 * p.n * p.lv)); const c = p.gan.ale + p.gan.plasma; ok(c <= 0.9 * p.n * 5 * p.a * 1.2 + 1); tam.push(p.n); });
    const p = l[0], e0 = S.esc, a0 = S.ale = 100, p0 = S.plasma, m = R.visitar(S, p.i); ok(m && m.ids.length === 10 && !S.rad.p.includes(p) && !R.visitar(S, p.i)); ok.equal(S.naves.filter(h => h.mis).length, 10);
    R.avanzar(S, 20.01); ok(!S.mis.length && S.naves.every(h => !h.mis && !h.rota)); ok.equal(S.esc - e0, p.gan.esc); ok(Math.abs(S.ale - a0 - p.gan.ale) < 1e-6 && Math.abs(S.plasma - p0 - p.gan.plasma) < 1e-6); ok(S.inf[0].k === "convoy" && S.inf[0].pt.n === p.n);
    R.avanzar(S, 64); if (l[1]) { S.t = l[1].t1 - 4; ok(/Desapar/.test(R.previstoPunto(S, l[1], R.masDebil(S, "convoy")).av) && !R.visitar(S, l[1].i)); } R.avanzar(S, 241 - S.t); ok(!S.rad.p.length && R.escanearRadar(S, "convoy"));
  } ok.equal(cuantos.size, 3); ok(Math.min(...tam) < 20 && Math.max(...tam) > 380); const T = R.nuevo(); delete T.rad; R.completar(T); ok(T.rad.p.length === 0); }
// Piratas: la mitad al principio y todos al final, siempre vencibles por la mejor flota posible; el resultado es el que anuncia el informe
{ const mejor = flota(100, 15, 5), b = R.potenciador(mejor), a = mejor.naves.filter(h => h.k === "caza").map(h => { const v = R.unidad(h, b); return { i: h.i, atk: v[1], hp: v[2], dg: v[3] }; }); let max = 0, gana = 0, pierde = 0, res = 0;
  for (let j = 0; j < 400; j++) { const p = { ...R.PUNTOS.piratas(), t0: 0, t1: 100 }; max = Math.max(max, p.en.length); ok(p.en.length >= 1 && p.en.length <= 400 && p.en.every(([l, s]) => l >= 1 && l <= 15 && s >= 1 && s <= 5)); ok(R.prueba(a, p.en.map(R.pirata)).win); ok(R.censo(p, 0).n === Math.max(1, Math.round(p.en.length / 2)) && R.censo(p, 100).n === p.en.length); }
  ok(max > 350);
  for (let j = 0; j < 150; j++) { const S = flota(100, 9, 4); S.ola.n = S.ola2.n = S.hue.n = 1e9; S.escudoOn = false; S.plasma = 2000; const c = R.costeRadar(S); ok(c === 3000 && !R.escanearRadar(S)); R.escanearRadar(S, "convoy"); S.plasma = 2000; ok(R.costeRadar(S) === 2000); const l = R.escanearRadar(S); ok(l.length >= 3 && l.length <= 9 && !S.plasma);
    const p = l.find(x => x.k === "piratas"), fl = R.mejores(S, "piratas", 0), v = R.informePunto(S, p, fl.flatMap(f => f.s)).v, n = R.censo(p, S.t + R.idaPunto(S)).n, e0 = S.esc, m = R.visitar(S, p.i, fl); ok(m && m.en.length === n); R.avanzar(S, 20.01); const x = S.inf[0];
    ok(!S.mis.length && x.k === "piratas" && x.enc && x.ne === n && x.dec === "c"); ok.equal(x.win, v.r < 3); if (v.r === 0) ok(!x.av); if (x.win) { gana++; ok.equal(S.esc - e0, 10 * m.pt.en.reduce((q, y) => q + y[0], 0)); } else pierde++; res += x.res; ok(x.win || !x.res); }
  ok(gana > 20 && pierde > 5 && res > 20, [gana, pierde, res].join()); }
// Astillero: un 2% más de velocidad por nivel en las misiones de radar, de principio a fin; los sectores tardan lo de siempre. Mando: la media de los cinco
for (const [n, l, s, x] of [[10, 15, 3, 1.3], [10, 15, 5, 1.36], [10, 5, 3, 1.1], [10, 10, 1, 1.1]]) {
  const S = flota(n, l, s); ok(Math.abs(R.prisa(S) - x) < 1e-9); ok.equal(R.nivel(S, "astillero"), l); ok.equal(R.nivel(S, "mando"), l);
  const p = R.escanearRadar(S, "convoy")[0], q = R.previstoPunto(S, p, R.masDebil(S, "convoy")), t = S.t, m = R.visitar(S, p.i); ok(Math.abs(q.min - 20 / x) < 1e-9 && Math.abs(m.t1 - t - 5 / x) < 1e-9);
  R.avanzar(S, 20 / x - 0.01); ok(S.mis.length === 1); R.avanzar(S, 0.02); ok(S.mis.length === 0 && S.naves.every(h => !h.mis));
}
{ const S = flota(4, 15, 5); ok.equal(R.prisa(S), 1); ok.equal(R.nivel(S, "mando"), 0); const T = flota(10, 15, 3), a = R.previsto(T, "exploracion", 1, R.mejores(T, "exploracion", 1)).min; T.rd = { astillero: 0 }; ok.equal(R.previsto(T, "exploracion", 1, R.mejores(T, "exploracion", 1)).min, a); }
{ const S = flota(10, 9, 3); S.naves.forEach(h => { h.p = [9, 12, 6, 15, 8].map(l => [l, 3]); }); ok.equal(R.nivel(S, "mando"), 10); ok.equal(R.nivel(S, "astillero"), 9); }
// Armada: completa desde el principio, con acorazados, vencible por los 100 mejores cazas y los 100 mejores acorazados posibles
{ const S0 = flota(100, 15, 5); S0.naves.push(...con(100, "acorazado", 15, 5).map((h, i) => ({ ...h, i: 8000 + i }))); const b = R.potenciador(S0), a = S0.naves.map(h => { const v = R.unidad(h, b); return { i: h.i, atk: v[1], hp: v[2], dg: v[3] }; }); let gana = 0, nv = 0, max = 0;
  for (let j = 0; j < 200; j++) { const p = { ...R.PUNTOS.armada(), t0: 0, t1: 100 }; max = Math.max(max, p.en.length); ok(R.prueba(a, p.en.map(R.pirata)).win && R.censo(p, 0).n === p.en.length); } ok(max > 300);
  for (let j = 0; j < 120; j++) { const S = flota(100, 11, 4); S.naves.push(...con(100, "acorazado", 11, 4).map((h, i) => ({ ...h, i: 8000 + i }))); S.ola.n = S.ola2.n = S.hue.n = 1e9; S.escudoOn = false; const p = R.escanearRadar(S, "piratas").find(x => x.k === "armada"), fl = R.mejores(S, "armada", 0); { const a = R.nuevo(), b = R.nuevo(), c = a.cl; ok(a.tut === 0); ok(!a.con.no); ok(c > 0 && c !== b.cl && R.completar(a).cl === c); delete a.cl; ok(R.completar(a).cl > 0); } { const T = R.todasPara(S, "armada"), q = S.naves[0]; ok(T.length === 200); q.rota = 1; ok(R.todasPara(S, "armada").join() === T.join() && !R.mejores(S, "armada", 0).some(f => f.s.includes(q.i))); delete q.rota; } ok(fl.length === 20 && fl.every(f => new Set(f.s.map(i => S.naves.find(h => h.i === i).k)).size === 1));
    const w = R.informePunto(S, p, fl.flatMap(f => f.s)), v = w.v, e0 = S.esc, n0 = S.naves.length + R.cuantasEsperan(S), solo = j % 3 === 0, m = R.visitar(S, p.i, solo ? fl.slice(0, 10) : fl); ok(m && Math.abs(m.dura * R.prisa(S) - (solo ? 10 : 50)) < 1e-9); R.avanzar(S, m.dura + 10.01); const x = S.inf[0]; ok(!S.mis.length && x.k === "armada" && x.dec === "c");
    if (!solo) { ok.equal(x.win, v.r < 3); ok.equal(x.av, w.caen.length); }   // los caídos previstos son los que caen
    if (x.win) { gana++; ok(S.esc - e0 >= R.botinPirata(m.pt.en)); nv += (x.nv || []).length; } else ok(!x.res && !x.nv); ok(S.naves.every(h => !h.mis)); }
  ok(gana > 20 && nv > 5, gana + " " + nv); }
// Agujeros de gusano: carga multiplicada, averías leves nave por nave, hallazgos de hasta el nivel de cada explorador, y siempre rentables
{ const mal = {}, tot = {}; let altas = 0;
  for (let j = 0; j < 400; j++) { const S = flota(0); S.naves = [...con(60, "carguero", 12, 1 + j % 5), ...con(50, "explorador", 6, 4).map((h, i) => ({ ...h, i: 8000 + i }))]; S.ola.n = S.ola2.n = S.hue.n = 1e9; S.escudoOn = false; S.plasma = 1000; S.ale = 0;
    const p = R.escanearRadar(S, "anomalias")[0], fl = R.mejores(S, p.k, 0), q = R.previstoPunto(S, p, fl); ok(!q.av && Math.abs(q.min - 60 / R.prisa(S)) < 1e-9 && p.r >= 1 && p.r <= 5); const antes = new Set(S.naves.map(h => h.i)), m = R.visitar(S, p.i, fl); R.avanzar(S, 60 + 1e-7); const x = S.inf[0], n = m.ids.length; ok(!S.mis.length && x.win && x.k === p.k);
    mal[p.r] = (mal[p.r] || 0) + x.av; tot[p.r] = (tot[p.r] || 0) + n; ok.equal(S.naves.filter(h => h.rota && h.leve).length, x.av);
    if (p.k === "gcarga") { const g = S.naves.filter(h => m.ids.includes(h.i)).reduce((a, h) => a + R.carga(h), 0) * (p.r + 3); ok(Math.abs(S[p.carg] - g) < 1e-6 && g === q.gan[p.carg]); ok(g > 3 * n * 12 * 25 * 0.2 * 0.15 * p.r, "rentable"); }
    else { ok(x.pz.every(y => y[1] <= 6) && x.nv.every(y => y[1] <= 6)); altas += x.pz.length; }
    const h = S.naves.find(y => y.rota && !y.rep); if (h) { ok.equal(R.costeReparar(h), 20 * h.l); S.ale = 1e5; R.repararYa(S, h.i); ok(!h.rota && !h.leve); } R.avanzar(S, 2000); ok(S.naves.every(y => !y.rota || y.lis)); }
  for (let r = 1; r <= 5; r++) ok(Math.abs(mal[r] / tot[r] - 0.15 * r) < 0.05, r + ": " + mal[r] / tot[r]); ok(altas > 100); ok(R.mejora([1, 1, 1], 5).join() === "1,1.25,1.5"); }
console.log("Todo correcto");
