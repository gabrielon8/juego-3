/* =========================================================
   PIXEL: texturas, edificios, objetos y personajes dibujados
   por código (pixel art original, losetas de 16×16).
   ========================================================= */
const PX = (() => {
const TS = 16;
const hash = (x, y, s = 0) => { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
const P = (c, x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); };
const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

/* ---------- paletas ---------- */
const G = { base: '#7ccc5c', dark: '#5aa845', light: '#a2e07a', deep: '#3f8a3a' };
const T = { base: '#56a846', dark: '#2c7433', light: '#8ad866', mid: '#6cbf52' };
const PATH = { base: '#e6cf94', dark: '#c9a96a', light: '#f6e6b8', edge: '#b8955a' };
const SAND = { base: '#f2e2aa', dark: '#d8c27e', light: '#fff4cc', edge: '#c8ad6a' };
const W = { base: '#4f98e8', dark: '#3a78c8', light: '#9fd0ff', foam: '#eaf7ff', shore: '#d8c890' };
const OUT = '#2a2230';

/* ---------- suelos ---------- */
function grass(c, ox, oy, tx, ty) {
  R(c, ox, oy, 16, 16, G.base);
  for (let i = 0; i < 12; i++) {
    const x = hash(tx, ty, i) * 16 | 0, y = hash(ty, tx, i + 9) * 16 | 0;
    P(c, ox + x, oy + y, i % 3 ? G.light : G.dark);
  }
  for (let i = 0; i < 3; i++) {
    const x = 1 + (hash(tx, ty, i + 30) * 12 | 0), y = 3 + (hash(tx, ty, i + 40) * 11 | 0);
    P(c, ox + x, oy + y, G.dark); P(c, ox + x + 1, oy + y - 1, G.dark); P(c, ox + x + 2, oy + y, G.dark); P(c, ox + x + 1, oy + y, G.deep);
  }
}
const TUFT = ["..d.....", ".dLd..d.", ".dLdddLd", "dLLLdLLd", "dLLLLLLd", "dLmLLmLd", "dmLmmLmd", ".dddddd."];
function tuft(c, x, y, sway) {
  for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) {
    const ch = TUFT[r][k]; if (ch == '.') continue;
    const xx = x + k + (r < 3 ? sway : 0);
    P(c, xx, y + r, ch == 'd' ? T.dark : ch == 'L' ? T.light : T.mid);
  }
}
function tall(c, ox, oy, tx, ty, f) {
  R(c, ox, oy, 16, 16, T.base);
  const sway = f == 1 ? 1 : 0;
  tuft(c, ox, oy, sway); tuft(c, ox + 8, oy, 0); tuft(c, ox, oy + 8, 0); tuft(c, ox + 8, oy + 8, sway);
}
function flowers(c, ox, oy, tx, ty, f) {
  grass(c, ox, oy, tx, ty);
  const cols = ['#f25a5a', '#ffffff', '#ff9ad0', '#ffd84a'];
  for (let i = 0; i < 2; i++) {
    const x = ox + 3 + i * 8 + (hash(tx, ty, i + 5) * 3 | 0), y = oy + 3 + (hash(tx, ty, i + 7) * 9 | 0);
    const col = cols[(hash(tx, ty, i + 3) * 4) | 0], s = (f == 1 && i == 0) ? 1 : 0;
    P(c, x + 1, y + 3, G.deep); P(c, x + 1, y + 4, G.deep);
    P(c, x + s + 1, y, col); P(c, x + s, y + 1, col); P(c, x + s + 2, y + 1, col); P(c, x + s + 1, y + 2, col);
    P(c, x + s + 1, y + 1, '#ffe060');
  }
}
function soil(c, ox, oy, tx, ty, f, nb, PAL, same) {
  R(c, ox, oy, 16, 16, PAL.base);
  for (let i = 0; i < 10; i++) {
    const x = hash(tx, ty, i + 50) * 16 | 0, y = hash(ty, tx, i + 60) * 16 | 0;
    P(c, ox + x, oy + y, i % 2 ? PAL.dark : PAL.light);
  }
  const pb = hash(tx, ty, 70);
  if (pb > .55) { const x = ox + 3 + (pb * 9 | 0), y = oy + 4 + (hash(tx, ty, 71) * 8 | 0); R(c, x, y, 2, 1, PAL.dark); P(c, x, y - 1, PAL.light); }
  // bordes con hierba
  const no = (dx, dy) => !same(nb(dx, dy));
  for (let i = 0; i < 16; i++) {
    const d = hash(tx * 16 + i, ty, 77) > .6 ? 2 : 1, d2 = hash(tx, ty * 16 + i, 78) > .6 ? 2 : 1;
    if (no(0, -1)) { R(c, ox + i, oy, 1, d, G.base); P(c, ox + i, oy + d, PAL.edge); }
    if (no(0, 1)) { R(c, ox + i, oy + 16 - d, 1, d, G.base); P(c, ox + i, oy + 15 - d, PAL.edge); }
    if (no(-1, 0)) { R(c, ox, oy + i, d2, 1, G.base); P(c, ox + d2, oy + i, PAL.edge); }
    if (no(1, 0)) { R(c, ox + 16 - d2, oy + i, d2, 1, G.base); P(c, ox + 15 - d2, oy + i, PAL.edge); }
  }
  for (const [dx, dy, cx, cy] of [[-1, -1, 0, 0], [1, -1, 13, 0], [-1, 1, 0, 13], [1, 1, 13, 13]])
    if (!no(dx, 0) && !no(0, dy) && no(dx, dy)) { R(c, ox + cx, oy + cy, 3, 3, G.base); P(c, ox + cx + (dx < 0 ? 2 : 0), oy + cy + (dy < 0 ? 2 : 0), PAL.edge); }
}
const isPath = t => t == ':' || t == '=';
const isSand = t => t == 's';
function water(c, ox, oy, tx, ty, f, nb) {
  R(c, ox, oy, 16, 16, W.base);
  for (let i = 0; i < 6; i++) P(c, ox + (hash(tx, ty, i + 80) * 16 | 0), oy + (hash(tx, ty, i + 90) * 16 | 0), W.dark);
  for (let i = 0; i < 3; i++) {
    const base = hash(tx, ty, i + 20) * 12 | 0, y = 3 + i * 5, s = (base + f * 2 + tx * 3) % 13;
    R(c, ox + s, oy + y, 3, 1, W.light); P(c, ox + s + 1, oy + y - 1, W.foam);
  }
  const land = t => !(t == '~' || t == '=');
  const foam = i => (i + f) % 4 < 2 ? W.foam : W.light;
  for (let i = 0; i < 16; i++) {
    if (land(nb(0, -1))) { P(c, ox + i, oy, W.shore); P(c, ox + i, oy + 1, foam(i)); }
    if (land(nb(0, 1))) { P(c, ox + i, oy + 15, W.shore); P(c, ox + i, oy + 14, foam(i)); }
    if (land(nb(-1, 0))) { P(c, ox, oy + i, W.shore); P(c, ox + 1, oy + i, foam(i)); }
    if (land(nb(1, 0))) { P(c, ox + 15, oy + i, W.shore); P(c, ox + 14, oy + i, foam(i)); }
  }
}
function bridge(c, ox, oy, tx, ty, f, nb) {
  water(c, ox, oy, tx, ty, f, () => '~');
  const L = nb(-1, 0) != '=', Rr = nb(1, 0) != '=';
  R(c, ox, oy, 16, 16, '#b47c44');
  for (let y = 0; y < 16; y += 4) { R(c, ox, oy + y + 3, 16, 1, '#7a4f28'); R(c, ox, oy + y, 16, 1, '#cf9a60'); P(c, ox + (hash(tx, ty + y, 3) * 14 | 0), oy + y + 1, '#8e5e30'); }
  if (L) { R(c, ox, oy, 3, 16, '#6b4423'); R(c, ox + 1, oy, 1, 16, '#9a6a3a'); }
  if (Rr) { R(c, ox + 13, oy, 3, 16, '#6b4423'); R(c, ox + 14, oy, 1, 16, '#9a6a3a'); }
}
function wood(c, ox, oy, tx, ty) {
  R(c, ox, oy, 16, 16, '#d39a5e');
  for (let r = 0; r < 4; r++) {
    const y = oy + r * 4;
    R(c, ox, y + 3, 16, 1, '#a86f3c'); R(c, ox, y, 16, 1, '#e3b27a');
    const sx = (r * 5 + tx * 7) % 16; R(c, ox + sx, y, 1, 3, '#a86f3c');
    P(c, ox + ((sx + 7 + ty) % 16), y + 1, '#c08550');
  }
}
function tiles(c, ox, oy, tx, ty) {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++)
    R(c, ox + i * 8, oy + j * 8, 8, 8, (i + j + tx + ty) % 2 ? '#d9d3bf' : '#f1ede0');
  R(c, ox, oy, 16, 1, '#c4bca6'); R(c, ox, oy, 1, 16, '#c4bca6');
  P(c, ox + 3, oy + 3, '#ffffff'); P(c, ox + 11, oy + 11, '#ffffff');
}
function carpet(c, ox, oy, tx, ty) {
  R(c, ox, oy, 16, 16, '#3f7a6e');
  for (let y = 0; y < 16; y += 4) for (let x = (y / 4 % 2) * 2; x < 16; x += 4) P(c, ox + x, oy + y, '#5a9a8a');
  P(c, ox + 8, oy + 8, '#2c5c52');
}
function rug(c, ox, oy, tx, ty, f, nb) {
  wood(c, ox, oy, tx, ty);
  R(c, ox, oy, 16, 16, '#c0453e');
  for (let y = 2; y < 16; y += 4) for (let x = 2; x < 16; x += 4) P(c, ox + x, oy + y, '#e0745a');
  const no = (dx, dy) => nb(dx, dy) != 'r';
  if (no(0, -1)) { R(c, ox, oy, 16, 2, '#f0c050'); R(c, ox, oy + 2, 16, 1, '#8a2e2a'); }
  if (no(0, 1)) { R(c, ox, oy + 14, 16, 2, '#f0c050'); R(c, ox, oy + 13, 16, 1, '#8a2e2a'); }
  if (no(-1, 0)) { R(c, ox, oy, 2, 16, '#f0c050'); R(c, ox + 2, oy, 1, 16, '#8a2e2a'); }
  if (no(1, 0)) { R(c, ox + 14, oy, 2, 16, '#f0c050'); R(c, ox + 13, oy, 1, 16, '#8a2e2a'); }
}
function mat(c, ox, oy, tx, ty, f, nb) {
  const under = nb(0, -1); (under == 'w' ? wood : tiles)(c, ox, oy, tx, ty);
  R(c, ox + 1, oy + 3, 14, 11, '#7a4f2a'); R(c, ox + 2, oy + 4, 12, 9, '#a8743e');
  for (let y = 5; y < 13; y += 2) R(c, ox + 3, oy + y, 10, 1, '#8e5e32');
}
function voidT(c, ox, oy) { R(c, ox, oy, 16, 16, '#1c1820'); }
function wall(c, ox, oy, tx, ty, f, nb) {
  R(c, ox, oy, 16, 16, '#f4e4c4');
  for (let x = 0; x < 16; x += 4) R(c, ox + x, oy, 1, 16, '#e8d4ae');
  for (let x = 2; x < 16; x += 4) P(c, ox + x, oy + (tx + ty + x) % 16, '#e2cba0');
  if (nb(0, -1) != 'W') { R(c, ox, oy, 16, 3, '#c79a62'); R(c, ox, oy + 3, 16, 1, '#8e6238'); }
  if (nb(0, 1) != 'W') { R(c, ox, oy + 12, 16, 4, '#a87040'); R(c, ox, oy + 12, 16, 1, '#7a4f2a'); R(c, ox, oy + 15, 16, 1, '#6b4423'); }
}
const GROUND = {
  '.': grass, '"': tall, '*': flowers, '~': water, '=': bridge,
  ':': (c, ox, oy, tx, ty, f, nb) => soil(c, ox, oy, tx, ty, f, nb, PATH, isPath),
  's': (c, ox, oy, tx, ty, f, nb) => soil(c, ox, oy, tx, ty, f, nb, SAND, isSand),
  'w': wood, 'q': tiles, 'c': carpet, 'r': rug, 'm': mat, 'X': voidT, 'W': wall
};
const SOLID_GROUND = '~XW';

