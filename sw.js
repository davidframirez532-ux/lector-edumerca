// Service worker: permite instalar la app y abrirla aunque no haya internet.
// Los precios NO se guardan aquí (los maneja la página con su copia local).
const CACHE = "lector-edumerca-v120";
const RESPUESTAS = "lector-respuestas";   // respuestas del servidor guardadas un día (ver fetchConRespaldo en index.html)
const ARCHIVOS = ["./", "./index.html", "./manifest.webmanifest", "./icono-192.png", "./icono-512.png", "./icono-nequi.png", "./icono-daviplata.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== RESPUESTAS).map(k => caches.delete(k)))));
  self.clients.claim();
});
/* Envíos y consultas al servidor que no se cortan al salir de la app: la página los manda con ?rid=…; aquí se hace el envío
   de verdad (sin el rid) y la respuesta se guarda. Si la página se congeló o se cerró a mitad, al volver la pide a
   ./__respuesta?rid=… (si aún viene en camino, espera a que llegue). */
const enCamino = new Map();
function guardarRespuesta(rid, res){
  return caches.open(RESPUESTAS).then(c => c.put(new Request(self.registration.scope + "__respuesta/" + rid),
    new Response(res.texto, {headers: {"Content-Type": "text/plain;charset=utf-8", "X-Hora": String(Date.now())}})));
}
function limpiarRespuestas(){
  return caches.open(RESPUESTAS).then(c => c.keys().then(ks => Promise.all(ks.map(k => c.match(k).then(r => {
    if(!r || Date.now() - Number(r.headers.get("X-Hora") || 0) > 86400000) return c.delete(k);
  })))));
}
function enviarConRespaldo(e, url){
  const rid = url.searchParams.get("rid");
  url.searchParams.delete("rid");
  const post = e.request.method === "POST";
  const p = (post ? e.request.text() : Promise.resolve(null))
    .then(cuerpo => fetch(url.href, post ? {method: "POST", body: cuerpo, credentials: "omit", redirect: "follow",
      headers: {"Content-Type": e.request.headers.get("Content-Type") || "text/plain;charset=utf-8"}}
      : {credentials: "omit", redirect: "follow", cache: "no-store"}))
    .then(r => r.text().then(texto => ({status: r.status, texto})))
    .then(res => guardarRespuesta(rid, res).catch(() => {}).then(() => res));
  enCamino.set(rid, p);
  const fin = p.catch(() => {}).then(() => { enCamino.delete(rid); return limpiarRespuestas(); }).catch(() => {});
  e.waitUntil(fin);
  e.respondWith(p.then(res => new Response(res.texto, {status: res.status, headers: {"Content-Type": "text/plain;charset=utf-8"}})));
}
function entregarRespuesta(rid){
  const nada = () => new Response("", {status: 404});
  return Promise.resolve(enCamino.get(rid)).then(() => caches.open(RESPUESTAS))
    .then(c => c.match(self.registration.scope + "__respuesta/" + rid))
    .then(r => r ? r.text().then(t => new Response(t, {headers: {"Content-Type": "text/plain;charset=utf-8", "X-Respaldo": "1"}})) : nada())
    .catch(nada);
}

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if ((e.request.method === "POST" || e.request.method === "GET") && url.hostname === "script.google.com" && url.searchParams.has("rid")) return enviarConRespaldo(e, url);
  if (url.origin === location.origin && url.pathname.endsWith("/__respuesta")){
    const rid = url.searchParams.get("rid");
    if (url.searchParams.has("borrar"))   // la página ya la recibió: no hace falta guardarla
      return e.respondWith(Promise.resolve(enCamino.get(rid)).catch(() => {}).then(() => caches.open(RESPUESTAS))
        .then(c => c.delete(self.registration.scope + "__respuesta/" + rid)).catch(() => {}).then(() => new Response("", {status: 204})));
    return e.respondWith(entregarRespuesta(rid));
  }
  if (e.request.method !== "GET" || url.origin !== location.origin) return; // Apps Script, fuentes, librería: directo a internet
  // Primero internet (así siempre tomas la versión nueva del HTML); si no hay, la copia guardada
  // compras.js?t=… y pos.js?t=… se guardan sin el ?t= (una sola copia de cada uno, que sirve sin internet)
  const clave = url.search && /\.js$/.test(url.pathname) ? url.origin + url.pathname : e.request;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(clave, copia)); }
      return r;
    }).catch(() => caches.match(clave))
  );
});

// Tocar el aviso de una transferencia: trae la app al frente y abre Transferencias.
// Botón "Cerrar" de la ventanita de Windows: solo la cierra; tocarla abre la pantalla de alerta.
self.addEventListener("notificationclick", e => {
  e.notification.close();
  if (e.action === "cerrar") return;
  const msg = e.action === "ver" || e.notification.tag === "tr-alerta" ? "abrirAlerta" : "abrirTransf";
  e.waitUntil(self.clients.matchAll({type: "window", includeUncontrolled: true}).then(cs => {
    if (cs.length) { cs[0].postMessage(msg); return cs[0].focus(); }
    return self.clients.openWindow("./");
  }));
});
