# Aventura en el Cole

Juego de rol educativo en pixel art 2D, al estilo de los Pokémon de Game Boy Advance, para alumnos de **3.º de Primaria** (8-9 años). Lo crea un maestro para sus alumnos (gratis) y más adelante quiere venderlo a otras familias. Es una web aparte de su otra web, Profe 2.0. Todo el contenido y los textos van en español de España.

## Idea del juego
- Mundo: el **Reino de Saberia**, donde la cultura y la sabiduría son lo más importante. El protagonista sale de casa para convertirse en el más sabio del mundo («Gran Sabio de Saberia»).
- Sin violencia: los combates son **duelos de sabiduría** por turnos. Si aciertas una pregunta lanzas un «Golpe de Sabiduría»; si fallas, el rival te quita energía (PS).
- Cada capítulo corresponde a un tema que el profe da en clase. **Capítulo 1: las sílabas** (contar sílabas, separar, sílaba que falta, monosílaba/bisílaba/trisílaba/polisílaba).
- **Aprendices** (como los entrenadores de Pokémon): tienen línea de visión, te ven, se acercan y te retan; no dejan pasar hasta que les ganas.
- **Silabones**: criaturas de la hierba alta (encuentros aleatorios) para practicar.
- Experiencia, niveles, monedas. Si pierdes, vuelves a casa y mamá te recupera.
- Tutorial obligatorio con la Profe Luna en el colegio antes de poder salir del pueblo (incluye un duelo de práctica donde no se pierde energía).
- **Misión 1 · El Mapamundi** (antes del trol): al acabar el tutorial, la Profe Luna pide conseguir el Mapamundi → el **Decano Augusto** (bosque, junto al camino, en (13,30)) pide llevar un recado a su hija **Andra** → el recado está «en clave»: 3 sumas/restas con llevadas encadenadas (`CONTENT.recado`) cuyo resultado es su casa, la **n.º 36** de la **Calle del Ábaco** (sur del pueblo; casas 14, 27, 36 y 52) → Andra lo lee, se presenta como **amiga y rival** (lo será durante todo el juego) y se va → el Decano da el Mapamundi (menú → Mapamundi). Estado en `S.mq` (0-5, ver `quests.js`).
- **Misión 2 · El móvil de mamá** (al vencer a los 4 aprendices; objetivo «vuelve a casa»): mamá quiere regalarte un móvil para estar en contacto. Se hacen sus cuentas con **restas con llevadas** (`CONTENT.movil`: precio − rebaja, precio − ahorros de mamá = lo que falta (20-38), y tus monedas − lo que falta) y luego eliges **ayudar o no** pagando lo que falta. Si dices que no, mamá lo acepta sin reproches y, **al salir de casa, una reflexión** («ser sabio también es compartir…») invita a volver. Si no tienes bastantes monedas, te pide que las ganes y vuelvas. Estado en `S.pq` (0-3) y `S.pqF`.
- **Misión 3 · El amigo de intercambio** (con el móvil, al acercarte a la guarida del Trol, `y ≤ 8` en el bosque): **mamá llama por teléfono** (avisa de que ha llegado Tom, un amigo de intercambio que solo habla inglés) y el objetivo pasa a «vuelve a casa». Tom aparece en casa (`show: S.xq >= 1`) y **solo habláis**: 5 intercambios de inglés muy básico (A1: nombre, qué tal, edad, color favorito y cómo se dice «hello» en español), todo en `WORLD.ENG`. Cada respuesta se elige entre 3 (la primera es la buena); si fallas, Tom lo repite y sale una pista en español, sin castigo; al acertar, el narrador traduce lo que Tom ha dicho. Tom aprende «hola» y lo cuenta en sílabas (enlaza con el capítulo 1) y cuenta la leyenda de un Trol que roba palabras (lore del Trol). Recompensa: 2 galletas para Plumo y un mensaje de Tom en el móvil. Estado en `S.xq` (0-2). Tom se queda en casa para saludar en inglés.
- **Misión 4 · La leyenda del Trol** (tras Tom, `S.xq >= 2`; antes del Trol; **sustituye a la antigua del Sello/Silvio**). La Profe Luna avisa por el móvil (`leyenda1`). Cadena de pistas con un **código de 4 dígitos distinto en cada partida** (`S.sqCode`); estado `S.sq` (0-6): **0** leer la placa en las rocas de la cueva (bosque (10,1)/(11,1)) → da el objeto clave **Pergamino de la leyenda** (Mochila → Leer: dígitos y siguiente pista) · **1** la **roca gris sola del pueblo** (26,13) **no hace nada hasta leer la placa**; da el dígito 1 · **2** en la hierba alta del bosque sale siempre el **Zorro Pergamino** (duelo; dígito 2) · **3** el **Abuelo Tomás** (pueblo) cuenta lore del Trol (pista sutil: «grita porque nadie le escucha») y reta a un duelo (dígito 3) · **4** puzzle de 3 piedras con sílabas junto a la cueva (bosque (17-19,3-5), `need:'sq:4'`; dígito 4) · **5** vuelves a la roca gris y giras 4 ruedas (`codeLock`) → **6** misión cumplida: se abre la cueva y llega `leyenda2` de Luna. El Guardián Silvio (bosque (9,3)) solo da pistas según `S.sq`. Los duelos usan el tema `'repaso'`: **repaso del 1.er trimestre de TODAS las asignaturas** (Lengua, Mates, Naturales, Sociales, Inglés + sílabas del juego) en `js/repaso-3.js` (`CONTENT.challenge('repaso')`, ~110 preguntas fijas + generadores). **Música, plástica y EF: máximo 5 %**, solo en la pregunta 20, 40… y con 70 % de probabilidad (puede no salir ninguna). Ese documento no trae arte: esas preguntas son genéricas y el profe debe revisarlas. **Pendiente: la misión del Trol en sí** (final: el «Trol» es un niño al que hacían de menos, se recluyó en la cueva y asustaba para sentirse mejor; se hace nuestro amigo y vuelve al cole).
- **Móvil** (Menú → Móvil): mensajes (`S.msgs`) y «Llamar a mamá» (te recuerda el objetivo). Sirve para dar misiones estés donde estés: `G.msg(id, de, líneas)` en `quests.js` (no repite un id). Al conseguirlo llegan el mensaje de mamá y el de la Profe Luna sobre el Trol (`QUESTS.tick`, que también se llama tras cada duelo con aprendiz).