/* ---------- objetos ---------- */
function blob(c, ox, oy, w, h, cx, cy, rad, seed, pal, bump = 1.4, lobes = 7) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = x + .5 - cx, dy = (y + .5 - cy) * 1.08, r = Math.hypot(dx, dy);
    const edge = rad + bump * Math.sin(Math.atan2(dy, dx) * lobes + seed);
    if (r > edge) continue;
    if (r > edge - 1.2) { P(c, ox + x, oy + y, pal.out); continue; }
    const v = (-dx * .55 - dy * .75) / rad, n = hash(Math.floor(x / 3) + seed, Math.floor(y / 3), 5);
    const col = v > .45 ? pal.hi : v > .05 ? (n > .72 ? pal.hi : pal.base) : v > -.45 ? (n > .65 ? pal.base : pal.mid) : pal.dark;
    P(c, ox + x, oy + y, col);
  }
}
const LEAF = { out: '#1f4a28', hi: '#8fd46a', base: '#58ac4a', mid: '#3f8c3c', dark: '#2c6a30' };
function tree(c, ox, oy, o) {
  R(c, ox + 6, oy + 28, 20, 3, G.dark); R(c, ox + 9, oy + 31, 14, 1, G.dark);
  R(c, ox + 12, oy + 20, 8, 10, '#7a4a26'); R(c, ox + 12, oy + 20, 2, 10, '#9a6236'); R(c, ox + 18, oy + 20, 2, 10, '#55321a');
  R(c, ox + 11, oy + 29, 10, 1, '#4a2c16');
  blob(c, ox, oy, 32, 25, 16, 12, 13, (o.x * 3 + o.y) % 7, LEAF);
}
function bush(c, ox, oy, o) {
  R(c, ox + 2, oy + 13, 12, 2, G.dark);
  blob(c, ox, oy + 1, 16, 15, 8, 8, 6.5, o.x + o.y, LEAF, .8, 6);
}
function rock(c, ox, oy, o) {
  R(c, ox + 2, oy + 13, 12, 2, G.dark);
  blob(c, ox, oy + 1, 16, 15, 8, 8.5, 6.6, o.x, { out: '#3e3a44', hi: '#e4e0e8', base: '#b8b2c0', mid: '#948ea0', dark: '#6e687a' }, .6, 4);
}
/* piedra antigua con una runa que brilla (puzzle del claro de la cueva) */
function runestone(c, ox, oy, o) {
  R(c, ox + 3, oy + 14, 10, 2, G.dark);
  R(c, ox + 3, oy + 3, 10, 12, '#3e3a44'); R(c, ox + 4, oy + 2, 8, 1, '#3e3a44');
  R(c, ox + 4, oy + 3, 8, 11, '#b8b2c0'); R(c, ox + 4, oy + 3, 2, 11, '#e4e0e8'); R(c, ox + 10, oy + 3, 2, 11, '#948ea0');
  R(c, ox + 7, oy + 5, 2, 7, '#58d8e8'); R(c, ox + 6, oy + 7, 4, 1, '#58d8e8'); R(c, ox + 6, oy + 10, 4, 1, '#58d8e8');
  P(c, ox + 7, oy + 5, '#d8faff'); P(c, ox + 5, oy + 6, '#58d8e8'); P(c, ox + 10, oy + 9, '#58d8e8');
}
function fence(c, ox, oy, o) {
  const wv = '#f4ecd8', sh = '#b8a888';
  R(c, ox, oy + 5, 16, 3, wv); R(c, ox, oy + 7, 16, 1, sh); R(c, ox, oy + 10, 16, 3, wv); R(c, ox, oy + 12, 16, 1, sh);
  for (const px of [2, 11]) { R(c, ox + px - 1, oy + 1, 5, 14, OUT); R(c, ox + px, oy + 2, 3, 12, wv); R(c, ox + px + 2, oy + 2, 1, 12, sh); P(c, ox + px + 1, oy + 1, OUT); }
  R(c, ox + 1, oy + 15, 14, 1, G.dark);
}
function sign(c, ox, oy) {
  R(c, ox + 4, oy + 14, 8, 2, G.dark);
  R(c, ox + 7, oy + 9, 2, 6, '#5a3418');
  R(c, ox + 1, oy + 1, 14, 10, '#4a2c16'); R(c, ox + 2, oy + 2, 12, 8, '#c8904e'); R(c, ox + 2, oy + 2, 12, 1, '#e0ae6c');
  for (const y of [4, 6, 8]) R(c, ox + 4, oy + y, y == 8 ? 5 : 8, 1, '#8a5a30');
}

