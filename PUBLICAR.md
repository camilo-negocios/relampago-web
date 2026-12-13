# Poner el Torneo Relámpago en línea

Resultado:
- **Público:** `https://relampago.totalsportcolombia.com/` → solo lectura, en vivo, sin ningún botón ni pista de administración.
- **Administrador:** `https://relampago.totalsportcolombia.com/admin.html` → pide usuario y contraseña. Es el único que puede editar.

> ¿Hay afán? Con los pasos 1 a 3 la página ya queda en `https://TU-SITIO.netlify.app`. El dominio propio (paso 4) se puede
> agregar después sin perder nada.

## 1. Firebase · https://console.firebase.google.com
1. **Agregar proyecto** → `relampago-2026` → Analytics desactivado.
2. Icono **`</>` (Web)** → apodo `relampago-web` → **Registrar app** (sin Hosting) → copiar el bloque `firebaseConfig`
   y poner sus valores en `public/firebase-config.js` (no son secretos).
3. **Authentication** → Comenzar → activar solo **Correo electrónico/contraseña** (no hace falta el anónimo).
   Luego **Settings → User actions** → **desmarcar "Enable create (sign-up)"**: así nadie puede crearse una cuenta.
4. Pestaña **Users** → Agregar usuario: `administrador@relampago.local` con una contraseña larga que defines tú.
   En la página se escribe solo `administrador`.
5. **Firestore Database** → Crear → modo **producción** → `southamerica-east1` → pestaña **Reglas** →
   pegar todo `firestore.rules` → **Publicar**.
6. En Firestore → **Iniciar colección** `roles` → un documento con **ID = el UID** del usuario (Authentication → Users)
   y un campo de texto `role` con el valor `admin`.
   Sin este documento, ni con la contraseña correcta se puede editar.

## 2. GitHub · https://github.com
1. Repositorio nuevo **privado** `relampago-web`, vacío (sin README).
2. En la carpeta del proyecto: `git init`, `git add .`, `git commit -m "Torneo Relámpago"`, y los comandos
   `git remote add origin …` / `git push -u origin main` que muestra GitHub.

## 3. Netlify · https://app.netlify.com
1. Add new site → Import from GitHub → `relampago-web` → Deploy (no hay que llenar nada: `netlify.toml` ya lo dice).
2. Project configuration → General → **Visitor access → Public**.
3. Firebase → Authentication → Settings → **Authorized domains** → agregar `TU-SITIO.netlify.app`.

## 4. Dominio propio
1. Netlify → Domain management → Add a domain → `relampago.totalsportcolombia.com`.
2. GoDaddy (DNS de totalsportcolombia.com) → **agregar** un CNAME: nombre `relampago`, valor `TU-SITIO.netlify.app`. No tocar los demás registros.
3. Esperar a que Netlify lo marque correcto; el HTTPS sale solo (si no: HTTPS → Provision certificate).
4. Firebase → Authentication → Settings → **Authorized domains** → agregar `relampago.totalsportcolombia.com`.

## 5. Prueba final
- Celular sin sesión en `/`: se ven tablas y partidos; no hay botones de edición ni se menciona la palabra "admin".
- Ese mismo celular en `/admin.html` sin sesión: solo se ve el formulario de ingreso, ningún dato editable.
- `administrador`: cargar un resultado de prueba, verlo aparecer en el otro celular sin recargar y devolverlo
  (marcar el partido otra vez como "Programado" con 0 - 0).
- Probar con un usuario que no tenga documento en `roles`: debe decir "no tiene permiso".

## Qué puede hacer cada uno
| | Público | Administrador |
|---|---|---|
| Tablas, partidos, fase final, goleadores, valla, nóminas, estadísticas, novedades, reglamento | Ver | Ver y editar |
| Resultados, goles, tarjetas, penales, MVP, fecha y hora, transmisión | No | Sí |
| Nombre de cada equipo, nóminas, patrocinadores (y el enlace de su red social, sin volver a subir el logo), novedades, enlace general, secciones visibles | No | Sí |

## A tener en cuenta
- **Los resultados no requieren publicar en Netlify:** se guardan en Firebase y aparecen al instante. Solo los cambios de
  diseño o de código gastan un despliegue.
- **Cuota gratis de Firebase:** 50.000 lecturas al día. Cada visitante nuevo gasta unas 30 a 45; con más de mil personas
  distintas en un día conviene pasar a plan **Blaze** con una alerta de presupuesto.
- **Sin señal:** si al administrador se le cae el internet, el cambio queda guardado en su celular y se publica al volver la
  conexión; que no cierre la página hasta que diga "Guardado".
- **Un solo administrador a la vez** es lo más seguro. Si dos personas editan el mismo partido, gana el último que guarda.
- Los logos de patrocinadores se reducen solos a máx. 480 px y se guardan en la base (no hay almacenamiento de archivos).
