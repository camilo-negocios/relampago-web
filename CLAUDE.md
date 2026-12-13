# CLAUDE.md · Torneo Relámpago #12 · Puerto Boyacá

Texto visible y respuestas en español de Colombia. Publicación: `PUBLICAR.md`. Reglas del torneo: `../entrega/BRIEF.md`.

## Arquitectura (sin build)
- `public/index.html` = toda la página (fuente de verdad del diseño y de la lógica: `table()`, `sides()`, `thirds()`,
  `result()`, `strips()`, `editMatch()`). `public/nube.js` = único acceso a Firebase. `public/firebase-config.js` = claves web.
- `../entrega/referencia/index.html` es el prototipo original hecho como artefacto de Claude: solo referencia.
- `/` es público y **siempre solo lectura**: no carga el módulo de login, `canEdit` y `admin` quedan en `false`, sin botones ni pistas.
- `/admin.html` (`/admin`) pide usuario y contraseña. Es administrador quien tenga `roles/{uid}.role == "admin"`.
  No hay otros roles, ni PIN, ni votación.
- Datos (Firestore, una colección por tipo): `partidos/{p0..p17,c1..c4,s1,s2,f}`, `equipos/{A0..C3}` (`nombre`, `jugadores`, `sorteo`; el nombre solo cambia lo que se ve: `G0` = origen, `G` = vigente, se pinta siempre con `esc()`), `sponsors/{id}` (`nombre`, `url` = red social o sitio, `img`; se edita con merge sin volver a subir el logo; `net()` deduce la red del enlace),
  `config/general` (`tx`, `novedades`, `ocultas`). Lo calculado (tablas, cruces, goleadores…) no se guarda.
- Goles y tarjetas se guardan como objetos `{0,1,2}` porque Firestore no admite arreglos anidados (`pack()`).
- Logos de patrocinadores: se reducen en el navegador (`logo()`) y se guardan como data-URL en `sponsors/{id}.img` (< 250 KB).
- **La seguridad real es `firestore.rules`**; si cambian hay que publicarlas a mano en la consola de Firebase.
  La página nunca decide quién escribe.
- Mantener: `esc()` en todo texto escrito por personas, solo enlaces `https://`, validar imágenes.

## Probar
`node servir.mjs` → http://localhost:8000 y `/admin.html`. Mientras `public/firebase-config.js` diga `REEMPLAZAR`,
la página pública muestra el calendario sin resultados y `/admin.html` avisa que falta conectar Firebase.

## Cuidado
Cada deploy de Netlify gasta créditos: agrupar cambios. No tocar registros DNS existentes.

- **No se juega tercer puesto** (decisión del organizador, 13 de diciembre; el BRIEF original sí lo traía). La regla de
  Firestore todavía acepta el id `t`, sin uso.

## Estado (11 de diciembre de 2026)
- En línea: https://relampago.totalsportcolombia.com (`/admin.html`). Netlify `relampago-2026` (equipo Total Sport Colombia,
  despliegue automático desde GitHub `camilo-negocios/relampago-web`, privado, llave `~/.ssh/relampago_deploy`).
- Firebase `relampago-2026-4804b`: reglas publicadas, usuario `administrador` (`administrador@relampago.local`) con su
  documento en `roles`. Los datos viven en Firestore; no hay copia local.
- GoDaddy: solo se agregó el CNAME `relampago` → `relampago-2026.netlify.app`.
- Verificado desde fuera: lectura pública 200, escritura sin sesión 403, `/admin.html` con `noindex` y sin caché.
- Pendientes con el organizador: número del torneo (#12 vs #2), puntuación 3-1-0, penales en eliminación, nóminas,
  patrocinadores, enlaces de transmisión, fecha y hora de la fase final, quién administra la página.
- Primer partido: 11 de diciembre, 8:00 p. m. Último de grupos: 12 de diciembre, 9:00 p. m.
- Falta (del prototipo): exportar tablas como imagen y comparador de equipos.
