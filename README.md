# Aventura en el Cole

**Jugar (GitHub Pages):** https://gabrielon8.github.io/juego-3/

Juego de rol educativo en pixel art para 3.º de Primaria: el Reino de Saberia, duelos de sabiduría y un capítulo por tema de clase (capítulo 1: las sílabas).

- Abre `index.html` en el navegador para jugar (no necesita instalar nada).
- Se publica tal cual en Cloudflare Pages (carpeta raíz del repositorio).
- El contexto completo del proyecto para Claude Code está en `CLAUDE.md`.

## Publicar en Cloudflare Pages (se actualiza solo)
1. Cloudflare → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** y elegir este repositorio.
2. Rama de producción: `main`. Comando de compilación: *(vacío)*. Carpeta de salida: `/`.
3. A partir de ahí, cada cambio que entre en `main` se publica solo en `https://<proyecto>.pages.dev`.

## Códigos de partida y panel del profe (Cloudflare D1)
Con esto los alumnos tienen un código tipo `LUNA-4827` para seguir su partida en cualquier dispositivo, y tú ves el progreso de todos en `https://<proyecto>.pages.dev/profe.html`. Si no se hace, el juego funciona igual (solo se guarda en el navegador).

1. Cloudflare → **Storage & Databases** → **D1 SQL database** → **Create** (nombre: `aventura`). No hay que crear tablas: se crean solas.
2. Proyecto de Pages → **Settings** → **Bindings** → **Add** → **D1 database** → nombre de variable `DB`, base de datos `aventura`. Guardar.
3. Mismo sitio → **Variables and Secrets** → **Add** → tipo *Secret*, nombre `TEACHER_KEY`, valor: la clave que quieras para entrar al panel.
4. **Deployments** → los tres puntos del último despliegue → **Retry deployment** (para que coja el enlace y la clave).
5. Abre `/profe.html` y entra con tu clave.

Solo se guardan el apodo, el código y la partida: nada de nombres reales ni correos. Código en `functions/api/[[route]].js` (API) y `profe.html` (panel).

El juego no tiene compilación ni dependencias: son `index.html` y la carpeta `js/`. Las partidas se guardan en el navegador de cada jugador y se conservan al actualizar.


## Publicar como Worker de Cloudflare (alternativa a Pages)

El repositorio también sirve para un proyecto **Workers** conectado a GitHub: `wrangler.jsonc` + `src/worker.js` sirven el juego y la API (`/api/*`) desde el mismo Worker. `.assetsignore` evita publicar `CLAUDE.md`, `functions/`, etc.

1. En el proyecto del Worker → Settings → Builds: repositorio `juego-3`, rama `main`, comando de compilación vacío, comando de despliegue `npx wrangler deploy`.
2. Base de datos: Storage & Databases → D1 → crear `aventura`. Si el despliegue no la enlaza solo, copia su `database_id` en `wrangler.jsonc` (dentro de `d1_databases`, `"database_id": "..."`).
3. Settings → Variables and Secrets → secreto `TEACHER_KEY` (la clave del panel).
4. Abre `/profe.html` con esa clave. Ahí está el botón «Abrir la ciudad».
5. No cambies la dirección: la partida de cada niño se guarda ligada a ella.