/* edificios */
const BLD = {
  house: { roof: ['#e0503e', '#a8322a', '#f28466'], wall: '#f6eedc', line: '#e0d2b6', style: 'planks', chimney: true },
  houseB: { roof: ['#3aa8a0', '#267670', '#6ad0c8'], wall: '#f6eedc', line: '#e0d2b6', style: 'planks', chimney: true },
  houseC: { roof: ['#8a5ad0', '#5e3a98', '#b08ae8'], wall: '#f2e6d0', line: '#dccaa8', style: 'brick', chimney: true },
  houseD: { roof: ['#e8a030', '#b0701a', '#f8c868'], wall: '#fbf2e2', line: '#e6d6b8', style: 'planks', chimney: true },
  houseE: { roof: ['#5a7ad0', '#3a5498', '#8aa8f0'], wall: '#e8e0d0', line: '#cfc4ae', style: 'stone', chimney: true },
  shop: { roof: ['#3f82dc', '#2a5aa8', '#78b0f0'], wall: '#f4f6f8', line: '#d6dce4', style: 'planks' },
  library: { roof: ['#4a9a5a', '#2f6a3c', '#7cc88a'], wall: '#dcd2c0', line: '#bfb29a', style: 'stone' },
  school: { roof: ['#e87a3a', '#b0521e', '#f8a868'], wall: '#f2dca8', line: '#d8b878', style: 'brick' },
  /* Ciudad de Concordia */
  town: { roof: ['#4a5a9a', '#323f78', '#7a8ac8'], wall: '#f2ead6', line: '#ddd0b2', style: 'stone' },
  station: { roof: ['#3a6ad0', '#264a9a', '#6a96ec'], wall: '#efe8d8', line: '#d8cfb8', style: 'brick' },
  palace: { roof: ['#9298a8', '#6a7080', '#c0c6d4'], wall: '#ece6da', line: '#d4ccbc', style: 'stone' },
  police: { roof: ['#2a4a8a', '#1c3366', '#5a7ac0'], wall: '#e8ecf4', line: '#cfd6e4', style: 'brick' },
  oldA: { roof: ['#b8643a', '#8a4422', '#d88a5e'], wall: '#eadcc0', line: '#d2c0a0', style: 'stone', chimney: true },
  oldB: { roof: ['#7a6a5a', '#564a3e', '#a8987e'], wall: '#e4d6bc', line: '#cdbd9e', style: 'brick', chimney: true }
};
function building(c, ox, oy, o) {
  const k = BLD[o.kind] || BLD.house, Wp = o.w * 16, roofH = o.h >= 6 ? 48 : 32, Hp = o.h * 16;
  const [rb, rd, rh] = k.roof;
  // muro
  R(c, ox, oy + roofH - 4, Wp, Hp - roofH + 4, k.wall);
  for (let y = roofH; y < Hp; y += 4) {
    if (k.style == 'planks') R(c, ox, oy + y, Wp, 1, k.line);
    else { R(c, ox, oy + y, Wp, 1, k.line); const off = ((y / 4) % 2) * (k.style == 'brick' ? 4 : 6); for (let x = off; x < Wp; x += k.style == 'brick' ? 8 : 12) R(c, ox + x, oy + y + 1, 1, 3, k.line); }
  }
  R(c, ox, oy + Hp - 3, Wp, 3, '#a89c88'); R(c, ox, oy + Hp - 3, Wp, 1, '#c8bca8');
  R(c, ox, oy + roofH - 4, 1, Hp - roofH + 4, OUT); R(c, ox + Wp - 1, oy + roofH - 4, 1, Hp - roofH + 4, OUT);
  // ventanas
  const wallRows = (Hp - roofH) / 16, doorX = o.door;
  for (let tx = 0; tx < o.w; tx++) {
    if (o.kind == 'palace' || tx == doorX || (o.kind == 'school' ? tx == 0 : tx % 2 == 0)) continue;
    for (let r = 0; r < Math.max(1, wallRows - 1); r++) win(c, ox + tx * 16 + 2, oy + roofH + 2 + r * 16);
  }
  // puerta
  const dx = ox + doorX * 16, dy = oy + Hp - 16;
  R(c, dx + 1, dy - 2, 14, 18, OUT); R(c, dx + 2, dy - 1, 12, 16, '#9a5c2c'); R(c, dx + 2, dy - 1, 12, 1, '#c07a40');
  R(c, dx + 4, dy + 1, 3, 5, '#7a4420'); R(c, dx + 9, dy + 1, 3, 5, '#7a4420'); R(c, dx + 4, dy + 8, 3, 5, '#7a4420'); R(c, dx + 9, dy + 8, 3, 5, '#7a4420');
  R(c, dx + 11, dy + 7, 2, 2, '#f0c040'); R(c, dx + 1, dy + 15, 14, 1, '#7c7468');
  // tejado
  for (let y = 0; y < roofH; y += 4) {
    const off = ((y / 4) % 2) * 4;
    R(c, ox, oy + y, Wp, 4, rb);
    for (let x = -off; x < Wp; x += 8) { R(c, ox + Math.max(0, x), oy + y + 3, Math.min(8, Wp - Math.max(0, x)), 1, rd); if (x + 7 < Wp && x + 7 >= 0) R(c, ox + x + 7, oy + y, 1, 3, rd); if (x + 1 >= 0) P(c, ox + x + 1, oy + y, rh); }
  }
  R(c, ox, oy, Wp, 2, rd); R(c, ox, oy + 2, Wp, 1, rh);
  R(c, ox, oy + roofH - 4, Wp, 3, rd); R(c, ox, oy + roofH - 1, Wp, 2, 'rgba(0,0,0,.22)');
  R(c, ox, oy, 1, roofH, OUT); R(c, ox + Wp - 1, oy, 1, roofH, OUT); R(c, ox, oy, Wp, 1, OUT);
  // detalles por tipo
  if (k.chimney) { const cx = ox + Wp - 26; R(c, cx, oy - 0, 8, 10, OUT); R(c, cx + 1, oy + 1, 6, 9, '#b8604a'); R(c, cx + 1, oy + 1, 6, 2, '#d88a6a'); }
  if (o.kind == 'school') {
    const cx = ox + Wp / 2, cy = oy + 15;
    for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const r = Math.hypot(x, y); if (r <= 7) P(c, cx + x, cy + y, r > 6 ? OUT : '#fffaf0'); }
    R(c, cx, cy - 5, 1, 6, OUT); R(c, cx, cy, 4, 1, OUT); P(c, cx, cy, '#e03c3c');
    R(c, ox + 6, oy + roofH + 2, 2, 22, '#808890'); R(c, ox + 8, oy + roofH + 2, 10, 7, '#e03c3c'); R(c, ox + 8, oy + roofH + 4, 10, 3, '#f6d040');
  }
  if (o.kind == 'town') { // reloj en el centro y bandera a un lado
    const cx = ox + Wp / 2, cy = oy + 15;
    for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const r = Math.hypot(x, y); if (r <= 7) P(c, cx + x, cy + y, r > 6 ? OUT : '#fffaf0'); }
    R(c, cx, cy - 5, 1, 6, OUT); R(c, cx, cy, 3, 1, OUT); P(c, cx, cy, '#e03c3c');
    R(c, ox + 10, oy + roofH + 4, 2, 26, '#808890'); R(c, ox + 12, oy + roofH + 4, 11, 4, '#d8302a'); R(c, ox + 12, oy + roofH + 8, 11, 4, '#f6d040'); R(c, ox + 12, oy + roofH + 12, 11, 4, '#d8302a');
    R(c, ox + Wp - 22, oy + roofH + 4, 2, 26, '#808890'); R(c, ox + Wp - 20, oy + roofH + 4, 11, 12, '#3a6ad0'); for (const [x, y] of [[3, 2], [6, 2], [9, 2], [2, 5], [10, 5], [3, 8], [6, 8], [9, 8]]) P(c, ox + Wp - 20 + x - 1, oy + roofH + 4 + y, '#f6d040');
    R(c, dx - 3, dy - 14, 22, 3, '#c8b890'); R(c, dx - 3, dy - 14, 22, 1, '#f6ecd0');
  }
  if (o.kind == 'palace') { // columnas y bandera en lo alto
    for (let tx = 0; tx < o.w; tx++) { if (tx == doorX) continue; const cx = ox + tx * 16 + 4; R(c, cx, oy + roofH, 8, Hp - roofH - 3, '#f8f4ec'); R(c, cx + 6, oy + roofH, 2, Hp - roofH - 3, '#cfc8b8'); R(c, cx - 1, oy + roofH, 10, 2, '#e0d8c6'); R(c, cx - 1, oy + Hp - 5, 10, 2, '#e0d8c6'); }
    const fx = ox + Wp / 2 - 1; R(c, fx, oy - 12, 2, 14, '#808890'); R(c, fx + 2, oy - 12, 12, 3, '#d8302a'); R(c, fx + 2, oy - 9, 12, 3, '#f6d040'); R(c, fx + 2, oy - 6, 12, 3, '#d8302a');
  }
  if (o.kind == 'police') { // escudo con estrella sobre la puerta y luces azul y roja en el tejado
    const bx = dx - 6, by = dy - 16; R(c, bx, by, 28, 13, OUT); R(c, bx + 1, by + 1, 26, 11, '#2a4a8a');
    for (const [x, y] of [[14, 3], [13, 4], [14, 4], [15, 4], [11, 5], [12, 5], [13, 5], [14, 5], [15, 5], [16, 5], [17, 5], [12, 6], [13, 6], [14, 6], [15, 6], [16, 6], [13, 7], [15, 7], [12, 8], [16, 8]]) P(c, bx + x, by + y, '#f6d040');
    R(c, ox + 6, oy - 5, 7, 6, OUT); R(c, ox + 7, oy - 4, 5, 4, '#e03c3c'); R(c, ox + Wp - 13, oy - 5, 7, 6, OUT); R(c, ox + Wp - 12, oy - 4, 5, 4, '#3a7ae8');
  }
  if (o.kind == 'station') { // cartel azul con las estrellas de Europa
    const bx = dx - 6, by = dy - 16; R(c, bx, by, 28, 13, OUT); R(c, bx + 1, by + 1, 26, 11, '#2a4cc0');
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; P(c, bx + 14 + Math.round(Math.cos(a) * 4.6), by + 6 + Math.round(Math.sin(a) * 4.2), '#f6d040'); }
  }
  if (o.num != null) plaque(c, dx + 2, dy - 12, o.num);
  if (o.closed) { // puerta tapiada con tablones y candado: todavía no se puede entrar
    R(c, dx - 1, dy + 1, 18, 4, OUT); R(c, dx, dy + 2, 16, 2, '#b8864e'); R(c, dx - 1, dy + 9, 18, 4, OUT); R(c, dx, dy + 10, 16, 2, '#b8864e');
    R(c, dx + 5, dy + 4, 6, 7, OUT); R(c, dx + 6, dy + 5, 4, 5, '#f0c040'); R(c, dx + 6, dy + 2, 4, 3, OUT); R(c, dx + 7, dy + 3, 2, 2, '#c8c8d0');
  }
  if (o.kind == 'shop') { const sx = dx - 1, sy = dy - 11; R(c, sx, sy, 18, 8, OUT); R(c, sx + 1, sy + 1, 16, 6, '#fff6e0'); R(c, sx + 7, sy + 2, 4, 4, '#e0503e'); R(c, sx + 8, sy + 1, 2, 1, '#8a6a4a'); P(c, sx + 7, sy + 2, '#ff9a8a'); }
  if (o.kind == 'library') { const sx = dx - 1, sy = dy - 11; R(c, sx, sy, 18, 8, OUT); R(c, sx + 1, sy + 1, 16, 6, '#fff6e0'); R(c, sx + 3, sy + 2, 6, 4, '#3f7ad8'); R(c, sx + 9, sy + 2, 6, 4, '#3f7ad8'); R(c, sx + 9, sy + 2, 1, 4, OUT); R(c, sx + 4, sy + 3, 4, 1, '#cfe0ff'); R(c, sx + 10, sy + 3, 4, 1, '#cfe0ff'); }
}
/* placa con el número de la casa (cifras de 3×5) */
const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111'];
function plaque(c, x, y, num) {
  const t = String(num), w = t.length * 4 + 3;
  x += Math.floor((12 - w) / 2);
  R(c, x, y, w, 9, OUT); R(c, x + 1, y + 1, w - 2, 7, '#fff6e0'); R(c, x + 1, y + 7, w - 2, 1, '#d8c8a0');
  [...t].forEach((d, i) => { const m = DIG[+d]; for (let k = 0; k < 15; k++) if (m[k] == '1') P(c, x + 2 + i * 4 + k % 3, y + 2 + (k / 3 | 0), '#2a5aa8'); });
}
function win(c, x, y) {
  R(c, x, y, 12, 11, OUT); R(c, x + 1, y + 1, 10, 9, '#7cc4ec');
  R(c, x + 1, y + 1, 10, 3, '#a8dcf6'); P(c, x + 2, y + 2, '#ffffff'); P(c, x + 3, y + 2, '#ffffff'); P(c, x + 2, y + 3, '#ffffff');
  R(c, x + 6, y + 1, 1, 9, OUT); R(c, x + 1, y + 5, 10, 1, OUT);
  R(c, x - 1, y + 11, 14, 2, '#8a6a4a');
}
/* mobiliario interior */
const BOOKC = ['#d84a3a', '#3f7ad8', '#f0c040', '#4aa860', '#9a5ad0', '#e88a3a', '#f4f0e8'];
function shelf(c, ox, oy, o) {
  const potions = o.kind == 'potions';
  R(c, ox, oy, 16, 32, '#4a2c16'); R(c, ox + 1, oy + 1, 14, 30, '#7a4a26'); R(c, ox + 2, oy + 2, 12, 28, '#3a2210');
  for (let s = 0; s < 3; s++) {
    const by = oy + 3 + s * 9;
    R(c, ox + 2, by + 8, 12, 1, '#9a6236');
    let x = ox + 2;
    while (x < ox + 14) {
      const w = potions ? 3 : 1 + (hash(x, by, o.x) * 2.5 | 0), h = potions ? 5 : 5 + (hash(by, x, o.y) * 3 | 0);
      if (x + w > ox + 14) break;
      const col = BOOKC[(hash(x, by + s, o.x + o.y) * BOOKC.length) | 0];
      if (potions) { R(c, x, by + 8 - h, w, h, col); R(c, x + 1, by + 8 - h - 1, 1, 1, '#d0c0a0'); P(c, x, by + 8 - h + 1, '#ffffff'); }
      else { R(c, x, by + 8 - h, w, h, col); P(c, x, by + 8 - h, 'rgba(255,255,255,.5)'); }
      x += w + (potions ? 1 : 0);
    }
  }
}
function table(c, ox, oy, o) {
  const Wp = o.w * 16;
  R(c, ox + 1, oy + 3, Wp - 2, 9, '#4a2c16'); R(c, ox + 2, oy + 4, Wp - 4, 6, '#c98a4c'); R(c, ox + 2, oy + 4, Wp - 4, 1, '#e4aa6a');
  R(c, ox + 2, oy + 10, Wp - 4, 2, '#8a5a30');
  R(c, ox + 3, oy + 12, 2, 4, '#5a3418'); R(c, ox + Wp - 5, oy + 12, 2, 4, '#5a3418');
  if (o.items) { R(c, ox + 5, oy + 5, 5, 3, '#f4f0e8'); R(c, ox + 6, oy + 5, 3, 1, '#3f7ad8'); if (o.w > 1) { R(c, ox + Wp - 9, oy + 4, 4, 4, '#e03c3c'); P(c, ox + Wp - 7, oy + 3, '#4a8a3a'); } }
}
function desk(c, ox, oy) {
  R(c, ox + 2, oy + 2, 12, 8, '#4a4248'); R(c, ox + 3, oy + 3, 10, 5, '#e6b878'); R(c, ox + 3, oy + 3, 10, 1, '#f6d6a0');
  R(c, ox + 3, oy + 8, 10, 1, '#b88850'); R(c, ox + 4, oy + 9, 1, 4, '#707078'); R(c, ox + 11, oy + 9, 1, 4, '#707078');
  R(c, ox + 5, oy + 4, 4, 3, '#ffffff'); R(c, ox + 6, oy + 5, 2, 1, '#9a9aa0');
  R(c, ox + 4, oy + 12, 8, 3, '#3f7ad8'); R(c, ox + 4, oy + 12, 8, 1, '#78a8f0');
}
function board(c, ox, oy, o) {
  const Wp = o.w * 16;
  R(c, ox + 1, oy + 4, Wp - 2, 22, '#7a4a26'); R(c, ox + 3, oy + 6, Wp - 6, 17, '#2f5a46');
  for (let i = 0; i < o.w * 3; i++) { const x = ox + 6 + (hash(i, o.x, 2) * (Wp - 16) | 0), y = oy + 9 + (i % 4) * 3; R(c, x, y, 3 + (hash(i, 3) * 6 | 0), 1, '#dfe8e0'); }
  R(c, ox + 3, oy + 23, Wp - 6, 2, '#9a6236'); R(c, ox + 8, oy + 22, 3, 1, '#ffffff');
}
function counter(c, ox, oy, o) {
  const Wp = o.w * 16;
  R(c, ox, oy + 2, Wp, 14, OUT); R(c, ox + 1, oy + 3, Wp - 2, 4, '#efe6d2'); R(c, ox + 1, oy + 3, Wp - 2, 1, '#ffffff');
  R(c, ox + 1, oy + 7, Wp - 2, 8, '#4f78b8'); for (let x = 4; x < Wp - 2; x += 8) R(c, ox + x, oy + 8, 1, 6, '#3a5a94');
}
function plant(c, ox, oy) {
  R(c, ox + 4, oy + 10, 8, 5, '#3a2210'); R(c, ox + 5, oy + 10, 6, 5, '#c0603a'); R(c, ox + 5, oy + 10, 6, 1, '#e08a5a');
  blob(c, ox, oy - 1, 16, 13, 8, 6, 5, 2, LEAF, 1.2, 5);
}
function bed(c, ox, oy) {
  R(c, ox + 1, oy, 14, 31, '#4a2c16'); R(c, ox + 2, oy + 1, 12, 29, '#a8743e');
  R(c, ox + 3, oy + 3, 10, 6, '#ffffff'); R(c, ox + 3, oy + 8, 10, 1, '#d0d0d8');
  R(c, ox + 2, oy + 10, 12, 18, '#4f8ae0'); for (let y = 12; y < 28; y += 4) R(c, ox + 2, oy + y, 12, 1, '#78a8f0');
}
function winIn(c, ox, oy) { win(c, ox + 2, oy + 3); }
function picture(c, ox, oy) { R(c, ox + 2, oy + 4, 12, 10, '#7a4a26'); R(c, ox + 3, oy + 5, 10, 8, '#9fd0ff'); R(c, ox + 3, oy + 10, 10, 3, '#58ac4a'); R(c, ox + 9, oy + 6, 2, 2, '#ffd84a'); }