## Público y dispositivos
- Juegan sobre todo **en casa, en tableta**. Controles táctiles (cruceta deslizante y botones A/B) y teclado en ordenador (flechas, ESPACIO = A, X = B/correr, M = menú, C = coordenadas).
- Debe verse bien en tableta horizontal y vertical, y en móvil.

## Estructura del código (HTML + JS sin dependencias ni compilación)
- `index.html` — carcasa tipo consola, pantalla, diálogos, menú, historia inicial, creación de personaje y pantalla de combate (CSS escalado con la variable `--s`).
- `js/pixel.js` — todo el arte dibujado por código: losetas de 16×16 (hierba, hierba alta, camino con bordes, agua animada, puente, suelos interiores, paredes), edificios, árboles, muebles, sprites de personajes (4 direcciones, animación) y `makeMonster` para los Silabones. **No usar gráficos ni personajes de Pokémon**: solo arte propio.
- `js/world.js` — mapas (constructor con `rect`, `obj`, `building`, `npc`, `trainer`, `warp`, `border`), aspecto de los personajes, textos de la historia (`STORY`) y personajes elegibles (`PLAYERS`). Leyenda de suelos al inicio del archivo.
- `js/content-3.js` — banco de palabras y generadores de retos de 3.º. **Para otro curso: crear otro archivo de contenidos** con la misma interfaz `CONTENT.challenge(topic, level)`.
- `js/items.js` — catálogo de la Tienda del Saber (`ITEMS.LIST`: pócimas, conjuros, ataques, equipo), atributos (`ITEMS.ATTR`), `stats(S)` (puntos + equipo), compras y `migrate(S)` para poner al día partidas antiguas.
- `js/battle.js` — combate por turnos (mensajes, preguntas, daño, críticos, rachas, recompensas, subir de nivel, modo práctica) y mochila dentro del duelo (B; usar algo no gasta turno).
- `js/shop.js` — panel `#sheet` reutilizable con pestañas y filas: Tienda del Saber (hablando con Don Ernesto, también por encima del mostrador), Mercadillo, Obras, Clases, Armario, Plumo, Mochila y Atributos.
- `js/quests.js` — misiones (`QUESTS.talk/lock/goal/useKey`); el motor le pasa una API (`say`, `fight`, `walkOut`, `refresh`, `showMap`…). Los textos van en `WORLD.STORY` (claves `mq…`).
- `js/engine.js` — motor: compilación y prerrenderizado de mapas, cámara, movimiento por casillas, colisiones, puertas con fundido, NPC que pasean, aprendices con visión, tutorial, bloqueo de salida, encuentros, guardado, menú y controles.

