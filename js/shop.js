/* =========================================================
   PANELES: Tienda del Saber, Mochila y Atributos.
   Un mismo panel (#sheet) con pestañas y filas; se maneja
   tocando o con flechas + A (comprar/usar) y B (cerrar).
   ========================================================= */
const SHOP = (() => {
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let cfg = null, tab = 0, sel = 0, rows = [];

/* ---------- panel genérico ---------- */
const tabsOf = () => (typeof cfg.tabs == 'function' ? cfg.tabs(GAME.S) : cfg.tabs) || [];
function open(c) {
  cfg = c; tab = c.tab || 0; sel = 0; SHOP.on = true;
  $('sheet').classList.add('on'); $('shTitle').textContent = c.title;
  render(c.hello || '');
}
function close(next) {
  if (!cfg) return;
  const done = cfg.onClose; cfg = null; SHOP.on = false;
  $('sheet').classList.remove('on'); GAME.sfx(440, .05);
  done && done(typeof next == 'function' ? next : null);
}
function render(info) {
  const S = GAME.S;
  $('shCoins').textContent = cfg.head ? cfg.head(S) : '';
  const tabs = tabsOf();
  $('shTabs').hidden = !tabs.length;
  $('shTabs').innerHTML = tabs.map((t, i) => `<button role="tab" aria-selected="${i == tab}" data-t="${i}">${esc(t.label)}</button>`).join('');
  $('shTabs').querySelectorAll('button').forEach(b => b.onclick = () => { tab = +b.dataset.t; sel = 0; GAME.sfx(520, .04); render(''); });
  rows = cfg.rows(S, tabs[tab] && tabs[tab].id);
  if (sel >= rows.length) sel = Math.max(0, rows.length - 1);
  const L = $('shList');
  L.innerHTML = rows.length ? rows.map((r, i) => `
    <div class="shRow${i == sel ? ' sel' : ''}" data-i="${i}">
      <span class="ico"></span>
      <span class="tx"><b>${esc(r.name)}</b><small>${esc(r.desc)}</small></span>
      <span class="act">${r.tag ? `<em>${esc(r.tag)}</em>` : ''}${r.btn ? `<button data-i="${i}"${r.btn.off ? ' class="off"' : ''}>${esc(r.btn.label)}</button>` : ''}</span>
    </div>`).join('') : `<p class="shEmpty">${esc(cfg.empty || 'No hay nada por aquí.')}</p>`;
  L.querySelectorAll('.shRow').forEach((el, i) => {
    const r = rows[i];
    if (r.icon) { const c = PX.makeIcon(r.icon[0], r.icon[1]), cv = document.createElement('canvas'); cv.width = cv.height = 12; cv.getContext('2d').drawImage(c, 0, 0); el.querySelector('.ico').appendChild(cv); }
    else if (r.badge) el.querySelector('.ico').innerHTML = `<i class="badge">${esc(r.badge)}</i>`;
    else if (r.owl) { const cv = document.createElement('canvas'); cv.width = cv.height = 16; cv.getContext('2d').drawImage(PX.makeOwl(), 0, 0, 16, 16, 0, 0, 16, 16); el.querySelector('.ico').appendChild(cv); }
    el.onclick = e => { sel = i; highlight(); if (e.target.tagName == 'BUTTON') act(); };
  });
  info = info || '';
  $('shInfo').textContent = info;
  $('shInfo').classList.toggle('on', !!info);
  highlight();
}
function highlight() {
  $('shList').querySelectorAll('.shRow').forEach((el, i) => el.classList.toggle('sel', i == sel));
  const el = $('shList').children[sel]; el && el.scrollIntoView && el.scrollIntoView({ block: 'nearest' });
}
function act() {
  const r = rows[sel]; if (!r || !r.btn) return;
  if (r.btn.off) { GAME.sfx(150, .1); render(r.btn.why || ''); return; }
  const out = r.btn.fn(GAME.S);
  GAME.save();
  if (cfg) render(out || ''); // la acción puede haber cerrado el panel
}
function nav(d) {
  if (!cfg) return;
  const tabs = tabsOf();
  if ((d == 'left' || d == 'right') && tabs.length) { tab = (tab + (d == 'right' ? 1 : tabs.length - 1)) % tabs.length; sel = 0; GAME.sfx(520, .04); render(''); return; }
  if (d == 'up') sel = Math.max(0, sel - 1);
  if (d == 'down') sel = Math.min(rows.length - 1, sel + 1);
  GAME.sfx(600, .03); highlight();
}
$('shClose').onclick = () => close();

/* ---------- Tienda del Saber y Mercadillo ---------- */
const coins = S => `${S.coins} monedas`;
const yay = () => { GAME.sfx(880, .06); setTimeout(() => GAME.sfx(1320, .1), 80); };
function sellRows(S, cat) {
  return ITEMS.LIST.filter(it => it.cat == cat).map(it => {
    const owned = it.perm && ITEMS.has(S, it.id), n = ITEMS.count(S, it.id);
    // equipo comprado: se puede mejorar hasta el nivel 5
    if (owned && cat == 'equipo') {
      const lv = ITEMS.eqLevel(S, it.id), top = lv >= ITEMS.MAX_UP, p = top ? 0 : ITEMS.upPrice(it, lv + 1);
      const k = Object.keys(it.bonus)[0], at = ITEMS.ATTR.find(a => a.id == k).name;
      return { icon: it.icon, name: `${it.name} · nivel ${lv}`, desc: `Ahora: +${it.bonus[k] + lv - 1} de ${at}.${top ? '' : ` Nivel ${lv + 1}: +${it.bonus[k] + lv} de ${at}.`}`,
        tag: top ? '¡Nivel máximo!' : `Mejorar: ${p} monedas`,
        btn: top ? null : { label: 'Mejorar', off: S.coins < p, why: `Te faltan ${p - S.coins} monedas para mejorarlo.`,
          fn: S2 => { const err = ITEMS.buy(S2, it.id); if (err) { GAME.sfx(150, .1); return err; } yay(); return `¡${it.name} sube a nivel ${lv + 1}! Ahora da +${it.bonus[k] + lv} de ${at}.`; } } };
    }
    const full = !it.perm && n >= ITEMS.MAX_STACK, poor = S.coins < it.price;
    return {
      icon: it.icon, name: it.name, desc: it.desc,
      tag: owned ? '¡Ya lo tienes!' : `${it.price} monedas${it.perm ? '' : ` · tienes ${n}`}`,
      btn: owned ? null : {
        label: 'Comprar', off: poor || full,
        why: full ? `No te caben más (máximo ${ITEMS.MAX_STACK}).` : `Te faltan ${it.price - S.coins} monedas. ¡Gánalas en duelos!`,
        fn: S2 => {
          const err = ITEMS.buy(S2, it.id); if (err) { GAME.sfx(150, .1); return err; } yay();
          if (it.cat == 'hogar' || it.cat == 'arbol') GAME.recompile();
          return `¡Has comprado ${it.name}!` + ({ equipo: ' Tus atributos han mejorado. Más adelante podrás mejorarlo.', ataques: ' Podrás usarlo una vez en cada duelo.',
            ropa: ' Póntelo en Menú → Armario.', hogar: ' Ya está en tu cuarto. ¡Ve a verlo!', arbol: ' Ya está en tu casa del árbol. ¡Ve a verlo!', buho: ' Dáselo a Plumo en Menú → Búho.' }[it.cat] || '');
        }
      }
    };
  });
}
function shop(onClose) {
  open({
    title: 'Tienda del Saber', tabs: S => ITEMS.CATS.filter(c => (c.id != 'buho' || S.owl) && (c.id != 'arbol' || S.tc >= 2)), head: coins, onClose,
    hello: 'Don Ernesto: «Elige con calma. Las flechas izquierda y derecha cambian de sección».', rows: sellRows
  });
}
function market(onClose) {
  open({ title: 'Mercadillo de Lola', tabs: ITEMS.MARKET, head: coins, onClose, hello: 'Lola: «¡Todo hecho a mano en el Pueblo Abecedario!».', rows: sellRows });
}

/* ---------- Armario: ponerse la ropa comprada ---------- */
const SLOTS = { cap: 'Cabeza', shirt: 'Camiseta', pants: 'Pantalón', shoes: 'Calzado', glasses: 'Gafas' };
function wardrobe(onClose) {
  open({
    title: 'Armario', onClose, empty: 'Aún no tienes ropa nueva. Cómprala en el Mercadillo de Lola (antes hay que construirlo: habla con la alcaldesa).',
    rows: S => ITEMS.LIST.filter(it => it.cat == 'ropa' && ITEMS.has(S, it.id)).map(it => {
      const on = S.wear[it.slot] == it.id;
      return { icon: it.icon, name: it.name, desc: SLOTS[it.slot], tag: on ? 'Puesto' : '',
        btn: { label: on ? 'Quitar' : 'Ponerse', fn: S2 => { if (on) delete S2.wear[it.slot]; else S2.wear[it.slot] = it.id; GAME.restyle(); GAME.sfx(on ? 440 : 880, .06); return on ? `Te quitas: ${it.name}.` : `¡Te pones: ${it.name}!`; } } };
    })
  });
}

/* ---------- Obras del pueblo (alcaldesa) ---------- */
function works(onClose) {
  open({
    title: 'Obras del pueblo', head: coins, onClose,
    hello: 'Carmen: «Cada obra se paga una sola vez y es para siempre».',
    rows: S => ITEMS.WORKS.map(w => {
      const done = S.town.includes(w.id);
      return { badge: done ? 'HECHA' : 'OBRA', name: w.name, desc: w.desc, tag: done ? '¡Terminada!' : `${w.price} monedas`,
        btn: done ? null : { label: 'Pagar', off: S.coins < w.price, why: `Te faltan ${w.price - S.coins} monedas.`,
          fn: S2 => { S2.coins -= w.price; S2.town.push(w.id); GAME.recompile(); yay(); return `¡Obra terminada: ${w.name}! Gracias por ayudar al pueblo.`; } } };
    })
  });
}

/* ---------- Clases particulares (Rosa, con el aula construida) ---------- */
function classes(onClose) {
  open({
    title: 'Clases particulares', head: coins, onClose,
    hello: 'Rosa: «Cada clase te da 1 punto de saber. Repártelo en Menú → Atributos».',
    rows: S => { const p = ITEMS.classPrice(S); return [{ badge: '+1', name: 'Clase particular con Rosa', desc: `Llevas ${S.classes} ${S.classes == 1 ? 'clase' : 'clases'}. Cada clase cuesta 100 monedas más que la anterior.`, tag: `${p} monedas`,
      btn: { label: 'Estudiar', off: S.coins < p, why: `Te faltan ${p - S.coins} monedas.`, fn: S2 => { S2.coins -= p; S2.classes++; S2.pts++; yay(); return '¡Clase terminada! Ganas 1 punto de saber.'; } } }]; }
  });
}

/* ---------- Plumo, el búho ---------- */
function owl(onClose) {
  open({
    title: 'Plumo', onClose,
    head: S => `Nivel ${ITEMS.owlLevel(S)}`,
    rows: S => {
      const lv = ITEMS.owlLevel(S), next = ITEMS.OWL_XP[lv + 1], out = [];
      out.push({ owl: true, name: lv >= 5 ? '¡Plumo es un búho sabio! (nivel máximo)' : `Crecimiento: ${S.owl.xp} / ${next}`,
        desc: ITEMS.OWL_PERKS.slice(1, lv + 1).join(' ') });
      if (lv < 5) out.push({ badge: `Nv ${lv + 1}`, name: 'Al subir de nivel', desc: ITEMS.OWL_PERKS[lv + 1] });
      for (const it of ITEMS.LIST.filter(i => i.cat == 'buho')) {
        const n = ITEMS.count(S, it.id);
        out.push({ icon: it.icon, name: it.name, desc: it.desc, tag: `tienes ${n}`,
          btn: lv >= 5 ? null : { label: 'Dar', off: !n, why: `No tienes. Cómpralo en la Tienda del Saber (${it.price} monedas).`, fn: S2 => {
            ITEMS.take(S2, it.id); S2.owl.xp += it.owl; GAME.sfx(990, .08);
            const nl = ITEMS.owlLevel(S2);
            if (nl > lv) { setTimeout(() => GAME.sfx(1320, .2), 120); return `¡Plumo sube a nivel ${nl}! ${ITEMS.OWL_PERKS[nl]}`; }
            return `Plumo se come ${it.name.toLowerCase()} muy contento. +${it.owl} de crecimiento.`; } } });
      }
      return out;
    }
  });
}

/* ---------- Mochila ---------- */
function bag(onClose) {
  open({
    title: 'Mochila', head: coins, onClose,
    empty: 'Tu mochila está vacía. Pasa por la Tienda del Saber, en el pueblo (tejado azul).',
    rows: S => {
      const out = [];
      for (const it of [...ITEMS.LIST.filter(i => i.key), ...ITEMS.LIST.filter(i => !i.key)]) {
        if (it.perm ? !ITEMS.has(S, it.id) : !ITEMS.count(S, it.id)) continue;
        const r = { icon: it.icon, name: it.name, desc: it.desc };
        if (it.cat == 'ropa' || it.cat == 'hogar' || it.cat == 'arbol' || it.cat == 'regalo' || it.cat == 'cofre' || it.cat == 'pasaporte' || it.cat == 'buho') continue; // se ven en Armario, tu cuarto y Plumo
        if (it.cat == 'clave') {
          r.tag = it.id == 'recado' && S.mq >= 3 ? `Casa n.º ${QUESTS.ANDRA_HOUSE}` : 'Objeto clave';
          r.btn = { label: it.id == 'recado' || it.id == 'leyenda' ? 'Leer' : 'Ver', fn: () => { close(() => GAME.useKey(it.id)); } };
        }
        else if (it.cat == 'equipo') r.tag = `Nivel ${ITEMS.eqLevel(S, it.id)}`;
        else if (it.cat == 'ataques') r.tag = 'En duelos';
        else if (it.cat == 'conjuros') r.tag = `×${ITEMS.count(S, it.id)} · en duelos`;
        else {
          const max = BATTLE.maxHp(S), full = S.hp >= max;
          r.tag = `×${ITEMS.count(S, it.id)}`;
          r.btn = { label: 'Usar', off: full, why: 'Ya tienes toda la energía.', fn: S2 => {
            ITEMS.take(S2, it.id); const before = S2.hp; S2.hp = Math.min(max, S2.hp + it.heal);
            GAME.sfx(990, .15); return `Usas ${it.name}: recuperas ${S2.hp - before} PS. Energía: ${S2.hp}/${max}.`; } };
        }
        out.push(r);
      }
      return out;
    }
  });
}

/* ---------- Atributos ---------- */
function attrs(onClose) {
  open({
    title: 'Atributos', onClose,
    head: S => `Puntos de saber: ${S.pts}`,
    hello: GAME.S.pts ? 'Tienes puntos de saber para repartir. ¡Elige qué quieres mejorar!' : 'Cada vez que subes de nivel ganas 1 punto de saber. El equipo de la tienda también suma.',
    rows: S => {
      const eq = ITEMS.equipBonus(S), tot = ITEMS.stats(S);
      return ITEMS.ATTR.map(a => ({
        badge: a.short, name: `${a.name}: ${tot[a.id]}${eq[a.id] ? ` (${S.attr[a.id]} + ${eq[a.id]} de equipo)` : ''}`, desc: a.desc,
        btn: { label: '+1', off: !S.pts, why: 'No te quedan puntos de saber. ¡Sube de nivel para ganar más!', fn: S2 => {
          S2.pts--; S2.attr[a.id]++; GAME.sfx(880, .06); setTimeout(() => GAME.sfx(1175, .1), 80);
          return `¡${a.name} sube a ${ITEMS.stats(S2)[a.id]}!${S2.pts ? ` Te quedan ${S2.pts} ${S2.pts == 1 ? 'punto' : 'puntos'}.` : ''}`; } }
      }));
    }
  });
}

/* ---------- Móvil: mensajes y llamar a mamá ---------- */
function phone(onClose) {
  open({
    title: 'Móvil', onClose, head: S => { const n = S.msgs.filter(m => !m.read).length; return n ? `${n} sin leer` : ''; },
    rows: S => [{ icon: ['phone', '#3a8ad8'], name: 'Llamar a mamá', desc: 'Te recuerda qué tienes que hacer ahora.', btn: { label: 'Llamar', fn: () => { close(() => GAME.call()); } } },
      ...(S.tc >= 1 ? [{ icon: ['phone', '#2f9e6a'], name: 'Llamar a Tom', desc: 'Repite las indicaciones para llegar a la casa del árbol.', btn: { label: 'Llamar', fn: () => { close(() => GAME.callTom()); } } }] : []),
      ...S.msgs.slice().reverse().map(m => ({ badge: m.read ? 'LEÍDO' : 'NUEVO', name: m.from, desc: GAME.fmt(m.text[0]),
        btn: { label: 'Leer', fn: () => { m.read = true; close(() => GAME.say(m.from, m.text)); } } }))]
  });
}
/* ---------- Pasaporte Sabiondo: insignias ---------- */
function passport(onClose) {
  open({
    title: 'Pasaporte Sabiondo', onClose, head: S => `${ITEMS.badgesEarned(S).length} de ${ITEMS.BADGES.length}`,
    hello: 'Solo las misiones principales dan sello. ¡Consíguelos todos!',
    rows: S => ITEMS.BADGES.map(b => {
      const ok = b.ok(S);
      return { icon: ok ? b.icon : ['book', '#9a9aa8'], name: ok ? b.name : (b.future ? b.name : '???'), desc: ok || b.future ? b.desc : 'Sigue la aventura para conseguirlo.',
        tag: ok ? '¡Conseguida!' : b.future ? 'Misterio' : 'Por conseguir' };
    })
  });
}
/* ---------- Cuaderno de repaso: los temas más flojos del alumno (≥ 10 preguntas y < 60 %) con su lección, vídeo y juego de Profe 2.0 ---------- */
function libreta(onClose) {
  const MIN = 10, FLOJO = 60;
  const flojos = S => { // [{subj, tema, n, ok, p}] de peor a mejor, como mucho 3
    const out = [];
    for (const [subj, temas] of Object.entries(S.stats || {})) for (const [tema, a] of Object.entries(temas)) if (a && a[1] >= MIN && Math.round(100 * a[0] / a[1]) < FLOJO) out.push({ subj, tema, ok: a[0], n: a[1], p: Math.round(100 * a[0] / a[1]) });
    return out.sort((x, y) => x.p - y.p).slice(0, 3);
  };
  const abre = (x, base) => ({ label: 'Abrir', fn: () => { try { window.open(base + x.h, '_blank', 'noopener'); } catch (e) {} return 'Se ha abierto en otra pestaña. ¡Vuelve al juego cuando acabes!'; } });
  open({
    title: 'Cuaderno de repaso', onClose, head: () => '',
    hello: 'Aquí salen los temas que más te cuestan, con lecciones, vídeos y juegos para repasarlos. Se abren en otra pestaña.',
    rows: S => {
      const ENL = GAME.enlaces, fl = flojos(S);
      if (!fl.length) return [{ badge: '✓', name: '¡Vas muy bien!', desc: 'Todavía no hay ningún tema que te cueste. Sigue jugando y, cuando hayas contestado más preguntas, aquí saldrán los temas para repasar.' }];
      if (!ENL) return [{ badge: '…', name: 'Cargando el cuaderno', desc: 'Cierra esta pantalla y ábrela otra vez en un momento.' }];
      const rows = [];
      for (const f of fl) {
        const m = ENL.temas.find(t => t.asignatura == f.subj && t.tema == f.tema); if (!m) continue;
        const todos = m.paginas.concat(m.videos, m.juegos), pr = todos.find(x => x.h == m.principal);
        const v = m.videos.find(x => x.h != m.principal), j = m.juegos.find(x => x.h != m.principal);
        rows.push({ badge: '📓', name: `${f.subj} · ${f.tema}`, desc: `Has acertado ${f.ok} de ${f.n} preguntas a la primera. ¡Vamos a repasarlo!`, tag: `${f.p} %` });
        if (pr) rows.push({ badge: '📄', name: `${pr.hub ? 'Todas las fichas' : 'Lección'}: ${pr.t}`, desc: 'Para leer y aprender.', btn: abre(pr, ENL.base) });
        if (v) rows.push({ badge: '🎬', name: `Vídeo: ${v.t}`, desc: 'Para ver y escuchar.', btn: abre(v, ENL.base) });
        if (j) rows.push({ badge: '🎮', name: `Juego: ${j.t}`, desc: 'Para practicar jugando.', btn: abre(j, ENL.base) });
      }
      return rows.length ? rows : [{ badge: '…', name: 'Todavía no hay enlaces para tus temas', desc: 'Tu profe los irá añadiendo. ¡Sigue jugando!' }];
    }
  });
}
/* ---------- Ajustes: velocidad del texto, releer el último diálogo y copiar el código de partida ---------- */
function settings(onClose) {
  open({
    title: 'Ajustes', onClose, head: () => '',
    hello: 'Aquí puedes cambiar cómo se lee el juego, apagar el sonido y copiar tu código de partida.',
    rows: S => {
      const tv = S.opts && S.opts.tv != null ? S.opts.tv : 1, last = GAME.lastSay, code = GAME.code;
      return [
        { badge: 'Aa', name: `Velocidad del texto: ${GAME.TV_NAMES[tv]}`, desc: 'Cuánto tarda en salir cada frase de los diálogos. Si lees despacio, elige «Tranquilo».',
          btn: { label: 'Cambiar', fn: S => { S.opts = S.opts || {}; S.opts.tv = (tv + 1) % 3; GAME.sfx(660, .04); return `Velocidad del texto: ${GAME.TV_NAMES[S.opts.tv]}.`; } } },
        { badge: '♪', name: `Sonido: ${S.opts && S.opts.mute ? 'apagado' : 'encendido'}`, desc: 'Los pitidos del juego. Apágalos si juegas en clase o en un sitio con silencio.',
          btn: { label: 'Cambiar', fn: S => { S.opts = S.opts || {}; S.opts.mute = S.opts.mute ? 0 : 1; if (!S.opts.mute) GAME.sfx(660, .06); return `Sonido ${S.opts.mute ? 'apagado' : 'encendido'}.`; } } },
        { badge: '↺', name: 'Releer el último diálogo', desc: last ? `«${last.lines[0].slice(0, 60)}${last.lines[0].length > 60 ? '…' : ''}»` : 'Todavía no has leído ningún diálogo.',
          btn: { label: 'Releer', off: !last, why: 'Todavía no hay ningún diálogo que releer.', fn: () => { close(() => GAME.reread()); return ''; } } },
        { badge: '#', name: `Mi código de partida: ${code || 'todavía no tienes'}`, desc: code ? 'Con él puedes seguir jugando en otra tableta u ordenador. ¡Apúntalo en papel!' : 'Se crea solo al guardar la partida cuando hay conexión a internet.',
          btn: { label: 'Copiar', off: !code, why: 'Todavía no tienes código. Pulsa «Guardar partida» con internet y te saldrá.', fn: () => {
            try { navigator.clipboard.writeText(code).catch(() => {}); } catch (e) {}
            GAME.sfx(880, .06); return `Código copiado: ${code}. Si no lo puedes pegar, apúntalo en papel.`;
          } } }
      ];
    }
  });
}
return { on: false, open, close, nav, a: act, shop, bag, attrs, market, wardrobe, works, classes, owl, phone, passport, libreta, settings };
})();