/* plaza y mercadillo */
function fountain(c, ox, oy) {
  R(c, ox + 3, oy + 27, 26, 3, G.dark);
  R(c, ox + 2, oy + 14, 28, 14, OUT); R(c, ox + 3, oy + 15, 26, 12, '#c8c8d4'); R(c, ox + 3, oy + 15, 26, 2, '#e8e8f0');
  R(c, ox + 5, oy + 17, 22, 7, '#4f98e8'); R(c, ox + 6, oy + 18, 6, 1, '#9fd0ff'); R(c, ox + 18, oy + 21, 5, 1, '#9fd0ff');
  R(c, ox + 3, oy + 24, 26, 3, '#a8a8b8');
  R(c, ox + 13, oy + 6, 6, 13, OUT); R(c, ox + 14, oy + 7, 4, 12, '#b8b8c8');
  R(c, ox + 9, oy + 4, 14, 4, OUT); R(c, ox + 10, oy + 5, 12, 2, '#d8d8e4');
  for (const [x, y] of [[11, 1], [13, 0], [16, 0], [18, 1], [10, 3], [21, 3], [8, 7], [23, 7], [7, 11], [24, 11]]) P(c, ox + x, oy + y, '#9fd0ff');
}
/* tienda de campaña (refugio, 2×2) */
function tent(c, ox, oy) {
  R(c, ox + 2, oy + 29, 28, 3, G.dark);
  for (let y = 5; y <= 28; y++) {
    const h = ((y - 5) * 14 / 23) | 0;
    R(c, ox + 15 - h, oy + y, 2 * h + 2, 1, OUT);
    if (y < 28) R(c, ox + 16 - h, oy + y, 2 * h, 1, y % 8 < 4 ? '#e8873a' : '#f0a050');
  }
  R(c, ox + 16, oy + 6, 1, 22, '#c86a28');
  R(c, ox + 12, oy + 19, 8, 9, OUT); R(c, ox + 13, oy + 20, 6, 8, '#2a1c14'); R(c, ox + 15, oy + 20, 2, 8, '#3a2a20');
  R(c, ox + 15, oy + 0, 1, 6, '#5a3418'); R(c, ox + 16, oy + 0, 5, 3, OUT); R(c, ox + 16, oy + 1, 4, 1, '#e03c3c');
  R(c, ox + 1, oy + 28, 4, 2, '#8a6a40'); R(c, ox + 27, oy + 28, 4, 2, '#8a6a40');
}
function stall(c, ox, oy, o) {
  const Wp = o.w * 16;
  R(c, ox + 1, oy + 30, Wp - 2, 2, G.dark);
  R(c, ox + 2, oy + 6, 2, 24, '#5a3418'); R(c, ox + Wp - 4, oy + 6, 2, 24, '#5a3418');
  R(c, ox, oy, Wp, 10, OUT);
  for (let x = 1; x < Wp - 1; x += 6) R(c, ox + x, oy + 1, 3, 8, '#e5503e'), R(c, ox + x + 3, oy + 1, 3, 8, '#fff6e0');
  for (let x = 0; x < Wp; x += 6) R(c, ox + x + 1, oy + 9, 4, 2, '#e5503e');
  R(c, ox + 1, oy + 18, Wp - 2, 12, OUT); R(c, ox + 2, oy + 19, Wp - 4, 10, '#c98a4c'); R(c, ox + 2, oy + 19, Wp - 4, 2, '#e4aa6a');
  const cols = ['#3f7ad8', '#e03c3c', '#f0c040', '#8a5ad0', '#2fa860'];
  for (let i = 0; i < o.w * 2; i++) { const x = ox + 5 + i * 7; if (x + 5 > ox + Wp - 4) break; R(c, x, oy + 13, 5, 6, OUT); R(c, x + 1, oy + 14, 3, 5, cols[i % cols.length]); }
}
/* tu cuarto */
function poster(c, ox, oy) {
  R(c, ox + 2, oy + 2, 12, 13, OUT); R(c, ox + 3, oy + 3, 10, 11, '#1e2a5a');
  R(c, ox + 4, oy + 4, 3, 3, '#f0c040'); P(c, ox + 9, oy + 5, '#e88a3a'); R(c, ox + 9, oy + 8, 2, 2, '#4f98e8'); P(c, ox + 6, oy + 10, '#d84a3a'); R(c, ox + 10, oy + 11, 2, 2, '#c8a070');
  P(c, ox + 12, oy + 4, '#ffffff'); P(c, ox + 4, oy + 12, '#ffffff');
}
function frameArt(c, ox, oy) {
  R(c, ox + 1, oy + 3, 14, 11, '#7a4a26'); R(c, ox + 2, oy + 4, 12, 9, '#9fd0ff');
  R(c, ox + 2, oy + 9, 12, 4, '#58ac4a'); R(c, ox + 5, oy + 7, 4, 3, '#2c6a30'); R(c, ox + 9, oy + 6, 3, 4, '#3f8a3a'); R(c, ox + 2, oy + 11, 12, 1, '#4f98e8'); R(c, ox + 11, oy + 5, 2, 2, '#ffd84a');
}
function globeObj(c, ox, oy) {
  R(c, ox + 4, oy + 13, 8, 2, '#4a2c16'); R(c, ox + 7, oy + 10, 2, 4, '#8a6a3a');
  R(c, ox + 3, oy + 1, 10, 10, OUT); R(c, ox + 2, oy + 3, 12, 6, OUT);
  R(c, ox + 4, oy + 2, 8, 8, '#4f98e8'); R(c, ox + 3, oy + 4, 10, 4, '#4f98e8');
  R(c, ox + 5, oy + 3, 3, 3, '#58ac4a'); R(c, ox + 9, oy + 6, 3, 2, '#58ac4a'); P(c, ox + 5, oy + 3, '#ffffff');
  R(c, ox + 13, oy + 2, 1, 9, '#c8a040');
}
function fishtank(c, ox, oy) {
  R(c, ox + 1, oy + 9, 14, 7, '#4a2c16'); R(c, ox + 2, oy + 10, 12, 3, '#a8743e'); R(c, ox + 3, oy + 13, 2, 3, '#5a3418'); R(c, ox + 11, oy + 13, 2, 3, '#5a3418');
  R(c, ox + 2, oy + 1, 12, 9, OUT); R(c, ox + 3, oy + 2, 10, 7, '#9fd0ff'); R(c, ox + 3, oy + 4, 10, 5, '#4f98e8');
  R(c, ox + 6, oy + 5, 4, 2, '#f0a030'); P(c, ox + 10, oy + 5, '#f0a030'); P(c, ox + 10, oy + 6, '#f0a030'); P(c, ox + 7, oy + 5, OUT);
  P(c, ox + 4, oy + 3, '#ffffff'); R(c, ox + 4, oy + 8, 2, 1, '#58ac4a');
}
function telescope(c, ox, oy) {
  R(c, ox + 3, oy + 14, 10, 2, 'rgba(0,0,0,.2)');
  for (const [x1, y1] of [[4, 15], [8, 15], [12, 15]]) for (let t = 0; t <= 6; t++) P(c, ox + 8 + Math.round((x1 - 8) * t / 6), oy + 9 + Math.round((y1 - 9) * t / 6), '#5a3418');
  for (let t = 0; t < 10; t++) { R(c, ox + 2 + t, oy + 9 - Math.round(t * .7), 3, 3, OUT); R(c, ox + 3 + t, oy + 10 - Math.round(t * .7), 1, 1, '#c8a040'); }
  R(c, ox + 12, oy + 1, 3, 3, '#e8c060');
}

