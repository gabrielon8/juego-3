/* =========================================================
   CONTENIDOS DE 3.º — retos de combate por tema.
   Para otro curso basta con crear otro archivo como este.
   ========================================================= */
const CONTENT = (() => {
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.random() * a.length | 0];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* palabras separadas en sílabas */
const PAL = [
  'sol', 'pan', 'mar', 'luz', 'flor', 'tren', 'pez', 'sal', 'mes', 'red',
  'ca-sa', 'me-sa', 'ga-to', 'pe-rro', 'li-bro', 'bo-ca', 'lu-na', 'ár-bol', 'lá-piz', 'cie-lo', 'pei-ne', 'a-gua', 'fre-sa', 'cla-se', 'plu-ma', 'glo-bo', 'blan-co', 'sa-po', 'nu-be', 'ti-za',
  'pe-lo-ta', 'za-pa-to', 'ven-ta-na', 'ca-mi-sa', 'pi-za-rra', 'gui-ta-rra', 'man-za-na', 'tor-tu-ga', 'ca-ra-col', 'pá-ja-ro', 'mú-si-ca', 'a-mi-go', 'es-cue-la', 'plá-ta-no', 'mo-chi-la', 'pro-fe-sor', 'ga-lle-ta', 'bo-te-lla', 'pa-ra-guas', 'cas-ti-llo',
  'ma-ri-po-sa', 'cua-der-no', 'e-le-fan-te', 'ca-ra-me-lo', 'chi-me-ne-a', 'sa-ca-pun-tas', 'ma-ri-qui-ta', 'bi-blio-te-ca', 'co-ci-ne-ro', 'co-co-dri-lo', 'te-lé-fo-no', 'bi-ci-cle-ta', 'di-no-sau-rio', 'a-gua-ca-te',
  'hi-po-pó-ta-mo', 'ma-te-má-ti-cas', 're-fri-ge-ra-dor', 'pe-lu-que-rí-a'
].map(s => ({ s: s.split('-'), w: s.replace(/-/g, '') }));
const NOM = ['', 'monosílaba', 'bisílaba', 'trisílaba', 'polisílaba'];
const nom = n => NOM[Math.min(4, n)];

function wrongSplits(s) {
  const out = new Set(), join = a => a.join('-'), ok = join(s);
  for (let i = 0; i < s.length - 1; i++) {
    const a = s.slice(); a.splice(i, 2, s[i] + s[i + 1]); out.add(join(a));
    if (s[i + 1].length > 1) { const b = s.slice(); b[i] = s[i] + s[i + 1][0]; b[i + 1] = s[i + 1].slice(1); out.add(join(b)); }
    if (s[i].length > 1) { const c = s.slice(); c[i] = s[i].slice(0, -1); c[i + 1] = s[i].slice(-1) + s[i + 1]; out.add(join(c)); }
  }
  out.delete(ok);
  return shuf([...out]).slice(0, 3);
}

/* tipos de reto */
const TYPES = {
  contar(p) {
    const n = p.s.length, opts = shuf([...new Set([n, n + 1, Math.max(1, n - 1), n + 2])]).slice(0, 4);
    if (!opts.includes(n)) opts[0] = n;
    return { q: `¿Cuántas sílabas tiene «${p.w}»?`, opts: opts.map(String), ok: String(n), exp: `${p.s.join('-')}: ${n} ${n == 1 ? 'sílaba' : 'sílabas'}.` };
  },
  separar(p) {
    const ok = p.s.join('-');
    return { q: `¿Cómo se separa «${p.w}» en sílabas?`, opts: shuf([ok, ...wrongSplits(p.s)]), ok, exp: `Se separa así: ${ok}.` };
  },
  falta(p) {
    const i = R(0, p.s.length - 1), ok = p.s[i];
    const others = shuf(PAL.flatMap(x => x.s).filter(x => x != ok)), opts = [ok];
    for (const o of others) { if (!opts.includes(o)) opts.push(o); if (opts.length == 4) break; }
    const shown = p.s.map((x, j) => j == i ? '__' : x).join('-');
    return { q: `¿Qué sílaba falta? ${shown}`, opts: shuf(opts), ok, exp: `La palabra es ${p.s.join('-')}.` };
  },
  clasificar(p) {
    const ok = nom(p.s.length);
    return { q: `«${p.w}» es una palabra…`, opts: NOM.slice(1), ok, exp: `${p.s.join('-')} tiene ${p.s.length} ${p.s.length == 1 ? 'sílaba' : 'sílabas'}: es ${ok}.` };
  }
};

/* reto según tema y nivel del rival */
function challenge(topic, level) {
  if (topic == 'silabas') {
    const maxS = level <= 1 ? 3 : level == 2 ? 4 : 5, minS = level >= 3 ? 2 : 1;
    const pool = PAL.filter(p => p.s.length <= maxS && p.s.length >= minS);
    const types = level <= 1 ? ['contar', 'clasificar', 'falta'] : ['contar', 'separar', 'falta', 'clasificar', 'separar'];
    let p, t;
    do { p = pick(pool); t = pick(types); } while ((t == 'separar' || t == 'falta') && p.s.length < 2);
    return TYPES[t](p);
  }
}
/* ---------- CUENTAS: sumas y restas con llevadas (3.º) ----------
   Recado del Decano: tres cuentas encadenadas cuyo resultado final
   es el número de la casa (target). Cambian en cada partida. */
const units = n => n % 10;
function mathOpts(ok, wrong) {
  const opts = [ok];
  for (const w of shuf(wrong)) { if (w > 0 && !opts.includes(w)) opts.push(w); if (opts.length == 4) break; }
  for (let d = 2; opts.length < 4; d++) if (!opts.includes(ok + d)) opts.push(ok + d);
  return shuf(opts).map(String);
}
// error típico de la resta: restar «el pequeño del grande» en cada cifra
const noBorrow = (a, b) => +[...String(a)].reverse().map((d, i) => Math.abs(+d - +(String(b).split('').reverse()[i] || 0))).reverse().join('');
const SUMA = 'Recuerda: si las unidades suman 10 o más, te llevas una a las decenas.';
const RESTA = 'Recuerda: si arriba hay menos unidades que abajo, pide prestada una decena.';
function recado(target) {
  let a, b, c, e, s1, s2;
  do { e = R(27, 89); s2 = target + e; } while (units(s2) >= units(e));            // resta con llevada
  do { c = R(17, 49); s1 = s2 - c; } while (s1 < 30 || units(s1) == 9 || units(s1) + units(c) < 10); // suma con llevada (y que la 1.ª también pueda llevarse)
  do { a = R(12, s1 - 12); b = s1 - a; } while (b < 11 || units(a) + units(b) < 10);
  const sum = (q, x, y, r, last) => ({ q, ok: String(r), opts: mathOpts(r, [r - 10, r + 10, r + 1, r - 1]), exp: `${x} + ${y} = ${r}.`, hint: SUMA });
  return [
    sum(`Paso 1 de 3: ${a} + ${b} = ?`, a, b, s1),
    sum(`Paso 2 de 3: al resultado súmale ${c}. ${s1} + ${c} = ?`, s1, c, s2),
    { q: `Paso 3 de 3: ahora réstale ${e}. ${s2} − ${e} = ?`, ok: String(target), opts: mathOpts(target, [noBorrow(s2, e), target + 10, target - 10, target + 1]),
      exp: `${s2} − ${e} = ${target}. ¡Es el número de la casa!`, hint: RESTA }
  ];
}
/* misión del móvil: restas con llevadas (rebaja, lo que falta y lo que te queda) */
function movil(coins) {
  let F, M, P, D, P0;
  // las dos restas llevan; si el precio acaba en 0 no hay rebaja posible con llevada, así que se repite todo (antes el juego se colgaba)
  let k = 0;
  do {
    do { F = R(20, 38); M = R(96, 139); P = M + F; } while (units(P) >= units(M));
    D = R(21, 48); P0 = P + D;
  } while (units(P0) >= units(D) && ++k < 500);
  const res = (q, a, b, r, exp) => ({ q, ok: String(r), opts: mathOpts(r, [noBorrow(a, b), r + 10, r - 10, r + 1]), exp,
    hint: units(a) < units(b) ? RESTA : 'Resta primero las unidades y después las decenas.' });
  const pz = [
    res(`El móvil costaba ${P0} monedas, pero Don Ernesto lo rebaja ${D}. ¿Cuánto cuesta ahora? ${P0} − ${D} = ?`, P0, D, P, `${P0} − ${D} = ${P}. El móvil cuesta ${P} monedas.`),
    res(`Mamá tiene ${M} monedas ahorradas. ¿Cuántas le faltan? ${P} − ${M} = ?`, P, M, F, `${P} − ${M} = ${F}. A mamá le faltan ${F} monedas.`)];
  if (coins >= F) pz.push(res(`Tú tienes ${coins} monedas. Si le dieras ${F} a mamá, ¿cuántas te quedarían? ${coins} − ${F} = ?`, coins, F, coins - F, `${coins} − ${F} = ${coins - F}. Te quedarían ${coins - F} monedas.`));
  pz.forEach((p, i) => p.q = `Paso ${i + 1} de ${pz.length}: ${p.q}`);
  return { puzzle: pz, F, P, M };
}
return { challenge, recado, movil };
})();
