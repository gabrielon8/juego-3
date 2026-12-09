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
  const tabs = cfg.tabs || [];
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
  const tabs = cfg.tabs || [];
  if ((d == 'left' || d == 'right') && tabs.length) { tab = (tab + (d == 'right' ? 1 : tabs.length - 1)) % tabs.length; sel = 0; GAME.sfx(520, .04); render(''); return; }
  if (d == 'up') sel = Math.max(0, sel - 1);
  if (d == 'down') sel = Math.min(rows.length - 1, sel + 1);
  GAME.sfx(600, .03); highlight();
}
$('shClose').onclick = () => close();

/* ---------- Tienda del Saber ---------- */
const coins = S => `${S.coins} monedas`;
function shop(onClose) {
  open({
    title: 'Tienda del Saber', tabs: ITEMS.CATS, head: coins, onClose,
    hello: 'Don Ernesto: «Elige con calma. Las flechas izquierda y derecha cambian de sección».',
    rows: (S, cat) => ITEMS.LIST.filter(it => it.cat == cat).map(it => {
      const owned = it.perm && ITEMS.has(S, it.id), n = ITEMS.count(S, it.id);
      const full = !it.perm && n >= ITEMS.MAX_STACK, poor = S.coins < it.price;
      return {
        icon: it.icon, name: it.name, desc: it.desc,
        tag: owned ? '¡Ya lo tienes!' : `${it.price} monedas${it.perm ? '' : ` · tienes ${n}`}`,
        btn: owned ? null : {
          label: 'Comprar', off: poor || full,
          why: full ? `No te caben más (máximo ${ITEMS.MAX_STACK}).` : `Te faltan ${it.price - S.coins} monedas. ¡Gánalas en duelos!`,
          fn: S2 => { const err = ITEMS.buy(S2, it.id); if (err) { GAME.sfx(150, .1); return err; } GAME.sfx(880, .06); setTimeout(() => GAME.sfx(1320, .1), 80); return `¡Has comprado ${it.name}!${it.bonus ? ' Tus atributos han mejorado.' : it.perm ? ' Podrás usarlo una vez en cada duelo.' : ''}`; }
        }
      };
    })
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
        if (it.cat == 'clave') {
          r.tag = it.id == 'recado' && S.mq >= 3 ? `Casa n.º ${QUESTS.ANDRA_HOUSE}` : 'Objeto clave';
          r.btn = { label: it.id == 'recado' ? 'Leer' : 'Ver', fn: () => { close(() => GAME.useKey(it.id)); } };
        }
        else if (it.cat == 'equipo') r.tag = 'Equipado';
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

return { on: false, open, close, nav, a: act, shop, bag, attrs };
})();