/* árbol caído que corta el camino, con cinta de peligro */
function fallen(c, ox, oy) {
  R(c, ox + 2, oy + 28, 28, 3, G.dark);
  R(c, ox + 1, oy + 12, 26, 15, OUT); R(c, ox + 2, oy + 13, 24, 13, '#7a4a26');
  R(c, ox + 2, oy + 13, 24, 3, '#9a6236'); R(c, ox + 2, oy + 23, 24, 3, '#55321a');
  for (const x of [8, 13, 18, 23]) R(c, ox + x, oy + 15, 1, 8, '#55321a');
  R(c, ox, oy + 12, 5, 15, OUT); R(c, ox + 1, oy + 13, 3, 13, '#e8c88a'); R(c, ox + 2, oy + 16, 1, 7, '#b88850'); // el corte
  for (const [x, y, w] of [[0, 9, 3], [2, 7, 2], [4, 10, 2]]) { R(c, ox + x, oy + y, w, 3, OUT); P(c, ox + x + 1, oy + y + 1, '#e8c88a'); } // astillas
  for (const [x, y, w, h] of [[20, 5, 12, 16], [24, 14, 8, 14], [18, 10, 10, 8]]) { R(c, ox + x, oy + y, w, h, '#1f5a2c'); R(c, ox + x + 1, oy + y + 1, w - 2, h - 2, '#2f7a3a'); }
  for (const [x, y] of [[22, 8], [27, 11], [24, 17], [28, 21], [21, 13]]) R(c, ox + x, oy + y, 3, 2, '#6ac060');
  R(c, ox + 15, oy + 8, 8, 4, OUT); R(c, ox + 16, oy + 9, 6, 2, '#7a4a26'); // rama rota
  R(c, ox, oy + 2, 2, 22, '#808890'); R(c, ox + 29, oy + 2, 2, 22, '#808890'); // postes y cinta
  for (let x = 2; x < 29; x += 4) { R(c, ox + x, oy + 4, 4, 3, (x / 4 | 0) % 2 ? '#fafafa' : '#e0302a'); }
  R(c, ox + 2, oy + 3, 27, 1, OUT); R(c, ox + 2, oy + 7, 27, 1, OUT);
}
function cone(c, ox, oy) {
  R(c, ox + 3, oy + 13, 10, 2, OUT); R(c, ox + 4, oy + 12, 8, 1, '#d8641a');
  for (let r = 0; r < 10; r++) { const w = 2 + r, x = 8 - (w >> 1); R(c, ox + x - 1, oy + 2 + r, w + 2, 1, OUT); R(c, ox + x, oy + 2 + r, w, 1, r == 4 || r == 5 ? '#fafafa' : '#f07a24'); }
}
function lamp(c, ox, oy) {
  R(c, ox + 5, oy + 14, 6, 2, '#3a3a48'); R(c, ox + 7, oy + 5, 2, 10, '#4a4a58'); R(c, ox + 7, oy + 5, 1, 10, '#6a6a7a');
  R(c, ox + 4, oy + 1, 8, 5, OUT); R(c, ox + 5, oy + 2, 6, 3, '#ffe888'); P(c, ox + 5, oy + 2, '#fffbe0');
}
function bench(c, ox, oy) {
  R(c, ox + 2, oy + 14, 12, 1, G.dark);
  R(c, ox + 1, oy + 3, 14, 4, OUT); R(c, ox + 2, oy + 4, 12, 2, '#a8743e');
  R(c, ox + 1, oy + 8, 14, 4, OUT); R(c, ox + 2, oy + 9, 12, 2, '#c98a4c'); R(c, ox + 2, oy + 9, 12, 1, '#e4aa6a');
  R(c, ox + 2, oy + 12, 2, 3, OUT); R(c, ox + 12, oy + 12, 2, 3, OUT);
}
function monument(c, ox, oy) {
  R(c, ox + 5, oy + 29, 22, 3, G.dark);
  R(c, ox + 6, oy + 22, 20, 8, OUT); R(c, ox + 7, oy + 23, 18, 6, '#c8c2b4'); R(c, ox + 7, oy + 23, 18, 1, '#e8e4d8');
  R(c, ox + 9, oy + 17, 14, 6, OUT); R(c, ox + 10, oy + 18, 12, 4, '#b4aea0');
  R(c, ox + 12, oy + 7, 8, 11, OUT); R(c, ox + 13, oy + 8, 6, 9, '#8a96aa'); R(c, ox + 13, oy + 8, 2, 9, '#aab6c8');
  R(c, ox + 12, oy + 1, 8, 7, OUT); R(c, ox + 13, oy + 2, 6, 5, '#a8b4c6');
  R(c, ox + 9, oy + 10, 4, 5, OUT); R(c, ox + 10, oy + 11, 2, 3, '#d8b060'); // el libro del sabio
}
function traffic(c, ox, oy) {
  R(c, ox + 5, oy + 14, 6, 2, '#3a3a48'); R(c, ox + 7, oy + 9, 2, 6, '#4a4a58');
  R(c, ox + 4, oy + 0, 8, 10, OUT); R(c, ox + 5, oy + 1, 6, 8, '#2a2a34');
  P(c, ox + 7, oy + 2, '#e0302a'); P(c, ox + 8, oy + 2, '#e0302a'); R(c, ox + 7, oy + 4, 2, 1, '#6a5a1a'); R(c, ox + 7, oy + 6, 2, 2, '#4ac860');
}
function zebra(c, ox, oy, o) {
  const pw = o.w * 16, ph = o.h * 16;
  if (ph >= pw) for (let y = 2; y < ph - 2; y += 6) R(c, ox + 2, oy + y, pw - 4, 3, 'rgba(255,255,255,.88)');
  else for (let x = 2; x < pw - 2; x += 6) R(c, ox + x, oy + 2, 3, ph - 4, 'rgba(255,255,255,.88)');
}
/* bloque de pisos moderno */
function tower(c, ox, oy, o) {
  const Wp = o.w * 16, Hp = o.h * 16, face = ['#c6d2e6', '#e6d4bc', '#cfe2d2', '#e2ccd6'][(hash(o.x, o.y, 3) * 4) | 0];
  R(c, ox, oy + 2, Wp, Hp - 2, OUT); R(c, ox + 1, oy + 3, Wp - 2, Hp - 5, face);
  R(c, ox, oy, Wp, 6, OUT); R(c, ox + 1, oy + 1, Wp - 2, 4, '#7a8294'); R(c, ox + 1, oy + 1, Wp - 2, 1, '#a8b0c0');
  R(c, ox + 4, oy - 3, 3, 4, '#a0a8b4'); R(c, ox + 4, oy - 4, 5, 1, '#6a7080'); // antena en la azotea
  for (let y = 9; y < Hp - 22; y += 11) for (let x = 4; x < Wp - 8; x += 11) { R(c, ox + x, oy + y, 8, 8, OUT); R(c, ox + x + 1, oy + y + 1, 6, 6, '#8cc8f0'); R(c, ox + x + 1, oy + y + 1, 6, 2, '#c8e8fa'); R(c, ox + x + 3, oy + y + 1, 1, 6, OUT); }
  R(c, ox + 1, oy + Hp - 17, Wp - 2, 15, '#9aa6bc'); R(c, ox + 1, oy + Hp - 17, Wp - 2, 1, '#c8d2e4');
  const dx = ox + (o.door || 0) * 16 + 2; R(c, dx, oy + Hp - 16, 12, 14, OUT); R(c, dx + 1, oy + Hp - 15, 10, 13, '#5a8ab0'); R(c, dx + 5, oy + Hp - 15, 1, 13, OUT); R(c, dx + 1, oy + Hp - 15, 4, 3, '#a8d0ea');
  R(c, ox, oy + Hp - 2, Wp, 2, '#6a6e7c');
}
/* puerta de un despacho del ayuntamiento (en la pared, 1×2) */
function doorc(c, ox, oy, o) {
  R(c, ox + 1, oy + 7, 14, 25, OUT); R(c, ox + 2, oy + 8, 12, 24, '#7a4a26'); R(c, ox + 2, oy + 8, 12, 2, '#9a6236');
  R(c, ox + 4, oy + 11, 8, 8, '#8a5a30'); R(c, ox + 4, oy + 21, 8, 9, '#8a5a30');
  R(c, ox + 2, oy + 1, 12, 5, OUT); R(c, ox + 3, oy + 2, 10, 3, o.col || '#4aa8c8');
  R(c, ox + 10, oy + 21, 2, 2, '#f0c040');
}
/* el gran árbol del pueblo con una casa entre las ramas (3×3) */
function treehouse(c, ox, oy, o) {
  const sd = (o.x * 3 + o.y) % 7;
  R(c, ox + 6, oy + 44, 34, 3, G.dark); R(c, ox + 9, oy + 47, 28, 1, G.dark);
  blob(c, ox, oy + 2, 24, 28, 12, 14, 11, sd, LEAF); blob(c, ox + 24, oy + 2, 24, 28, 12, 14, 11, sd + 2, LEAF);
  blob(c, ox + 10, oy, 28, 16, 14, 8, 9, sd + 1, LEAF);
  R(c, ox + 19, oy + 24, 10, 22, '#7a4a26'); R(c, ox + 19, oy + 24, 2, 22, '#9a6236'); R(c, ox + 27, oy + 24, 2, 22, '#55321a'); // tronco
  R(c, ox + 17, oy + 43, 14, 2, '#55321a');
  R(c, ox + 6, oy + 24, 36, 4, OUT); R(c, ox + 7, oy + 25, 34, 2, '#b8803a'); R(c, ox + 7, oy + 25, 34, 1, '#d8a050'); // plataforma
  R(c, ox + 11, oy + 12, 26, 13, OUT); R(c, ox + 12, oy + 13, 24, 11, '#c8904a'); // cabaña
  for (const x of [16, 20, 24, 28, 32]) R(c, ox + x, oy + 13, 1, 11, '#a8703a');
  R(c, ox + 15, oy + 16, 7, 6, OUT); R(c, ox + 16, oy + 17, 5, 4, '#8cc8f0'); R(c, ox + 16, oy + 17, 5, 1, '#c8e8fa'); R(c, ox + 18, oy + 17, 1, 4, OUT); // ventana
  R(c, ox + 26, oy + 16, 7, 8, OUT); R(c, ox + 27, oy + 17, 5, 7, '#7a4a26'); R(c, ox + 27, oy + 17, 5, 1, '#9a6236'); P(c, ox + 30, oy + 21, '#f0c040'); // puerta
  for (let r = 0; r < 9; r++) { const w = 10 + r * 3, x0 = Math.round(24 - w / 2); R(c, ox + x0, oy + 3 + r, w, 1, '#c8423a'); P(c, ox + x0, oy + 3 + r, OUT); P(c, ox + x0 + w - 1, oy + 3 + r, OUT); }
  R(c, ox + 8, oy + 12, 32, 2, OUT); R(c, ox + 9, oy + 12, 30, 1, '#8a2a28'); R(c, ox + 21, oy + 2, 6, 1, OUT);
  R(c, ox + 24, oy - 2, 1, 5, OUT); R(c, ox + 25, oy - 2, 4, 3, '#f0c040'); // bandera
  R(c, ox + 12, oy + 28, 1, 16, '#d8b060'); R(c, ox + 16, oy + 28, 1, 16, '#d8b060'); // escalera de cuerda
  for (let y = 31; y < 44; y += 3) R(c, ox + 12, oy + y, 5, 1, '#a87a30');
  blob(c, ox + 33, oy + 16, 15, 15, 7.5, 7.5, 6.5, sd + 3, LEAF); blob(c, ox, oy + 17, 12, 12, 6, 6, 5.5, sd + 4, LEAF);
}
/* ---- objetos de la casa del árbol (se compran en la Tienda del Saber) ---- */
function teddy(c, ox, oy) {
  R(c, ox + 3, oy + 14, 10, 2, 'rgba(0,0,0,.2)');
  R(c, ox + 4, oy + 8, 8, 6, OUT); R(c, ox + 5, oy + 9, 6, 4, '#b87a3e'); R(c, ox + 6, oy + 10, 4, 3, '#f0d8a8');
  R(c, ox + 3, oy + 1, 3, 3, OUT); R(c, ox + 10, oy + 1, 3, 3, OUT); R(c, ox + 4, oy + 2, 1, 1, '#f0d8a8'); R(c, ox + 11, oy + 2, 1, 1, '#f0d8a8');
  R(c, ox + 3, oy + 2, 10, 8, OUT); R(c, ox + 4, oy + 3, 8, 6, '#b87a3e');
  R(c, ox + 6, oy + 6, 4, 3, '#f0d8a8'); R(c, ox + 7, oy + 6, 2, 1, OUT); P(c, ox + 5, oy + 4, OUT); P(c, ox + 10, oy + 4, OUT);
  R(c, ox + 3, oy + 12, 3, 2, OUT); R(c, ox + 10, oy + 12, 3, 2, OUT);
}
function bunny(c, ox, oy) {
  R(c, ox + 3, oy + 14, 10, 2, 'rgba(0,0,0,.2)');
  R(c, ox + 4, oy + 9, 8, 5, OUT); R(c, ox + 5, oy + 10, 6, 3, '#ffffff');
  R(c, ox + 4, oy, 3, 6, OUT); R(c, ox + 9, oy, 3, 6, OUT); R(c, ox + 5, oy + 1, 1, 4, '#f4a0b4'); R(c, ox + 10, oy + 1, 1, 4, '#f4a0b4');
  R(c, ox + 3, oy + 4, 10, 7, OUT); R(c, ox + 4, oy + 5, 8, 5, '#ffffff');
  P(c, ox + 5, oy + 6, OUT); P(c, ox + 10, oy + 6, OUT); R(c, ox + 7, oy + 8, 2, 1, '#f4a0b4');
}
function pouf(c, ox, oy) {
  R(c, ox + 1, oy + 14, 14, 2, 'rgba(0,0,0,.2)');
  R(c, ox + 2, oy + 5, 12, 10, OUT); R(c, ox + 3, oy + 4, 10, 2, OUT); R(c, ox + 3, oy + 5, 10, 9, '#e8584a'); R(c, ox + 4, oy + 5, 5, 2, '#f4a0a0');
  R(c, ox + 3, oy + 12, 10, 2, '#b8382e'); R(c, ox + 8, oy + 7, 1, 5, '#b8382e');
}
function lights(c, ox, oy) {
  R(c, ox, oy + 1, 16, 1, OUT); R(c, ox + 2, oy + 2, 12, 1, OUT);
  [[1, '#ffd84a'], [5, '#e8584a'], [9, '#4f98e8'], [13, '#58ac4a']].forEach(([x, col]) => { R(c, ox + x, oy + 2, 2, 3, OUT); R(c, ox + x, oy + 3, 2, 2, col); });
}
function tvObj(c, ox, oy) {
  R(c, ox + 1, oy + 1, 30, 13, OUT); R(c, ox + 2, oy + 2, 28, 11, '#3a3a46'); R(c, ox + 3, oy + 3, 26, 8, '#4f98e8');
  R(c, ox + 4, oy + 4, 8, 1, '#ffffff'); R(c, ox + 13, oy + 6, 6, 3, '#ffd84a'); R(c, ox + 20, oy + 5, 6, 4, '#58ac4a'); R(c, ox + 5, oy + 8, 5, 2, '#e8584a');
  R(c, ox + 26, oy + 12, 2, 1, '#e8584a'); R(c, ox + 10, oy + 14, 12, 2, OUT);
}
function consoleObj(c, ox, oy) {
  R(c, ox + 1, oy + 14, 14, 2, 'rgba(0,0,0,.2)');
  R(c, ox + 1, oy + 5, 14, 9, OUT); R(c, ox + 2, oy + 6, 12, 7, '#7a58c8'); R(c, ox + 2, oy + 12, 12, 1, '#5a3a98');
  R(c, ox + 3, oy + 8, 4, 1, '#fff8ea'); R(c, ox + 4, oy + 7, 2, 3, '#fff8ea');
  R(c, ox + 10, oy + 7, 2, 2, '#e8584a'); R(c, ox + 12, oy + 9, 2, 2, '#ffd84a');
}
/* cofres escondidos: cerrado (con candado) y abierto */
function chestObj(c, ox, oy) {
  R(c, ox + 1, oy + 14, 14, 2, 'rgba(0,0,0,.2)');
  R(c, ox + 1, oy + 5, 14, 10, OUT); R(c, ox + 2, oy + 6, 12, 8, '#a8743e'); R(c, ox + 2, oy + 6, 12, 3, '#c8903e');
  R(c, ox + 1, oy + 9, 14, 1, OUT); R(c, ox + 2, oy + 12, 12, 1, '#7a4a26');
  R(c, ox + 6, oy + 8, 4, 5, OUT); R(c, ox + 7, oy + 9, 2, 3, '#ffd84a'); P(c, ox + 8, oy + 10, OUT);
  R(c, ox + 6, oy + 6, 4, 2, '#c8a040');
}
function chestOpen(c, ox, oy) {
  R(c, ox + 1, oy + 14, 14, 2, 'rgba(0,0,0,.2)');
  R(c, ox + 1, oy + 1, 14, 5, OUT); R(c, ox + 2, oy + 2, 12, 3, '#7a4a26');
  R(c, ox + 1, oy + 7, 14, 8, OUT); R(c, ox + 2, oy + 8, 12, 6, '#a8743e'); R(c, ox + 3, oy + 7, 10, 3, '#ffd84a');
  R(c, ox + 5, oy + 6, 3, 2, '#ffe88a'); R(c, ox + 9, oy + 6, 3, 2, '#ffd84a'); P(c, ox + 7, oy + 8, '#fff8ea');
}
const OBJ = {
  treehouse: { w: 3, h: 3, draw: treehouse },
  chest: { w: 1, h: 1, draw: chestObj }, chestOpen: { w: 1, h: 1, draw: chestOpen },
  teddy: { w: 1, h: 1, draw: teddy }, bunny: { w: 1, h: 1, draw: bunny }, pouf: { w: 1, h: 1, draw: pouf }, lights: { w: 1, h: 1, draw: lights, pass: true },
  tvObj: { w: 2, h: 1, draw: tvObj }, consoleObj: { w: 1, h: 1, draw: consoleObj },
  tree: { w: 2, h: 2, draw: tree }, bush: { w: 1, h: 1, draw: bush }, rock: { w: 1, h: 1, draw: rock }, runestone: { w: 1, h: 1, draw: runestone },
  fence: { w: 1, h: 1, draw: fence }, sign: { w: 1, h: 1, draw: sign },
  building: { draw: building }, shelf: { w: 1, h: 2, draw: shelf }, table: { h: 1, draw: table },
  desk: { w: 1, h: 1, draw: desk }, board: { h: 2, draw: board }, counter: { h: 1, draw: counter },
  plant: { w: 1, h: 1, draw: plant }, bed: { w: 1, h: 2, draw: bed }, winIn: { w: 1, h: 1, draw: winIn, pass: true }, picture: { w: 1, h: 1, draw: picture, pass: true },
  fountain: { w: 2, h: 2, draw: fountain }, stall: { h: 2, draw: stall }, tent: { w: 2, h: 2, draw: tent },
  poster: { w: 1, h: 1, draw: poster, pass: true }, frameArt: { w: 1, h: 1, draw: frameArt, pass: true },
  globe: { w: 1, h: 1, draw: globeObj }, fishtank: { w: 1, h: 1, draw: fishtank }, telescope: { w: 1, h: 1, draw: telescope },
  fallen: { w: 2, h: 2, draw: fallen }, cone: { w: 1, h: 1, draw: cone }, lamp: { w: 1, h: 1, draw: lamp }, bench: { w: 1, h: 1, draw: bench },
  monument: { w: 2, h: 2, draw: monument }, traffic: { w: 1, h: 1, draw: traffic }, zebra: { w: 1, h: 1, draw: zebra, pass: true },
  tower: { draw: tower }, doorc: { w: 1, h: 2, draw: doorc, pass: true }
};

