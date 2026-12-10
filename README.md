# Aventura en el Cole

Juego de rol educativo en pixel art para 3.º de Primaria: el Reino de Saberia, duelos de sabiduría y un capítulo por tema de clase (capítulo 1: las sílabas).

- Abre `index.html` en el navegador para jugar (no necesita instalar nada).
- Se publica tal cual en Cloudflare Pages (carpeta raíz del repositorio).
- El contexto completo del proyecto para Claude Code está en `CLAUDE.md`.

## Publicar en Cloudflare Pages (se actualiza solo)
1. Cloudflare → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** y elegir este repositorio.
2. Rama de producción: `main`. Comando de compilación: *(vacío)*. Carpeta de salida: `/`.
3. A partir de ahí, cada cambio que entre en `main` se publica solo en `https://<proyecto>.pages.dev`.

El juego no tiene compilación ni dependencias: son `index.html` y la carpeta `js/`. Las partidas se guardan en el navegador de cada jugador y se conservan al actualizar.
