/* Worker de Cloudflare: sirve el juego (archivos estáticos) y la API de
   códigos de partida (/api/*) con la misma base de datos D1 (binding DB).
   Secreto necesario: TEACHER_KEY. */
import { handle } from '../functions/api/[[route]].js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) return handle(request, env);
    return env.ASSETS.fetch(request);
  }
};