/* ---------- personajes ---------- */
// o contorno · h pelo · s piel · e ojos · c camiseta · p pantalón · b zapatos · k gorra
const HEAD_D = ["....oooooooo....", "...ohhhhhhhho...", "..ohhhhhhhhhho..", "..ohhhhhhhhhho..", "..ohhsssssshho..", "..ohsessssesho..", "..ohsessssesho..", "..ohssssssssho..", "...osssssssso..."];
const HEAD_U = ["....oooooooo....", "...ohhhhhhhho...", "..ohhhhhhhhhho..", "..ohhhhhhhhhho..", "..ohhhhhhhhhho..", "..ohhhhhhhhhho..", "..ohhhhhhhhhho..", "..ohhhhhhhhhho..", "...ohhhhhhhho..."];
const HEAD_S = ["....oooooooo....", "...ohhhhhhhho...", "..ohhhhhhhhhho..", "..ohhhhhhhhhho..", "..osshhhhhhhho..", "..osesshhhhhho..", "..osesshhhhhho..", "..osssshhhhhho..", "...ossssssso...."];
const BODY_F = ["..occcccccccco..", ".osccccccccccso.", ".osccccccccccso.", "..oppppppppppo..", "...opppoopppo..."];
const BODY_S = ["...occcccccco...", "...occcssccco...", "...occcssccco...", "...opppppppo....", "....oppppppo...."];
const FEET = {
  f0: ["...obbo..obbo...", "....oo....oo...."], fA: ["...obbo..oooo...", "....oo.........."], fB: ["...oooo..obbo...", "..........oo...."],
  s0: ["....obbo.obbo...", ".....oo...oo...."], s1: ["...obbo...obbo..", "....oo.....oo..."]
};
function frame(head, body, feet) { return head.concat(body, FEET[feet]); }
const FRAMES = [
  frame(HEAD_D, BODY_F, 'f0'), frame(HEAD_D, BODY_F, 'fA'), frame(HEAD_D, BODY_F, 'fB'),
  frame(HEAD_U, BODY_F, 'f0'), frame(HEAD_U, BODY_F, 'fA'), frame(HEAD_U, BODY_F, 'fB'),
  frame(HEAD_S, BODY_S, 's0'), frame(HEAD_S, BODY_S, 's1')];
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); }
function makeSprite(look) {
  const cv = document.createElement('canvas'); cv.width = 16 * 10; cv.height = 16; const c = cv.getContext('2d');
  const pal = { o: OUT, h: look.hair, s: look.skin || '#f6c8a0', e: '#2a2230', c: look.shirt, p: look.pants, b: look.shoes || '#3a3040', k: look.cap || look.hair };
  const put = (rows, fx, flip) => rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch == '.') return;
    let col = pal[ch]; if (look.cap && ch == 'h' && y <= 2) col = look.cap;
    if (ch == 'c' && (y == 12 || y == 11) && (x == 4 || x == 3)) col = shade(pal.c, .82);
    if (ch == 'h' && y == 1 && x > 4 && x < 8) col = shade(col, 1.25);
    P(c, fx * 16 + (flip ? 15 - x : x), y, col);
  }));
  FRAMES.forEach((f, i) => put(f, i));
  put(FRAMES[6], 8, true); put(FRAMES[7], 9, true);
  if (look.cap) for (const fx of [0, 1, 2]) { R(c, fx * 16 + 3, 3, 10, 1, shade(look.cap, .7)); }
  if (look.glasses) for (const fx of [0, 1, 2]) { R(c, fx * 16 + 4, 5, 3, 2, '#2a2230'); R(c, fx * 16 + 9, 5, 3, 2, '#2a2230'); P(c, fx * 16 + 5, 5, '#bfe4ff'); P(c, fx * 16 + 10, 5, '#bfe4ff'); }
  return cv;
}
// índices de fotograma: [quieto, paso1, quieto, paso2] por dirección
const ANIM = { down: [0, 1, 0, 2], up: [3, 4, 3, 5], left: [6, 7, 6, 7], right: [8, 9, 8, 9] };