## Atributos y tienda
- Atributos (empiezan en 1): **Sabiduría** +1 daño por punto · **Escudo** −1 daño recibido por punto (mínimo 1) · **Concentración** premia las rachas (desde el 3.er acierto seguido suma su valor al daño) · **Suerte** crítico 4 % + 2 % por punto (+3 de daño) y, desde 2 puntos, 3 % por punto extra de que se tache sola una respuesta incorrecta. Se decidió **no poner temporizador** (Concentración = rachas) para no meter prisa a niños de 8-9 años.
- Cada nivel da 1 **Punto de saber** (Menú → Atributos). El equipo de la tienda suma atributos de forma permanente.
- Pócimas y conjuros se gastan (máx. 5 de cada) y **solo se puede usar 1 pócima o conjuro por duelo**; ataques y equipo se compran una vez y cada ataque se usa una vez por duelo. En el duelo de práctica no hay mochila.

## En qué gastar monedas (para que siempre valgan algo; no hay criaturas que luchen por ti)
- **Mejoras de equipo**: cada pieza sube del nivel 1 al 5 en la Tienda (+1 al atributo por nivel). Precio del nivel n = precio base × 1,6 / 2,6 / 4 / 6 (niveles 2-5).
- **Plumo, el búho compañero**: te lo da Rosa en la biblioteca (tras el tutorial), te sigue por el mapa y crece con galletas (15, +10) y cuentos (45, +35) de la pestaña Búho de la Tienda. Niveles por crecimiento 0/40/110/220/380. Ventajas: nv2 tacha una incorrecta tras el 1.er fallo del duelo · nv3 +4 PS al ganar · nv4 una vez por duelo, mitad de daño · nv5 +1 Sabiduría. Menú → Búho.
- **Obras del pueblo** (alcaldesa Carmen, en la plaza): Fuente de las Palabras 120 (cura gratis) · Mercadillo de Lola 200 · Aula de estudio 300 (desbloquea las clases de Rosa). Se guardan en `S.town`; los objetos del mapa con `need: 'town:…'` (o `need: idObjeto`) solo aparecen si se cumple, y `act` los hace usables con A.
- **Clases particulares** con Rosa (con el Aula): 1 punto de saber; cuestan 150 + 100 por clase ya dada.
- **Mercadillo de Lola**: ropa (se pone en Menú → Armario, cambia el sprite) y cosas para tu cuarto (aparecen en casa). Solo estética: motivación sin tocar la dificultad.

## Equilibrio (diciembre 2026: el profe lo veía demasiado fácil y generoso)
- **Daño del jugador**: 2 + nivel + Sabiduría + (0-1). **Regla: con nivel 1 hacen falta al menos 4 aciertos** para ganar (solo baja de 4 con 3 críticos seguidos, ~0,02 %). Ir subiéndolo poco a poco.
- **Rivales**: práctica 23 PS · Silabón 19 + 4×nivel PS, ataque 2 + nivel · Leo nv1 26/4 · Clara nv2 30/4 · Bruno nv2 36/5 · Elvira nv3 42/5 (PS/ataque). Energía del jugador: 18 + 2×nivel.
- **Recompensas**: aprendices 8 + 6×nivel monedas y 10 + 8×nivel de experiencia · Silabones 2 + 2×nivel monedas y 5 + 4×nivel de experiencia · regalo inicial 10 monedas. En todo el capítulo 1 salen unas 90 monedas de aprendices más 4-6 por Silabón.
- **Precios**: Zumo 20 · Pócima 60 · Pista 35 · Tinta 40 · Golpe Doble 120 · Destello 220 · Gafas/Chaleco 90 · Reloj/Trébol 120 · Capa 240 · Diccionario 260.
- Simulación usada para ajustar (acierto del 80 % / 60 %): se gana el 92-99 % / 48-73 % de los duelos, con 5-6 aciertos normalmente. Al cambiar números, volver a simular.

## Modo profe y ayudas
- **Modo profe**: en el título, mantener pulsado 3 s (o tecla P) y escribir el código `saberia` (`PROFE_CODE` en `engine.js`). Permite empezar desde puntos de control (`CHECKPOINTS`: inicio, tras el tutorial, con el recado, recado descifrado, con el Mapamundi, capítulo casi acabado, misión del móvil, misión del amigo (Tom), misión del Sello (repaso), partida con todo) y en el menú añade +500 monedas y subir de nivel. Guarda en `aventura_save_profe`: nunca toca la partida normal. Al añadir capítulos, añadir sus puntos de control.
- **Consejos de los vecinos**: los NPC que no retan dan, el 40 % de las veces, teoría útil (`WORLD.TIPS`): cuentas con llevadas mientras tienes el recado sin descifrar (`mq == 2`) sílabas en el capítulo 1 y, tras Tom y mientras no acabe la leyenda (`xq >= 2 && sq < 6`), teoría de repaso del 1.er trimestre (`TIPS.repaso`). Al añadir temas, añadir su lista y elegirla en `tip()`.
- **Letra**: Andika (pensada para niños que aprenden a leer) en diálogos y textos; Pixelify Sans solo en títulos.
- El menú se recorre con la cruceta/flechas y A; en táctil se desliza.
- **Progreso de los testers** (Modo profe → Progreso de los testers): solo en el artifact de Claude, que declara la capacidad `db` con las reglas `testers` (lee solo el dueño) y `testers/{self}` (cada uno escribe el suyo, nivel «interact»). El juego sube un resumen (apodo, nivel, misión, duelos, monedas, Plumo, obras, lugar, objetivo) como mucho cada 20 s, y al pulsar «Guardar partida». Quien entra por el enlace público sin invitación (nivel «view») no puede escribir: juega igual, pero no aparece. Para que salga, el profe le invita con permiso para interactuar. En el modo profe no se sube nada. No sirve para alumnos: para ellos, el plan de Cloudflare.

