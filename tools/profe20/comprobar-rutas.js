/* Comprueba que cada enlace de profe20-enlaces.json (en la raíz del juego) abre una página de Profe 2.0 con el título esperado.
   Uso: servir la carpeta public/ de Profe 2.0 (p. ej. `python3 -m http.server 8772` dentro de public) y ejecutar
        node tools/profe20/comprobar-rutas.js [http://localhost:8772/index.html] */
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.argv[2] || 'http://localhost:8772/index.html';
(async () => {
  const data = JSON.parse(fs.readFileSync(__dirname + '/../../profe20-enlaces.json', 'utf8'));
  const hrefs = new Set(['#zzz-9-9']);
  data.temas.forEach(t => [...t.paginas, ...t.videos, ...t.juegos].forEach(x => hrefs.add(x.h)));
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 900, height: 700 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(BASE, { waitUntil: 'load' });
  await pg.waitForTimeout(1500);
  const res = {};
  for (const h of hrefs) {
    await pg.evaluate(h => { location.hash = h; }, h);
    await pg.waitForTimeout(150);
    res[h] = await pg.evaluate(() => {
      const m = document.querySelector('main') || document.body;
      const t = (m.innerText || '').trim();
      const hs = [...document.querySelectorAll('h1,h2')].filter(e => e.offsetParent).map(e => e.innerText.replace(/\s+/g,' ').trim());
      const h1 = hs.find(x => x != 'Mi aula, siempre abierta.') || (hs[0] || '');
      return { len: t.length, h1: h1.slice(0, 60), hash: location.hash };
    });
  }
  console.log('errs', errs.slice(0, 5));
  console.log('zzz', JSON.stringify(res['#zzz-9-9']));
  const tit = {}; data.temas.forEach(t => [...t.paginas, ...t.videos, ...t.juegos].forEach(x => tit[x.h] = x.t));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const bad = Object.entries(res).filter(([h, r]) => h != '#zzz-9-9' && (r.h1 == 'Mi aula, siempre abierta.' || r.len < 120));
  const dif = Object.entries(res).filter(([h, r]) => h != '#zzz-9-9' && !bad.some(b => b[0] == h) && !norm(r.h1).includes(norm(tit[h]).slice(0, 12)) && !norm(tit[h]).includes(norm(r.h1).slice(0, 12)));
  console.log('total', Object.keys(res).length, 'caen en la portada', bad.length, JSON.stringify(bad));
  console.log('titulo distinto', dif.length); dif.forEach(([h, r]) => console.log(' ', h, '| esperado:', tit[h], '| sale:', r.h1));
  await b.close();
})();