/* Silabón: criatura de la hierba alta (32×32) */
/* Zorro Pergamino: el animal de la hierba que guarda la 2.ª pista de la leyenda */
function makeFox() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 32; const c = cv.getContext('2d');
  const B = '#e8782a', D = '#b8541a', W = '#fff4e0', PK = '#ffb0a0';
  R(c, 5, 29, 22, 2, 'rgba(0,0,0,.25)');
  R(c, 21, 15, 10, 10, OUT); R(c, 22, 16, 8, 8, B); R(c, 27, 16, 3, 8, W); R(c, 22, 22, 6, 2, D);       // cola
  R(c, 8, 15, 15, 12, OUT); R(c, 9, 16, 13, 10, B); R(c, 12, 20, 7, 6, W);                              // cuerpo y barriga
  R(c, 9, 26, 5, 4, OUT); R(c, 10, 27, 3, 2, D); R(c, 18, 26, 5, 4, OUT); R(c, 19, 27, 3, 2, D);         // patas
  R(c, 6, 5, 20, 12, OUT); R(c, 7, 6, 18, 10, B);                                                       // cabeza
  R(c, 5, 1, 6, 7, OUT); R(c, 6, 2, 4, 5, B); R(c, 7, 3, 2, 3, PK);                                     // orejas
  R(c, 21, 1, 6, 7, OUT); R(c, 22, 2, 4, 5, B); R(c, 23, 3, 2, 3, PK);
  for (const ex of [10, 18]) { R(c, ex, 9, 4, 5, OUT); R(c, ex + 1, 10, 2, 3, '#ffffff'); P(c, ex + 1, 12, OUT); }  // ojos
  R(c, 12, 13, 8, 5, OUT); R(c, 13, 14, 6, 3, W); R(c, 15, 13, 2, 2, OUT);                              // hocico
  R(c, 8, 13, 2, 2, PK); R(c, 22, 13, 2, 2, PK);
  R(c, 3, 21, 9, 4, OUT); R(c, 4, 22, 7, 2, '#f4e4b8'); R(c, 3, 22, 1, 2, '#c8a860'); R(c, 11, 22, 1, 2, '#c8a860'); // pergamino en la boca
  return cv;
}
function makeMonster(col) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 32; const c = cv.getContext('2d');
  const pal = { out: OUT, hi: shade(col, 1.35), base: col, mid: shade(col, .85), dark: shade(col, .68) };
  R(c, 7, 29, 18, 2, 'rgba(0,0,0,.25)');
  R(c, 8, 25, 5, 5, OUT); R(c, 9, 26, 3, 3, pal.dark); R(c, 19, 25, 5, 5, OUT); R(c, 20, 26, 3, 3, pal.dark);
  blob(c, 0, 2, 32, 26, 16, 15, 12, 1, pal, 1.1, 5);
  for (const [x, y] of [[9, 2], [15, 0], [21, 2]]) { R(c, x, y + 1, 3, 4, OUT); R(c, x + 1, y + 2, 1, 3, pal.hi); }
  for (const ex of [10, 18]) { R(c, ex, 11, 5, 6, OUT); R(c, ex + 1, 12, 3, 4, '#ffffff'); R(c, ex + 2, 13, 2, 3, OUT); P(c, ex + 1, 12, '#ffffff'); }
  R(c, 11, 19, 10, 4, OUT); R(c, 12, 20, 8, 2, '#8a2a3a'); R(c, 13, 20, 2, 1, '#ffffff'); R(c, 17, 20, 2, 1, '#ffffff');
  R(c, 6, 18, 3, 2, '#ff9aa8'); R(c, 23, 18, 3, 2, '#ff9aa8');
  return cv;
}