## Códigos de partida y panel del profe (Cloudflare Pages Functions + D1)
- `functions/api/[[route]].js`: API (`/api/ping`, `/api/save` POST, `/api/load?code=`, `/api/teacher` GET/DELETE con cabecera `X-Teacher-Key`). Necesita el binding D1 `DB` y el secreto `TEACHER_KEY`. Crea la tabla `players` sola. Guarda solo apodo, código y la partida (**nada de nombres reales ni correos de menores**; la creación de personaje pide un apodo).
- Código = palabra + 4 cifras (`LUNA-4827`, 40 palabras × 9000). Quien conoce el código puede cargar y sobrescribir esa partida: no es secreto (no hay datos personales) pero tampoco debe publicarse.
- Cliente (`engine.js`, objeto `SYNC`): si `/api/ping` responde, la primera vez que se guarda se crea el código (se avisa con un diálogo y sale en el menú), se sube la partida cada ≥15 s si cambió, al pulsar «Guardar partida» y al ocultar la pestaña. En el título aparece «Tengo un código de partida» (recupera la partida en este dispositivo). Si el profe borra un código, el juego crea otro. En modo profe no se sube nada. Sin API (archivo local, enlace de Claude) no hace nada.
- `profe.html`: panel con clave (guardada solo en `sessionStorage`), alumnos con barra de 6 etapas (tutorial, misión 1, aprendices, misión 2, misión 3, misión 4 con n/5 pistas), buscador, borrar alumno. **Al añadir misiones, ampliar `STEPS`/`done` en `profe.html` y el resumen `sum` en `syncSave`.**
- Probado en local con un servidor de pruebas que imita Pages + D1 (SQLite): crear, cargar en otro «dispositivo», panel, borrar y recrear; y sin base de datos (el juego sigue igual).

## Guardado
- Ahora mismo se guarda solo en el navegador (`localStorage`, clave `aventura_save_v1`) en cada paso; hay botón «Guardar partida» en el menú (tranquiliza a los niños).
- Campos: `name, look, hp, xp, coins, defeated, tut, mq, map, x, y, dir, attr{sab,esc,con,sue}, pts, bag{id:n}, owned[], up{id:nivel}, wear{slot:id}, town[], classes, owl{xp}, pq, pqF, pqRef, xq, rq, rqMet, rqA, msgs[]` (los objetos clave, como `recado` y `mapamundi`, van en `owned`). Si se añaden campos, completarlos en `ITEMS.migrate`.

## Pendiente (en este orden aproximado)
1. ~~Tienda del Saber y atributos~~ (hecho; equilibrado en diciembre de 2026, revisar al añadir capítulos).
2. **Guarida del Trol Trocapalabras** (jefe final del capítulo 1; ahora la tapan unas rocas al norte del bosque).
3. ~~Códigos de partida y panel del profe~~ (hecho, ver «Códigos de partida y panel del profe»; falta que el profe cree la base D1 en Cloudflare, pasos en `README.md`).
4. Siguientes capítulos según avance el curso, y luego otros cursos reutilizando el motor.

## Cómo trabajar
- Al cambiar archivos JS, subir el `?v=` de los `<script>` en `index.html` (evita copias antiguas en caché) y añadir los archivos nuevos a la comprobación de «faltan archivos» del final.
- Publicación: Cloudflare Pages (el profe ya tiene cuenta).
- Antes de dar algo por terminado, probarlo de verdad (por ejemplo con Playwright): recorrido, puertas, diálogos, combates, y capturas en tableta horizontal/vertical y móvil.
- Contenidos de cada tema: contrastar con el currículo (Decreto 61/2022 de la Comunidad de Madrid) y con lo que se da realmente en 3.º.
- Tono: cercano y motivador, sin infantilizar en exceso.
