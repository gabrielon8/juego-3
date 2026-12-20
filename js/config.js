/* =========================================================
   INTERRUPTORES DEL PROFE
   ciudadAbierta: false → el camino del este sigue cortado por el árbol caído aunque el alumno
   haya acabado la leyenda; true → se abre la Ciudad de Concordia.
   Se puede cambiar aquí (y publicar) o, si hay base de datos en Cloudflare, con el botón del
   panel del profe (profe.html), que manda sobre este valor. En modo profe la ciudad siempre está abierta.
   cuevaAbierta: false → las rocas siguen tapando la cueva del Trol aunque el alumno haya acabado la
   ciudad; true → se abre (solo a quien ya haya terminado la misión de Concordia). Igual que la ciudad:
   se puede cambiar aquí o con el botón del panel del profe. En modo profe siempre está abierta.
   libretaAbierta: false → el Cuaderno de repaso (Menú → Cuaderno de repaso, con enlaces a Profe 2.0 según los temas
   más flojos de cada alumno) no aparece; true → aparece. Igual que los otros: aquí o con el botón del panel.
   ========================================================= */
window.GAME_CONFIG = { ciudadAbierta: false, cuevaAbierta: false, libretaAbierta: false };