/* iconos de objetos (12×12): o contorno · L color · D color oscuro · h brillo · w blanco/papel · t texto · k madera */
const ICONS = {
  potion: ["....oooo....", "....okko....", ".....oo.....", "....owwo....", "...oLLLLo...", "..oLhLLLLo..", "..ohLLLLLo..", "..oLLLLLLo..", "..oLLLLLLo..", "..oDLLLLDo..", "...oDDDDo...", "....oooo...."],
  scroll: [".oooooooooo.", "oLLLLLLLLLLo", ".owwwwwwwwo.", ".owttwtttwo.", ".owwwwwwwwo.", ".owtttwttwo.", ".owwwwwwwwo.", ".owttttwtwo.", ".owwwwwwwwo.", "oLLLLLLLLLLo", ".oooooooooo.", "............"],
  bolt: [".....ooooo..", "....oLLLLo..", "....oLhLo...", "...oLLLo....", "...oLLLoooo.", "..oLLLLLLLo.", "..ooooLLLo..", ".....oLLo...", "....oLLo....", "....oLo.....", "...oLo......", "...oo......."],
  star: [".....oo.....", "....oLLo....", "....oLLo....", "ooooLhLLoooo", "oLLLLhLLLLLo", ".oLLLLLLLLo.", "..oLLLLLLo..", "..oLLLLLLo..", ".oLLLooLLLo.", ".oLLo..oLLo.", "oLLo....oLLo", "ooo......ooo"],
  glasses: ["............", "............", "............", "............", ".oooo..oooo.", "oLhLLooLhLLo", "oLLLLooLLLLo", "oLLLLo.oLLLo", ".oooo..oooo.", "............", "............", "............"],
  vest: ["..ooo..ooo..", ".oLLLooLLLo.", "oLLLLLLLLLLo", "oLhLLLLLLLLo", ".oLLLLLLLLo.", ".oLLLLLLLLo.", ".oLLLLwLLLo.", ".oLLLLLLLLo.", ".oLLLLwLLLo.", ".oDDDDDDDDo.", ".oooooooooo.", "............"],
  hourglass: ["oooooooooooo", ".okkkkkkkko.", "..oLLLLLLo..", "...oLLLLo...", "....oLLo....", ".....oo.....", ".....oo.....", "....owLo....", "...owLLLo...", "..oLLLLLLo..", ".okkkkkkkko.", "oooooooooooo"],
  clover: ["...oo..oo...", "..oLLooLLo..", "..oLhLLLLo..", "...oLLLLo...", ".oooLLLLooo.", "oLhLLooLLLLo", "oLLLLooLLLLo", ".ooooLLoooo.", ".....oDo....", ".....oDo....", "....oDo.....", "....oo......"],
  phone: ["...oooooo...", "..oLLLLLLo..", "..oLwwwwLo..", "..oLwttwLo..", "..oLwwwwLo..", "..oLwttwLo..", "..oLwwwwLo..", "..oLwwwwLo..", "..oLLLLLLo..", "..oLLhhLLo..", "..oLLLLLLo..", "...oooooo..."],
  map: ["oooooooooooo", "owwLwwwwwkwo", "owLLLwwwkkwo", "owLhLwwwwkwo", "owwLwwttwwwo", "owwwwtwwtwwo", "owwwtwwwwtwo", "owkwwwwwwtwo", "okkkwwLLwwwo", "owkwwLLLLwwo", "owwwwwLLwwwo", "oooooooooooo"],
  cookie: ["............", "...oooooo...", "..oLLLLLLo..", ".oLLDLLLLLo.", ".oLLLLLDLLo.", ".oLDLLLLLLo.", ".oLLLLDLLLo.", ".oLLDLLLLDo.", ".oLLLLLLLLo.", "..oLLLDLLo..", "...oooooo...", "............"],
  cap: ["............", "............", "....oooo....", "...oLLLLo...", "..oLhLLLLo..", "..oLLLLLLo..", "..oLLLLLLoo.", "..oDDDDDDDDo", "..oooooooooo", "............", "............", "............"],
  shirt: ["............", "..ooo..ooo..", ".oLLLooLLLo.", "oLLLLLLLLLLo", "oLhLLLLLLLLo", "ooooLLLLoooo", "...oLLLLo...", "...oLLLLo...", "...oLLLLo...", "...oLLLLo...", "...oDDDDo...", "...oooooo..."],
  pants: ["............", "..oooooooo..", "..oDDDDDDo..", "..oLLLLLLo..", "..oLhLLLLo..", "..oLLooLLo..", "..oLLooLLo..", "..oLLooLLo..", "..oLLooLLo..", "..oLLooLLo..", "..oDDooDDo..", "..oooooooo.."],
  shoe: ["............", "............", "............", "....oooo....", "....oLLo....", "....oLLooo..", "...oLhLLLLo.", "..oLLLLLLLLo", "..oLLLLLLLLo", "..owwwwwwwwo", "..oooooooooo", "............"],
  poster: ["oooooooooooo", "okkkkkkkkkko", "okLLLLLLLLko", "okLLwLLLLLko", "okLLLLLhhLko", "okLLLLhhhhko", "okLwLLLhhLko", "okLLLLLLLLko", "okLLLwLLwLko", "okLLLLLLLLko", "okkkkkkkkkko", "oooooooooooo"],
  globe: ["....oooo....", "..ooLLLLoo..", ".oLLkkLLLLo.", ".oLkkkLLLLo.", "oLLLkLLLkkLo", "oLLLLLLkkkLo", "oLLLLLLLkLLo", ".oLLkkLLLLo.", ".oLLLkLLLLo.", "..ooLLLLoo..", "....oooo....", "...kkkkkk..."],
  fish: ["oooooooooooo", "owwwwwwwwwwo", "owhwwwwwwwwo", "owwwwLLLwwwo", "owwwLLLLLwLo", "owwLLoLLLLLo", "owwwLLLLLwLo", "owwwwLLLwwwo", "owwwwwwwwwwo", "okkkkkkkkkko", "oDDDDDDDDDDo", "oooooooooooo"],
  scope: ["..........oo", "........ooLo", "......ooLLLo", "....ooLLLLo.", "..ooLLLLoo..", "..oLLLoo....", "...ooo......", "....ok......", "...okko.....", "..ok..ko....", ".ok....ko...", ".o......o..."],
  bear: ["..oo....oo..", ".oLLo..oLLo.", ".oLLLooLLLo.", ".oLLLLLLLLo.", ".oLoLLLLoLo.", ".oLLLwwLLLo.", ".oLLwoowLLo.", "..oLLwwLLo..", ".oLLLLLLLLo.", "oLLoLLLLoLLo", "oLLoLLLLoLLo", ".oo.oooo.oo."],
  bunny: ["..oo....oo..", ".oLLo..oLLo.", ".oLho..ohLo.", ".oLLo..oLLo.", ".oLLLooLLLo.", ".oLLLLLLLLo.", ".oLoLLLLoLo.", ".oLLLwwLLLo.", "..oLLwwLLo..", ".oLLLLLLLLo.", ".oLLoLLoLLo.", "..ooo..ooo.."],
  pouf: ["............", "............", "............", "...oooooo...", "..oLLLLLLo..", ".oLhLLLLLLo.", ".oLLLLLLLLo.", "oLLLLLLLLLLo", "oLLLLLLLLLLo", "oDLLLLLLLLDo", ".oDDDDDDDDo.", "..oooooooo.."],
  lights: ["oo........oo", ".ooo....ooo.", "...oooooo...", "..L..L..L..L", "..L..L..L..L", "..D..D..D..D", "............", "............", "............", "............", "............", "............"],
  tv: ["............", ".oooooooooo.", "oDDDDDDDDDDo", "oDLLLLLLLLDo", "oDLhLLLLLLDo", "oDLLLLLLLLDo", "oDLLLLLLhLDo", "oDLLLLLLLLDo", "oDDDDDDDDDDo", ".oooooooooo.", "..oo....oo..", "..oo....oo.."],
  pad: ["............", "............", "............", "..oooooooo..", ".oLLLLLLLLo.", "oLLwLLLLhLLo", "oLwwwLLLLhLo", "oLLwLLLLhLLo", "oLLLLLLLLLLo", ".oDDDDDDDDo.", "..oooooooo..", "............"],
  book: [".oooooooooo.", "oLLLLLLLLLwo", "oLhLLLLLLLwo", "oLLwwwwLLLwo", "oLLwttwLLLwo", "oLLwwwwLLLwo", "oLLLLLLLLLwo", "oLLLLLLLLLwo", "oLLLLLLLLLwo", "oLLLLLLLLLwo", "oDDDDDDDDDwo", ".oooooooooo."]
};
const iconCache = {};
function makeIcon(shape, col) {
  const k = shape + col; if (iconCache[k]) return iconCache[k];
  const cv = document.createElement('canvas'); cv.width = cv.height = 12; const c = cv.getContext('2d');
  const pal = { o: OUT, L: col, D: shade(col, .68), h: '#ffffff', w: '#fff8ea', t: '#8a7a6a', k: '#9a6236' };
  (ICONS[shape] || ICONS.potion).forEach((row, y) => [...row].forEach((ch, x) => { if (ch != '.') P(c, x, y, pal[ch]); }));
  return iconCache[k] = cv;
}

/* Plumo, el búho compañero (16×16, 2 fotogramas: alas abajo / arriba) */
const OWL = [
  ["................", "...oo......oo...", "...obo....obo...", "...obboooobbo...", "..obbbbbbbbbbo..", "..obwwwbbwwwbo..", "..obwewbbwewbo..", "..obwwwyywwwbo..", "..odbbbyybbbdo..", ".odbbllllllbbdo.", ".odbllllllllbdo.", ".odbllllllllbdo.", "..odbllllllbdo..", "...obbbbbbbbo...", "....oyo..oyo....", "................"],
  ["................", "...oo......oo...", "...obo....obo...", "...obboooobbo...", "..obbbbbbbbbbo..", "..obwwwbbwwwbo..", "..obwewbbwewbo..", "..obwwwyywwwbo..", "oddobbbyybbbodd.", "oddbbllllllbbddo", ".o.bllllllllb.o.", "...bllllllllb...", "..obllllllllbo..", "...obbbbbbbbo...", "....oyo..oyo....", "................"]
];
function makeOwl() {
  const cv = document.createElement('canvas'); cv.width = 32; cv.height = 16; const c = cv.getContext('2d');
  const pal = { o: OUT, b: '#9a6a3a', d: '#6a4224', l: '#f0d8a8', w: '#ffffff', e: '#2a2230', y: '#f0b43a' };
  OWL.forEach((rows, f) => rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch != '.') P(c, f * 16 + x, y, pal[ch]); })));
  return cv;
}

return { TS, GROUND, SOLID_GROUND, OBJ, makeSprite, makeMonster, makeFox, makeIcon, makeOwl, ICONS, ANIM, tall, hash };
})();
