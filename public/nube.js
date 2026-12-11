/*
 * nube.js — Firebase (Firestore + Auth) para el Torneo Relámpago.
 * Aquí solo está el acceso a la nube; la página (index.html) no sabe nada de Firebase.
 *
 * Direcciones:
 *   /                    → público, SIEMPRE solo lectura. No carga el módulo de login ni muestra pistas de administración.
 *   /admin.html (/admin) → pide usuario y contraseña. Solo el rol "admin" (documento roles/{uid}) puede editar.
 *
 * Colecciones: partidos, equipos, sponsors, config (todas se leen sin sesión y las escribe solo el administrador).
 * La seguridad real está en firestore.rules.
 */
(function () {
  'use strict';
  var VERSION = '10.12.2';
  var DOMINIO = '@relampago.local';
  var cfg = window.FIREBASE_CONFIG;
  var configurada = !!(cfg && cfg.apiKey && cfg.apiKey !== 'REEMPLAZAR');
  var modoAdmin = /^\/admin(\.html)?\/?$/i.test(location.pathname);
  var fb = null;

  function iniciar() {
    if (fb) return fb;
    var base = 'https://www.gstatic.com/firebasejs/' + VERSION + '/';
    var mods = [import(base + 'firebase-app.js'), import(base + 'firebase-firestore.js')];
    if (modoAdmin) mods.push(import(base + 'firebase-auth.js'));   // el público nunca carga el login
    fb = Promise.all(mods).then(function (m) {
      var app = m[0].initializeApp(cfg), F = m[1], db;
      try { db = F.initializeFirestore(app, { localCache: F.persistentLocalCache() }); }
      catch (_) { db = F.getFirestore(app); }
      var o = { F: F, db: db };
      if (modoAdmin) {
        o.A = m[2]; o.auth = o.A.getAuth(app);
        o.lista = new Promise(function (res) { var off = o.A.onAuthStateChanged(o.auth, function (u) { off(); res(u); }); });
      }
      return o;
    });
    return fb;
  }

  /* ---------- sesión (solo /admin.html) ---------- */
  function sesion() {
    if (!modoAdmin) return Promise.resolve({ rol: 'publico', usuario: '' });
    return iniciar().then(function (f) {
      return f.lista.then(function () {
        var u = f.auth.currentUser;
        if (!u) return { rol: 'publico', usuario: '' };
        var base = { rol: 'publico', usuario: (u.email || '').split('@')[0] };
        return f.F.getDoc(f.F.doc(f.db, 'roles', u.uid)).then(function (s) {
          if (s.exists() && s.data().role === 'admin') base.rol = 'admin';
          return base;
        });
      });
    });
  }
  function entrar(usuario, clave) {
    var correo = usuario.indexOf('@') >= 0 ? usuario : usuario + DOMINIO;
    return iniciar().then(function (f) { return f.A.signInWithEmailAndPassword(f.auth, correo.toLowerCase(), clave); });
  }
  function salir() { return iniciar().then(function (f) { return f.A.signOut(f.auth); }); }

  /* ---------- datos ---------- */
  /* Escucha una colección completa y llama cb({id: datos}) cada vez que cambia (también desde el caché del celular). */
  function escuchar(col, cb, err) {
    return iniciar().then(function (f) {
      return f.F.onSnapshot(f.F.collection(f.db, col), function (s) {
        var o = {};
        s.docs.forEach(function (d) { o[d.id] = d.data(); });
        cb(o);
      }, err);
    });
  }
  /* merge=true cambia solo los campos enviados; merge=false reemplaza el documento. */
  function guardar(col, id, datos, merge) {
    return iniciar().then(function (f) { return f.F.setDoc(f.F.doc(f.db, col, id), datos, { merge: !!merge }); });
  }
  function borrar(col, id) {
    return iniciar().then(function (f) { return f.F.deleteDoc(f.F.doc(f.db, col, id)); });
  }

  window.NUBE = {
    configurada: configurada, modoAdmin: modoAdmin,
    sesion: sesion, entrar: entrar, salir: salir,
    escuchar: escuchar, guardar: guardar, borrar: borrar
  };
})();
