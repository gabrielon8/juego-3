/* =========================================================
   OBJETOS Y ATRIBUTOS: catálogo de la Tienda del Saber,
   atributos del jugador y puesta al día de partidas antiguas.
   ========================================================= */
const ITEMS = (() => {
/* atributos: todos empiezan en 1; cada nivel da 1 Punto de saber */
const ATTR = [
  { id: 'sab', name: 'Sabiduría', short: 'SAB', desc: 'Tus Golpes de Sabiduría hacen más daño: +1 por punto.' },
  { id: 'esc', name: 'Escudo', short: 'ESC', desc: 'Recibes menos daño al fallar: −1 por punto (siempre pierdes al menos 1).' },
  { id: 'con', name: 'Concentración', short: 'CON', desc: 'Premia las rachas: desde el 3.er acierto seguido, cada golpe suma tantos puntos de daño como tu Concentración.' },
  { id: 'sue', name: 'Suerte', short: 'SUE', desc: 'Más golpes críticos (+3 de daño) y, desde 2 puntos, a veces tacha sola una respuesta incorrecta.' }
];

/* cat: pocimas y conjuros se gastan; ataques y equipo se quedan para siempre */
const CATS = [
  { id: 'pocimas', label: 'Pócimas' }, { id: 'conjuros', label: 'Conjuros' },
  { id: 'ataques', label: 'Ataques' }, { id: 'equipo', label: 'Equipo' }
];
const LIST = [
  { id: 'zumo', cat: 'pocimas', name: 'Zumo de Letras', price: 20, heal: 10, icon: ['potion', '#f0a030'],
    desc: 'Recupera 10 PS. Se puede beber en un duelo o desde la mochila.' },
  { id: 'pocima', cat: 'pocimas', name: 'Pócima del Saber', price: 60, heal: 999, icon: ['potion', '#9a5ad0'],
    desc: 'Recupera toda tu energía.' },
  { id: 'pista', cat: 'conjuros', name: 'Conjuro Pista', price: 35, icon: ['scroll', '#3f7ad8'],
    desc: 'En un duelo, tacha dos respuestas incorrectas de la pregunta.' },
  { id: 'tinta', cat: 'conjuros', name: 'Escudo de Tinta', price: 40, icon: ['scroll', '#2a2230'],
    desc: 'En un duelo, tu próximo fallo no te quita energía.' },
  { id: 'doble', cat: 'ataques', name: 'Golpe Doble', price: 120, perm: true, icon: ['bolt', '#ffd84a'],
    desc: 'Una vez por duelo: tu próximo acierto hace el doble de daño.' },
  { id: 'destello', cat: 'ataques', name: 'Destello Sabio', price: 220, perm: true, icon: ['star', '#7ad8f0'],
    desc: 'Una vez por duelo: tu próximo acierto hace el doble de daño y recuperas 6 PS.' },
  { id: 'gafas', cat: 'equipo', name: 'Gafas de Lector', price: 90, perm: true, bonus: { sab: 1 }, icon: ['glasses', '#9fd0ff'],
    desc: '+1 de Sabiduría.' },
  { id: 'chaleco', cat: 'equipo', name: 'Chaleco Acolchado', price: 90, perm: true, bonus: { esc: 1 }, icon: ['vest', '#4aa860'],
    desc: '+1 de Escudo.' },
  { id: 'reloj', cat: 'equipo', name: 'Reloj de Arena', price: 120, perm: true, bonus: { con: 1 }, icon: ['hourglass', '#f0d080'],
    desc: '+1 de Concentración.' },
  { id: 'trebol', cat: 'equipo', name: 'Trébol de Cuatro Hojas', price: 120, perm: true, bonus: { sue: 1 }, icon: ['clover', '#58c050'],
    desc: '+1 de Suerte.' },
  { id: 'capa', cat: 'equipo', name: 'Capa del Bibliotecario', price: 240, perm: true, bonus: { esc: 2 }, icon: ['vest', '#9a5ad0'],
    desc: '+2 de Escudo.' },
  { id: 'diccionario', cat: 'equipo', name: 'Diccionario de Bolsillo', price: 260, perm: true, bonus: { sab: 2 }, icon: ['book', '#d84a3a'],
    desc: '+2 de Sabiduría.' },
  /* objetos clave: no se venden; los da la historia */
  { id: 'recado', cat: 'clave', name: 'Recado del Decano', key: true, perm: true, icon: ['scroll', '#c8502a'],
    desc: 'Un recado para Andra, escrito en clave de cuentas.' },
  { id: 'mapamundi', cat: 'clave', name: 'Mapamundi', key: true, perm: true, icon: ['map', '#4aa860'],
    desc: 'El mapa del Reino de Saberia. Te muestra dónde estás.' }
];
const BY = Object.fromEntries(LIST.map(i => [i.id, i]));
const MAX_STACK = 5;

/* partidas guardadas antes de la tienda: se completan sin perder nada */
function migrate(S) {
  if (!S.attr) S.attr = { sab: 1, esc: 1, con: 1, sue: 1 };
  if (!S.bag) S.bag = {};
  if (!S.owned) S.owned = [];
  if (S.mq == null) S.mq = 0; // misión del Mapamundi: 0 sin dar · 1 buscar al Decano · 2 recado · 3 descifrado · 4 entregado · 5 hecho
  if (S.pts == null) {
    const lv = 1 + Math.floor((S.xp || 0) / 50);
    S.pts = lv - 1; // puntos de los niveles que ya se habían subido
  }
  return S;
}
const count = (S, id) => S.bag[id] || 0;
const has = (S, id) => S.owned.includes(id);
function equipBonus(S) {
  const b = { sab: 0, esc: 0, con: 0, sue: 0 };
  for (const id of S.owned) { const it = BY[id]; if (it && it.bonus) for (const k in it.bonus) b[k] += it.bonus[k]; }
  return b;
}
/* atributos efectivos = puntos repartidos + equipo */
function stats(S) {
  const b = equipBonus(S), o = {};
  for (const a of ATTR) o[a.id] = S.attr[a.id] + b[a.id];
  return o;
}
/* comprar: devuelve un texto de error o null si todo ha ido bien */
function buy(S, id) {
  const it = BY[id];
  if (!it) return 'Ese objeto no existe.';
  if (it.perm && has(S, id)) return '¡Ya lo tienes!';
  if (!it.perm && count(S, id) >= MAX_STACK) return `No te caben más (máximo ${MAX_STACK}).`;
  if (S.coins < it.price) return `Te faltan ${it.price - S.coins} monedas.`;
  S.coins -= it.price;
  if (it.perm) S.owned.push(id); else S.bag[id] = count(S, id) + 1;
  return null;
}
function take(S, id) { if (count(S, id) > 0) { S.bag[id]--; if (!S.bag[id]) delete S.bag[id]; return true; } return false; }

return { ATTR, CATS, LIST, BY, MAX_STACK, migrate, stats, equipBonus, buy, take, count, has };
})();
