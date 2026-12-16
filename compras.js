/* compras.js — Facturas por aprobar y Documento soporte (15_compras.gs)
   Se carga después del script principal de index.html y usa sus funciones:
   $, ir, irMenu, postAdmin, elegir, pedirForm, esc, plata, num, fechaTxt, normal, productos. */
(function(){
"use strict";
const COMPRAS_VERSION = "compras v82";
const SERVIDOR_MINIMO = 56;   /* versión de 15_compras.gs que necesita esta app */
/* 🎨 Color de la campana de avisos de transferencias (arriba a la derecha). Cámbialo por el que quieras:
   "#8fc9ff" azul claro (el de la app) · "#3b82f6" azul · "#ffffff" blanco · "#ffd23f" amarillo · "#4fd6a8" verde */
const COLOR_CAMPANA = "#8fc9ff";

/* ---------- Pantallas ---------- */
const html = `
<section class="pantalla" id="cpMenuProv">
  <div class="cabeza"><h2>Proveedores</h2><button class="sec" id="btnCpMenuProvVolver">Volver</button></div>
  <div class="menu" id="cpMenuProvBotones"></div>
</section>
<section class="pantalla" id="cpMenuFact">
  <div class="cabeza"><h2>Facturas</h2><button class="sec" id="btnCpMenuFactVolver">Volver</button></div>
  <div class="menu">
    <button class="ghost" id="btnCpTodas">Ver todas las facturas</button>
    <button class="ppal" id="btnCpPorAprobar">Facturas por aprobar</button>
    <button class="ghost" id="btnCpNotas">Notas crédito</button>
    <button class="ghost" id="btnCpDs">Documento soporte (foto)</button>
    <button class="ghost" id="btnCpAjustes">⚖ Pendientes por ajuste de impuestos</button>
  </div>
</section>
<section class="pantalla" id="cpNotas">
  <div class="cabeza"><h2 style="font-size:1.4rem">Notas crédito</h2>
    <button class="sec" id="btnCpNotasActualizar" aria-label="Actualizar" style="font-size:1.3rem;padding:8px 14px">↻</button>
    <button class="sec" id="btnCpNotasVolver">Volver</button></div>
  <p id="cpNotasEstado" style="margin:0;font-size:.85rem;opacity:.85;text-align:center;min-height:1.2em"></p>
  <input class="buscador" id="cpNotasBuscar" type="search" placeholder="Buscar proveedor, número o NIT" autocomplete="off" enterkeyhint="search">
  <div class="items" id="cpNotasItems"></div>
</section>
<section class="pantalla" id="cpAjustes">
  <div class="cabeza"><h2 style="font-size:1.35rem">Ajuste de impuestos</h2>
    <button class="sec" id="btnCpAjActualizar" aria-label="Actualizar" style="font-size:1.3rem;padding:8px 14px">↻</button>
    <button class="sec" id="btnCpAjVolver">Volver</button></div>
  <p id="cpAjEstado" style="margin:0;font-size:.85rem;opacity:.85;text-align:center;min-height:1.2em"></p>
  <div class="items" id="cpAjItems"></div>
</section>
<section class="pantalla" id="cpAjDet">
  <div class="cabeza"><h2 id="cpAjDetTitulo" style="font-size:1.35rem">Paso a paso</h2><button class="sec" id="btnCpAjDetVolver">Volver</button></div>
  <p id="cpAjDetEstado" style="margin:0;font-size:.9rem;text-align:center;min-height:1.2em;font-weight:600"></p>
  <div class="panel" id="cpAjDetPanel"></div>
  <div class="acciones"><button class="ppal" id="btnCpAjRevisar" style="flex:1">Ya lo hice, revisar en Siigo</button></div>
</section>
<section class="pantalla" id="cpCola">
  <div class="cabeza"><h2>Por aprobar</h2>
    <button class="sec" id="btnCpActualizar" aria-label="Actualizar" style="font-size:1.3rem;padding:8px 14px">↻</button>
    <button class="sec" id="btnCpVolver">Volver</button></div>
  <p id="cpEstado" style="margin:0;font-size:.85rem;opacity:.85;text-align:center;min-height:1.2em"></p>
  <div class="resumen" id="cpResumen"></div>
  <input class="buscador" id="cpBuscarCola" type="search" placeholder="Buscar proveedor, número o NIT" autocomplete="off" enterkeyhint="search">
  <div class="chips" id="cpChips"></div>
  <div id="cpColaFiltros" class="cp-filtros"></div>
  <div class="items" id="cpItems"></div>
</section>
<section class="pantalla" id="cpTodas">
  <div class="cabeza"><h2>Todas las facturas</h2>
    <button class="sec" id="btnCpTodasActualizar" aria-label="Actualizar" style="font-size:1.3rem;padding:8px 14px">↻</button>
    <button class="sec" id="btnCpTodasVolver">Volver</button></div>
  <div class="chips" id="cpTodasChips"></div>
  <input class="buscador" id="cpTodasBuscar" type="search" placeholder="Buscar proveedor, número o NIT" autocomplete="off" enterkeyhint="search">
  <div id="cpTodasFiltros" class="cp-filtros"></div>
  <p id="cpTodasEstado" style="margin:0;font-size:.85rem;opacity:.85;text-align:center;min-height:1.2em"></p>
  <div class="items" id="cpTodasItems"></div>
</section>
<section class="pantalla" id="cpBuscar">
  <div class="cabeza"><h2 id="cpBuscarTitulo" style="font-size:1.4rem">Elegir producto</h2><button class="sec" id="btnCpBuscarVolver">Volver</button></div>
  <div style="display:flex;gap:8px;flex:none">
    <input class="buscador" id="cpBuscarCampo" type="search" placeholder="Escribe nombre o código, o escanea" autocomplete="off" enterkeyhint="search" style="flex:1;min-width:0">
    <button class="sec" id="btnCpBuscarCamara" aria-label="Escanear" style="flex:none;font-size:1.4rem;padding:0 16px">📷</button>
  </div>
  <p id="cpBuscarNota" style="margin:0;font-size:.85rem;opacity:.85;min-height:1.1em"></p>
  <div class="items" id="cpBuscarItems"></div>
</section>
<section class="pantalla" id="cpDet">
  <div class="cabeza"><h2 id="cpDetTitulo" style="font-size:1.45rem">Factura</h2><button class="sec" id="btnCpDetVolver">Volver</button></div>
  <p id="cpDetEstado" style="margin:0;font-size:.9rem;text-align:center;min-height:1.2em;font-weight:600"></p>
  <div class="panel" id="cpDetPanel"></div>
  <div class="acciones">
    <button class="sec" id="btnCpIgnorar">Gasto / Ignorar</button>
    <button class="ppal" id="btnCpAprobar" style="flex:2">Aprobar y subir a Siigo</button>
  </div>
</section>
<section class="pantalla" id="cpDs">
  <div class="cabeza"><h2>Documento soporte</h2><button class="sec" id="btnDsVolver">Volver</button></div>
  <p id="dsEstado" style="margin:0;font-size:.9rem;text-align:center;min-height:1.2em;font-weight:600"></p>
  <div class="panel" id="dsPanel"></div>
  <div class="acciones" id="dsAcciones" hidden>
    <button class="sec" id="btnDsOtra">Otra foto</button>
    <button class="ppal" id="btnDsCrear" style="flex:2">Crear en Siigo</button>
  </div>
</section>
<section class="pantalla" id="cpImg">
  <div class="cabeza"><h2 style="font-size:1.35rem">Cómo debe quedar en Siigo</h2><button class="sec" id="btnCpImgVolver">Volver</button></div>
  <p id="cpImgEstado" style="margin:0;font-size:.85rem;text-align:center;min-height:1.2em"></p>
  <div class="panel" id="cpImgPanel" style="padding:0"><img id="cpImgVista" alt="Factura como debe quedar en Siigo" style="width:100%;display:block;border-radius:8px"></div>
  <div class="acciones">
    <button class="sec" id="btnCpImgDrive">Abrir en Drive</button>
    <button class="sec" id="btnCpImgTexto">Compartir texto</button>
    <button class="ppal" id="btnCpImgCompartir" style="flex:2">Compartir imagen</button>
  </div>
</section>
<section class="pantalla" id="cpPrecios">
  <div class="cabeza"><h2 style="font-size:1.35rem">Ajuste de precios</h2>
    <button class="sec" id="btnCpPrActualizar" aria-label="Actualizar" style="font-size:1.3rem;padding:8px 14px">↻</button>
    <button class="sec" id="btnCpPrVolver">Volver</button></div>
  <div class="np-margenes" id="cpPrMargenes"></div>
  <p id="cpPrFiltroTxt" style="margin:0;font-size:.9rem;font-weight:600;color:var(--amarillo);text-align:center;min-height:1.2em"></p>
  <p id="cpPrEstado" style="margin:0;font-size:.85rem;opacity:.85;text-align:center;min-height:1.2em"></p>
  <input class="buscador" id="cpPrBuscar" type="search" placeholder="Buscar producto, código o proveedor" autocomplete="off" enterkeyhint="search">
  <div class="items" id="cpPrItems"></div>
  <div class="acciones"><button class="sec" id="btnCpPrCompartir" style="flex:1">Compartir lista</button></div>
</section>
<section class="pantalla" id="cpNuevo">
  <div class="cabeza"><h2 style="font-size:1.35rem">Producto nuevo</h2><button class="sec" id="btnCpNuevoVolver">Volver</button></div>
  <p id="cpNuevoEstado" style="margin:0;font-size:.9rem;text-align:center;min-height:1.2em;font-weight:600"></p>
  <div class="panel" id="cpNuevoPanel"></div>
  <div class="acciones"><button class="ppal" id="btnCpNuevoCrear" style="flex:1">Crear en Siigo</button></div>
</section>
<input type="file" id="dsArchivo" accept="image/*,application/pdf" hidden>
<style>
  .cp-filtros{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;flex:none}
  .cp-filtros .sel-hora{padding:8px;font-size:.9rem}
  .cp-filtros .ancho{grid-column:1 / -1}
  .cp-paso{border-left:3px solid var(--amarillo);padding:4px 0 4px 10px;margin:10px 0}
  .cp-paso b.n{color:var(--amarillo);margin-right:4px}
  .cp-lin{border-bottom:1px solid rgba(251,250,245,.14);padding:8px 0;font-size:.92rem;line-height:1.45}
  .np-campo{display:block;margin:12px 0 4px;font-size:.88rem;opacity:.9}
  .np-fila{display:flex;gap:8px}
  .np-fila .buscador{flex:1;min-width:0}
  #cpNuevoPanel .buscador,#cpNuevoPanel select{width:100%;box-sizing:border-box}
  .np-ayuda{margin:4px 0 0;font-size:.8rem;opacity:.8;line-height:1.35}
  .np-margenes{display:flex;gap:6px;flex-wrap:wrap;align-items:center;flex:none}
  .np-margenes .chip{text-transform:none;padding:8px 14px;font-size:1rem}
  .np-margenes input{width:84px;flex:none;padding:8px;font-size:1rem;text-align:center}
  .pr-fila{border-bottom:1px solid rgba(251,250,245,.14);padding:10px 2px;font-size:.92rem;line-height:1.45}
  .pr-fila .pr-nom{font-weight:600}
  .pr-fila .pr-precios{font-size:1.05rem;margin:2px 0}
  .pr-fila .pr-sub{font-size:.82rem;opacity:.85}
  .pr-acciones{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
  .pr-costos{border-collapse:collapse;margin:4px 0 2px;font-size:.88rem;min-width:62%}
  .pr-costos td{padding:1px 0}
  .pr-costos td:last-child{text-align:right;padding-left:14px;font-variant-numeric:tabular-nums}
  .pr-costos .pr-total td{border-top:1px solid rgba(251,250,245,.35);font-weight:600;padding-top:2px}
  .pr-acciones .chip{text-transform:none;padding:6px 12px}
  .cp-mes{display:flex;justify-content:space-between;gap:8px;padding:10px 2px 4px;font-weight:600;font-size:.95rem;
    color:var(--amarillo);border-bottom:1px solid rgba(251,250,245,.25)}
</style>`;
document.getElementById("entrada").insertAdjacentHTML("beforebegin", html);
["cpDet", "cpDs", "cpCola", "cpTodas", "cpBuscar", "cpNotas", "cpNuevo", "cpPrecios"].forEach(id => { if(!ESCRIBIBLES.includes(id)) ESCRIBIBLES.push(id); });

/* Pantalla siempre encendida mientras hay un proceso con el servidor (subir a Siigo, crear productos, leer PDF…):
   si el celular apaga la pantalla a mitad de un proceso, Android congela la página y el proceso falla.
   Usa el Wake Lock del navegador: se pide al empezar cualquier llamada (fetch) y se suelta 15 s después de la última.
   Si la app pasa a segundo plano, el navegador lo suelta; al volver se pide otra vez si sigue algo corriendo. */
(function(){
  if(window.__pantallaEncendida) return;
  window.__pantallaEncendida = true;
  let activos = 0, lock = null, pidiendo = false, tSoltar = null;
  async function pedir(){
    if(lock || pidiendo || !("wakeLock" in navigator) || document.visibilityState !== "visible") return;
    pidiendo = true;
    try{
      lock = await navigator.wakeLock.request("screen");
      lock.addEventListener("release", () => { lock = null; });
      if(!activos) soltarLuego();
    }catch(e){ lock = null; }
    finally{ pidiendo = false; }
  }
  function soltar(){ if(lock && !activos){ const l = lock; lock = null; l.release().catch(() => {}); } }
  function soltarLuego(){ clearTimeout(tSoltar); tSoltar = setTimeout(soltar, 15000); }
  window.pantallaOcupada = {
    inicio(){ activos++; clearTimeout(tSoltar); pedir(); },
    fin(){ activos = Math.max(0, activos - 1); if(!activos) soltarLuego(); }
  };
  const fetchOriginal = window.fetch.bind(window);
  window.fetch = function(){
    if(window.__fetchSinPantalla > 0){ window.__fetchSinPantalla--; return fetchOriginal.apply(window, arguments); }   // consulta de avisos
    window.pantallaOcupada.inicio();
    let p;
    try{ p = fetchOriginal.apply(window, arguments); }
    catch(e){ window.pantallaOcupada.fin(); throw e; }
    return p.finally(() => window.pantallaOcupada.fin());
  };
  document.addEventListener("visibilitychange", () => { if(document.visibilityState === "visible" && activos) pedir(); });
})();

/* 🏠 en las pantallas nuevas */
["cpMenuProv", "cpMenuFact", "cpCola", "cpDet", "cpDs", "cpTodas", "cpBuscar", "cpAjustes", "cpAjDet", "cpImg", "cpNotas", "cpNuevo", "cpPrecios"].forEach(id => {
  const cab = $(id).querySelector(".cabeza");
  const b = document.createElement("button");
  b.className = "sec casita"; b.textContent = "🏠"; b.setAttribute("aria-label", "Menú principal");
  b.addEventListener("click", () => { if(esAdmin()) irMenu("principal"); else inicio(); });
  cab.insertBefore(b, [...cab.querySelectorAll("button")].pop());
});

/* Compras → Proveedores (ver todos, pedidos, abastos) y Facturas (ver todas, por aprobar, documento soporte) */
const menu = document.querySelector("#compras .menu");
const subProv = $("cpMenuProvBotones");
[["btnProveedores", "Ver todos los proveedores", "ghost"], ["btnPedidos", "Pedidos sugeridos", "ppal"], ["btnAbastosPlaza", "Lista de abastos", "ghost"]]
  .forEach(([id, txt, cls]) => { const b = $(id); b.textContent = txt; b.className = cls; subProv.appendChild(b); });
menu.innerHTML = `<button class="ghost" id="btnCpMenuProv">Proveedores</button><button class="ppal" id="btnCpMenuFact">Facturas</button>` +
  `<button class="ghost" id="btnCpMenuPrecios">Ajuste de precios</button>`;
$("btnCpMenuProv").addEventListener("click", () => irMenu("cpMenuProv"));
$("btnCpMenuFact").addEventListener("click", () => irMenu("cpMenuFact"));
$("btnCpMenuPrecios").addEventListener("click", () => abrirPrecios());
$("btnCpMenuProvVolver").addEventListener("click", () => irMenu("compras"));
$("btnCpMenuFactVolver").addEventListener("click", () => irMenu("compras"));
/* Los "Volver" de proveedores, pedidos y abastos ahora regresan al submenú */
["btnVolverProvs", "btnVolverPedidos", "btnVolverAbastos"].forEach(id => {
  const viejo = $(id), nuevo = viejo.cloneNode(true);
  viejo.replaceWith(nuevo);
  nuevo.addEventListener("click", () => irMenu("cpMenuProv"));
});

const abrir = id => { clearTimeout(tLista); ir(id); };
/* Sin teclado al abrir la app: el campo oculto del lector ya no se enfoca. El lector de código de barras
   (Bluetooth/USB) se escucha desde todo el documento: escribe muy rápido y termina en Enter. */
(function(){
  window.enfocarLector = function(){ if(document.activeElement === entrada) entrada.blur(); };
  entrada.setAttribute("readonly", "readonly");
  entrada.blur();
  let buffer = "", ultimo = 0;
  const editable = el => el && el !== entrada && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);
  document.addEventListener("keydown", e => {
    if(editable(e.target) || editable(document.activeElement)) return;      // escribiendo en un campo: no es el lector
    const ahora = Date.now();
    if(ahora - ultimo > 80) buffer = "";                                     // el lector escribe muy rápido; una persona no
    ultimo = ahora;
    if(e.key === "Enter"){
      const codigo = buffer.trim(); buffer = "";
      if(codigo.length < 3) return;
      e.preventDefault();
      entrada.value = codigo;
      entrada.dispatchEvent(new KeyboardEvent("keydown", {key: "Enter", bubbles: false}));   // lo procesa la app como siempre
      return;
    }
    if(e.key && e.key.length === 1) buffer += e.key;
  }, true);
})();

/* Sin zoom en la app: ni con dos dedos ni con doble toque */
(function(){
  const vp = document.querySelector('meta[name="viewport"]');
  // interactive-widget: al abrir el teclado, la página se achica (Chrome Android) en vez de quedar debajo del teclado
  if(vp) vp.setAttribute("content", "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover, interactive-widget=resizes-content");
  const st = document.createElement("style");
  st.textContent = "*{touch-action:pan-x pan-y}html,body{-webkit-text-size-adjust:100%}";
  document.head.appendChild(st);
  ["gesturestart", "gesturechange", "gestureend"].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), {passive:false}));
})();
/* Ventanas donde se escribe (formularios, PIN): siempre visibles junto con el teclado.
   Se ajustan al espacio que deja el teclado (visualViewport) y el campo activo se centra en ese espacio. */
(function(){
  const st = document.createElement("style");
  st.textContent = `.hoja-caja{max-height:100%;overflow-y:auto;-webkit-overflow-scrolling:touch}
    .hoja.con-teclado{align-items:flex-end !important}
    /* Hoja de opciones (avisos, elegir…): el título y Cancelar quedan fijos y la lista se desplaza */
    #hoja .hoja-caja{max-height:88vh;overflow:hidden;display:flex;flex-direction:column}
    #hojaOpciones{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;
      touch-action:pan-y;padding-bottom:4px}
    #hojaCancelar{flex:none}`;
  document.head.appendChild(st);
  const VENTANAS = ["formVentana", "pinVentana", "hoja"];
  const vv = window.visualViewport;
  function ajustar(){
    const alto = vv ? vv.height : window.innerHeight, arriba = vv ? vv.offsetTop : 0;
    const teclado = window.innerHeight - alto > 120;           // el teclado ocupa al menos 120 px
    VENTANAS.forEach(id => {
      const v = document.getElementById(id); if(!v) return;
      if(v.hidden || !teclado){ v.style.top = ""; v.style.height = ""; v.style.bottom = ""; v.classList.remove("con-teclado"); return; }
      v.style.top = arriba + "px"; v.style.height = alto + "px"; v.style.bottom = "auto";
      v.classList.add("con-teclado");
    });
    const ae = document.activeElement;
    if(teclado && ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName)){
      try{ ae.scrollIntoView({block: "center", behavior: "smooth"}); }catch(e){ ae.scrollIntoView(); }
    }
  }
  if(vv){ vv.addEventListener("resize", ajustar); vv.addEventListener("scroll", ajustar); }
  window.addEventListener("resize", ajustar);
  // al tocar un campo, se espera a que suba el teclado y se acomoda
  document.addEventListener("focusin", e => {
    if(/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) setTimeout(ajustar, 350);
  });
  // al abrir o cerrar una ventana, se acomoda
  const obs = new MutationObserver(() => setTimeout(ajustar, 50));
  VENTANAS.forEach(id => { const v = document.getElementById(id); if(v) obs.observe(v, {attributes: true, attributeFilter: ["hidden"]}); });
})();

/* Versión visible en Ajustes (5 toques en el logo), para saber si el celular tiene el compras.js nuevo */
window.COMPRAS_VERSION = COMPRAS_VERSION;
pintarVersion(); // incluye COMPRAS_VERSION (si se sumara aquí, se borraría al bajar los precios)
/* ✅ cuadra · ⚠ aviso (diferencia de total o IVA mayor a la tolerancia: deja subir) · ❌ bloquea */
const chk = c => `<div class="fila-dato"><span${c.aviso ? ' style="color:#ffd23f"' : ""}>${c.ok ? "✅" : c.aviso ? "⚠️" : "❌"} ${esc(c.texto)}</span></div>`;

/* ══════════════ SEGUNDO PLANO (avisos abajo, en la pastilla ⏳) ══════════════
   Asociar, repartir y leer el PDF se guardan en una fila que corre en segundo plano (uno tras otro, porque el servidor
   procesa de a uno). La línea cambia al instante en pantalla ("⏳ guardando…") y abajo aparece una pastilla:
   ⏳ mientras guarda · ✓ un momento cuando termina · ❌ si algo falló (se queda hasta que la toques).
   La fila se guarda en el celular: si cierras la app, se reanuda al abrirla. */
const BG_KEY = "cp_bg_cola", NOTI_KEY = "cp_notis";
let bgCola = leerJSON(BG_KEY, []), notis = leerJSON(NOTI_KEY, []), bgCorriendo = false, tBgReintento = null, bienHasta = 0;
const guardarBg = () => { try{ localStorage.setItem(BG_KEY, JSON.stringify(bgCola)); }catch(e){} };
const guardarNotis = () => { try{ localStorage.setItem(NOTI_KEY, JSON.stringify(notis.slice(0, 40))); }catch(e){} };
const bgPendientesDe = id => bgCola.filter(o => o.factId === id).length;
(function(){
  const st = document.createElement("style");
  st.textContent = `.estado{right:66px !important}
    .campana{position:fixed;top:calc(env(safe-area-inset-top,0px) + 6px);right:12px;z-index:6;background:transparent;border:0;
      color:${COLOR_CAMPANA};line-height:0;padding:6px 8px;cursor:pointer}
    .campana svg{width:26px;height:26px;display:block}
    .campana .cn{position:absolute;top:0;right:0;min-width:18px;height:18px;border-radius:9px;background:var(--rojo);color:#fff;
      font:600 .7rem/18px "Barlow",sans-serif;text-align:center;padding:0 4px}
    .campana.nueva{animation:campanita 1.2s ease-in-out 3}
    @keyframes campanita{0%,100%{transform:rotate(0)}20%{transform:rotate(14deg)}40%{transform:rotate(-12deg)}60%{transform:rotate(6deg)}}
    .procesos{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 14px);z-index:7;
      border:0;border-radius:999px;padding:9px 16px;font:600 .9rem "Barlow",sans-serif;color:#fff;background:var(--azul);
      box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer;max-width:calc(100% - 32px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .procesos.mal{background:var(--rojo)} .procesos.bien{background:#1f9d6f}`;
  document.head.appendChild(st);
  const b = document.createElement("button");
  b.className = "campana"; b.id = "campana"; b.setAttribute("aria-label", "Avisos de transferencias");
  b.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a1.5 1.5 0 0 0-1.5 1.5v.7A6.5 6.5 0 0 0 5.5 10.5v4.2L3.8 17a1 1 0 0 0 .8 1.6h14.8a1 1 0 0 0 .8-1.6l-1.7-2.3v-4.2a6.5 6.5 0 0 0-5-6.3v-.7A1.5 1.5 0 0 0 12 2zm-2.6 18a2.7 2.7 0 0 0 5.2 0z"/></svg><span class="cn" hidden></span>`;
  document.body.appendChild(b);
  b.addEventListener("click", abrirAvisos);
  const p = document.createElement("button");
  p.className = "procesos"; p.id = "procesos"; p.hidden = true;
  document.body.appendChild(p);
  p.addEventListener("click", abrirProcesos);
})();
function pintarProcesos(){
  const b = $("procesos"); if(!b) return;
  const enCurso = bgCola.length, sinLeer = notis.filter(x => !x.leida), malos = sinLeer.filter(x => !x.ok).length;
  let txt = "", cls = "";
  if(enCurso) txt = `⏳ Guardando ${enCurso} cambio${enCurso > 1 ? "s" : ""}…` + (bgCorriendo ? "" : " (esperando conexión)");
  else if(malos){ txt = `❌ ${malos} no se guard${malos > 1 ? "aron" : "ó"} · toca para ver`; cls = "mal"; }
  else if(sinLeer.length){ txt = "✅ Listo · toca para ver el resultado"; cls = "bien"; }
  else if(Date.now() < bienHasta){ txt = "✓ Cambios guardados"; cls = "bien"; }
  b.className = "procesos " + cls; b.textContent = txt;
  b.hidden = !txt || !esAdmin();
}
function buscarFact(id){ return cola ? (cola.facturas || []).concat(cola.notas || []).find(f => f.id === id) : null; }
function aplicarPatch(f, op){
  if(!f || !op.patch) return;
  const l = (f.lineas || []).find(x => x.clave === op.clave); if(!l) return;
  if(!op.original) op.original = JSON.parse(JSON.stringify(l));
  Object.assign(l, op.patch, {guardando: true});
  delete l.motivo;
  if(l.precio === undefined) l.precio = 0;
}
function bgEncolar(op){
  op.uid = Date.now() + "_" + Math.random().toString(36).slice(2, 7);
  op.fecha = new Date().toISOString();
  const f = buscarFact(op.factId);
  aplicarPatch(f, op);
  if(sel && sel.id === op.factId && sel !== f) aplicarPatch(sel, op);
  bgCola.push(op); guardarBg();
  try{ localStorage.setItem("cp_cola", JSON.stringify(cola)); }catch(e){}
  $("cpDetEstado").style.color = ""; $("cpDetEstado").textContent = "⏳ Guardando en segundo plano · te aviso abajo";
  if($("cpDet").classList.contains("activa")){ const sc = $("cpDetPanel").scrollTop; pintarDetalle(); $("cpDetPanel").scrollTop = sc; }
  pintarCola(); pintarNotas(); pintarProcesos();
  bgProcesar();
}
/* La respuesta del servidor trae la factura completa; se le vuelven a poner los cambios que siguen en la fila */
function aplicarFacturaServidor(nueva){
  if(!cola || !nueva) return;
  bgCola.filter(o => o.factId === nueva.id).forEach(o => { o.original = null; aplicarPatch(nueva, o); });
  const lista = nueva.es_nota ? (cola.notas = cola.notas || []) : cola.facturas;
  const i = lista.findIndex(x => x.id === nueva.id);
  if(i >= 0) lista[i] = nueva;
  if(sel && sel.id === nueva.id){ nueva.pagoElegido = sel.pagoElegido; sel = nueva; }
  try{ localStorage.setItem("cp_cola", JSON.stringify(cola)); }catch(e){}
  if($("cpDet").classList.contains("activa") && sel === nueva){ const sc = $("cpDetPanel").scrollTop; pintarDetalle(); $("cpDetPanel").scrollTop = sc; }
  pintarCola(); pintarNotas();
}
function resumenPdf(d){
  const r = d.resultado || {};
  const sec = (titulo, l) => l && l.length ? `\n\n${titulo} (${l.length}):\n` + l.map(x => "• " + x).join("\n") : "";
  return ((r.asociadas || []).length ? `✅ ${r.asociadas.length} línea(s) asociadas por el EAN del PDF (temporales).\n` +
      `Las que cuadran en costo e IVA con Siigo quedan con factor 1 solas; en las demás confirma el FACTOR: tócala → "Confirmar el factor".` : "No se asoció ninguna línea nueva.") +
    sec("Asociadas", r.asociadas) +
    sec("EAN que NO está en Siigo (producto nuevo: créalo con ese código de barras)", r.no_en_siigo) +
    sec("Claude no está seguro de cuál es (asócialas a mano)", r.dudosas) +
    sec("Sin EAN en el PDF", r.sin_ean) +
    sec("Ya estaban asociadas (no se cambiaron)", r.ya_tenian) +
    (d.notas ? `\n\n🤖 ${d.notas}` : "");
}
function notificar(op, d, err){
  let texto, detalle = "";
  if(err) texto = "No se guardó · " + op.texto + " · " + err.message;
  else if(op.tipo === "pdf"){
    const n = ((d.resultado || {}).asociadas || []).length;
    texto = `EAN del PDF: ${n} línea${n === 1 ? "" : "s"} asociada${n === 1 ? "" : "s"}` + (n ? " (revisa las que piden factor)" : "");
    detalle = resumenPdf(d);
  }else texto = (op.tipo === "mezcla" ? "Reparto guardado · " : "Asociada · ") + op.texto;
  // Lo que salió bien sin nada que leer no se queda en la pastilla: muestra "✓ Cambios guardados" un momento
  const leida = !err && !detalle;
  if(leida){ bienHasta = Date.now() + 4000; setTimeout(pintarProcesos, 4100); }
  notis.unshift({uid: op.uid, ok: !err, texto, detalle, doc: op.doc, factId: op.factId, fecha: new Date().toISOString(), leida});
  guardarNotis(); pintarProcesos();
  if(navigator.vibrate) navigator.vibrate(err ? [80, 60, 80] : 40);
}
/* Una petición que nunca responde dejaba la fila (y la pastilla ⏳) girando para siempre: se corta a los 90 s */
const BG_ESPERA_MS = 90000, BG_MAX_REINTENTOS = 6;
function conLimite(p){
  let t;
  return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error("El servidor no respondió")), BG_ESPERA_MS); })])
    .finally(() => clearTimeout(t));
}
/* Líneas marcadas "⏳ guardando" que ya no tienen nada en la fila (terminó, se cerró la app a mitad, ↻…): se desmarcan */
function limpiarHuerfanos(){
  let cambio = false;
  const revisar = f => (f && f.lineas || []).forEach(l => {
    if(l.guardando && !bgCola.some(o => o.factId === f.id && o.clave === l.clave)){ delete l.guardando; cambio = true; }
  });
  if(cola) (cola.facturas || []).concat(cola.notas || []).forEach(revisar);
  revisar(sel);
  if(cambio){ try{ localStorage.setItem("cp_cola", JSON.stringify(cola)); }catch(e){} }
  // el aviso de arriba del detalle se quita cuando ya no queda nada de esa factura en la fila
  const m = $("cpDetEstado");
  if(m && /^⏳ Guardando en segundo plano/.test(m.textContent) && !(sel && bgPendientesDe(sel.id))){
    m.textContent = bgCola.length ? "" : "✓ Cambios guardados";
    setTimeout(() => { if(m.textContent === "✓ Cambios guardados") m.textContent = ""; }, 4000);
  }
  return cambio;
}
const esDeRed = e => /Failed to fetch|NetworkError|Load failed|Sin conexión|no respondió|otra operación/i.test(String(e && e.message));
async function bgProcesar(){
  if(bgCorriendo || !bgCola.length) return;
  bgCorriendo = true; clearTimeout(tBgReintento); pintarCampana();
  try{
    while(bgCola.length){
      const op = bgCola[0];
      let d = null, err = null;
      try{ d = await conLimite(postAdmin(op.cuerpo)); }catch(e){ err = e; }
      if(err && esDeRed(err)){                         // sin internet o servidor ocupado: se reintenta en 20 s
        op.intentos = (op.intentos || 0) + 1; guardarBg();
        if(op.intentos < BG_MAX_REINTENTOS){ tBgReintento = setTimeout(bgProcesar, 20000); break; }
        err = new Error("no se pudo confirmar después de " + op.intentos + " intentos (" + err.message + "). Toca ↻ en Por aprobar para ver cómo quedó");
      }
      bgCola.shift(); guardarBg();
      if(d && d.factura) aplicarFacturaServidor(d.factura);
      else if(err){                                    // falló: la línea vuelve a como estaba
        const f = buscarFact(op.factId);
        const l = f && (f.lineas || []).find(x => x.clave === op.clave);
        if(l && op.original){ Object.keys(l).forEach(k => delete l[k]); Object.assign(l, op.original, {motivo: "No se guardó: " + err.message}); }
        if(sel && f && sel.id === f.id && $("cpDet").classList.contains("activa")) pintarDetalle();
        pintarCola(); pintarNotas();
      }
      notificar(op, d, err);
      if(err && /Cancelado/.test(err.message)){ bgCola = []; guardarBg(); }
    }
  }finally{ bgCorriendo = false; limpiarHuerfanos(); pintarCampana(); if(sel && $("cpDet").classList.contains("activa")){ const sc = $("cpDetPanel").scrollTop; pintarDetalle(); $("cpDetPanel").scrollTop = sc; } }
}
function abrirProcesos(){
  const ops = [];
  if(bgCola.length){
    ops.push({t: `⏳ ${bgCola.length} en proceso`, sub: bgCola.map(o => o.texto).slice(0, 3).join(" · ") + (bgCola.length > 3 ? " …" : "") +
      (bgCorriendo ? "" : " · esperando conexión"), fn: () => {}});
    ops.push({t: "🧹 Cancelar lo que está en proceso", sub: "Si se quedó pegado: luego toca ↻ en Por aprobar para ver cómo quedó", fn: () => {
      if(!confirm("¿Cancelar " + bgCola.length + " cambio(s) en proceso? Los que ya llegaron al servidor quedan guardados.")) return;
      bgCola = []; guardarBg(); clearTimeout(tBgReintento); limpiarHuerfanos(); pintarProcesos(); pintarCola(); pintarNotas();
      if(sel && $("cpDet").classList.contains("activa")) pintarDetalle();
    }});
  }
  notis.slice(0, 40).forEach(x => ops.push({t: (x.ok ? "✅ " : "❌ ") + x.texto, sub: (x.doc || "") + " · " + fechaHora(x.fecha) + (x.detalle ? " · toca para ver el detalle" : ""),
    fn: () => {
      if(x.detalle) alert(x.detalle);
      const f = buscarFact(x.factId);
      if(f){ sel = f; abrirDetalle(); }
    }}));
  if(notis.length) ops.push({t: "🗑 Borrar la lista", sub: "", fn: () => { notis = []; guardarNotis(); pintarProcesos(); }});
  if(!ops.length) ops.push({t: "No hay nada en proceso", sub: "Aquí ves lo que se guarda en segundo plano en Compras", fn: () => {}});
  notis.forEach(x => { x.leida = true; }); guardarNotis(); pintarProcesos();
  elegir("Procesos en segundo plano", ops);
}
setTimeout(() => { limpiarHuerfanos(); pintarCampana(); bgProcesar(); }, 1500);             // si quedó algo de antes, se reanuda
window.addEventListener("online", bgProcesar);
setInterval(pintarCampana, 5000);                                      // campana y pastilla se esconden/aparecen con el modo administración

/* ══════════════ CAMPANA 🔔: AVISO DE TRANSFERENCIAS ══════════════
   Cada minuto (con la app abierta y en modo administración) se le pregunta al servidor por los pagos de hoy que
   llegaron por SMS (Nequi/Daviplata, ver EDUMERCA POS → Transferencias). Si hay alguno nuevo: suena, vibra y la 🔔 lo muestra.
   La 🔔 guarda el registro de las últimas 5 transferencias; el número rojo es cuántas llegaron sin que las vieras.
   Con la app cerrada no llega nada: al abrirla avisa de los de hoy que llegaron mientras tanto.
   La primera vez en un celular solo se toma nota de lo que ya había (para no avisar de golpe todo el día). */
const TRA_KEY = "tr_ultimas", TRN_KEY = "tr_sin_ver", TRV_KEY = "tr_vistos", TR_CADA_MS = 60000, TR_REGISTRO = 5;
const ALE_CADA_S = 5;   /* cada cuántos segundos revisa el PC con la alerta (o la pantalla de alerta abierta); los demás, cada minuto */
let trUltimas = leerJSON(TRA_KEY, []), trSinVer = Number(leerJSON(TRN_KEY, 0)) || 0, trRevisando = false;
const guardarTrUltimas = () => { try{ localStorage.setItem(TRA_KEY, JSON.stringify(trUltimas.slice(0, TR_REGISTRO)));
  localStorage.setItem(TRN_KEY, JSON.stringify(trSinVer)); }catch(e){} };
/* Clave de cada pago: banco, hora, valor y quién; si se repite igual (dos pagos iguales el mismo minuto) lleva #2, #3… */
function clavesTr(pagos){ const n = {}; return pagos.map(x => { const k = [x.banco, x.hora, x.valor, x.quien || ""].join("|"); n[k] = (n[k] || 0) + 1; return k + "#" + n[k]; }); }
/* Sonido de aviso (dos tonos cortos), hecho por el navegador: no necesita archivo. El celular solo deja sonar
   después de que alguien toque la pantalla una vez desde que se abrió la app; en silencio no suena. */
let trAudio = null;
function trSonido(){
  try{
    const C = window.AudioContext || window.webkitAudioContext; if(!C) return;
    trAudio = trAudio || new C();
    if(trAudio.state === "suspended") trAudio.resume();
    const t0 = trAudio.currentTime + .02;
    [[880, 0], [1320, .18]].forEach(([hz, d]) => {
      const o = trAudio.createOscillator(), g = trAudio.createGain();
      o.type = "sine"; o.frequency.value = hz;
      g.gain.setValueAtTime(0.0001, t0 + d); g.gain.exponentialRampToValueAtTime(0.35, t0 + d + .02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + .16);
      o.connect(g).connect(trAudio.destination); o.start(t0 + d); o.stop(t0 + d + .18);
    });
  }catch(e){}
}
document.addEventListener("pointerdown", () => {           // deja el sonido listo con el primer toque
  try{ const C = window.AudioContext || window.webkitAudioContext; if(C && !trAudio) trAudio = new C(); if(trAudio && trAudio.state === "suspended") trAudio.resume(); }catch(e){}
}, {passive: true});
function trRevisarNuevas(d){
  if(!d || !Array.isArray(d.pagos) || d.fecha !== trFechaDe(0)) return;
  aleDatos = d; aleHora = new Date();
  if($("transferencias").classList.contains("activa") && trSinVer){ trSinVer = 0; guardarTrUltimas(); pintarCampana(); }  // ya las está viendo
  const claves = clavesTr(d.pagos), vistos = leerJSON(TRV_KEY, null);
  try{ localStorage.setItem(TRV_KEY, JSON.stringify({fecha: d.fecha, claves})); }catch(e){}
  if(!vistos){ pintarAle(); return; }                   // primera vez en este celular: solo se toma nota
  const antes = new Set(vistos.fecha === d.fecha ? vistos.claves : []);
  const nuevos = d.pagos.filter((x, i) => !antes.has(claves[i]));          // vienen del más reciente al más antiguo
  if(!nuevos.length){ pintarAle(); return; }
  aleNuevas = new Set(nuevos.map(x => claves[d.pagos.indexOf(x)]));
  pintarAle(true);
  const viendo = (enPantalla("transferencias") || enPantalla("trAlerta")) && !document.hidden;
  trUltimas = nuevos.map(x => ({fecha: d.fecha, hora: x.hora, banco: x.banco, valor: x.valor, quien: x.quien || ""}))
    .concat(trUltimas).sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora)).slice(0, TR_REGISTRO);
  if(!viendo) trSinVer += nuevos.length;
  guardarTrUltimas(); pintarCampana();
  alertaTr(nuevos);
  if(viendo) return;
  const b = $("campana"); if(b){ b.classList.remove("nueva"); void b.offsetWidth; b.classList.add("nueva"); }
  trSonido();
  if(navigator.vibrate) navigator.vibrate([200, 100, 200]);
}
window.trRevisarNuevas = trRevisarNuevas;
let trUltSondeo = 0;
async function trSondear(forzar){
  // Sin PIN guardado no se pregunta (no se le pide el PIN a nadie por un aviso)
  const rapido = alertaOn() || enPantalla("trAlerta");     // alerta activada o pantalla de alerta: cada 5 s (ALE_CADA_S) y aunque esté minimizada
  if(trRevisando || trCargando || (document.hidden && !alertaOn()) || !apiUrl()) return;
  if(!forzar && !rapido && Date.now() - trUltSondeo < TR_CADA_MS - 5000) return;
  if(!esAdmin() || !claveAdmin){ alertaEnPausa(); return; }
  trRevisando = true; trUltSondeo = Date.now();
  try{
    window.__fetchSinPantalla = 1;                      // esta consulta no mantiene la pantalla encendida
    const d = await postAdmin({accion: "transferencias_datos", fecha: trFechaDe(0)});
    aleError = "";                                      // antes de pintar: si había un aviso de error, se quita de una vez
    trRevisarNuevas(d);
  }catch(e){ aleError = e.message; pintarAle(); }
  finally{ trRevisando = false; window.__fetchSinPantalla = 0; }
}
function pintarCampana(){
  const b = $("campana");
  if(b){
    const n = b.querySelector(".cn");
    n.hidden = !trSinVer; n.textContent = trSinVer > 99 ? "99+" : trSinVer;
    b.style.display = esAdmin() ? "" : "none";          // solo en modo administración
  }
  pintarProcesos();
}
function abrirAvisos(){
  const hoy = trFechaDe(0), nuevas = trSinVer;
  const ops = trUltimas.map((x, i) => ({t: (i < nuevas ? "🆕 " : "") + "💸 " + plata(x.valor) + " por " + x.banco,
    sub: (x.quien ? x.quien + " · " : "") + (x.fecha === hoy ? "hoy" : fechaTxt(x.fecha).slice(0, 9)) + " a las " + x.hora, fn: abrirTransf}));
  if(!ops.length) ops.push({t: "Todavía no hay transferencias", sub: "Aquí quedan las últimas 5 que lleguen por Nequi o Daviplata (con la app abierta)", fn: () => {}});
  if(nuevas > TR_REGISTRO) ops.unshift({t: `Llegaron ${nuevas} nuevas`, sub: "Aquí ves las últimas 5. Toca para verlas todas", fn: abrirTransf});
  ops.push({t: "Ver todas las de hoy", sub: "EDUMERCA POS → Transferencias", fn: abrirTransf});
  trSinVer = 0; guardarTrUltimas(); pintarCampana();
  elegir("Últimas transferencias", ops);
}
/* ══════════════ ALERTA TRANSFERENCIAS (para el PC donde se registra) ══════════════
   Botón EDUMERCA POS → "Alerta transferencias": abre una pantalla para dejar abierta, con la última transferencia en grande
   y abajo todas las de hoy. Se actualiza sola cada 5 segundos y no se devuelve sola al inicio.
   Con ⚙ se activa la VENTANITA de Windows en ESE computador (se guarda en él): aunque la app esté minimizada o detrás de
   otro programa, al llegar una transferencia sale la ventanita (abajo a la derecha) con el valor, el banco y quién.
   Dura 30 segundos, o hasta que la cierren, o hasta que llegue otra (la nueva reemplaza a la anterior).
   Windows por su cuenta quita las ventanitas normales a los ~5 segundos: por eso se piden "fijas" (requireInteraction)
   y es la app la que la cierra a los 30 segundos.
   Condiciones: el navegador (o la app instalada) debe quedar abierto, aunque sea minimizado; el PIN se pide una vez por semana (los lunes)
   (si cambia el día sin PIN, avisa una vez que la alerta quedó en pausa). */
const ALE_KEY = "tr_alerta", ALE_PAUSA_KEY = "tr_alerta_pausa", ALE_MS = 30 * 1000, ALE_TAG = "tr-alerta";
let aleDatos = null, aleHora = null, aleTotal = false, aleTodas = false, aleError = "", aleNuevas = new Set(), aleNoti = null, aleTimer = null;
const alertaOn = () => leer(ALE_KEY) === "1";
const enPantalla = id => { const p = $(id); return !!p && p.classList.contains("activa"); };
const notifOk = () => "Notification" in window && Notification.permission === "granted";
/* Una sola ventanita a la vez: la nueva reemplaza a la anterior y el reloj de 30 segundos vuelve a empezar.
   Con el botón "Cerrar" se muestra por el service worker (Windows solo deja botones así);
   tocar la ventanita abre la pantalla de alerta (ver sw.js → notificationclick). */
const BOTONES_TR = [{action: "cerrar", title: "Cerrar"}];
function notificar(titulo, cuerpo, icono, botones){
  if(!notifOk()) return;
  const op = {body: cuerpo, tag: ALE_TAG, icon: icono || "icono-192.png", badge: "icono-192.png", requireInteraction: true, renotify: true};
  clearTimeout(aleTimer);
  if(aleNoti){ try{ aleNoti.close(); }catch(e){} aleNoti = null; }
  const porPagina = () => {
    const n = aleNoti = new Notification(titulo, op);
    n.onclick = () => { try{ window.focus(); }catch(e){} n.close(); if(esAdmin()) abrirAlerta(); };
    n.onclose = () => { if(aleNoti === n) aleNoti = null; };
    aleTimer = setTimeout(() => n.close(), ALE_MS);
  };
  const porSW = () => navigator.serviceWorker.ready.then(r => r.showNotification(titulo, botones ? Object.assign({actions: botones}, op) : op)
    .then(() => { aleTimer = setTimeout(() => r.getNotifications({tag: ALE_TAG}).then(l => l.forEach(x => x.close())), ALE_MS); }));
  if(navigator.serviceWorker && navigator.serviceWorker.controller && botones){
    porSW().catch(() => { try{ porPagina(); }catch(e){} });   // si el service worker falla, sale sin botones
    return;
  }
  try{ porPagina(); }
  catch(e){                                              // celulares: solo se puede por el service worker
    if(navigator.serviceWorker) porSW().catch(() => {});
  }
}
const quienHora = x => (x.quien ? x.quien + " · " : "") + "a las " + x.hora;
/* Logo de la ventanita según el banco (si no es Nequi ni Daviplata, el de la app) */
const iconoBanco = b => { const n = String(b || "").toLowerCase();
  return n.includes("nequi") ? "icono-nequi.png" : n.includes("davi") ? "icono-daviplata.png" : "icono-192.png"; };
function alertaTr(nuevos){                               // nuevos[0] es la más reciente
  if(!alertaOn() || !nuevos.length) return;
  const x = nuevos[0];
  notificar(String(x.banco || "Transferencia").toUpperCase() + " · " + plata(x.valor),
    quienHora(x) + (nuevos.length > 1 ? ` · y ${nuevos.length - 1} más` : ""), iconoBanco(x.banco), BOTONES_TR);
  if(!document.hidden && !enPantalla("trAlerta")) cartelTr(nuevos);
}
/* Aviso verde grande dentro de la app (si está a la vista en otra pantalla). Tocarlo abre la pantalla de alerta. */
function cartelTr(nuevos){
  let c = $("alertaCartel");
  if(!c){
    c = document.createElement("div"); c.id = "alertaCartel";
    c.style.cssText = "position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:50;background:#1f9d6f;color:#fff;" +
      "border-radius:18px;padding:22px 30px;box-shadow:0 10px 40px rgba(0,0,0,.5);text-align:center;cursor:pointer;" +
      "font:700 1.6rem 'Barlow',sans-serif;max-width:calc(100% - 32px)";
    c.addEventListener("click", () => { c.hidden = true; abrirAlerta(); });
    document.body.appendChild(c);
  }
  const x = nuevos[0];
  c.innerHTML = `💸 Llegó ${esc(plata(x.valor))} por ${esc(x.banco)}` +
    `<div style="font-weight:500;font-size:1rem;margin-top:6px">${esc(quienHora(x))}` +
    (nuevos.length > 1 ? ` · y ${nuevos.length - 1} más` : "") + `</div><div style="font-weight:500;font-size:.8rem;opacity:.8;margin-top:8px">Toca para ver todas</div>`;
  c.hidden = false;
  clearTimeout(cartelTr.t); cartelTr.t = setTimeout(() => { c.hidden = true; }, ALE_MS);
}
function alertaEnPausa(){                               // cambió el día y no hay PIN: avisa una sola vez
  if(enPantalla("trAlerta")){ aleError = "Hay que volver a poner el PIN (cambió el día)"; pintarAle(); }
  if(!alertaOn() || leer(ALE_PAUSA_KEY) === diaHoy()) return;
  guardar(ALE_PAUSA_KEY, diaHoy());
  notificar("Alerta de transferencias en pausa", "Abre la app y pon el PIN para que siga avisando");
}

/* ---------- Pantalla ---------- */
(function(){
  const st = document.createElement("style");
  /* Los tamaños crecen con la pantalla (también en el monitor vertical del PC): ancho y alto, el que sea menor */
  st.textContent = `.ale-grande{background:#1f9d6f;color:#fff;border-radius:18px;padding:clamp(22px,4vh,64px) 18px;text-align:center;flex:none}
    .ale-grande .ab{font:600 clamp(1rem,min(3.2vw,2.2vh),1.8rem) "Barlow",sans-serif;opacity:.9;text-transform:uppercase;letter-spacing:.06em}
    .ale-grande .av{font:800 clamp(3rem,min(17vw,11vh),11rem)/1.05 "Barlow Condensed",sans-serif;margin:6px 0}
    .ale-grande .aq{font:600 clamp(1.1rem,min(5.5vw,3.6vh),2.8rem) "Barlow",sans-serif}
    .ale-grande .ah{font:500 clamp(1rem,min(3.4vw,2.3vh),1.8rem) "Barlow",sans-serif;opacity:.85;margin-top:4px}
    @media (min-width:700px){
      #alePanel .bloque{padding:20px 24px}
      #alePanel .bloque h3{font-size:clamp(1.3rem,2.4vh,2.2rem)}
      #alePanel .bloque h3 small{font-size:clamp(.8rem,1.7vh,1.4rem)}
      #alePanel .fila-dato{font-size:clamp(1rem,2.1vh,1.7rem);padding:clamp(8px,1.2vh,16px) 8px}
    }
    .ale-grande.vacia{background:var(--verde2)}
    .ale-grande.nueva{animation:aleBrillo 1s ease-in-out 4}
    @keyframes aleBrillo{50%{background:#2fd393;transform:scale(1.02)}}
    .ale-fila.nueva{background:rgba(47,211,147,.18);border-radius:8px;padding-left:8px;padding-right:8px}
    .ale-aviso{display:flex;gap:10px;align-items:center;justify-content:space-between;background:rgba(224,90,69,.18);
      border:1px solid var(--rojo);border-radius:12px;padding:10px 12px;font-size:.9rem;flex:none}`;
  document.head.appendChild(st);
})();
function abrirAlerta(){
  clearTimeout(tLista);
  aleTotal = false;                                      // el total solo se ve después de tocar Totalizar
  aleTodas = false;                                      // el historial completo solo se ve después de tocar +
  ir("trAlerta"); pintarAle();
  if(trSinVer){ trSinVer = 0; guardarTrUltimas(); pintarCampana(); }
  trSondear(true);
}
function pintarAle(destacar){
  if(!enPantalla("trAlerta")) return;
  const d = aleDatos && aleDatos.fecha === trFechaDe(0) ? aleDatos : null, pagos = d ? d.pagos : [];
  const claves = clavesTr(pagos);
  let h = "";
  if(!alertaOn() || (alertaOn() && "Notification" in window && Notification.permission !== "granted"))
    h += `<div class="ale-aviso"><span>${alertaOn() ? "El navegador no deja mostrar la ventanita de Windows." :
      "La ventanita de Windows está apagada en este computador: solo verás las transferencias aquí."}</span>
      <button class="ppal" id="btnAleActivar" style="flex:none;padding:8px 14px">Activar</button></div>`;
  if(pagos.length){
    const x = pagos[0];
    h += `<div class="ale-grande${destacar ? " nueva" : ""}"><div class="ab">Última · ${esc(x.banco)}</div>
      <div class="av">${esc(plata(x.valor))}</div>
      ${x.quien ? `<div class="aq">${esc(x.quien)}</div>` : ""}<div class="ah">Hoy a las ${esc(x.hora)}</div></div>`;
  }
  /* Totalizar va abajo de la lista; con el historial completo desplegado (+) sube para no quedar al fondo */
  const tot = d ? `<button class="ghost" id="btnAleTotalizar" style="flex:none;width:100%">Totalizar</button>` + htmlAleTotal(d) : "";
  if(aleTodas && pagos.length > 5) h += tot;
  if(pagos.length){
    /* En el PC caben unas 6: se ven las últimas 5; con + sale el historial completo de hoy y con − se vuelve a ocultar */
    const MAX = 5, hayMas = pagos.length > MAX, ver = hayMas && !aleTodas ? pagos.slice(0, MAX) : pagos;
    h += `<div class="bloque"><h3 style="display:flex;align-items:center;gap:10px">` +
      `<span style="flex:1">${hayMas && !aleTodas ? "Últimas 5 de hoy" : "Todas las de hoy"} <small>${pagos.length} ${pagos.length === 1 ? "transferencia" : "transferencias"}</small></span>` +
      (hayMas ? `<button class="sec" id="btnAleTodas" aria-label="${aleTodas ? "Ocultar el historial" : "Ver todas las de hoy"}" ` +
        `title="${aleTodas ? "Ocultar el historial" : "Ver todas las de hoy"}" style="flex:none;font-size:1.6rem;line-height:1;padding:4px 16px">${aleTodas ? "−" : "+"}</button>` : "") +
      `</h3>` +
      ver.map((y, i) => `<div class="fila-dato ale-fila${aleNuevas.has(claves[i]) ? " nueva" : ""}"><span>${esc(y.hora)} · ${esc(y.banco)}` +
        (y.quien ? `<small style="display:block;opacity:.65">${esc(y.quien)}</small>` : "") + `</span><b>${plata(y.valor)}</b></div>`).join("") + `</div>`;
  }else{
    h += `<div class="ale-grande vacia"><div class="ab">${d ? "Hoy" : ""}</div><div class="aq" style="margin:10px 0">${d ? "Todavía no ha llegado ninguna transferencia" : "Cargando…"}</div></div>`;
  }
  if(!(aleTodas && pagos.length > 5)) h += tot;
  $("alePanel").innerHTML = h;
  const act = $("btnAleActivar"); if(act) act.addEventListener("click", activarAlerta);
  const bt = $("btnAleTotalizar"); if(bt) bt.addEventListener("click", totalizarAle);
  const td = $("btnAleTodas"); if(td) td.addEventListener("click", () => { aleTodas = !aleTodas; pintarAle(); });
  const oc = $("btnAleOcultar"); if(oc) oc.addEventListener("click", () => { aleTotal = false; pintarAle(); });
  /* Arriba solo sale algo si hay un problema (sin internet, falta el PIN…); si todo va bien no ocupa espacio */
  $("aleEstado").textContent = aleError ? "⚠ " + aleError : "";
  $("aleEstado").hidden = !aleError;
}
/* ---------- Totalizar: lo mismo que "Guardar y calcular diferencia" de EDUMERCA POS → Transferencias (mismo dato en el servidor) ---------- */
function htmlAleTotal(d){
  if(!aleTotal) return "";
  const c = d.cuadre, dif = d.diferencia;
  let h = `<div class="bloque"><h3>Total de hoy <small><a href="#" id="btnAleOcultar" style="color:inherit">✕ ocultar</a></small></h3>
    <div class="fila-dato"><span>Total que llegó</span><b>${plata(d.total)}</b></div>`;
  if(c && c.hojita != null){
    const [color, txt] = dif > 0 ? ["#ff9a86", `No llegaron <b>${plata(dif)}</b>`]
      : dif < 0 ? ["#ffd23f", `Llegaron <b>${plata(-dif)}</b> más de lo anotado`] : ["#4fd6a8", "✓ Cuadra exacto"];
    h += `<div class="fila-dato"><span>Total de la hoja</span><b>${plata(c.hojita)}</b></div>
      <div style="margin-top:10px;padding:12px;border-radius:10px;border:2px solid ${color};font-size:clamp(1.15rem,2.6vh,2.2rem);text-align:center">${txt}
      <small style="display:block;opacity:.75;font-size:.55em;margin-top:4px">Hoja ${plata(c.hojita)} − llegó ${plata(d.total)}${
        dif > 0 ? " · Revisa en la hoja cuáles no aparecen en la lista de abajo" : ""}</small></div>`;
  }
  if(c && c.obs) h += `<p style="margin:10px 0 0;padding:10px 12px;border-radius:10px;background:rgba(255,210,63,.12)">📝 ${esc(c.obs)}</p>`;
  return h + `</div>`;
}
async function totalizarAle(){
  const d = aleDatos, c = d && d.cuadre;
  const formato = () => { const i = $("fc_hoja"); if(i) i.oninput = () => { const v = i.value.replace(/\D/g, ""); i.value = v ? pesos(Number(v)) : ""; }; };
  setTimeout(formato, 0);
  const f = await pedirForm("Totalizar transferencias de hoy", [
    {id: "hoja", label: "Total anotado en la hoja", inputmode: "numeric", placeholder: "0", valor: c && c.hojita != null ? pesos(c.hojita) : ""},
    {id: "obs", label: "Observación (opcional)", placeholder: "Ej.: un pago de $20.000 era de otra cosa", valor: c ? c.obs || "" : ""}],
    "Guardar y calcular diferencia");
  if(!f) return;
  const hojita = f.hoja.replace(/\D/g, ""), obs = f.obs.trim();
  if(!hojita && !obs && !(c && c.obs)) return alert("Escribe el total de la hoja o una observación.");
  const fecha = trFechaDe(0);
  $("aleEstado").textContent = "Guardando…";
  while(trCargando || trRevisando) await new Promise(r => setTimeout(r, 300));
  trCargando = true;
  try{
    const r = await postAdmin({accion: "transferencias_cuadre", fecha, hojita, obs});
    if(r.total === undefined) throw new Error("El servidor todavía no tiene esta función. Hay que publicarlo.");
    aleTotal = true; aleError = "";
    trRevisarNuevas(r);
    pintarAle();
  }catch(e){ aleError = e.message === "Cancelado" ? "" : e.message; pintarAle(); }
  finally{ trCargando = false; }
}
async function activarAlerta(){
  if(!("Notification" in window)) return alert("Este navegador no puede mostrar avisos. Usa Chrome o Edge en el computador.");
  if(Notification.permission === "denied")
    return alert("El navegador tiene bloqueados los avisos de esta app.\n\nToca el candado 🔒 al lado de la dirección (arriba) → Notificaciones → Permitir, y vuelve a intentarlo.");
  if(Notification.permission !== "granted"){
    alert("Ahora el navegador te va a preguntar si esta app puede mostrar notificaciones: toca «Permitir».");
    if(await Notification.requestPermission() !== "granted") return alert("Sin ese permiso no se puede avisar. Vuelve a intentarlo y toca «Permitir».");
  }
  guardar(ALE_KEY, "1"); guardar(ALE_PAUSA_KEY, ""); pintarBotonAlerta(); pintarAle();
  notificar("✅ Alerta de transferencias activada", "Así se verá cuando llegue una. Deja la app abierta (puedes minimizarla).");
  setTimeout(() => trSondear(true), 1000);
}
function pintarBotonAlerta(){
  const b = $("btnAlertaTr"); if(!b) return;
  b.textContent = "Alerta transferencias" + (alertaOn() ? " ✓" : "");
  b.className = alertaOn() ? "ppal" : "ghost";
}
$("btnAlertaTr").addEventListener("click", abrirAlerta);
$("btnVolverAle").addEventListener("click", () => irMenu("ventas"));
$("btnAleOpciones").addEventListener("click", () => {
  if(!alertaOn()) return elegir("Ventanita de Windows", [
    {t: "Activar en este computador", sub: "Al llegar una transferencia sale una ventanita por 30 segundos, aunque la app esté minimizada", fn: activarAlerta}]);
  elegir("Ventanita de Windows (activada)", [
    {t: "Probar", sub: "Muestra una ventanita de ejemplo (dura 30 segundos o hasta que la cierres)", fn: () => {
      if(!notifOk()) return activarAlerta();
      notificar("NEQUI · $50.000", "Ejemplo · a las " + new Date().toTimeString().slice(0, 5), iconoBanco("Nequi"), BOTONES_TR); }},
    {t: "Apagar en este computador", sub: "Deja de mostrar la ventanita (esta pantalla y la 🔔 siguen funcionando)", fn: () => { guardar(ALE_KEY, ""); pintarBotonAlerta(); pintarAle(); }}]);
});
pintarBotonAlerta();
if(navigator.serviceWorker) navigator.serviceWorker.addEventListener("message", e => {
  if(!esAdmin()) return;
  if(e.data === "abrirAlerta") abrirAlerta();                       // botón "Ver todas" (o tocar la ventanita) en el PC
  else if(e.data === "abrirTransf") alertaOn() ? abrirAlerta() : abrirTransf();
});
setInterval(() => { if(enPantalla("trAlerta") && aleHora) pintarAle(); }, 60000);   // si cambia el día, la pantalla se limpia

/* Reloj de la revisión. Con la app minimizada o tapada más de 5 minutos, Chrome y Edge frenan los relojes normales
   a una vez por minuto (y el aviso llegaba hasta 1 minuto tarde). El reloj de un "worker" (un hilo aparte) no lo frenan
   así: él marca cada 5 s y la app revisa. Si el navegador no deja crear el worker, queda el reloj normal. */
(function(){
  try{
    const url = URL.createObjectURL(new Blob([`setInterval(() => postMessage(1), ${ALE_CADA_S * 1000});`], {type: "text/javascript"}));
    const w = new Worker(url);
    w.onmessage = () => trSondear();
    w.onerror = () => { w.terminate(); setInterval(trSondear, ALE_CADA_S * 1000); };
  }catch(e){ setInterval(trSondear, ALE_CADA_S * 1000); }
})();   // cada 5 s en modo alerta; si no, cada minuto (lo controla trSondear)
setTimeout(trSondear, 4000);
if(alertaOn()) setTimeout(() => esAdmin() && abrirAlerta(), 2500);
/* Después de poner el PIN (botón de entrar en index.html): en el PC con la alerta activada vuelve a esta pantalla */
window.abrirAlertaSiPC = () => { if(!alertaOn() || !esAdmin()) return false; abrirAlerta(); return true; };
/* En el PC con la alerta activada: si nadie toca la app por 90 s, vuelve sola a esta pantalla desde CUALQUIER otra,
   menos desde Registrar (ahí se queda aunque pase el tiempo). No interrumpe una ventana abierta (PIN, formulario, opciones). */
let aleToque = Date.now();
["pointerdown", "keydown", "wheel", "input", "touchstart", "scroll"].forEach(ev =>
  document.addEventListener(ev, () => { aleToque = Date.now(); }, {capture: true, passive: true}));
setInterval(() => {
  if(Date.now() - aleToque < SEGUNDOS_LISTA * 1000) return;
  if(enPantalla("trAlerta") && aleTodas){ aleTodas = false; pintarAle(); return; }   // sin tocarla: vuelve a las últimas 5
  if(!alertaOn() || !esAdmin() || enPantalla("trAlerta") || enPantalla("pos")) return;
  if(document.querySelector(".hoja:not([hidden])") || escaner) return;
  abrirAlerta();
}, 5000);   // en el PC con alerta, la app abre directo en esta pantalla
document.addEventListener("visibilitychange", () => { if(!document.hidden) setTimeout(() => trSondear(true), 2000); });

/* ══════════════ FILTROS COMUNES: mes, proveedor y orden ══════════════ */
const MESES_L = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const ORDENES = [["reciente", "Más recientes"], ["antigua", "Más antiguas"], ["proveedor", "Proveedor A-Z"], ["valor", "Mayor valor"]];
const fx = {cola: {mes: "", prov: "", orden: "antigua"}, todas: {mes: "", prov: "", orden: "reciente"}};   // por aprobar: primero las más antiguas
const mesDe = f => String(f.fecha || "").slice(0, 7);
const nombreMes = m => m ? MESES_L[Number(m.slice(5, 7)) - 1] + " " + m.slice(0, 4) : "Sin fecha";
/* Pinta los 3 selectores con las opciones que existen en la lista (base = antes de filtrar por mes y proveedor) */
function pintarFiltros(contId, base, st){
  const meses = [...new Set(base.map(mesDe).filter(Boolean))].sort().reverse();
  const provs = [...new Set(base.map(f => f.proveedor || "").filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
  if(st.mes && !meses.includes(st.mes)) meses.unshift(st.mes);
  if(st.prov && !provs.includes(st.prov)) provs.unshift(st.prov);
  const op = (v, t, sel) => `<option value="${esc(v)}"${v === sel ? " selected" : ""}>${esc(t)}</option>`;
  $(contId).innerHTML =
    `<select class="sel-hora" data-fx="mes">${op("", "📅 Todos los meses", st.mes)}${meses.map(m => op(m, nombreMes(m), st.mes)).join("")}</select>` +
    `<select class="sel-hora" data-fx="orden">${ORDENES.map(([v, t]) => op(v, "↕ " + t, st.orden)).join("")}</select>` +
    `<select class="sel-hora ancho" data-fx="prov">${op("", "🏪 Todos los proveedores", st.prov)}${provs.map(p => op(p, p, st.prov)).join("")}</select>` +
    (st.mes || st.prov ? `<button class="chip ancho" data-fx="limpiar" style="text-transform:none;justify-self:start">✕ Quitar filtro de mes/proveedor</button>` : "");
}
function aplicarFiltros(lista, st, valor){
  const r = lista.filter(f => (!st.mes || mesDe(f) === st.mes) && (!st.prov || f.proveedor === st.prov));
  const porFecha = (a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")) || String(a.numero).localeCompare(String(b.numero));
  if(st.orden === "antigua") r.sort(porFecha);
  else if(st.orden === "proveedor") r.sort((a, b) => String(a.proveedor).localeCompare(String(b.proveedor), "es") || porFecha(b, a));
  else if(st.orden === "valor") r.sort((a, b) => valor(b) - valor(a));
  else r.sort((a, b) => porFecha(b, a));
  return r;
}
/* Si se ordena por fecha, la lista se agrupa por mes con cuántas facturas y cuánto suman */
function htmlAgrupado(lista, st, valor, fila){
  if(st.orden !== "reciente" && st.orden !== "antigua") return lista.map(fila).join("");
  let h = "", mes = null;
  lista.forEach((f, i) => {
    const m = mesDe(f);
    if(m !== mes){
      mes = m;
      const delMes = lista.filter(x => mesDe(x) === m);
      h += `<div class="cp-mes"><span>${nombreMes(m)}</span><span>${delMes.length} · ${plata(delMes.reduce((t, x) => t + (valor(x) || 0), 0))}</span></div>`;
    }
    h += fila(f, i);
  });
  return h;
}
function escucharFiltros(contId, st, repintar){
  $(contId).addEventListener("change", e => {
    const k = e.target.dataset.fx; if(!k) return;
    st[k] = e.target.value; repintar();
  });
  $(contId).addEventListener("click", e => {
    if(e.target.dataset.fx !== "limpiar") return;
    st.mes = ""; st.prov = ""; repintar();
  });
}

/* ══════════════ FACTURAS POR APROBAR ══════════════ */
let cola = null, sel = null, cargandoCola = false, porGuardar = null, revisandoGuardar = false;
try{ porGuardar = JSON.parse(localStorage.getItem("cp_por_guardar") || "null"); }catch(e){ porGuardar = null; }
async function revisarPorGuardar(){
  if(revisandoGuardar) return;
  revisandoGuardar = true; pintarPorGuardar(true);
  try{
    porGuardar = await postAdmin({accion: "compras_por_guardar"});
    try{ localStorage.setItem("cp_por_guardar", JSON.stringify(porGuardar)); }catch(e){}
  }catch(e){ console.warn(e); }
  finally{ revisandoGuardar = false; pintarPorGuardar(false); }
}
/* ✓ Quitar a mano una compra de "no han movido el stock": la revisión sola compara el stock antes y ahora, y se
   equivoca cuando otro movimiento (desarme, conteo, venta por otro lado) cambió el mismo producto. */
async function marcarGuardada(doc, boton){
  if(!confirm(`¿Ya guardaste ${doc} en Siigo (Editar → Guardar)?\n\nSe quita de la lista aunque el stock no cuadre.`)) return;
  if(boton){ boton.disabled = true; boton.textContent = "Quitando…"; }
  try{
    const r = await postAdmin({accion: "compra_guardada", doc: doc});
    if(r && r.pendientes) porGuardar = r;
    else if(porGuardar && porGuardar.pendientes) porGuardar.pendientes = porGuardar.pendientes.filter(c => c.doc !== doc);
    try{ localStorage.setItem("cp_por_guardar", JSON.stringify(porGuardar)); }catch(e){}
    if(siigoAbierta === doc) siigoAbierta = "";
  }catch(e){
    alert("No se pudo quitar: " + e.message);
  }finally{ pintarPorGuardar(false); }
}
/* ✏️ Editar en Siigo: Siigo no da por la API el número de su página de cada compra, así que se abre la lista de compras
   de Siigo y se copia el nombre de la compra (FC-1-127) para buscarla. Al volver a la app se revisa sola si ya sumó el stock; si quedó,
   se cierra la ventana de Siigo (solo funciona donde el navegador lo deja, casi nunca en el celular). */
let siigoAbierta = "", ventanaSiigo = null;
function editarEnSiigo(doc){
  siigoAbierta = doc;
  try{ navigator.clipboard.writeText(doc).catch(() => {}); }catch(e){}
  ventanaSiigo = window.open("https://siigonube.siigo.com/#/reports/3000/5451?TabID=1379&pTabID=1379", "edumerca_siigo");
  pintarPorGuardar(false);
}
let volviendoSiigo = false;
async function volvioDeSiigo(){
  const doc = siigoAbierta; if(!doc || volviendoSiigo) return;
  volviendoSiigo = true;
  try{ await revisarPorGuardar(); }finally{ volviendoSiigo = false; }
  const sigue = ((porGuardar && porGuardar.pendientes) || []).some(c => c.doc === doc);
  if(sigue) return;
  siigoAbierta = "";
  try{ if(ventanaSiigo && !ventanaSiigo.closed) ventanaSiigo.close(); }catch(e){}
  ventanaSiigo = null;
  pintarPorGuardar(false);
  alert(`✅ ${doc} ya sumó el stock en Siigo.` + (((porGuardar && porGuardar.pendientes) || []).length ? "" : "\nNo quedan compras por guardar."));
}
document.addEventListener("visibilitychange", () => { if(!document.hidden && siigoAbierta) setTimeout(volvioDeSiigo, 800); });
window.addEventListener("focus", () => { if(siigoAbierta) setTimeout(volvioDeSiigo, 800); });
let htmlPorGuardar = "";
function pintarPorGuardar(cargando){
  const l = (porGuardar && porGuardar.pendientes) || [];
  const ic = (porGuardar && porGuardar.impoconsumo) || [];
  const st = v => v === null || v === undefined ? "?" : num(v);
  const boton = (id, txt) => `<button class="sec chico" id="${id}" style="display:block;margin:10px 0 2px;width:100%;box-sizing:border-box;white-space:normal">${
    cargando ? "Revisando…" : txt}</button>`;
  if(porGuardar && porGuardar.impoconsumo){ ajustes = porGuardar.impoconsumo; guardarAjustes(); pintarBotonAjustes(); }
  const htmlIc = !ic.length ? "" :
    `<div class="bloque" style="border:2px solid #ff9a86;margin-bottom:10px"><p class="nota" style="margin:0 0 8px;opacity:1">
    ⚖ <b>${ic.length} factura${ic.length > 1 ? "s" : ""} pendiente${ic.length > 1 ? "s" : ""} por ajuste de impuestos</b>: falta agregar el impoconsumo en Siigo.</p>` +
    ic.map(c => `<small style="display:block;opacity:.9">• ${esc(c.doc)} · ${esc(c.proveedor)} · total final ${plata(c.total_final)}</small>`).join("") +
    `<button class="ppal chico" id="btnCpIrAjustes" style="display:block;margin-top:10px;width:100%">Ver el paso a paso</button></div>`;
  const htmlStock = !l.length ? "" :
    `<details class="alerta" open style="border:2px solid #ffd23f;margin-bottom:10px;box-sizing:border-box;max-width:100%;overflow:hidden">
    <summary><span>⚠ ${l.length} compra${l.length > 1 ? "s" : ""} no ha${l.length > 1 ? "n" : ""} movido el stock</span>
    <span class="num-alerta amarillo">${l.length}</span></summary>
    <p class="nota" style="margin:0 0 6px">Ábrelas en Siigo → <b>Editar</b> → <b>Guardar</b> (sin cambiar nada). Siigo solo suma el inventario así.
      El stock esperado ya descuenta lo que vendiste desde que la subiste.</p>` +
    l.map(c => `<div class="fila-dato" style="display:block;white-space:normal"><b>${esc(c.doc)}</b> · ${esc(c.proveedor)} <small style="opacity:.7">fac. ${esc(c.factura)}</small>` +
      (c.productos || []).map(p => `<small style="display:block;opacity:.85">${p.sumo === false ? "❌" : p.sumo ? "✅" : "•"} ${esc(p.nombre || p.codigo)}: ` +
        (p.esperado !== undefined && p.esperado !== null
          ? `debería tener <b>${num(p.esperado)}</b> (antes ${st(p.antes)} + compra ${num(p.suma)}${p.vendido ? " − vendido " + num(p.vendido) : ""}) · tiene <b>${st(p.ahora)}</b>`
          : `antes ${st(p.antes)} · ahora ${st(p.ahora)} · debe sumar +${num(p.suma)}`) + `</small>`).join("") +
      `<button class="ppal chico" data-cp-siigo="${esc(c.doc)}" style="display:block;margin:8px 0 4px;width:100%;box-sizing:border-box;white-space:normal">` +
      `${siigoAbierta === c.doc ? "↻ Volver a abrir Siigo" : "✏️ Editar en Siigo"} (${esc(c.doc)})</button>` +
      `<button class="sec chico" data-cp-guardada="${esc(c.doc)}" style="display:block;margin:4px 0 4px;width:100%;box-sizing:border-box;white-space:normal">` +
      `✓ Ya la guardé y el stock sí cambió · quitar</button>` +
      `</div>`).join("") +
    `<p class="nota" style="margin:6px 0 0">El botón abre la lista de compras de Siigo y copia el número de la compra (si hay
      casilla de buscar, pégalo ahí). Ábrela, dale <b>Editar</b> → <b>Guardar</b> y vuelve a la app: al volver revisa sola.</p>` +
    boton("btnCpYaGuarde", "Ya las guardé, revisar") + `</details>`;
  htmlPorGuardar = htmlIc + htmlStock;
  const vieja = $("cpPorGuardar"); if(vieja) vieja.remove();
  if($("cpCola").classList.contains("activa")) pintarCola();
}
try{ cola = JSON.parse(localStorage.getItem("cp_cola") || "null"); }catch(e){ cola = null; }

async function abrirCola(){
  abrir("cpCola");
  pintarCola();
  pintarPorGuardar(false);
  revisarPorGuardar();
  await cargarCola(false);
}
async function cargarCola(actualizar){
  if(cargandoCola) return;
  cargandoCola = true;
  const msg = $("cpEstado"), t0 = Date.now();
  const txt = actualizar ? "Revisando el correo y Siigo… " : "Cargando… ";
  msg.style.color = ""; msg.textContent = txt;
  const reloj = setInterval(() => { msg.textContent = txt + Math.round((Date.now() - t0) / 1000) + "s"; }, 1000);
  try{
    const d = await postAdmin({accion: "compras_cola", actualizar: !!actualizar});
    cola = d; try{ localStorage.setItem("cp_cola", JSON.stringify(d)); }catch(e){}
    msg.textContent = "";
  }catch(e){
    msg.style.color = "#ff9a86";
    msg.textContent = (cola ? "Mostrando la última copia · " : "") + e.message;
  }finally{ clearInterval(reloj); cargandoCola = false; pintarCola(); pintarNotas(); pintarBotonNotas(); }
}
let filtroCola = "";
const FILTROS_COLA = [
  ["", "Todas", f => true],
  ["lista", "✓ Listas", f => f.lista],
  ["asociar", "Sin asociar", f => !f.lista && (f.lineas || []).some(l => l.precio === undefined && l.destino !== "OBSEQUIO" && l.destino !== "IGNORADA" &&
      /asoci|Productos_proveedor|Sin producto|no existe|varios productos/i.test(l.motivo || ""))],
  ["costo", "Caja / costo alto", f => (f.lineas || []).some(l => /caja|Costo|factor/i.test((l.motivo || "") + " " + (l.alerta || "")))],
  ["prov", "Proveedor no existe", f => (f.conciliacion || []).some(c => !c.ok && /proveedor no existe/i.test(c.texto))],
  ["otras", "Otros pendientes", f => !f.lista && !FILTROS_COLA.slice(2, 5).some(x => x[2](f))]
];
function pintarCola(){
  const box = $("cpItems");
  if(!cola){ box.innerHTML = '<div class="vacio">Cargando…</div>'; $("cpResumen").innerHTML = ""; return; }
  const todasF = cola.facturas || [];
  $("cpChips").innerHTML = FILTROS_COLA.map(([k, t, fn]) =>
    `<button class="chip" data-fc="${k}" aria-pressed="${filtroCola === k}" style="text-transform:none">${t} · ${todasF.filter(fn).length}</button>`).join("");
  const q = normal($("cpBuscarCola").value.trim());
  const fn = (FILTROS_COLA.find(x => x[0] === filtroCola) || FILTROS_COLA[0])[2];
  const base = todasF.filter(fn).filter(f => !q || normal(f.proveedor + " " + f.numero + " " + f.nit).includes(q));
  const valorF = f => (f.totales || {}).xml || 0;
  pintarFiltros("cpColaFiltros", base, fx.cola);
  const fs = aplicarFiltros(base, fx.cola, valorF);
  const listas = fs.filter(f => f.lista);
  const caja = (n, t) => `<div class="caja"><b>${n}</b><span>${t}</span></div>`;
  const listasT = todasF.filter(f => f.lista);
  $("cpResumen").innerHTML = caja(listasT.length, "listas") + caja(todasF.length - listasT.length, "con pendientes") +
    caja(plata(listasT.reduce((s, f) => s + f.totales.total, 0)), "por subir");
  let h = "";
  if((cola.version_servidor || 0) < SERVIDOR_MINIMO) h += `<div class="bloque" style="border:2px solid var(--rojo)"><p class="nota" style="margin:0;opacity:1">
    ⚠ <b>El servidor no está actualizado</b> (versión ${cola.version_servidor || "anterior"}, se necesita ${SERVIDOR_MINIMO}).
    En Apps Script: Implementar → Gestionar implementaciones → ✏️ → Nueva versión. Luego toca ↻.
    Mientras tanto no apruebes facturas: el servidor viejo sube mal el impoconsumo y las bonificaciones.</p></div>`;
  if(cola.config_ok === false) h += `<div class="bloque" style="border:2px solid var(--rojo)"><p class="nota" style="margin:0">
    Falta configurar en 15_compras.gs: <b>${esc((cola.config_falta || []).join(", "))}</b>. Ejecuta cpDiagnostico() en el editor.</p></div>`;
  h = htmlPorGuardar + h;
  if(!todasF.length) h += `<div class="vacio">No hay facturas por aprobar.<br>Todas las del correo ya están en Siigo o ignoradas.</div>`;
  else if(!fs.length) h += `<div class="vacio">Ninguna factura con ese filtro.</div>`;
  h += htmlAgrupado(fs, fx.cola, valorF, f => {
    const malo = (f.conciliacion || []).filter(c => !c.ok && !c.aviso)[0] || (f.conciliacion || []).filter(c => c.aviso)[0];
    return `<button class="item" data-id="${esc(f.id)}">
      <span class="cod" style="${f.lista ? "background:#4fd6a8;color:var(--verde)" : "background:#ffd23f;color:var(--verde)"}">${f.lista ? "✓" : "!"}</span>
      <span class="nom">${esc(f.proveedor)}
        <small>${esc(f.numero)} · ${fechaTxt(f.fecha)} · ${f.lineas.length} líneas${malo ? `<br><span style="color:#ffd23f">${esc(malo.texto)}</span>` : ""}</small></span>
      <span class="pre">${plata(f.totales.xml)}<small>›</small></span></button>`;
  });
  h += `<p class="nota" style="text-align:center">${cola.ya_en_siigo || 0} ya en Siigo · ${cola.ignoradas || 0} ignoradas${
    (cola.notas || []).length ? " · " + cola.notas.length + " notas crédito por aprobar" : ""}<br>Revisado ${esc(cola.generado || "")}</p>`;
  box.innerHTML = h;
}
$("cpItems").addEventListener("click", e => {
  if(e.target.closest("#btnCpYaGuarde")){ revisarPorGuardar(); return; }
  const bs = e.target.closest("[data-cp-siigo]");
  if(bs){ editarEnSiigo(bs.dataset.cpSiigo); return; }
  const bg = e.target.closest("[data-cp-guardada]");
  if(bg){ marcarGuardada(bg.dataset.cpGuardada, bg); return; }
  if(e.target.closest("#btnCpIrAjustes")){ abrirAjustes(); return; }
  const b = e.target.closest(".item"); if(!b || !cola) return;
  sel = cola.facturas.find(f => f.id === b.dataset.id);
  if(sel) abrirDetalle();
});
$("cpChips").addEventListener("click", e => {
  const b = e.target.closest("[data-fc]"); if(!b) return;
  filtroCola = b.dataset.fc; pintarCola();
});
$("cpBuscarCola").addEventListener("input", pintarCola);
escucharFiltros("cpColaFiltros", fx.cola, pintarCola);
$("btnCpActualizar").addEventListener("click", () => cargarCola(true));

/* Botón "Traer facturas del correo" (en Ajustes, debajo de Actualizar inventario): el servidor llama al puente
   (baja los correos nuevos de hoy) y vuelve a armar la lista "Por aprobar", sin esperar a la madrugada.
   Cada paso es una ejecución aparte en el servidor (Google corta cada una a los 6 min): en total unos 5 a 10 minutos.
   La app pregunta cada 20 s cómo va y muestra el paso y un cronómetro, en Ajustes y en una cajita abajo en
   cualquier pantalla; al terminar la cajita avisa y, al tocarla, abre Facturas por aprobar. */
const TRAER_PASOS = {pedido: [1, "Empezando…", "empezando"], puente: [2, "Bajando los correos nuevos…", "bajando correos"],
                     cola: [3, "Armando la lista de facturas…", "armando la lista"]};
let traerTimer = null, traerReloj = null;
const traerEnCurso = e => !!(e && TRAER_PASOS[e.estado]);
const traerHoy = e => String((e && (e.fin || e.pedido)) || "").slice(0, 10) === new Date().toLocaleDateString("sv-SE");
const minSeg = ms => { const t = Math.max(0, Math.round(ms / 1000)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
// Cuándo empezó: lo anota el celular que tocó el botón; si se pidió desde otro, la hora del servidor (al minuto)
const traerInicio = e => e.inicio || Date.parse(String(e.pedido || "").replace(" ", "T")) || Date.now();
const traerDuracion = e => (e.fin_local || Date.parse(String(e.fin || "").replace(" ", "T")) || Date.now()) - traerInicio(e);

// Cajita flotante (todas las pantallas)
const traerCaja = document.createElement("button");
traerCaja.id = "traerCaja"; traerCaja.hidden = true;
traerCaja.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));z-index:900;" +
  "max-width:92vw;padding:10px 16px;border-radius:999px;border:2px solid rgba(251,250,245,.35);background:#1b2f8a;color:var(--papel);" +
  "font:600 .95rem Barlow,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.4);white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
document.body.appendChild(traerCaja);
traerCaja.addEventListener("click", () => {
  const e = leerJSON("cp_traer", null);
  if(traerEnCurso(e)) return;
  if(e) { e.visto = true; guardarTraer(e); }
  traerCaja.hidden = true;
  if(e && e.estado === "listo") abrirCola();
});

function pintarTraer(e){
  const b = $("btnCpTraerCorreo"), m = $("cpTraerEstado");
  const curso = traerEnCurso(e);
  b.disabled = curso;
  b.textContent = curso ? `Trayendo facturas del correo… ${minSeg(Date.now() - traerInicio(e))}` : "Traer facturas del correo";
  m.style.color = ""; traerCaja.style.background = "#1b2f8a";
  // Lo terminado solo se muestra el mismo día (si no, no se sabría de cuándo es)
  if(!e || !e.estado || (!curso && !traerHoy(e))){ m.hidden = true; traerCaja.hidden = true; relojTraer(false); return; }
  m.hidden = false;
  let caja = "";
  if(curso){
    const [n, t, corto] = TRAER_PASOS[e.estado];
    m.textContent = `Paso ${n} de 3 · ${t} · ${minSeg(Date.now() - traerInicio(e))}. Tarda unos 5 a 10 minutos; puedes salir de esta pantalla.`;
    caja = `📧 ${minSeg(Date.now() - traerInicio(e))} · paso ${n} de 3 · ${corto}`;
  }else if(e.estado === "listo"){
    m.textContent = `✓ Completo en ${minSeg(traerDuracion(e))} (a las ${String(e.fin || "").slice(11)}) · ${e.por_aprobar ?? 0} por aprobar` +
      (e.incompleta ? " (faltan algunas: se completan solas en unos minutos)" : "");
    caja = `✓ Facturas del correo listas · ${e.por_aprobar ?? 0} por aprobar ›`;
    traerCaja.style.background = "#14795c";
    if(e.puente_ok === false){
      m.style.color = "#ff9a86";
      m.textContent = "⚠ El puente del correo falló, así que no llegaron correos nuevos: " + (e.puente || "") +
        " · La lista se armó con lo que ya había.";
      caja = "⚠ El correo no se pudo traer · toca para ver la lista";
      traerCaja.style.background = "#8a2b1b";
    }
  }else{
    m.style.color = "#ff9a86"; m.textContent = "⚠ " + (e.mensaje || "No se pudo traer el correo");
    caja = "⚠ No se pudo traer el correo · toca para cerrar";
    traerCaja.style.background = "#8a2b1b";
  }
  // La cajita: mientras corre, y al terminar hasta que la toques. En Ajustes no hace falta (ya se ve arriba),
  // y en las pantallas del lector de precios tampoco (las ven los clientes).
  const act = document.querySelector(".pantalla.activa"), enAjustes = !!act && act.id === "ajustes";
  const deClientes = !act || ["inicio", "escaneo", "resultado"].includes(act.id);
  traerCaja.textContent = caja;
  if(enAjustes && !curso && !e.visto){ e.visto = true; guardarTraer(e); }   // ya lo viste aquí: no sale la cajita después
  traerCaja.hidden = enAjustes || deClientes || (!curso && !!e.visto);
  relojTraer(curso || (!e.visto && e.estado !== undefined));
}
// Cronómetro: repinta cada segundo (también cuando cambias de pantalla, para mostrar u ocultar la cajita)
function relojTraer(on){
  if(on && !traerReloj) traerReloj = setInterval(() => pintarTraer(leerJSON("cp_traer", null)), 1000);
  if(!on && traerReloj){ clearInterval(traerReloj); traerReloj = null; }
}
function guardarTraer(e){ try{ localStorage.setItem("cp_traer", JSON.stringify(e || {})); }catch(x){} }
/* Lo que manda el servidor + lo que solo sabe este celular (inicio, fin_local, visto) del mismo pedido */
function unirTraer(nuevo){
  const prev = leerJSON("cp_traer", null) || {};
  const e = Object.assign({}, nuevo);
  if(prev.pedido === e.pedido){
    if(prev.inicio) e.inicio = prev.inicio;
    if(prev.fin_local) e.fin_local = prev.fin_local;
    if(prev.visto && !traerEnCurso(e)) e.visto = true;
  }
  if(!traerEnCurso(e) && !e.fin_local && traerEnCurso(prev)) e.fin_local = Date.now();   // lo vio terminar este celular
  return e;
}
function seguirTraer(ms){
  clearTimeout(traerTimer);
  traerTimer = setTimeout(async () => {
    try{
      const e = unirTraer((await postAdmin({accion: "correo_estado"})).traer || {});
      guardarTraer(e); pintarTraer(e);
      if(traerEnCurso(e)) seguirTraer();
      else if(e.estado === "listo") cargarCola(false);     // la lista nueva ya está armada en el servidor: se baja al celular
    }catch(x){ seguirTraer(); }                            // sin señal: se vuelve a intentar
  }, ms ?? 20000);
}
$("btnCpTraerCorreo").addEventListener("click", async () => {
  const b = $("btnCpTraerCorreo"), m = $("cpTraerEstado");
  b.disabled = true;
  try{
    const d = (await postAdmin({accion: "correo_traer"})).traer || {};
    const e = unirTraer(d);
    if(!d.ya_en_curso && !e.inicio) e.inicio = Date.now();
    delete e.visto;
    guardarTraer(e); pintarTraer(e); seguirTraer();
  }catch(x){
    b.disabled = false;
    m.hidden = false; m.style.color = "#ff9a86"; m.textContent = "No se pudo pedir: " + x.message;
  }
});
// Al abrir Ajustes (index.html) o la app: muestra cómo va y, si quedó uno en curso, sigue preguntando
window.reanudarTraer = () => {
  const e = leerJSON("cp_traer", null);
  pintarTraer(e);
  if(traerEnCurso(e)) seguirTraer(1000);
};
reanudarTraer();
$("btnCpVolver").addEventListener("click", () => irMenu("cpMenuFact"));
$("btnCpPorAprobar").addEventListener("click", abrirCola);

/* ---------- Detalle ---------- */
function abrirDetalle(){
  $("cpDetEstado").textContent = "";
  pintarDetalle();
  abrir("cpDet");
  $("cpDetPanel").scrollTop = 0;
}
/* Lo que entra a Siigo por cada producto: cantidad (con factor), costo unitario sin IVA y con IVA */
/* "15", "0,5" o "1/30" → número */
function leerFactor(v){
  const t = String(v || "").trim().replace(",", ".");
  const m = /^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/.exec(t);
  const n = m ? Number(m[1]) / Number(m[2]) : Number(t);
  return n > 0 && isFinite(n) ? n : 0;
}
function detalleTxt(l){
  if(!l.detalle || !l.detalle.length) return "";
  const varios = l.detalle.length > 1;
  return l.detalle.map(d => `<span style="display:block;margin-top:3px;color:#bcd9dc">↳ ${varios ? esc(d.nombre) + ": " : ""}<b>${num(d.cantidad)} und</b> × ${plata(d.costo)}` +
    `${Math.abs(d.costo_iva - d.costo) >= 0.5 ? ` · con IVA <b>${plata(d.costo_iva)}</b>` : " · sin IVA"} c/u</span>`).join("");
}
/* Notas de IVA e impoconsumo de una línea */
function notasIva(l){
  return (l.impoconsumo ? `<br><span style="color:#4fd6a8">🧾 ${esc(l.otros_nom || "Impoconsumo")} ${plata(l.impoconsumo)} sube como impuesto (mayor valor, al costo)</span>` : "") +
    (l.ic_pendiente ? `<br><span style="color:#ffd23f">➕ ${esc(l.otros_nom || "Impoconsumo")} ${plata(l.ic_pendiente)}: lo agregas tú en Siigo (va al costo)</span>` : "") +
    (l.iva_no_reg ? `<br><span style="color:#8fc9ff">IVA ${plata(l.iva_no_reg)} al registro de IVA descontable</span>` : "") + notaIcVenta(l);
}
/* ¿El producto tiene el impoconsumo en la venta (ficha de Siigo) con el valor por unidad de esta factura?
   Apagado: los impuestos al consumo se agregan a mano en cada compra (con la línea de prueba 🧪), no en las fichas. */
const MOSTRAR_IC_VENTA = false;
function notaIcVenta(l){
  if(!MOSTRAR_IC_VENTA || !l.ic_estado) return "";
  if(l.ic_estado === "igual") return `<br><span style="color:#4fd6a8">✓ Impoconsumo en la venta: ${plata(l.ic_ficha)} por unidad, igual a la factura</span>`;
  if(l.ic_estado === "sin_valor") return `<br><span style="color:#4fd6a8">✓ Tiene impoconsumo en la venta</span> <span style="opacity:.75">(la factura trae ${plata(l.ic_unidad)} por unidad: revisa que la ficha tenga ese valor)</span>`;
  if(l.ic_estado === "distinto") return `<br><span style="color:#ffd23f">⚠ Impoconsumo en la venta ${plata(l.ic_ficha)} por unidad, la factura trae ${plata(l.ic_unidad)}: toca la línea para actualizarlo</span>`;
  return `<br><span style="color:#ffd23f">🧾 El producto no tiene el impoconsumo en la venta (se cobra IVA sobre todo el precio): toca la línea para agregarlo · ${plata(l.ic_unidad)} por unidad</span>`;
}
async function ponerIcVenta(l){
  const cambio = l.ic_estado === "distinto" || l.ic_estado === "sin_valor";
  const r = await pedirForm(cambio ? "Actualizar el impoconsumo de la venta" : "Agregar el impoconsumo a la venta", [{id: "v",
    label: `${l.nombre} (${l.codigo}). Impoconsumo por unidad de Siigo: la factura trae ${plata(l.ic_unidad)}` +
      (l.factor && l.factor !== 1 ? ` (ya dividido por el factor ${l.factor < 1 ? "1/" + Math.round(1 / l.factor) : num(l.factor)})` : "") +
      (l.ic_ficha ? `; la ficha tiene ${plata(l.ic_ficha)}` : "") +
      ". Al cliente no le cambia el precio: el IVA de la venta queda solo sobre la base.",
    valor: String(l.ic_unidad || ""), inputmode: "numeric", obligatorio: true,
    validar: v => Number(String(v).replace(/\D/g, "")) > 0 || "Debe ser mayor que 0"}], cambio ? "Actualizar" : "Agregar");
  if(!r) return;
  const valor = Number(String(r.v).replace(/\D/g, ""));
  const d = await conEspera("Cambiando el producto en Siigo…", () => postAdmin({accion: "producto_ic", id: sel.id, codigo: l.codigo, valor}));
  if(!d) return;
  if(d.factura) reemplazar(d.factura);
  $("cpDetEstado").style.color = ""; $("cpDetEstado").textContent = "✓ " + d.mensaje;
  alert("Listo. Antes de vender, haz una venta de prueba de " + l.nombre + " en el POS: el total debe seguir igual y el IVA debe bajar.");
}
function lineaTxt(l){
  if(l.guardando) return `<span style="color:#8fc9ff">⏳ Guardando en segundo plano:</span> ` +
    (l.destino === "MEZCLA" ? `🔀 ${esc(l.nombre)}` : `📦 ${esc(l.nombre)}${l.factor && l.factor !== 1 ? " × " + (l.factor < 1 ? "1/" + Math.round(1 / l.factor) : num(l.factor)) : ""}`);
  if(l.destino === "OBSEQUIO") return `<span style="opacity:.7">Cantidad 0 · no se sube</span>`;
  if(l.destino === "IGNORADA") return `<span style="opacity:.7">🚫 Ignorado · no se sube${l.total_ignorado ? " (" + plata(l.total_ignorado) + ")" : ""} · toca para volver a subirlo</span>`;
  if(l.por_fuera) return `🎁 Bonificación de un producto no facturado: no se sube (queda en las observaciones)` + notasIva(l);
  if(l.bonificacion && l.fusion) return `🎁 Bonificación sumada a la línea ${esc(l.fusion)} (costo promedio)` + notasIva(l);
  const bon = l.bonificacion ? `🎁 Bonificación · ` : "";
  const extra = l.bonif_unidades ? ` · <b>+${num(l.bonif_unidades)} de bonificación</b>, costo promedio ${plata(l.precio)}` : "";
  if(l.destino === "MEZCLA") return bon + (l.precio !== undefined ? `🔀 ${esc(l.nombre)}` + notasIva(l) : `<span style="color:#ff9a86">⚠ ${esc(l.motivo || "mezcla incompleta")}</span>`);
  if(l.destino === "GASTO") return l.precio !== undefined
    ? `🧾 Gasto · ${esc(l.nombre || l.cuenta)}` : `<span style="color:#ff9a86">⚠ ${esc(l.motivo || "gasto sin cuenta")}</span>`;
  if(l.precio === undefined) return bon + `<span style="color:#ff9a86">⚠ ${esc(l.motivo || "sin asociar")}</span> · toca para resolver`;
  return bon + `📦 ${esc(l.nombre)}${l.factor && l.factor !== 1 ? ` · ${num(l.cant)} ${l.factor < 1 ? "÷ " + num(Math.round(1 / l.factor)) : "× " + num(l.factor)} = <b>${num(l.cant_siigo - (l.bonif_unidades || 0))}</b>` : ""}${l.desarme ? " · caja de desarme" : ""}${extra}` +
    (l.factor_auto ? ` · <span style="color:#8fc9ff">factor 1 automático (costo e IVA cuadran)</span>` : "") +
    (l.temporal ? ` · <span style="color:#8fc9ff">asociación temporal</span>` : "") + notasIva(l) +
    (l.alerta ? `<br><span style="color:${l.margen_revisar ? "#ff9a86" : "#ffd23f"}">⚠ ${esc(l.alerta)}</span>` +
      (l.margen_revisar ? `<br><b style="color:#ff9a86">Toca la línea: corrige el factor${l.factor_margen ? " (probable: " + esc(l.factor_margen) + ")" : ""} o marca que el margen está bien</b>` : "") : "");
}
/* Margen por revisar: "El margen está bien" con motivo, o volver a revisarlo */
async function ignorarMargenLinea(l, reactivar){
  let motivo = "";
  if(!reactivar){
    motivo = await preguntar(`${l.nombre} · margen ${num(l.margen_venta)}% sobre la venta`, [
      ["🎁 Bonificación", "El proveedor regaló unidades y el costo promedio bajó", "Bonificación"],
      ["💲 Margen real", "El factor está bien y el producto deja ese margen (ej. encendedores)", "Margen real"],
      ["✏️ Otro motivo", "Lo escribes tú", "otro"]]);
    if(!motivo) return;
    if(motivo === "otro"){
      const r = await pedirForm("¿Por qué el margen está bien?", [{id: "m", label: "Motivo", valor: "", inputmode: "text",
        validar: v => !!v.trim() || "Escribe el motivo"}], "Guardar");
      if(!r) return;
      motivo = r.m;
    }
  }else if(!confirm("¿Volver a revisar el margen de " + l.nombre + "? La factura no se podrá aprobar hasta corregir el factor o ignorarlo.")) return;
  // También las otras líneas del mismo producto en esta factura que estén en el mismo estado
  const iguales = (sel.lineas || []).filter(x => x !== l && x.n !== l.n && l.codigo && x.codigo === l.codigo &&
    (reactivar ? !!x.margen_ignorado : !!x.margen_revisar));
  const lineas = [l].concat(iguales);
  const id = sel.id;
  let d = null;
  for(let i = 0; i < lineas.length; i++){
    const x = lineas[i];
    const r = await conEspera(lineas.length > 1 ? `Guardando ${i + 1} de ${lineas.length}…` : "Guardando…",
      () => postAdmin({accion: "compra_margen_ignorar", id, linea: x.n,
        codigo: x.codigo, nombre: x.nombre, motivo, reactivar: !!reactivar}));
    if(!r) break;
    d = r;
  }
  if(d && d.factura) reemplazar(d.factura);
}
/* Total para comparar con el XML (lo que Lina busca en la factura): lo que sube a Siigo más o menos lo que va por
   fuera, con la misma cuenta que la conciliación del servidor. El título dice qué se sumó o restó. */
function totalComparable(f){
  const t = f.totales || {}, ls = f.lineas || [];
  const ign = ls.filter(l => l.destino === "IGNORADA").reduce((s, l) => s + (Number(l.total_ignorado) || 0), 0);
  const regalo = ls.filter(l => l.regalo).reduce((s, l) => s + (Number(l.subtotal) || 0), 0);
  const ajustes = [
    {signo: "+", nombre: "IVA descontable", valor: Number(t.iva_no_registrado) || 0},
    {signo: "+", nombre: "impoconsumo", valor: Number(t.impoconsumo_pendiente) || 0},
    {signo: "+", nombre: "ignorados", valor: ign},
    {signo: "−", nombre: "bonificaciones", valor: regalo}
  ].filter(a => a.valor >= 0.5);
  const valor = ajustes.reduce((s, a) => s + (a.signo === "+" ? a.valor : -a.valor), Number(t.total) || 0);
  return {valor, ajustado: ajustes.length > 0, detalle: ajustes,
    titulo: "Siigo" + ajustes.map(a => " " + a.signo + " " + a.nombre).join("")};
}
function pintarDetalle(){
  const f = sel; if(!f) return;
  const nota = !!f.es_nota;
  $("cpDetTitulo").textContent = (nota ? "NC · " : "") + f.proveedor;
  const t = f.totales;
  const cmp = totalComparable(f);
  let h = nota ? `<div class="bloque" style="border:2px solid #8fc9ff"><p class="nota" style="margin:0;opacity:1">
    🧾 <b>Nota crédito del proveedor</b>${f.referencia ? ` a la factura <b>${esc(f.referencia)}</b>` : ""}${
      f.compra_afectada ? ` (${esc(f.compra_afectada)} en Siigo)` : ""}.${f.motivo_nota ? `<br>Motivo: ${esc(f.motivo_nota)}` : ""}<br>
    Siigo no deja crear notas crédito de compra por la API: regístrala a mano con la imagen de abajo y toca <b>"Ya la registré en Siigo"</b>.</p>
    <button class="ppal chico" data-imagen="det" style="width:100%;margin-top:10px">🖼 Imagen: cómo debe quedar en Siigo</button></div>` : "";
  h += `<div class="bloque"><h3 style="margin-bottom:4px">${esc(f.numero)}<small>${f.lista ? "✅ lista" : "⚠ con pendientes"}</small></h3>
    <p class="nota" style="margin:0">NIT ${esc(f.nit)} · ${fechaTxt(f.fecha)} · vence ${fechaTxt(f.vence)}${
      f.pdf ? ` · <a href="${esc(f.pdf)}" target="_blank" rel="noopener" style="color:var(--amarillo)">ver PDF</a>` : ""}</p>
    <div class="grilla" style="margin-top:10px">
      <div class="dato"><span>${esc(cmp.titulo)}</span><b>${plata(cmp.valor)}</b><div class="sub">${
        cmp.ajustado ? `en Siigo ${plata(t.total)}${cmp.detalle.map(a => ` ${a.signo} ${plata(a.valor)}`).join("")}<br>` : ""}base ${plata(t.base)} · IVA ${plata(t.iva)}${
        t.impoconsumo ? ` · impoconsumo ${plata(t.impoconsumo)}` : ""}${
        t.impoconsumo_pendiente ? `<br>+ impoconsumo ${plata(t.impoconsumo_pendiente)} que agregas tú = <b>${plata(t.total_final)}</b>` : ""}${
        t.prueba_ic ? `<br><span style="color:#8fc9ff">🧪 Se sube con 1 LINEA DE PRUEBA ($2,19): la borras en Siigo al agregar el impoconsumo</span>` : ""}</div></div>
      <div class="dato"><span>Total XML</span><b>${plata(t.xml)}</b><div class="sub">IVA ${plata(t.xml_iva)}</div></div>
    </div></div>`;
  const pagos = nota ? [] : (cola.pagos || []);
  if(pagos.length){
    if(!f.pagoElegido) f.pagoElegido = pagoDe(f);
    const pg = pagos.find(x => x.id === Number(f.pagoElegido)) || pagos[0];
    h += `<div class="bloque"><h3>¿Cómo la pagaste? <small>siempre arranca de contado · cámbiala si fue a crédito</small></h3>
      <div style="display:flex;flex-direction:column;gap:6px">` + pagos.map(x =>
        `<button class="chip" data-pago="${x.id}" aria-pressed="${x.id === pg.id}" style="text-transform:none;text-align:left">${esc(x.nombre)}</button>`).join("") +
      `</div><p class="nota">${pg.credito ? `<b style="color:#ffd23f">⚠ A crédito: queda en Siigo como cuenta por pagar, vence ${fechaTxt(f.vence)}.</b> ` + esc(AVISO_CREDITO)
        : "Se registra en Siigo pagada con " + (/transfer/i.test(pg.nombre) ? "Pagos por cuenta bancaria" : "Efectivo") + ", sin cuenta por pagar. Queda pagada también en Proveedores."}</p></div>`;
  }
  const malTer = (f.conciliacion || []).find(c => !c.ok && /proveedor no existe|solo como CLIENTE|INACTIVO/i.test(c.texto));
  const botonTer = !malTer ? "" : /no existe/i.test(malTer.texto)
    ? `<button class="ppal chico" data-tercero="crear" style="width:100%;margin-top:8px">➕ Crear proveedor en Siigo con los datos de la factura</button>`
    : `<button class="ppal chico" data-tercero="habilitar" style="width:100%;margin-top:8px">🛠 Habilitarlo como proveedor activo en Siigo</button>`;
  h += `<div class="bloque"><h3>Conciliación <small>antes de subir</small></h3>${(f.conciliacion || []).map(chk).join("")}${botonTer}</div>`;
  if(!nota && (f.lineas || []).some(l => (l.otros || 0) >= 0.5)) h += `<div class="bloque" style="border:2px solid #ffd23f">
    <p class="nota" style="margin:0 0 8px;opacity:1">⚖ Tiene impuestos adicionales al IVA (impoconsumo / IBUA).</p>
    <button class="ppal chico" data-imagen="det" style="width:100%">🖼 Imagen: cómo debe quedar en Siigo</button></div>`;
  if((f.avisos || []).length) h += `<div class="bloque"><h3>Avisos</h3>${f.avisos.map(a => `<p class="nota" style="margin:0 0 6px">⚠ ${esc(a)}</p>`).join("")}</div>`;
  const sinAsociar = (f.lineas || []).filter(l => l.destino !== "OBSEQUIO" && l.destino !== "IGNORADA" && (l.precio === undefined || l.sin_factor)).length;
  // "+" a la derecha del título: más acciones sobre las líneas (por ahora, leer los EAN del PDF con Claude)
  h += `<div class="bloque"><h3>Líneas <span style="display:flex;align-items:center;gap:10px"><small>toca para cambiar</small>
      <button class="sec chico" data-lineas-mas="1" data-sin="${sinAsociar}" aria-label="Más opciones de líneas"
        style="font-size:1.35rem;line-height:1;padding:4px 13px;font-weight:800">+</button></span></h3>` +
    f.lineas.map((l, i) =>
    `<button class="item" data-l="${i}" style="width:100%">
      <span class="cod">${esc(l.n)}</span>
      <span class="nom">${esc(l.desc)}<small>${num(l.cant)} und en la factura${l.iva ? " · IVA " + num(l.iva) + "%" : ""}${l.otros ? " · " + esc(l.otros_nom || "otros imp.") + " " + plata(l.otros) : ""}<br>${lineaTxt(l)}${detalleTxt(l)}</small></span>
      <span class="pre">${plata(l.base)}<small>›</small></span></button>`).join("") +
    // Última línea que se sube cuando hay impuestos distintos al IVA: deja la compra con "Incluye otros Impuestos cargo"
    (t.prueba_ic ? `<div class="item" style="width:100%;opacity:.85;border-style:dashed">
      <span class="cod">🧪</span>
      <span class="nom">LINEA DE PRUEBA: BORRAR<small>${esc(t.codigo_prueba || "")} · 1 und a $1 · IVA 19% + impoconsumo $1<br>
        <span style="color:#8fc9ff">Se sube de última para que Siigo deje poner los impuestos cargo 2. Bórrala en Siigo al agregar los impuestos a mano.</span></small></span>
      <span class="pre">${plata(2.19)}</span></div>` : "") + `</div>`;
  h += nota ? `<p class="nota" style="text-align:center">Asocia los productos como en las facturas: la imagen usa los productos de Siigo y el factor.</p>`
    : `<p class="nota" style="text-align:center">Al aprobar se crea la factura de compra en Siigo. No se envía a la DIAN.</p>`;
  $("cpDetPanel").innerHTML = h;
  const ap = $("btnCpAprobar");
  const guardando = bgPendientesDe(f.id);
  const subiendo = subiendoFC === f.id;   // ya se tocó Aprobar: no se deja tocar otra vez hasta que responda
  ap.disabled = !f.lista || guardando > 0 || subiendo; ap.style.opacity = f.lista && !guardando && !subiendo ? "1" : ".45";
  ap.textContent = subiendo ? "⏳ Subiendo a Siigo… espera" : guardando ? `⏳ Guardando ${guardando} cambio${guardando > 1 ? "s" : ""}… `
    : !f.lista ? "Resuelve los pendientes" : nota ? "Ya la registré en Siigo" : `Aprobar y subir ${plata(t.total)}`;
}
function reemplazar(nueva){
  const lista = nueva.es_nota ? (cola.notas = cola.notas || []) : cola.facturas;
  const i = lista.findIndex(x => x.id === nueva.id);
  if(i >= 0) lista[i] = nueva;
  sel = nueva;
  try{ localStorage.setItem("cp_cola", JSON.stringify(cola)); }catch(e){}
  pintarDetalle(); pintarCola(); pintarNotas();
}
function quitarDeCola(id){
  cola.facturas = cola.facturas.filter(x => x.id !== id);
  cola.notas = (cola.notas || []).filter(x => x.id !== id);
  try{ localStorage.setItem("cp_cola", JSON.stringify(cola)); }catch(e){}
  pintarCola(); pintarNotas(); pintarBotonNotas();
}
async function conEspera(texto, fn){
  const msg = $("cpDetEstado"), t0 = Date.now();
  msg.style.color = ""; msg.textContent = texto;
  const reloj = setInterval(() => { msg.textContent = texto + " " + Math.round((Date.now() - t0) / 1000) + "s"; }, 1000);
  $("cpDetPanel").style.opacity = ".5";
  try{ return await fn(); }
  catch(e){ msg.style.color = "#ff9a86"; msg.textContent = e.message; return null; }
  finally{ clearInterval(reloj); $("cpDetPanel").style.opacity = ""; if(msg.textContent.startsWith(texto)) msg.textContent = ""; }
}

/* Elegir producto del catálogo: pantalla con buscador que filtra mientras escribes (nombre o código)
   y botón para escanear. Devuelve {codigo, nombre} o null si vuelves sin elegir. */
let buscarCtx = null;
function buscarCatalogo(q){
  const t = normal(q).trim(); if(!t) return [];
  const pal = t.split(/\s+/).filter(Boolean), d = t.replace(/\s+/g, "").replace(/^0+(?=\d)/, "");
  const res = productos.filter(p => pal.every(w => normal(p.n).includes(w)) ||
    (d.length >= 2 && ((p.c && normal(p.c).replace(/^0+(?=\d)/, "").includes(d)) || (p.b && normal(p.b).replace(/^0+(?=\d)/, "").includes(d)))));
  // primero los que empiezan con lo escrito
  res.sort((a, b) => (normal(b.n).startsWith(pal[0]) - normal(a.n).startsWith(pal[0])) || a.n.localeCompare(b.n, "es"));
  return res.slice(0, 60);
}
function elegirProducto(titulo, sugeridos, textoBusqueda){
  return new Promise(resolve => {
    buscarCtx = {resolve, volver: (document.querySelector(".pantalla.activa") || {}).id || "cpDet", sugeridos: sugeridos || []};
    $("cpBuscarTitulo").textContent = titulo || "Elegir producto";
    $("cpBuscarCampo").value = "";
    $("cpBuscarNota").textContent = textoBusqueda ? "En la factura: " + textoBusqueda : "";
    pintarBuscar();
    abrir("cpBuscar");
    setTimeout(() => $("cpBuscarCampo").focus(), 120);
  });
}
function terminarBuscar(p){
  const c = buscarCtx; if(!c) return;
  buscarCtx = null;
  ir(c.volver);
  c.resolve(p);
}
function pintarBuscar(){
  if(!buscarCtx) return;
  const q = $("cpBuscarCampo").value.trim();
  const fila = (cod, nom, sub) => `<button class="item" data-pcod="${esc(cod)}" data-pnom="${esc(nom)}" style="width:100%">
    <span class="cod">${esc(cod)}</span><span class="nom">${esc(nom)}<small>${sub || ""}</small></span><span class="pre">›</span></button>`;
  let h = "";
  if(!q){
    if(buscarCtx.sugeridos.length) h += `<p class="nota" style="margin:6px 0">Sugeridos</p>` +
      buscarCtx.sugeridos.map(x => fila(x.codigo, x.nombre, x.aprendido ? "usado antes" : "")).join("");
    h += `<div class="vacio">Escribe parte del nombre o del código, o toca 📷 para escanear.</div>`;
  }else{
    const res = buscarCatalogo(q);
    h = res.length ? res.map(p => fila(p.c || p.b, p.n, (p.b && p.b !== p.c ? "barras " + esc(p.b) + " · " : "") + plata(p.p) +
                                     (p.q != null ? " · " + num(p.q) + " en Siigo" : ""))).join("")
      : `<div class="vacio">No hay productos con "${esc(q)}".<br>Si es un producto nuevo, créalo en Siigo y actualiza el inventario desde Ajustes.</div>`;
  }
  $("cpBuscarItems").innerHTML = h;
}
$("cpBuscarCampo").addEventListener("input", pintarBuscar);
$("cpBuscarCampo").addEventListener("keydown", e => {
  if(e.key !== "Enter") return;
  e.preventDefault();
  const v = e.target.value.trim(), it = buscar(v);          // lector de código de barras: escribe y da Enter
  if(it) return terminarBuscar({codigo: it.c || it.b, nombre: it.n});
  const res = buscarCatalogo(v);
  if(res.length === 1) terminarBuscar({codigo: res[0].c || res[0].b, nombre: res[0].n});
});
$("cpBuscarItems").addEventListener("click", e => {
  const b = e.target.closest("[data-pcod]"); if(!b) return;
  terminarBuscar({codigo: b.dataset.pcod, nombre: b.dataset.pnom});
});
$("btnCpBuscarVolver").addEventListener("click", () => terminarBuscar(null));
$("btnCpBuscarCamara").addEventListener("click", () => abrirCamara("asociar"));
/* La cámara de la app llama a mostrar() y volverDeCamara(); mientras se elige producto, se usan aquí */
const mostrarApp = window.mostrar, volverCamaraApp = window.volverDeCamara;
window.mostrar = function(codigo, volverA){
  if(!buscarCtx) return mostrarApp(codigo, volverA);
  const it = buscar(codigo);
  if(it) return terminarBuscar({codigo: it.c || it.b, nombre: it.n});
  ir("cpBuscar");
  $("cpBuscarCampo").value = String(codigo).trim();
  pintarBuscar();
  $("cpBuscarNota").textContent = "El código " + codigo + " no está en el catálogo de Siigo.";
};
window.volverDeCamara = function(){
  if(buscarCtx && modoCamara === "asociar"){ ir("cpBuscar"); return; }
  return volverCamaraApp();
};
function avisoNuevo(l){
  const f = Number(l.factor) || leerFactor(l.factor_sugerido) || 1;
  const pv = precioSugerido(l, f, ivaDeLinea(l));
  alert(`Producto nuevo: créalo primero en Siigo.\n\nNombre: ${String(l.desc).toUpperCase()}\nCódigo: Escanéalo (el código de barras del producto, no el código del proveedor). ` +
    `Ponlo también en "Código de barras".\nIVA: ${l.iva ? l.iva + "%" : "0% / excluido (verifícalo)"}\n` +
    (pv ? `Precio sugerido: ${plata(pv.precio)} (costo ${plata(pv.costo)} por unidad con impuestos${f !== 1 ? ", con factor " + num(f) : ""}, margen ${pctTxt(pv.margen)})\n` : "") +
    `Categoría: la que corresponda (no se puede cambiar después de la primera venta).\n\nDespués de crearlo, en Inventario toca "Actualizar inventario desde Siigo" y vuelve aquí a asociarlo.`);
}

/* ══════════════ PRODUCTO NUEVO: crearlo en Siigo desde la factura ══════════════
   Nombre e IVA salen de la factura (editables). El código es SIEMPRE el código de barras: se escanea (cámara o lector)
   o se digita. Al crearlo queda asociado a la línea con el factor que pongas. */
let nuevoCtx = null;
const OPC_KEY = "cp_prod_opciones";
const ivaDeLinea = l => !l.iva ? "0X" : Math.round(l.iva) === 5 ? "5" : "19";
const pctIva = t => t === "19" ? 19 : t === "5" ? 5 : 0;
/* Márgenes generales (vienen del servidor, CP.MARGENES) y el último que elegiste */
const MARGENES_DEF = [5, 8, 12, 15];
const margenesApp = () => (cola && Array.isArray(cola.margenes) && cola.margenes.length) ? cola.margenes : MARGENES_DEF;
function margenGuardado(){
  const g = leerJSON("cp_margen", null), m = Number(g);
  return g !== null && g !== "" && m >= 0 && m < 90 ? m : ((cola && cola.margen_defecto) || 8);
}
function guardarMargen(m){ try{ localStorage.setItem("cp_margen", JSON.stringify(m)); }catch(e){} }
const leerMargen = v => { const m = Number(String(v || "").replace(",", ".").replace(/[^\d.]/g, "")); return String(v || "").trim() !== "" && m >= 0 && m < 90 ? m : null; };
const pctTxt = m => num(Math.round(m * 10) / 10) + "%";
/* Precio = costo por unidad CON TODOS los impuestos ÷ (1 − margen), al siguiente múltiplo de $100 (igual que 15_compras.gs) */
const precioConMargen = (costo, m) => costo > 0 && m >= 0 && m < 90 ? Math.ceil(costo / (1 - m / 100) / 100 - 1e-9) * 100 : 0;
/* Costo por unidad de venta con todo: (base + IVA + impoconsumo/IBUA/ICUI) ÷ (cantidad × factor).
   El IVA es el de la factura; si cambias el IVA del producto, se recalcula con el que elegiste. */
function precioSugerido(l, factor, ivaTipo, margen){
  const und = (Number(l.cant) || 0) * (factor || 1);
  const base = Number(l.base) || 0;
  if(!(und > 0) || !(base > 0)) return null;
  const pct = pctIva(ivaTipo), ivaXml = Number(l.iva_xml) || 0;
  const iva = Math.round(Number(l.iva) || 0) === pct && ivaXml > 0 ? ivaXml : base * pct / 100;
  const sinIva = (base + (Number(l.otros) || 0)) / und;
  const costo = (base + iva + (Number(l.otros) || 0)) / und;
  const m = margen == null ? margenGuardado() : margen;
  return {costo, sinIva, margen: m, precio: precioConMargen(costo, m)};
}
async function abrirNuevo(l){
  if(!sel) return;
  nuevoCtx = {l, factId: sel.id};
  abrirFormNuevo();
}
/* Desde Inventario → Catálogo completo (sin factura): lo buscado llena el código (si son números) o el nombre */
window.abrirNuevoCatalogo = function(texto){
  const t = String(texto || "").trim(), esCod = /^\d{4,20}$/.test(t.replace(/\s/g, ""));
  nuevoCtx = {l: {desc: esCod ? "" : t}, catalogo: true, codIni: esCod ? t.replace(/\s/g, "") : ""};
  abrirFormNuevo();
};
async function abrirFormNuevo(){
  const op = leerJSON(OPC_KEY, null);
  pintarNuevo(op);
  $("cpNuevoEstado").style.color = ""; $("cpNuevoEstado").textContent = "";
  abrir("cpNuevo");
  $("cpNuevoPanel").scrollTop = 0;
  setTimeout(() => { if(nuevoCtx) $(nuevoCtx.catalogo && nuevoCtx.codIni ? "npNom" : "npCod").focus(); }, 150);
  if(!op || Date.now() - (op.t || 0) > 864e5){
    try{
      const d = await postAdmin({accion: "producto_opciones"});
      d.t = Date.now();
      try{ localStorage.setItem(OPC_KEY, JSON.stringify(d)); }catch(e){}
      if(nuevoCtx) pintarGrupos(d);
    }catch(e){ if(nuevoCtx && !op){ $("cpNuevoEstado").style.color = "#ff9a86"; $("cpNuevoEstado").textContent = "No se cargaron las categorías: " + e.message; } }
  }
}
function pintarGrupos(op){
  const s = $("npGrupo"); if(!s) return;
  const actual = s.value;
  s.innerHTML = op && op.grupos ? `<option value="">Elige la categoría…</option>` +
    op.grupos.map(g => `<option value="${esc(g.id)}"${String(g.id) === actual ? " selected" : ""}>${esc(g.nombre)}</option>`).join("")
    : `<option value="">Cargando categorías…</option>`;
}
function pintarNuevo(op){
  const l = nuevoCtx.l;
  const ivaT = ivaDeLinea(l);
  const fx0 = l.factor_sugerido || (l.factor && l.factor !== 1 ? l.factor : 1);
  const barrasXml = /^\d{8,14}$/.test(String(l.barras || "")) ? String(l.barras) : "";
  const ivas = [["19", "IVA 19%"], ["5", "IVA 5%"], ["0X", "Excluido (0%)"], ["0E", "Exento (0%)"]];
  const cat = !!nuevoCtx.catalogo;
  $("cpNuevoPanel").innerHTML = `<div class="bloque">
    ${cat ? `<p class="nota" style="margin:0">Producto nuevo desde el catálogo (sin factura). Después de crearlo, la primera compra lo asocias como siempre.</p>` :
    `<p class="nota" style="margin:0">En la factura: <b>${esc(l.desc)}</b><br>${num(l.cant)} und · ${plata(l.base)} sin IVA${l.iva ? " · IVA " + num(l.iva) + "%" : " · sin IVA"}${
      l.otros ? " · " + esc(l.otros_nom || "otros imp.") + " " + plata(l.otros) : ""}</p>`}
    <label class="np-campo" for="npCod">Código de barras</label>
    <div class="np-fila"><input class="buscador" id="npCod" inputmode="numeric" autocomplete="off" placeholder="Escanéalo o digítalo" enterkeyhint="next" value="${esc(nuevoCtx.codIni || "")}">
      <button class="sec" id="npCam" aria-label="Escanear con la cámara" style="flex:none;font-size:1.4rem;padding:0 16px">📷</button></div>
    ${barrasXml ? `<button class="chip" id="npUsarXml" style="margin-top:6px;text-transform:none">Usar el de la factura: ${esc(barrasXml)}</button>` : ""}
    <p class="np-ayuda">Es el código del producto en Siigo${cat ? " y su código de barras" : ""}. No uses el código del proveedor.</p>
    <label class="np-campo" for="npNom">Nombre</label>
    <input class="buscador" id="npNom" autocomplete="off" maxlength="100" value="${esc(String(l.desc || "").toUpperCase())}" style="text-transform:uppercase">
    <label class="np-campo" for="npGrupo">Categoría</label>
    <select class="sel-hora" id="npGrupo"></select>
    <p class="np-ayuda">No se puede cambiar después de la primera venta.</p>
    <label class="np-campo" for="npIva">IVA</label>
    <select class="sel-hora" id="npIva">${cat ? `<option value="">Elige el IVA…</option>` : ""}${ivas.map(([v, t]) => `<option value="${v}"${!cat && v === ivaT ? " selected" : ""}>${t}${!cat && v === ivaT ? " (el de la factura)" : ""}</option>`).join("")}</select>
    ${cat ? `<label class="np-campo" for="npCosto">Costo por unidad con impuestos (opcional)</label>
    <input class="buscador" id="npCosto" inputmode="numeric" autocomplete="off" placeholder="Lo que te cuesta cada unidad, con IVA">
    <p class="np-ayuda">Si lo pones, la app sugiere el precio con el margen. Si no, escribe el precio tú.</p>` :
    `<label class="np-campo" for="npFactor">Factor</label>
    <input class="buscador" id="npFactor" inputmode="text" autocomplete="off" value="${esc(fx0 < 1 ? "1/" + Math.round(1 / fx0) : fx0)}">
    <p class="np-ayuda">Cuántas unidades trae CADA unidad de la factura (no el total). Caja de 25 encendedores que vendes sueltos → 25 · Viene suelto → 1.</p>`}
    <label class="np-campo">Margen sobre la venta</label>
    <div class="np-margenes" id="npMargenes"></div>
    <label class="np-campo" for="npPrecio">Precio de venta (con IVA)</label>
    <input class="buscador" id="npPrecio" inputmode="numeric" autocomplete="off" placeholder="Múltiplo de 100">
    <p class="np-ayuda" id="npSug"></p>
  </div>`;
  nuevoCtx.margen = margenGuardado();
  nuevoCtx.auto = true;                     // el precio lo pone el margen hasta que lo escribas a mano
  pintarGrupos(op);
  pintarMargenesNuevo();
  actualizarSug();
}
/* Botones de margen (5, 8, 12, 15 %) y casilla para escribir otro */
function htmlMargenes(actual, idOtro){
  const ms = margenesApp(), esOtro = actual != null && !ms.some(m => Number(m) === Number(actual));
  return ms.map(m => `<button class="chip" data-margen="${m}" aria-pressed="${Number(m) === Number(actual)}">${pctTxt(Number(m))}</button>`).join("") +
    `<input class="buscador" id="${idOtro}" inputmode="decimal" autocomplete="off" placeholder="Otro %" value="${esOtro ? esc(String(actual)) : ""}"` +
    `${esOtro ? ' style="border-color:var(--amarillo)"' : ""}>`;
}
function pintarMargenesNuevo(){
  if(!nuevoCtx || !$("npMargenes")) return;
  $("npMargenes").innerHTML = htmlMargenes(nuevoCtx.margen, "npMargenOtro");
}
function marcarMargenes(cont, actual, idOtro){
  cont.querySelectorAll("[data-margen]").forEach(b => b.setAttribute("aria-pressed", String(Number(b.dataset.margen) === Number(actual))));
  const o = $(idOtro);
  if(o) o.style.borderColor = actual != null && !margenesApp().some(m => Number(m) === Number(actual)) ? "var(--amarillo)" : "";
}
/* Catálogo: el costo lo escribes tú (por unidad, con todos los impuestos) */
function costoCatalogo(){
  const v = $("npCosto") ? Number(String($("npCosto").value).replace(/\D/g, "")) : 0;
  return v > 0 ? v : 0;
}
function sugCatalogo(){
  const costo = costoCatalogo(), m = nuevoCtx.margen == null ? margenGuardado() : nuevoCtx.margen;
  return costo ? {costo, sinIva: costo, margen: m, precio: precioConMargen(costo, m)} : null;
}
function actualizarSug(){
  if(!nuevoCtx || !$("npSug")) return;
  const f = nuevoCtx.catalogo ? 1 : leerFactor($("npFactor").value);
  const pv = nuevoCtx.catalogo ? sugCatalogo() : f ? precioSugerido(nuevoCtx.l, f, $("npIva").value, nuevoCtx.margen) : null;
  if(pv && nuevoCtx.auto && pv.precio) $("npPrecio").value = pv.precio;
  const precio = Number(String($("npPrecio").value).replace(/\D/g, ""));
  const real = pv && precio > 0 ? (1 - pv.costo / precio) * 100 : null;
  $("npSug").innerHTML = !f ? `<span style="color:#ff9a86">Escribe el factor (15 o 1/30)</span>`
    : pv ? `Costo por unidad con impuestos: <b>${plata(pv.costo)}</b>` +
           (Math.abs(pv.costo - pv.sinIva) > 0.5 ? ` (${plata(pv.sinIva)} sin IVA)` : "") + `<br>` +
           `Sugerido al ${pctTxt(pv.margen)}: <b>${plata(pv.precio)}</b>` +
           (!nuevoCtx.auto && precio !== pv.precio ? ` <button class="chip" id="npUsarSug" style="text-transform:none;padding:4px 10px">Usar</button>` : "") +
           (real != null ? `<br>Con ${plata(precio)} el margen queda en <b style="color:${real < 0 ? "#ff9a86" : "inherit"}">${pctTxt(real)}</b> sobre la venta` : "")
    : nuevoCtx.catalogo ? "Pon el costo para ver el precio sugerido, o escribe el precio." : "";
}
function ponerCodigoNuevo(c){
  const v = String(c || "").replace(/\s/g, "");
  ir("cpNuevo");
  $("npCod").value = v;
  const ya = buscar(v);
  $("cpNuevoEstado").style.color = ya ? "#ffd23f" : "";
  $("cpNuevoEstado").textContent = ya ? "⚠ Ese código ya existe: " + ya.n : "Código " + v + " listo";
  if(navigator.vibrate) navigator.vibrate(40);
}
$("cpNuevoPanel").addEventListener("input", e => {
  if(!nuevoCtx) return;
  if(e.target.id === "npFactor" || e.target.id === "npCosto") actualizarSug();
  else if(e.target.id === "npPrecio"){ nuevoCtx.auto = !String(e.target.value).trim(); actualizarSug(); }
  else if(e.target.id === "npMargenOtro"){
    const m = leerMargen(e.target.value);
    if(m == null) return;
    nuevoCtx.margen = m; nuevoCtx.auto = true; guardarMargen(m);
    marcarMargenes($("npMargenes"), m, "npMargenOtro");
    actualizarSug();
  }
});
$("cpNuevoPanel").addEventListener("change", e => { if(e.target.id === "npIva") actualizarSug(); });
$("cpNuevoPanel").addEventListener("keydown", e => {
  if(e.key === "Enter" && e.target.id === "npCod"){ e.preventDefault(); ponerCodigoNuevo(e.target.value); $("npNom").focus(); }
});
$("cpNuevoPanel").addEventListener("click", e => {
  if(e.target.closest("#npCam")) return abrirCamara("asociar");
  if(e.target.closest("#npUsarXml") && nuevoCtx) return ponerCodigoNuevo(nuevoCtx.l.barras);
  const bm = e.target.closest("[data-margen]");
  if(bm && nuevoCtx){
    nuevoCtx.margen = Number(bm.dataset.margen); nuevoCtx.auto = true; guardarMargen(nuevoCtx.margen);
    if($("npMargenOtro")) $("npMargenOtro").value = "";
    marcarMargenes($("npMargenes"), nuevoCtx.margen, "npMargenOtro");
    return actualizarSug();
  }
  if(e.target.closest("#npUsarSug") && nuevoCtx){ nuevoCtx.auto = true; actualizarSug(); }
});
$("btnCpNuevoVolver").addEventListener("click", () => {
  const cat = nuevoCtx && nuevoCtx.catalogo;
  nuevoCtx = null;
  if(cat) abrirLista(false); else ir("cpDet");
});
/* La cámara y el lector de código de barras llenan el código mientras la pantalla está abierta */
const mostrarAntesNuevo = window.mostrar, volverAntesNuevo = window.volverDeCamara;
window.mostrar = function(codigo, volverA){
  if(nuevoCtx) return ponerCodigoNuevo(codigo);
  return mostrarAntesNuevo(codigo, volverA);
};
window.volverDeCamara = function(){
  if(nuevoCtx){ ir("cpNuevo"); return; }
  return volverAntesNuevo();
};
$("btnCpNuevoCrear").addEventListener("click", async () => {
  if(nuevoCtx && nuevoCtx.catalogo) return crearDesdeCatalogo();
  const c = nuevoCtx; if(!c || !sel) return;
  const l = c.l, msg = $("cpNuevoEstado");
  const malo = t => { msg.style.color = "#ff9a86"; msg.textContent = t; };
  const cod = $("npCod").value.replace(/\s/g, "");
  const nombre = $("npNom").value.trim().replace(/\s+/g, " ").toUpperCase();
  const grupo = $("npGrupo").value, iva = $("npIva").value;
  const factor = leerFactor($("npFactor").value);
  const precio = Number(String($("npPrecio").value).replace(/\D/g, ""));
  if(!/^\d{4,20}$/.test(cod)) return malo("Escanea o digita el código de barras (solo números)");
  const ya = buscar(cod);
  if(ya){
    if(!confirm(`El código ${cod} ya existe: ${ya.n}.\n\n¿Asociar esta línea a ese producto con factor ${$("npFactor").value || 1}?`)) return;
    const f2 = factor || 1;
    nuevoCtx = null; ir("cpDet");
    return bgEncolar({tipo: "asociar", factId: sel.id, clave: l.clave,
      cuerpo: {accion: "compra_asociar", id: sel.id, linea: l.clave, codigo: ya.c || ya.b, factor: f2,
               proveedor: sel.proveedor, descripcion: l.desc, codProv: l.codProv, barras: l.barras},
      patch: {codigo: ya.c || ya.b, nombre: ya.n, factor: f2, sin_factor: false, destino: "INVENTARIO"},
      texto: `${l.desc} → ${ya.n} × ${num(f2)}`, doc: sel.proveedor + " · " + sel.numero});
  }
  if(!/^\d{8}$|^\d{12,14}$/.test(cod) && !confirm(`El código ${cod} tiene ${cod.length} dígitos (los códigos de barras suelen tener 8, 12 o 13). ¿Seguir?`)) return;
  if(!nombre) return malo("Falta el nombre");
  if(!grupo) return malo("Elige la categoría");
  if(!factor) return malo("Escribe el factor (15 o 1/30)");
  if(!(precio > 0)) return malo("Pon el precio de venta");
  if(precio % 100) return malo("El precio debe ser múltiplo de 100");
  const nomGrupo = $("npGrupo").selectedOptions[0].textContent, nomIva = $("npIva").selectedOptions[0].textContent.replace(" (el de la factura)", "");
  const pv = precioSugerido(l, factor, iva, c.margen);
  const mReal = pv ? (1 - pv.costo / precio) * 100 : null;
  if(mReal != null && mReal < 0 && !confirm(`⚠ Con ${plata(precio)} lo vendes por debajo del costo (${plata(pv.costo)} con impuestos). ¿Seguir?`)) return;
  if(!confirm(`¿Crear en Siigo?\n\n${nombre}\nCódigo: ${cod}\nCategoría: ${nomGrupo} (no se puede cambiar después de la primera venta)\n${nomIva} · precio ${plata(precio)}\n` +
    `Factor ${$("npFactor").value} → ${num((Number(l.cant) || 0) * factor)} und en Siigo` +
    (pv ? `\nCosto ${plata(pv.costo)} por unidad con impuestos · margen ${pctTxt(mReal)} sobre la venta` : ""))) return;
  const btn = $("btnCpNuevoCrear"), t0 = Date.now();
  btn.disabled = true; msg.style.color = "";
  const reloj = setInterval(() => { msg.textContent = "Creando en Siigo… " + Math.round((Date.now() - t0) / 1000) + "s"; }, 1000);
  msg.textContent = "Creando en Siigo…";
  try{
    const d = await postAdmin({accion: "producto_crear", id: sel.id, linea: l.clave, codigo: cod, nombre, grupo, iva, precio,
                               factor, proveedor: sel.proveedor, descripcion: l.desc});
    try{ productos.push({c: d.producto.codigo, b: d.producto.codigo, n: d.producto.nombre, p: d.producto.precio, q: 0}); }catch(e){}
    nuevoCtx = null;
    ir("cpDet");
    if(d.factura) reemplazar(d.factura);
    $("cpDetEstado").style.color = ""; $("cpDetEstado").textContent = "✓ " + d.mensaje;
  }catch(e){ malo(e.message); }
  finally{ clearInterval(reloj); btn.disabled = false; }
});

/* Crear sin factura (Catálogo completo): el servidor crea el producto y no asocia nada */
async function crearDesdeCatalogo(){
  const c = nuevoCtx, msg = $("cpNuevoEstado");
  const malo = t => { msg.style.color = "#ff9a86"; msg.textContent = t; };
  const cod = $("npCod").value.replace(/\s/g, "");
  const nombre = $("npNom").value.trim().replace(/\s+/g, " ").toUpperCase();
  const grupo = $("npGrupo").value, iva = $("npIva").value;
  const precio = Number(String($("npPrecio").value).replace(/\D/g, ""));
  if(!/^\d{4,20}$/.test(cod)) return malo("Escanea o digita el código de barras (solo números)");
  const ya = buscar(cod);
  if(ya) return malo("⚠ Ese código ya existe: " + ya.n);
  if(!/^\d{8}$|^\d{12,14}$/.test(cod) && !confirm(`El código ${cod} tiene ${cod.length} dígitos (los códigos de barras suelen tener 8, 12 o 13). ¿Seguir?`)) return;
  if(!nombre) return malo("Falta el nombre");
  if(!grupo) return malo("Elige la categoría");
  if(!iva) return malo("Elige el IVA");
  if(!(precio > 0)) return malo("Pon el precio de venta");
  if(precio % 100) return malo("El precio debe ser múltiplo de 100");
  const nomGrupo = $("npGrupo").selectedOptions[0].textContent, nomIva = $("npIva").selectedOptions[0].textContent;
  const costo = costoCatalogo(), mReal = costo ? (1 - costo / precio) * 100 : null;
  if(mReal != null && mReal < 0 && !confirm(`⚠ Con ${plata(precio)} lo vendes por debajo del costo (${plata(costo)}). ¿Seguir?`)) return;
  if(!confirm(`¿Crear en Siigo?\n\n${nombre}\nCódigo: ${cod}\nCategoría: ${nomGrupo} (no se puede cambiar después de la primera venta)\n${nomIva} · precio ${plata(precio)}` +
    (costo ? `\nCosto ${plata(costo)} · margen ${pctTxt(mReal)} sobre la venta` : ""))) return;
  const btn = $("btnCpNuevoCrear"), t0 = Date.now();
  btn.disabled = true; msg.style.color = "";
  const reloj = setInterval(() => { msg.textContent = "Creando en Siigo… " + Math.round((Date.now() - t0) / 1000) + "s"; }, 1000);
  msg.textContent = "Creando en Siigo…";
  try{
    const d = await postAdmin({accion: "producto_crear", codigo: cod, nombre, grupo, iva, precio, factor: 1});
    const nuevo = {c: d.producto.codigo, b: d.producto.codigo, n: d.producto.nombre, p: d.producto.precio, q: 0,
                   iva: iva === "19" ? 19 : iva === "5" ? 5 : 0, cat: ""};
    // Queda en la lista y se encuentra por código o escaneándolo hasta que se actualice el inventario
    try{
      productos.push(nuevo); productos.sort((a, b) => a.n.localeCompare(b.n, "es"));
      catalogo.set(nuevo.b.replace(/^0+/, ""), nuevo); catalogo.set("#" + nuevo.c, nuevo);
    }catch(e){}
    if(c === nuevoCtx) nuevoCtx = null;
    alert("✓ " + d.mensaje + "\n\nYa aparece en el catálogo. Para que traiga todos sus datos de Siigo, toca \"Actualizar inventario desde Siigo\" en Ajustes.");
    $("buscador").value = d.producto.codigo;
    abrirLista(false);
  }catch(e){ malo(e.message); }
  finally{ clearInterval(reloj); btn.disabled = false; }
}

/* ══════════════ AJUSTE DE PRECIOS (Compras → Ajuste de precios) ══════════════
   Todos los productos con compra en Siigo (últimos 120 días), con el costo de su ÚLTIMA compra (con IVA y los otros
   impuestos) y el margen que deja su precio de hoy. Los botones filtran por franja de margen:
   5% → menor que 5% · 8% → entre 5% y 8% · … · >15% → mayor que 15% · Otro → menor que el que escribas.
   Desde cada producto: cambiar el precio en Siigo con el margen que elijas, ver el PDF de la factura o ignorarlo
   (vuelve a salir con su próxima compra). El margen elegido queda en Compras_app → PRECIOS_AJUSTADOS. */
const PR_KEY = "cp_ajuste_precios2";
let prDatos = leerJSON(PR_KEY, null), prCargando = false;
let prFiltro = leerJSON("cp_pr_filtro", null), prVerIgn = false;
function prBandas(){
  const ms = margenesApp().map(Number).sort((a, b) => a - b), ult = ms[ms.length - 1];
  const b = [{k: "b0", t: pctTxt(ms[0]), min: -Infinity, max: ms[0], txt: `Margen menor que ${pctTxt(ms[0])} (incluye los que están a pérdida)`}];
  for(let i = 1; i < ms.length; i++)
    b.push({k: "b" + i, t: pctTxt(ms[i]), min: ms[i - 1], max: ms[i], txt: `Margen mayor que ${pctTxt(ms[i - 1])} y menor que ${pctTxt(ms[i])}`});
  return b;
}
/* Están por ajustar solo los que quedan por debajo del margen general más alto (15%) y cuyo precio NO es exactamente
   el de uno de los márgenes generales (costo ÷ 0,95 · 0,92 · 0,88 · 0,85 al siguiente múltiplo de $100).
   Por el redondeo a $100 el margen real queda un poco por encima (ej. al 8% puede dar 8,6%): eso cuenta como exacto. */
const margenTope = () => Math.max.apply(null, margenesApp().map(Number));
/* Margen general con el que da exacto el precio de hoy, o null. El costo llega redondeado: se mira ±$0,5 */
const margenExacto = p => margenesApp().map(Number).find(m =>
  p.precio_actual >= precioConMargen(p.costo - 0.5, m) && p.precio_actual <= precioConMargen(p.costo + 0.5, m));
const porAjustar = p => p.margen_actual < margenTope() && margenExacto(p) == null;
const prLista = () => ((prDatos && prDatos.productos) || []).filter(porAjustar);
function prBandaActual(){
  if(prFiltro && prFiltro.otro != null) return {k: "otro", min: -Infinity, max: Math.min(prFiltro.otro, margenTope()),
    txt: `Margen menor que ${pctTxt(Math.min(prFiltro.otro, margenTope()))}`};
  const bs = prBandas();
  return bs.find(b => prFiltro && b.k === prFiltro.k) || bs[0];
}
const enBanda = (p, b) => p.margen_actual >= b.min && p.margen_actual < b.max;
function abrirPrecios(){
  abrir("cpPrecios");
  pintarFiltrosPrecios();
  pintarPrecios();
  if(!prDatos || Date.now() - (prDatos.t || 0) > 3 * 36e5) cargarPrecios();
}
async function cargarPrecios(){
  if(prCargando) return;
  prCargando = true;
  const est = $("cpPrEstado"), t0 = Date.now();
  est.style.color = "";
  const reloj = setInterval(() => { est.textContent = `Revisando las compras en Siigo… ${Math.round((Date.now() - t0) / 1000)}s`; }, 1000);
  est.textContent = "Revisando las compras en Siigo…";
  pintarPrecios();
  try{
    const d = await postAdmin({accion: "compras_ajuste_precios"});
    if(!d || d.ok === false) throw new Error((d && d.error) || "Sin respuesta del servidor");
    d.t = Date.now();
    prDatos = d;
    guardarPrecios();
    est.textContent = "";
  }catch(e){
    est.style.color = "#ff9a86";
    est.textContent = /accion|acción|desconocid/i.test(e.message) ? "Actualiza el servidor (15_compras.gs v55) y crea una nueva versión de la implementación" : e.message;
  }finally{
    clearInterval(reloj); prCargando = false;
    pintarFiltrosPrecios(); pintarPrecios();
  }
}
function guardarPrecios(){ try{ localStorage.setItem(PR_KEY, JSON.stringify(prDatos)); }catch(e){} }
function pintarFiltrosPrecios(){
  const lista = prLista(), vivos = lista.filter(p => !p.ignorado), act = prBandaActual();
  const nIgn = lista.length - vivos.length;
  $("cpPrMargenes").innerHTML = prBandas().map(b =>
    `<button class="chip" data-banda="${b.k}" aria-pressed="${!prVerIgn && act.k === b.k}">${esc(b.t)}${prDatos ? " · " + vivos.filter(p => enBanda(p, b)).length : ""}</button>`).join("") +
    `<input class="buscador" id="cpPrOtro" inputmode="decimal" autocomplete="off" placeholder="Otro %" value="${prFiltro && prFiltro.otro != null ? esc(String(prFiltro.otro)) : ""}"` +
    `${!prVerIgn && act.k === "otro" ? ' style="border-color:var(--amarillo)"' : ""}>` +
    (nIgn ? `<button class="chip" data-banda="ign" aria-pressed="${prVerIgn}" style="text-transform:none">Ignorados · ${nIgn}</button>` : "");
  const n = prVerIgn ? nIgn : vivos.filter(p => enBanda(p, act)).length;
  $("cpPrFiltroTxt").textContent = prVerIgn ? `Ignorados hasta su próxima compra · ${n}` : `${act.txt} · ${n} producto${n === 1 ? "" : "s"}`;
}
function filtroPrecios(){
  const q = normal($("cpPrBuscar").value || "").trim();
  const act = prBandaActual();
  let lista = prLista().filter(p => prVerIgn ? !!p.ignorado : !p.ignorado && enBanda(p, act));
  if(q){
    const pal = q.split(/\s+/);
    lista = lista.filter(p => { const t = normal([p.nombre, p.codigo, p.barras, p.factura.proveedor, p.factura.numero].join(" ")); return pal.every(w => t.includes(w)); });
  }
  return lista;
}
function pintarPrecios(){
  const cont = $("cpPrItems");
  if(!prDatos){ cont.innerHTML = `<div class="vacio">${prCargando ? "Cargando…" : "Toca ↻ para revisar los precios."}</div>`; return; }
  const lista = filtroPrecios(), d = prDatos, act = prBandaActual();
  const hace = Math.round((Date.now() - (d.t || 0)) / 6e4);
  const meta = !prVerIgn && isFinite(act.max) ? act.max : null;      // margen de arriba de la franja: precio para llegar a él
  const viejo = (d.version_servidor || 0) < SERVIDOR_MINIMO;
  cont.innerHTML = (viejo ? `<div class="bloque" style="border:2px solid var(--rojo)"><p class="nota" style="margin:0;opacity:1">
      ⚠ <b>El servidor no está actualizado</b> (versión ${d.version_servidor || "anterior a la 56"}, se necesita ${SERVIDOR_MINIMO}), por eso no
      sale el costo sin IVA. En Apps Script: pega 15_compras.gs → Implementar → Gestionar implementaciones → ✏️ → Versión: <b>Nueva versión</b> →
      Implementar. Luego toca ↻ aquí.</p></div>` : "") +
    `<p class="nota" style="margin:6px 0">Compras desde el ${esc(d.desde)} · revisado ${hace < 1 ? "ahora" : "hace " + (hace < 60 ? hace + " min" : Math.round(hace / 60) + " h")}.</p>` +
    (lista.length ? lista.map(p => {
      const f = p.factura || {}, i = d.productos.indexOf(p), perdida = p.margen_actual < 0;
      const pm = meta != null ? precioConMargen(p.costo, meta) : 0;
      const me = p.margen_elegido;
      return `<div class="pr-fila">
        <div class="pr-nom">${esc(p.nombre)}</div>
        <div class="pr-sub">Código ${esc(p.codigo)}${p.barras && p.barras !== p.codigo ? " · barras " + esc(p.barras) : ""}</div>
        <div class="pr-precios">Precio de venta <b>${plata(p.precio_actual)}</b> · margen
          <b style="color:${perdida ? "#ff9a86" : "inherit"}">${pctTxt(p.margen_actual)}</b>${perdida ? " ⚠ a pérdida" : ""}</div>
        ${prDesglose(p)}
        ${pm && pm > p.precio_actual ? `<div class="pr-sub">Al ${pctTxt(meta)}: <b style="color:var(--amarillo)">${plata(pm)}</b> (sube ${plata(pm - p.precio_actual)})</div>` : ""}
        ${me ? `<div class="pr-sub">Último cambio en la app: ${plata(me.precio)}${me.margen != null && !isNaN(me.margen) ? " al " + pctTxt(me.margen) : ""} · ${esc(me.fecha || "")}</div>` : ""}
        <div class="pr-sub">Última factura: ${esc(f.proveedor || "")}${f.numero ? " · " + esc(f.numero) : ""} · ${esc(f.fecha || "")}` +
          `${f.doc_siigo ? " · " + esc(f.doc_siigo) : ""}${f.cantidad ? " · " + num(f.cantidad) + " und" : ""}</div>
        ${p.ignorado ? `<div class="pr-sub" style="color:#ffd23f">Ignorado: ${esc(p.ignorado.motivo || "")} · ${esc(p.ignorado.fecha || "")}${p.ignorado.quien ? " · " + esc(p.ignorado.quien) : ""}</div>` : ""}
        <div class="pr-acciones">
          <button class="chip" data-pr-precio="${i}">Cambiar precio</button>
          ${f.por_app === false && !f.pdf ? `<span class="pr-sub" style="align-self:center">✋ Subida a mano</span>` : `<button class="chip" data-pr-pdf="${i}">📄 Ver factura</button>`}
          ${p.ignorado ? `<button class="chip" data-pr-volver="${i}">Mostrar otra vez</button>` : `<button class="chip" data-pr-ign="${i}">Ignorar</button>`}
        </div>
      </div>`;
    }).join("") : `<div class="vacio">${prCargando ? "Cargando…" : prVerIgn ? "No hay productos ignorados." : "No hay productos en esta franja."}</div>`) +
    (d.nota ? `<p class="np-ayuda" style="margin:10px 2px">${esc(d.nota)}</p>` : "");
}
/* Costo por unidad de la última compra, claro: sin IVA + IVA + otros impuestos = costo total */
function prDesglose(p){
  if(p.costo_sin_iva == null) return `<div class="pr-sub">Costo con impuestos ${plata(p.costo)} · <span style="color:#ff9a86">falta el costo sin IVA: ver el aviso de arriba</span></div>`;
  const fila = (t, v, fuerte) => `<tr${fuerte ? ' class="pr-total"' : ""}><td>${t}</td><td>${plata(v)}</td></tr>`;
  return `<table class="pr-costos">
    ${fila("Costo sin IVA", p.costo_sin_iva)}
    ${fila("+ IVA" + (p.iva_pct ? " " + num(p.iva_pct) + "%" : ""), p.iva || 0)}
    ${p.otros ? fila("+ Otros impuestos (impoconsumo, IBUA…)", p.otros) : ""}
    ${fila("= Costo con impuestos", p.costo, true)}
  </table>`;
}
function prEstado(t, malo){ const e = $("cpPrEstado"); e.style.color = malo ? "#ff9a86" : ""; e.textContent = t; }
async function prConEspera(texto, fn){
  const t0 = Date.now();
  prEstado(texto);
  const reloj = setInterval(() => prEstado(texto + " " + Math.round((Date.now() - t0) / 1000) + "s"), 1000);
  $("cpPrItems").style.opacity = ".5";
  try{ return await fn(); }
  catch(e){ prEstado(e.message, true); return null; }
  finally{ clearInterval(reloj); $("cpPrItems").style.opacity = ""; if($("cpPrEstado").textContent.startsWith(texto)) prEstado(""); }
}
/* Cambiar el precio en Siigo: eliges el margen (o escribes el margen o el precio) */
async function prCambiarPrecio(p){
  const ms = margenesApp().map(Number);
  const op = m => {
    const precio = precioConMargen(p.costo, m), dif = precio - p.precio_actual;
    return {t: `${pctTxt(m)} → ${plata(precio)}`, sub: dif === 0 ? "Igual al precio de hoy" : (dif > 0 ? "Sube " : "Baja ") + plata(Math.abs(dif)), v: {precio, margen: m}};
  };
  const elegido = await new Promise(ok => elegir(`${p.nombre} · hoy ${plata(p.precio_actual)} (${pctTxt(p.margen_actual)}) · costo ` +
    (p.costo_sin_iva != null ? `${plata(p.costo_sin_iva)} sin IVA, ` : "") + `${plata(p.costo)} con impuestos`,
    ms.map(op).map(o => ({t: o.t, sub: o.sub, fn: () => ok(o.v)})).concat([
      {t: "Otro margen…", sub: "Escribe el % sobre la venta", fn: () => {
        const m = leerMargen(prompt("Margen sobre la venta (%)", ""));
        ok(m == null ? null : op(m).v);
      }},
      {t: "Escribir el precio…", sub: "Múltiplo de $100", fn: () => {
        const v = Number(String(prompt("Precio de venta con IVA", String(p.precio_actual)) || "").replace(/\D/g, ""));
        ok(v > 0 ? {precio: v, margen: null} : null);
      }}])));
  if(!elegido) return;
  const {precio} = elegido;
  if(precio % 100) return alert("El precio debe ser múltiplo de 100");
  if(precio === p.precio_actual) return alert("Ese ya es el precio de hoy.");
  const mReal = (1 - p.costo / precio) * 100;
  if(mReal < 0 && !confirm(`⚠ Con ${plata(precio)} queda por debajo del costo (${plata(p.costo)}). ¿Seguir?`)) return;
  if(!confirm(`¿Cambiar el precio en Siigo?\n\n${p.nombre}\n${plata(p.precio_actual)} → ${plata(precio)}\nCosto ${plata(p.costo)} · margen ${pctTxt(mReal)} sobre la venta` +
    (elegido.margen != null ? ` (elegiste ${pctTxt(elegido.margen)})` : ""))) return;
  const f = p.factura || {};
  const d = await prConEspera("Cambiando el precio en Siigo…", () => postAdmin({accion: "producto_precio", codigo: p.codigo, nombre: p.nombre, precio,
    margen: elegido.margen, costo: p.costo, doc: f.doc_siigo, proveedor: f.proveedor, factura: f.numero}));
  if(!d) return;
  p.precio_actual = d.precio;
  p.margen_actual = Math.round((1 - p.costo / d.precio) * 1000) / 10;
  p.margen_elegido = {margen: elegido.margen, fecha: "hoy", precio: d.precio};
  try{ productos.filter(x => x.c === p.codigo || x.b === p.codigo).forEach(x => { x.p = d.precio; }); }catch(e){}
  guardarPrecios();
  pintarFiltrosPrecios(); pintarPrecios();
  prEstado("✓ " + d.mensaje);
}
/* PDF de la última factura: la ventana se abre ya (si no, el celular la bloquea) y luego se carga el PDF */
async function prVerPdf(p){
  const f = p.factura || {};
  if(f.pdf){ window.open(f.pdf, "_blank"); return; }
  const w = window.open("", "_blank");
  const d = await prConEspera("Buscando el PDF…", () => postAdmin({accion: "compra_pdf", doc: f.doc_siigo, nit: f.nit, numero: f.numero}));
  if(!d || !d.url){ if(w) w.close(); return; }
  f.pdf = d.url; guardarPrecios();
  if(w) w.location.href = d.url; else window.open(d.url, "_blank");
}
async function prIgnorar(p, volver){
  let motivo = "";
  if(!volver){
    motivo = prompt(`Ignorar ${p.nombre} hasta su próxima compra.\n\n¿Por qué? (opcional: ej. precio de competencia, se vende así, promoción)`, "");
    if(motivo === null) return;
  }
  const d = await prConEspera("Guardando…", () => postAdmin({accion: "precio_ignorar", codigo: p.codigo, nombre: p.nombre,
    doc: (p.factura || {}).doc_siigo, costo: p.costo, motivo, reactivar: !!volver}));
  if(!d) return;
  p.ignorado = volver ? null : (d.ignorado || {motivo: motivo || "ignorado", fecha: "hoy"});
  guardarPrecios();
  pintarFiltrosPrecios(); pintarPrecios();
  prEstado("✓ " + d.mensaje);
}
$("cpPrItems").addEventListener("click", e => {
  const b = e.target.closest("[data-pr-precio],[data-pr-pdf],[data-pr-ign],[data-pr-volver]"); if(!b || !prDatos) return;
  const p = prDatos.productos[Number(b.dataset.prPrecio || b.dataset.prPdf || b.dataset.prIgn || b.dataset.prVolver)];
  if(!p) return;
  if(b.dataset.prPrecio != null) prCambiarPrecio(p);
  else if(b.dataset.prPdf != null) prVerPdf(p);
  else if(b.dataset.prIgn != null) prIgnorar(p, false);
  else prIgnorar(p, true);
});
$("cpPrMargenes").addEventListener("click", e => {
  const b = e.target.closest("[data-banda]"); if(!b) return;
  if(b.dataset.banda === "ign") prVerIgn = !prVerIgn;
  else { prVerIgn = false; prFiltro = {k: b.dataset.banda}; try{ localStorage.setItem("cp_pr_filtro", JSON.stringify(prFiltro)); }catch(e){} }
  pintarFiltrosPrecios(); pintarPrecios();
});
let tPrOtro = null;
$("cpPrMargenes").addEventListener("input", e => {
  if(e.target.id !== "cpPrOtro") return;
  clearTimeout(tPrOtro);
  tPrOtro = setTimeout(() => {
    const m = leerMargen(e.target.value);
    if(m == null) return;
    prVerIgn = false; prFiltro = {k: "otro", otro: m};
    try{ localStorage.setItem("cp_pr_filtro", JSON.stringify(prFiltro)); }catch(err){}
    pintarFiltrosPrecios(); pintarPrecios();
    const o = $("cpPrOtro"); if(o){ o.focus(); o.setSelectionRange(o.value.length, o.value.length); }
  }, 700);                                                   // espera a que termines de escribir
});
$("cpPrBuscar").addEventListener("input", pintarPrecios);
$("btnCpPrActualizar").addEventListener("click", () => cargarPrecios());
$("btnCpPrVolver").addEventListener("click", () => irMenu("compras"));
$("btnCpPrCompartir").addEventListener("click", async () => {
  const lista = filtroPrecios();
  if(!lista.length) return alert("No hay productos en la lista.");
  const titulo = prVerIgn ? "Ignorados" : prBandaActual().txt;
  const txt = `*Ajuste de precios · ${titulo}*\n` + lista.map(p =>
    `• ${p.nombre} (${p.codigo}): precio ${plata(p.precio_actual)} · costo sin IVA ${plata(p.costo_sin_iva != null ? p.costo_sin_iva : p.costo)} · ` +
    `con impuestos ${plata(p.costo)} · margen ${pctTxt(p.margen_actual)} · ` +
    `${p.factura.proveedor || ""} ${p.factura.numero || ""} ${p.factura.fecha || ""}`.trim()).join("\n");
  try{
    if(navigator.share) await navigator.share({text: txt});
    else { await navigator.clipboard.writeText(txt); alert("Lista copiada."); }
  }catch(e){ if(e && e.name !== "AbortError") alert("No se pudo compartir: " + e.message); }
});

/* Una línea del proveedor repartida en 2 o más productos con cantidades fijas.
   (Si los sabores vienen al azar, mejor regístrala como caja y usa Desarmes.) */
const preguntar = (titulo, ops) => new Promise(ok => elegir(titulo, ops.map(([t, sub, v]) => ({t, sub, fn: () => ok(v)}))));
async function armarMezcla(l){
  // Se pide cuántas unidades de cada producto trae CADA unidad de la factura (ej. caja con 4 de mango, 3 de pera
  // y 3 de durazno → 4, 3 y 3), igual que el factor. Al servidor va así, por unidad de la factura.
  const cantFac = Number(l.cant) || 1;
  const resumenDe = ps => ps.map(x => num(x.porUnidad) + " × " + x.nombre).join(" + ") + " por cada unidad de la factura" +
    (cantFac !== 1 ? ` · en total: ${ps.map(x => num(x.porUnidad * cantFac)).join(" + ")}` : "");
  // l.partes trae el total que entra a Siigo: se pasa a unidades por cada unidad de la factura
  const partes = (l.partes || []).map(x => ({codigo: x.codigo, nombre: x.nombre, porUnidad: (Number(x.cantidad) || 0) / cantFac}));
  let listo = false;
  if(partes.length){
    // Si la línea tiene reparto variable, lo primero es poder seguir así (poner las cantidades de esta factura)
    const ops = l.reparto_variable ? [["📏 Seguir como variable: poner las cantidades", "Las cantidades de esta factura, como siempre", "variable"]] : [];
    ops.push(["✏️ Cambiar las cantidades", "Los mismos productos" + (l.reparto_variable ? ", pasa a reparto fijo" : ""), "cantidades"],
      ["+ Agregar otro producto", "", "agregar"], ["Empezar de nuevo", "Se borran los productos actuales", "nuevo"]);
    const seguir = await preguntar((l.reparto_variable ? "Reparto variable actual: " : "Reparto actual: ") + resumenDe(partes), ops);
    if(!seguir) return;
    if(seguir === "variable") return armarRepartoVariable(l, false, true);
    if(seguir === "nuevo") partes.length = 0;
    if(seguir === "cantidades"){
      const r = await pedirForm("¿Cuántas unidades de cada producto trae CADA unidad de la factura? · deja vacío para quitarlo",
        partes.map((x, i) => ({id: "p" + i, label: x.nombre, valor: String(Math.round(x.porUnidad * 10000) / 10000), inputmode: "decimal",
          validar: v => Number(String(v || "0").replace(",", ".")) >= 0 || "No puede ser negativo"})), "Seguir");
      if(!r) return;
      const quedan = partes.map((x, i) => ({...x, porUnidad: Number(String(r["p" + i] || "0").replace(",", ".")) || 0})).filter(x => x.porUnidad > 0);
      partes.length = 0; partes.push(...quedan);
      if(partes.length >= 2){
        const sig = await preguntar(resumenDe(partes), [["✓ Guardar reparto", "Temporal: se borra a medianoche. El costo se reparte según el precio de venta", "guardar"],
          ["+ Agregar otro producto", "", "otro"]]);
        if(!sig) return;
        listo = sig === "guardar";
      }
    }
  }
  while(!listo){
    const p = await elegirProducto(partes.length ? `Producto ${partes.length + 1}` : "Primer producto del reparto", [], l.desc);
    if(!p) return;
    // El mismo producto no puede ir dos veces en el reparto: se cambia su cantidad o se elige otro
    const ya = partes.find(x => String(x.codigo) === String(p.codigo));
    if(ya){
      const que = await preguntar(`${p.nombre} ya está en el reparto (${num(ya.porUnidad)} por unidad de la factura)`,
        [["Cambiar su cantidad", "Reemplaza la que tiene", "cambiar"], ["Elegir otro producto", "", "otro"]]);
      if(que !== "cambiar") continue;
      const r2 = await pedirForm(p.nombre, [{id: "q", label: `¿Cuántas unidades de este producto trae CADA unidad de la factura? Ahora: ${num(ya.porUnidad)}.`,
        valor: String(ya.porUnidad), inputmode: "decimal", obligatorio: true, validar: v => Number(String(v).replace(",", ".")) > 0 || "Debe ser mayor que 0"}], "Cambiar");
      if(!r2) return;
      ya.porUnidad = Number(String(r2.q).replace(",", "."));
      if(partes.length < 2) continue;
      const sig2 = await preguntar(resumenDe(partes), [["✓ Guardar reparto", "Temporal: se borra a medianoche. El costo se reparte según el precio de venta", "guardar"],
        ["+ Agregar otro producto", "", "otro"]]);
      if(sig2 === "guardar") break;
      continue;
    }
    const r = await pedirForm(p.nombre, [{id: "q", label: `¿Cuántas unidades de este producto trae CADA unidad de la factura? ` +
      `(ej. caja con 4 de mango + 3 de pera + 3 de durazno → 4, 3 y 3). La factura trae ${num(cantFac)}.`,
      valor: "", inputmode: "decimal", obligatorio: true, validar: v => Number(String(v).replace(",", ".")) > 0 || "Debe ser mayor que 0"}], "Agregar");
    if(!r) return;
    const q = Number(String(r.q).replace(",", "."));
    partes.push({codigo: p.codigo, nombre: p.nombre, porUnidad: q});
    if(partes.length < 2) continue;
    const sig = await preguntar(resumenDe(partes), [["✓ Guardar reparto", "Temporal: se borra a medianoche. El costo se reparte según el precio de venta", "guardar"],
      ["+ Agregar otro producto", "", "otro"]]);
    if(sig === "guardar") break;
  }
  const envio = partes.map(x => ({codigo: x.codigo, cantidad: x.porUnidad}));
  bgEncolar({tipo: "mezcla", factId: sel.id, clave: l.clave,
    cuerpo: {accion: "compra_destino", id: sel.id, linea: l.clave, destino: "MEZCLA", partes: envio, proveedor: sel.proveedor, descripcion: l.desc},
    patch: {destino: "MEZCLA", nombre: partes.map(x => x.nombre).join(" + "),
            partes: partes.map(x => ({codigo: x.codigo, nombre: x.nombre, cantidad: x.porUnidad * cantFac}))},
    texto: `Reparto de ${l.desc}: ` + resumenDe(partes),
    doc: (sel.es_nota ? "NC " : "") + sel.proveedor + " · " + sel.numero});
}
/* Ignorar un producto de la factura (no se sube) o volver a subirlo */
async function ignorarLinea(l, deshacer){
  if(!deshacer){
    const valor = (Number(l.base) || 0) * (1 + (Number(l.iva) || 0) / 100);
    if(!confirm(`¿Ignorar "${l.desc}"${valor ? " (" + plata(valor) + ")" : ""}?\n\nNo se sube a Siigo, la factura se aprueba sin esa línea ` +
      "y en las próximas facturas de este proveedor también se ignora.")) return;
    if(valor > 1000 && !confirm(`Ojo: vale ${plata(valor)}. ¿Seguro que no es mercancía?`)) return;
  }
  const d = await conEspera("Guardando…", () => postAdmin({accion: "compra_linea_ignorar", id: sel.id, linea: l.clave,
    descripcion: l.desc, proveedor: sel.proveedor, deshacer: !!deshacer}));
  if(d && d.factura) reemplazar(d.factura);
}
/* Escoge los productos (tallas, colores) de un reparto variable */
async function elegirPartesVariable(l, partes){
  partes = partes.slice();
  while(true){
    const p = await elegirProducto(partes.length ? `Producto ${partes.length + 1} (ej. otra talla)` : "Primer producto (ej. una talla)", [], l.desc);
    if(!p) return partes;
    if(!partes.find(x => String(x.codigo) === String(p.codigo))) partes.push({codigo: p.codigo, nombre: p.nombre, cantidad: 0});
    const sig = await preguntar("Productos: " + partes.map(x => x.nombre).join(" / "), [
      ["+ Agregar otro producto", "", "mas"], ["✓ Listo, poner las cantidades", "", "listo"]]);
    if(sig !== "mas") return sig === "listo" ? partes : null;
  }
}
/* Reparto variable (13: REPARTO VARIABLE): los mismos productos con cantidades distintas en cada factura
   (guantes por tallas). Se escribe cuántas llegaron de cada uno en total; para cambiar los productos, "Repartir". */
async function armarRepartoVariable(l, nuevo, directo){
  const cantFac = Number(l.cant) || 1;
  let partes = (!nuevo && l.partes || []).map(x => ({codigo: x.codigo, nombre: x.nombre, cantidad: x.cantidad}));
  if(partes.length && !directo){
    const q = await preguntar("Productos: " + partes.map(x => x.nombre).join(" / "), [
      ["✓ Poner las cantidades", "", "ok"], ["+ Agregar otro producto", "Uno que no está en la lista", "agregar"],
      ["Elegir los productos de nuevo", "Se borran los actuales", "nuevo"]]);
    if(!q) return;
    if(q === "nuevo") partes = [];
    if(q !== "ok") partes = await elegirPartesVariable(l, partes);
  }else if(!partes.length) partes = await elegirPartesVariable(l, partes);
  if(!partes || !partes.length) return;
  // Los productos anteriores salen como opciones; las cantidades van en blanco (cambian en cada factura). Deja vacío lo que no llegó.
  const yaRepartida = !nuevo && l.destino === "MEZCLA" && l.precio !== undefined;
  const r = await pedirForm(`¿Cuántas llegaron de cada uno? La factura trae ${num(cantFac)} · deja vacío lo que no llegó`, partes.map((x, i) => ({
    id: "p" + i, label: x.nombre, valor: yaRepartida && Number(x.cantidad) > 0 ? String(Math.round(Number(x.cantidad) * 100) / 100) : "",
    inputmode: "decimal",
    validar: v => Number(String(v || "0").replace(",", ".")) >= 0 || "No puede ser negativo"})), "Guardar");
  if(!r) return;
  const tot = partes.map((x, i) => ({codigo: x.codigo, nombre: x.nombre, total: Number(String(r["p" + i] || "0").replace(",", ".")) || 0}))
    .filter(x => x.total > 0);
  if(!tot.length) return alert("Pon al menos una cantidad");
  const suma = tot.reduce((s, x) => s + x.total, 0);
  if(Math.abs(suma - cantFac) > 1e-9 && !confirm(`Suman ${num(suma)} y la factura trae ${num(cantFac)}. ¿Guardar así?`)) return;
  const texto = tot.map(x => num(x.total) + " × " + x.nombre).join(" + ");
  bgEncolar({tipo: "mezcla", factId: sel.id, clave: l.clave,
    cuerpo: {accion: "compra_destino", id: sel.id, linea: l.clave, destino: "MEZCLA", variable: true,
             partes: tot.map(x => ({codigo: x.codigo, cantidad: x.total / cantFac})), proveedor: sel.proveedor, descripcion: l.desc},
    patch: {destino: "MEZCLA", nombre: tot.map(x => x.nombre).join(" + "), motivo: "",
            partes: tot.map(x => ({codigo: x.codigo, nombre: x.nombre, cantidad: x.total}))},
    texto: `Reparto de ${l.desc}: ` + texto,
    doc: (sel.es_nota ? "NC " : "") + sel.proveedor + " · " + sel.numero});
}
$("cpDetPanel").addEventListener("click", async e => {
  const mas = e.target.closest("[data-lineas-mas]");
  if(mas && sel){
    const n = Number(mas.dataset.sin) || 0;
    elegir("Líneas · " + sel.proveedor, [sel.pdf
      ? {t: "🤖 Leer los EAN del PDF con Claude", sub: (n ? n + " línea(s) sin asociar o sin factor · " : "") +
          "Asocia por código de barras; el factor lo confirmas tú. Corre en segundo plano.",
         fn: () => bgEncolar({tipo: "pdf", factId: sel.id, cuerpo: {accion: "compra_leer_pdf", id: sel.id},
           texto: "Lectura de EAN del PDF", doc: (sel.es_nota ? "NC " : "") + sel.proveedor + " · " + sel.numero})}
      : {t: "🤖 Leer los EAN del PDF con Claude", sub: "Esta factura no tiene PDF en el correo", fn: () => {}}]);
    return;
  }
  if(e.target.closest("[data-leer-pdf]") && sel){
    bgEncolar({tipo: "pdf", factId: sel.id, cuerpo: {accion: "compra_leer_pdf", id: sel.id},
      texto: "Lectura de EAN del PDF", doc: (sel.es_nota ? "NC " : "") + sel.proveedor + " · " + sel.numero});
    return;
  }
  if(e.target.closest("[data-imagen]") && sel){
    if(!sel.guia || !sel.guia.length) return alert("Actualiza la cola (↻ en Por aprobar) para generar la imagen de esta factura.");
    return abrirImagen(datosImgFactura(sel));
  }
  const bt = e.target.closest("[data-tercero]");
  if(bt && sel){
    const crear = bt.dataset.tercero === "crear";
    if(!confirm(crear ? `¿Crear en Siigo el proveedor ${sel.proveedor} (NIT ${sel.nit}) con los datos que trae la factura?`
                      : `¿Habilitar en Siigo a ${sel.proveedor} (NIT ${sel.nit}) como proveedor activo?\n\nSe conservan sus demás datos.`)) return;
    const d = await conEspera(crear ? "Creando proveedor en Siigo…" : "Actualizando el tercero en Siigo…",
      () => postAdmin({accion: crear ? "compra_crear_tercero" : "compra_habilitar_tercero", id: sel.id}));
    if(d){ reemplazar(d.factura); $("cpDetEstado").style.color = ""; $("cpDetEstado").textContent = "✓ " + d.mensaje; }
    return;
  }
  const pg = e.target.closest("[data-pago]");
  if(pg && sel){ sel.pagoElegido = Number(pg.dataset.pago); const sc = $("cpDetPanel").scrollTop; pintarDetalle(); $("cpDetPanel").scrollTop = sc; return; }
  const b = e.target.closest("[data-l]"); if(!b || !sel) return;
  const l = sel.lineas[Number(b.dataset.l)];
  if(l.destino === "OBSEQUIO") return alert("Esta línea viene con cantidad 0: no se sube.");
  if(l.destino === "IGNORADA") return elegir(l.desc, [{t: "↩ Volver a subir este producto", sub: "Deja de ignorarse en esta y en las próximas facturas",
    fn: () => ignorarLinea(l, true)}]);
  const ops = [{t: l.sin_factor ? "📦 Confirmar el factor" : "📦 Asociar a un producto de Siigo",
    sub: l.codigo ? "Ahora: " + l.nombre + (l.sin_factor ? " · SIN FACTOR" : " × " + (l.factor || 1)) : "Queda guardado para las próximas facturas", fn: async () => {
    const actual = l.codigo ? [{codigo: l.codigo, nombre: l.nombre + " (el actual: solo cambiar el factor)"}] : [];
    const p = await elegirProducto("¿Qué producto es?", actual, l.desc);
    if(!p) return;
    // Sin factor confirmado (asociación automática o pendiente): el campo no trae 1 escrito, hay que ponerlo
    const fx = l.margen_revisar && l.factor_margen ? l.factor_margen : l.sin_factor ? (l.factor_sugerido || "") : l.factor && l.factor < 1 ? "1/" + Math.round(1 / l.factor) : (l.factor_sugerido || l.factor || 1);
    const r = await pedirForm(p.nombre, [{id: "f", label: `En la factura: ${l.desc} · ${num(l.cant)} und. ` + "Factor. Caja de 15 que se vende suelta → 15 · Igual que en Siigo → 1 · " +
      "Viene suelto y en Siigo se vende por paquete (30 huevos = 1 cubeta) → 1/30", valor: fx, inputmode: "text",
      validar: v => leerFactor(v) > 0 || "Escribe un número (15) o una fracción (1/30)"}], "Asociar");
    if(!r) return;
    const factor = leerFactor(r.f);
    bgEncolar({tipo: "asociar", factId: sel.id, clave: l.clave,
      cuerpo: {accion: "compra_asociar", id: sel.id, linea: l.clave, codigo: p.codigo, factor,
               proveedor: sel.proveedor, descripcion: l.desc, codProv: l.codProv, barras: l.barras},
      patch: {codigo: p.codigo, nombre: p.nombre, factor, sin_factor: false, destino: "INVENTARIO"},
      texto: `${l.desc} → ${p.nombre} × ${r.f}`, doc: (sel.es_nota ? "NC " : "") + sel.proveedor + " · " + sel.numero});
  }}];
  // Orden: asociar · repartir fijo · repartir variable · (volver a un solo producto) · producto nuevo · ignorar
  ops.push({t: "🔀 Repartir en varios productos (fijo)", sub: l.destino === "MEZCLA" && !l.reparto_variable ? "Ahora: " + l.nombre :
    l.reparto_variable ? "Pasar el reparto variable a fijo: siempre los mismos productos y cantidades" :
    "Siempre los mismos productos y cantidades (ej. caja con 6 de un sabor y 6 de otro)", fn: () => setTimeout(() => armarMezcla(l), 60)});
  ops.push({t: "📏 Repartir cantidad total (variable)", sub: l.reparto_variable
      ? (l.precio !== undefined ? "Ahora: " + l.nombre : "Pon cuáles productos llegaron y cuántos de cada uno")
      : "Los productos y las cantidades cambian en cada factura (ej. guantes por tallas: hoy 5 S + 5 M, mañana 5 S + 5 M + 5 L)",
    fn: () => setTimeout(() => armarRepartoVariable(l, !l.reparto_variable && l.destino !== "MEZCLA"), 60)});
  if(l.destino === "GASTO" || l.destino === "MEZCLA") ops.push({t: "↩ Volver a un solo producto",
    sub: l.destino === "MEZCLA" ? "Quita el reparto y eliges el producto" : "Usa la asociación de Productos_proveedor", fn: async () => {
    if(l.destino === "MEZCLA"){
      // Quitar el reparto y escoger el producto: al asociarlo, el servidor deja de tratar la línea como reparto
      if(!confirm(`¿Quitar el reparto (${(l.partes || []).map(x => num(x.cantidad) + " × " + x.nombre).join(" + ") || l.nombre}) ` +
        "y dejar la línea como un solo producto?\n\nDespués eliges cuál producto es.")) return;
      return setTimeout(() => ops[0].fn(), 60);
    }
    const d = await conEspera("Guardando…", () => postAdmin({accion: "compra_destino", id: sel.id, linea: l.clave, destino: "INVENTARIO"}));
    if(d) reemplazar(d.factura);
  }});
  ops.push({t: "🆕 Es un producto nuevo", sub: "Crearlo en Siigo desde aquí, o ver con qué datos crearlo", fn: () => setTimeout(() =>
    elegir("Producto nuevo · " + l.desc, [
      {t: "⚡ Crearlo en Siigo desde aquí", sub: "Con la descripción y el IVA de la factura. Puedes cambiar los datos; el código de barras lo escaneas", fn: () => abrirNuevo(l)},
      {t: "📝 Dime cómo crearlo", sub: "Los datos para crearlo tú en Siigo", fn: () => avisoNuevo(l)}]), 60)});
  ops.push({t: "🚫 Ignorar este producto (no subirlo)", sub: "Ej. recaudos o donaciones por $1. Las próximas facturas también lo ignoran",
    fn: () => setTimeout(() => ignorarLinea(l), 60)});
  // Según la línea
  if(l.margen_revisar) ops.push({t: "✅ El margen está bien (ignorar)", sub: `Margen de ${num(l.margen_venta)}% sobre la venta. ` +
    "Para bonificaciones o productos que sí dejan ese margen", fn: () => setTimeout(() => ignorarMargenLinea(l), 60)});
  else if(l.margen_ignorado) ops.push({t: "↩ Volver a revisar el margen", sub: "Ignorado: " + l.margen_ignorado,
    fn: () => setTimeout(() => ignorarMargenLinea(l, true), 60)});
  if(MOSTRAR_IC_VENTA && l.ic_estado && l.ic_estado !== "igual") ops.push({t: l.ic_estado === "falta" ? "🧾 Agregar el impoconsumo a la venta" : "🧾 Actualizar el impoconsumo de la venta",
    sub: `${plata(l.ic_unidad)} por unidad, como trae la factura` + (l.ic_ficha ? ` (la ficha tiene ${plata(l.ic_ficha)})` : ""), fn: () => setTimeout(() => ponerIcVenta(l), 60)});
  elegir(l.desc, ops, costoLineaHtml(l));
});
/* Costo de la línea para la hoja de opciones: unitario × cantidad = total (sin IVA, y con IVA si tiene) */
function costoLineaHtml(l){
  const cant = Number(l.cant) || 0, base = Number(l.base) || 0;
  if(!(cant > 0) || !base) return "";
  const iva = Number(l.iva) || 0, uni = base / cant;
  let h = `Costo unitario <b>${plata(uni)}</b> × ${num(cant)} und = <b>${plata(base)}</b>` + (iva ? " <small>sin IVA</small>" : "");
  if(iva) h += `<br><small>Con IVA ${num(iva)}%: ${plata(uni * (1 + iva / 100))} c/u · total ${plata(base * (1 + iva / 100))}</small>`;
  if(l.codigo && Number(l.factor) > 0 && Number(l.factor) !== 1 && !l.sin_factor)
    h += `<br><small>En Siigo (× ${l.factor < 1 ? "1/" + Math.round(1 / l.factor) : num(l.factor)}): ${plata(uni / l.factor)} por unidad de ${esc(l.nombre)}</small>`;
  return h;
}
// Factura que se está subiendo: mientras tanto Aprobar queda bloqueado (un segundo toque subía la factura dos veces)
let subiendoFC = null;
$("btnCpAprobar").addEventListener("click", async () => {
  const f = sel; if(!f || !f.lista || subiendoFC) return;
  subiendoFC = f.id;
  $("btnCpAprobar").disabled = true;
  pintarDetalle();
  try{ await aprobarFactura(f); }
  finally{
    subiendoFC = null;
    const sigue = (cola.facturas || []).concat(cola.notas || []).some(x => x.id === f.id);
    if(sigue && sel && sel.id === f.id) pintarDetalle();
  }
});
async function aprobarFactura(f){
  if(f.es_nota){
    const r = await pedirForm(`¿Ya registraste en Siigo la nota ${f.numero}?`, [{id: "doc", label: "Número del documento en Siigo (opcional, ej. el de la devolución)",
      valor: "", inputmode: "text"}], "Sí, ya la registré");
    if(!r) return;
    const d = await conEspera("Guardando…", () => postAdmin({accion: "nota_registrada", id: f.id, doc: r.doc}));
    if(!d) return;
    quitarDeCola(f.id);
    alert("✅ " + d.mensaje);
    abrirNotas();
    return;
  }
  const pg = (cola.pagos || []).find(x => x.id === pagoDe(f)) || {nombre: "", credito: true};
  const t = f.totales;
  const avisos = (f.conciliacion || []).filter(c => c.aviso);
  if(!confirm(`¿Subir a Siigo la factura ${f.numero} de ${f.proveedor}?\n\nTotal ${plata(t.total)}` +
    (avisos.length ? `\n\n⚠ Tiene diferencias con el XML:\n` + avisos.map(c => "• " + c.texto.replace(/^Aviso: /, "")).join("\n") +
      `\nSe sube igual; revisa en Siigo después.\n` : "") +
    (t.impoconsumo_pendiente ? `\n+ impoconsumo ${plata(t.impoconsumo_pendiente)} que agregas tú en Siigo = ${plata(t.total_final)}` : "") +
    (t.prueba_ic ? `\n🧪 Lleva 1 LINEA DE PRUEBA ($2,19) para poder poner los impuestos en Siigo: bórrala al ajustar.` : "") +
    `\nForma de pago: ${pg.nombre}\n` +
    (pg.credito ? `⚠ A CRÉDITO: queda como cuenta por pagar, vence ${fechaTxt(f.vence)}.\n${AVISO_CREDITO}` : `Queda PAGADA con ${pg.nombre.replace("Contado · ", "")}.`) +
    `\n\nNo se envía a la DIAN.`)) return;
  let d = await conEspera("Revisando en Siigo y subiendo…", () => postAdmin({accion: "compra_aprobar", id: f.id, pago: pagoDe(f)}));
  // Ya estaba en Siigo: no se subió nada. Se pregunta qué hacer (la que existe NUNCA se borra)
  if(d && d.duplicada){
    reemplazar(d.factura);
    const du = d.duplicada, c = du.compras || [];
    const lista = c.map(x => `• ${x.doc} · fac. ${x.numero || "?"} · ${fechaTxt(x.fecha)} · ${plata(x.total)}`).join("\n");
    const que = await preguntar(du.posible
      ? `⚠ Parece que ya está en Siigo (mismo proveedor, mismo total y fecha cercana, aunque con otro número)`
      : `⚠ Esta factura YA ESTÁ en Siigo`, [
      ["✋ No subirla", (du.posible ? "Revisa en Siigo: " : "Ya existe: ") + c.map(x => x.doc).join(", ") + ". No se cambia nada.", "no"],
      ["⚠ Subir otra igual", "Quedarían DOS compras de esta factura. La que existe NO se borra.", "si"]]);
    if(que !== "si"){
      if(!du.posible){ quitarDeCola(f.id); abrir(f.es_nota ? "cpNotas" : "cpCola"); }
      alert((du.posible ? "No se subió. Revisa en Siigo si es la misma factura:\n\n" : "No se subió: ya está en Siigo.\n\n") + lista);
      return;
    }
    if(!confirm(`¿Seguro? Vas a crear OTRA compra de la factura ${f.numero} en Siigo.\n\nYa existe:\n${lista}\n\nNinguna se borra: quedarán las dos y tendrás que borrar una a mano.`)) return;
    d = await conEspera("Subiendo a Siigo…", () => postAdmin({accion: "compra_aprobar", id: f.id, pago: pagoDe(f), forzar: true}));
  }
  if(!d){
    // Siigo no deja usar el tercero como proveedor: ofrecer habilitarlo ahí mismo
    if(/habilitado como proveedor|customer_settings/i.test($("cpDetEstado").textContent) &&
       confirm(`Siigo no deja usar a ${f.proveedor} (NIT ${f.nit}) como proveedor.\n\n¿Lo habilito como proveedor activo en Siigo ahora? Luego vuelves a tocar Aprobar.`)){
      const h = await conEspera("Actualizando el tercero en Siigo…", () => postAdmin({accion: "compra_habilitar_tercero", id: f.id}));
      if(h){ reemplazar(h.factura); $("cpDetEstado").style.color = ""; $("cpDetEstado").textContent = "✓ " + h.mensaje + ". Ya puedes aprobar."; }
      return;
    }
    cargarCola(false); return;
  }
  quitarDeCola(f.id);
  historial = null;
  revisarPorGuardar();
  const ic = d.impoconsumo_pendiente;
  alert(`${d.cuadra ? "✅" : "⚠"} Creada en Siigo: ${d.nombre} · ${d.pago}` +
    (d.recibo ? `\nRecibo de pago: ${d.recibo} (pagada)` : "") +
    (d.recibo_nota ? `\n⚠ No se creó recibo de pago: ${d.recibo_nota}.` : "") +
    (d.credito ? `\n\n⚠ Quedó A CRÉDITO. ${AVISO_CREDITO}` : "") +
    (!d.credito ? `\nQuedó pagada con ${String(d.pago || "").replace("Contado · ", "")}.` : "") +
    (ic ? `\n\n⚖ FALTA EL IMPOCONSUMO (${plata((ic.lineas || []).reduce((t, x) => t + x.valor, 0))}). Quedó en ` +
      `Facturas → Pendientes por ajuste de impuestos, con el paso a paso para hacerlo en Siigo. Total final ${plata(ic.total_final)}.` +
      (ic.prueba ? `\n🧪 Se subió con la LINEA DE PRUEBA (${ic.codigo_prueba}): BÓRRALA en Siigo cuando pongas el impoconsumo. ` +
        `La app te avisa mientras siga ahí.` : "") : "") +
    (d.guardar_en_siigo ? `\n\n👉 Para que sume el stock: abre ${d.guardar_en_siigo} en Siigo → Editar → Guardar` +
      (ic ? " (la misma edición del impoconsumo)." : ".") : "") +
    ((d.stock || []).length ? `\nDespués de guardarla, el stock debe quedar así:\n` + d.stock.map(x =>
      `• ${x.nombre}: tenías ${x.antes === null || x.antes === undefined ? "?" : num(x.antes)} → debe quedar en ${x.esperado === null || x.esperado === undefined ? "(+" + num(x.suma) + ")" : num(x.esperado)}`).join("\n") : "") +
    (d.saldo_siigo !== undefined && d.saldo_siigo !== null ? `\nSaldo que informa Siigo al crearla: ${plata(d.saldo_siigo)}` : "") +
    (d.recibo_error ? `\n⚠ La compra quedó como cuenta por pagar, pero el recibo de pago falló: ${d.recibo_error}\nCréalo desde Ver todas las facturas → Pagos.` : "") +
    `\n\nConciliación después de subir:\n` +
    d.conciliacion.map(c => (c.ok ? "✓ " : "✗ ") + c.texto).join("\n") +
    (d.cuadra ? "" : "\n\nRevisa la compra en Siigo: algo no cuadra con lo esperado."));
  if(ic){ cargarAjustes(true); abrirAjustes(); return; }
  abrir("cpCola");
}
$("btnCpIgnorar").addEventListener("click", async () => {
  const f = sel; if(!f) return;
  let motivo = await preguntar(`${f.proveedor} · ${f.numero}`, [
    ["🧾 Gasto del negocio", "Bolsas, aseo del local, papelería, arreglos… No entra al inventario", "Gasto"],
    ["🙋 Personal", "No es del negocio", "Personal"],
    ["✏️ Otro motivo", "Lo escribes tú", "otro"]]);
  if(motivo === "otro"){
    const r = await pedirForm(`Ignorar ${f.numero}`, [{id: "m", label: "Motivo", valor: "", obligatorio: true,
      validar: v => !!v.trim() || "Escribe el motivo"}], "Guardar");
    if(!r) return;
    motivo = r.m;
  }
  const d = await conEspera("Guardando…", () => postAdmin({accion: "compra_ignorar", id: f.id, motivo}));
  if(!d) return;
  quitarDeCola(f.id);
  historial = null;
  if(f.es_nota) abrirNotas(); else abrir("cpCola");
});
$("btnCpDetVolver").addEventListener("click", () => { if(sel && sel.es_nota) abrirNotas(); else abrir("cpCola"); });

/* ══════════════ NOTAS CRÉDITO POR APROBAR ══════════════
   Vienen en la misma cola (cola.notas). Se asocian como las facturas; se registran a mano en Siigo
   (la API no tiene notas crédito de compra) y se marcan "Ya la registré". */
function pintarBotonNotas(){
  const n = ((cola && cola.notas) || []).length;
  $("btnCpNotas").innerHTML = "Notas crédito" + (n ? ` <span class="num-alerta" style="margin-left:6px">${n}</span>` : "");
}
function abrirNotas(){
  abrir("cpNotas");
  pintarNotas();
  cargarCola(false);                 // siempre pide la cola al servidor (la copia del celular puede ser vieja)
}
function pintarNotas(){
  const box = $("cpNotasItems"); if(!box) return;
  if(!cola){ box.innerHTML = '<div class="vacio">Cargando…</div>'; return; }
  if((cola.version_servidor || 0) < SERVIDOR_MINIMO){
    box.innerHTML = `<div class="bloque" style="border:2px solid var(--rojo)"><p class="nota" style="margin:0;opacity:1">⚠ <b>El servidor no está actualizado</b>
      (versión ${cola.version_servidor || "anterior"}, se necesita ${SERVIDOR_MINIMO}). En Apps Script: Implementar → Gestionar implementaciones → ✏️ →
      Nueva versión. Luego toca ↻ aquí.</p></div>`;
    return;
  }
  if(!cola.notas){
    box.innerHTML = `<div class="vacio">La cola se armó antes de que existieran las notas crédito.<br>Toca <b>↻</b> para revisar el correo otra vez.</div>`;
    return;
  }
  const q = normal($("cpNotasBuscar").value.trim());
  const l = (cola.notas || []).filter(f => !q || normal(f.proveedor + " " + f.numero + " " + f.nit + " " + (f.referencia || "")).includes(q));
  box.innerHTML = !(cola.notas || []).length ? `<div class="vacio">No hay notas crédito por aprobar. ✅<br><small>Si llegó una hace poco, toca ↻.</small></div>` :
    !l.length ? `<div class="vacio">Ninguna nota con esa búsqueda.</div>` :
    l.map(f => {
      const malo = (f.conciliacion || []).filter(c => !c.ok && !c.aviso)[0] || (f.conciliacion || []).filter(c => c.aviso)[0];
      return `<button class="item" data-nota="${esc(f.id)}">
      <span class="cod" style="${f.lista ? "background:#8fc9ff;color:var(--verde)" : "background:#ffd23f;color:var(--verde)"}">${f.lista ? "NC" : "!"}</span>
      <span class="nom">${esc(f.proveedor)}<small>${esc(f.numero)} · ${fechaTxt(f.fecha)}${f.referencia ? " · fac. " + esc(f.referencia) : ""} · ${f.lineas.length} líneas${
        malo ? `<br><span style="color:#ffd23f">${esc(malo.texto)}</span>` : ""}</small></span>
      <span class="pre">${plata((f.totales || {}).xml)}<small>›</small></span></button>`;
    }).join("");
}
$("cpNotasItems").addEventListener("click", e => {
  const b = e.target.closest("[data-nota]"); if(!b || !cola) return;
  sel = (cola.notas || []).find(f => f.id === b.dataset.nota);
  if(sel) abrirDetalle();
});
$("cpNotasBuscar").addEventListener("input", pintarNotas);
$("btnCpNotas").addEventListener("click", abrirNotas);
$("btnCpNotasActualizar").addEventListener("click", async () => {
  const msg = $("cpNotasEstado"), t0 = Date.now();
  msg.style.color = ""; msg.textContent = "Revisando el correo y Siigo…";
  const reloj = setInterval(() => { msg.textContent = "Revisando el correo y Siigo… " + Math.round((Date.now() - t0) / 1000) + "s"; }, 1000);
  try{ await cargarCola(true); }finally{ clearInterval(reloj); }
  msg.textContent = $("cpEstado").textContent || "";        // si la cola dio error, se ve aquí también
  if(msg.textContent) msg.style.color = "#ff9a86";
});
$("btnCpNotasVolver").addEventListener("click", () => irMenu("cpMenuFact"));
pintarBotonNotas();

/* ══════════════ PENDIENTES POR AJUSTE DE IMPUESTOS ══════════════
   Compras subidas con base + IVA a las que falta el impoconsumo / IBUA (Siigo no lo deja subir por la API).
   El paso a paso trae TODAS las líneas, porque al activar "Incluye otros Impuestos cargo" Siigo borra los productos. */
let ajustes = null, ajSel = null, cargandoAj = false;
try{ ajustes = JSON.parse(localStorage.getItem("cp_ajustes") || "null"); }catch(e){ ajustes = null; }
function guardarAjustes(){ try{ localStorage.setItem("cp_ajustes", JSON.stringify(ajustes)); }catch(e){} }
const nfmt = v => Number(v || 0).toLocaleString("es-CO", {maximumFractionDigits: 4});
function pintarBotonAjustes(){
  const n = (ajustes || []).length;
  $("btnCpAjustes").innerHTML = "⚖ Pendientes por ajuste de impuestos" + (n ? ` <span class="num-alerta" style="margin-left:6px">${n}</span>` : "");
  $("btnCpAjustes").className = n ? "ppal" : "ghost";
}
async function cargarAjustes(silencio){
  if(cargandoAj) return;
  cargandoAj = true;
  const msg = $("cpAjEstado"), t0 = Date.now();
  if(!silencio){ msg.style.color = ""; msg.textContent = "Revisando en Siigo…"; }
  const reloj = silencio ? null : setInterval(() => { msg.textContent = "Revisando en Siigo… " + Math.round((Date.now() - t0) / 1000) + "s"; }, 1000);
  try{
    const d = await postAdmin({accion: "compras_impoconsumo"});
    ajustes = d.pendientes || []; guardarAjustes();
    msg.textContent = "";
  }catch(e){ msg.style.color = "#ff9a86"; msg.textContent = (ajustes ? "Mostrando la última copia · " : "") + e.message; }
  finally{ if(reloj) clearInterval(reloj); cargandoAj = false; pintarAjustes(); pintarBotonAjustes(); }
}
function abrirAjustes(){
  abrir("cpAjustes");
  pintarAjustes();
  cargarAjustes(false);
}
function pintarAjustes(){
  const l = ajustes || [];
  $("cpAjItems").innerHTML = !l.length ? `<div class="vacio">${ajustes ? "No hay facturas pendientes por ajuste de impuestos. ✅" : "Cargando…"}</div>` :
    `<p class="nota" style="text-align:center">Compras subidas sin el impoconsumo: Siigo no deja subirlo por la API. Toca una para ver el paso a paso.</p>` +
    l.map((c, i) => `<button class="item" data-aj="${i}">
      <span class="cod" style="background:#ff9a86;color:var(--verde)">⚖</span>
      <span class="nom">${esc(c.proveedor)}<small>${esc(c.doc)} · fac. ${esc(c.factura)}${c.fecha_factura ? " · " + fechaTxt(c.fecha_factura) : ""}<br>
        impoconsumo ${plata((c.todas_ic || c.lineas || []).reduce((t, x) => t + (Number(x.valor) || 0), 0))} · hoy en Siigo ${plata(c.total_siigo)}</small></span>
      <span class="pre">${plata(c.total_final)}<small>›</small></span></button>`).join("");
}
$("cpAjItems").addEventListener("click", e => {
  const b = e.target.closest("[data-aj]"); if(!b) return;
  ajSel = (ajustes || [])[Number(b.dataset.aj)];
  if(ajSel){ $("cpAjDetEstado").textContent = ""; pintarAjDet(); abrir("cpAjDet"); $("cpAjDetPanel").scrollTop = 0; }
});
function pintarAjDet(){
  const c = ajSel; if(!c) return;
  $("cpAjDetTitulo").textContent = c.doc + " · " + c.proveedor;
  const guia = c.guia || [];
  const conIc = guia.filter(x => x.ic > 0);
  const paso = (n, html) => `<div class="cp-paso"><b class="n">${n}.</b>${html}</div>`;
  let h = `<div class="bloque"><h3 style="margin-bottom:4px">${esc(c.doc)} <small>fac. ${esc(c.factura)}</small></h3>
    <p class="nota" style="margin:0">${esc(c.proveedor)}${c.nit ? " · NIT " + esc(c.nit) : ""}${c.fecha_factura ? " · " + fechaTxt(c.fecha_factura) : ""}${
      c.pdf ? ` · <a href="${esc(c.pdf)}" target="_blank" rel="noopener" style="color:var(--amarillo)">ver PDF</a>` : ""}</p>
    <div class="grilla" style="margin-top:10px">
      <div class="dato"><span>Hoy en Siigo</span><b>${plata(c.total_siigo)}</b><div class="sub">sin impoconsumo</div></div>
      <div class="dato"><span>Debe quedar en</span><b>${plata(c.total_final)}</b><div class="sub">total de la factura</div></div>
    </div></div>`;
  h += `<div class="bloque"><button class="ppal chico" data-imagen="aj" style="width:100%">🖼 Imagen: cómo debe quedar en Siigo (WhatsApp)</button>${
    c.imagen ? `<a href="${esc(c.imagen)}" target="_blank" rel="noopener" style="display:block;text-align:center;margin-top:8px;color:var(--amarillo)">Ver la imagen guardada en Drive</a>` : ""}</div>`;
  if(c.prueba) h += `<div class="bloque"><h3>Paso a paso en Siigo</h3>` +
    paso(1, ` Abre la compra <b>${esc(c.doc)}</b> en Siigo y toca <b>Editar</b>. Ya tiene <b>"Incluye otros Impuestos cargo"</b> activado.`) +
    paso(2, ` <b>Borra la línea de prueba</b>: es la <b>última línea</b> de la compra (producto ${esc(c.codigo_prueba || "")}, "LINEA DE PRUEBA: BORRAR", 1 und a $1 con IVA e impoconsumo).`) +
    paso(3, ` En cada línea marcada abajo con ⚖, botón de impuestos: <b>Impuesto cargo 2</b> con el valor indicado y
      <b>"Impuesto como mayor valor de la compra"</b> marcado. Las demás líneas no se tocan.`) +
    paso(4, ` En la forma de pago (${esc(c.pago || "la misma")}), cambia el valor a <b>${plata(c.total_final)}</b>.`) +
    paso(5, ` Revisa que el <b>Total Neto</b> dé <b>${plata(c.total_final)}</b> y toca <b>Guardar</b>. Esta misma edición hace que la compra mueva el stock.`) +
    paso(6, ` Vuelve aquí y toca <b>"Ya lo hice, revisar en Siigo"</b>.`) + `</div>`;
  else h += `<div class="bloque"><h3>Paso a paso en Siigo</h3>` +
    paso(1, ` Abre la compra <b>${esc(c.doc)}</b> en Siigo y toca <b>Editar</b>.`) +
    paso(2, ` <b>Borra todas las líneas</b> de productos.`) +
    paso(3, ` Marca <b>"Incluye otros Impuestos cargo"</b>.`) +
    paso(4, ` Vuelve a agregar las <b>${guia.length} línea${guia.length > 1 ? "s" : ""}</b> de abajo: producto, cantidad y <b>valor unitario</b>${
      guia.some(x => x.descuento) ? " (y el descuento donde lo indique)" : ""}. En cada una, botón de impuestos: <b>Impuesto cargo 1: IVA</b>
      y, en las marcadas con ⚖, <b>Impuesto cargo 2: Impoconsumo por valor</b> con el valor indicado y
      <b>"Impuesto como mayor valor de la compra"</b> marcado.`) +
    paso(5, ` En la forma de pago (${esc(c.pago || "la misma")}), cambia el valor a <b>${plata(c.total_final)}</b>.`) +
    paso(6, ` Revisa que el <b>Total Neto</b> dé <b>${plata(c.total_final)}</b> y toca <b>Guardar</b>. Esta misma edición hace que la compra mueva el stock.`) +
    paso(7, ` Vuelve aquí y toca <b>"Ya lo hice, revisar en Siigo"</b>.`) + `</div>`;
  h += `<div class="bloque"><h3>Líneas para digitar <small>en este orden</small></h3>` + guia.map((x, i) => `<div class="cp-lin">
      <b>${i + 1}. ${x.tipo === "Account" ? "Cuenta" : "Producto"} ${esc(x.codigo)}</b> · ${esc(x.nombre)}<br>
      Cant <b>${nfmt(x.cantidad)}</b> · Valor unitario <b>${nfmt(x.precio)}</b>${x.descuento ? ` · Descuento <b>${nfmt(x.descuento)}</b>` : ""}<br>
      Impuesto cargo 1: <b>${x.iva ? "IVA " + nfmt(x.iva) + "%" : "ninguno"}</b>` +
      (x.ic > 0 ? `<br><span style="color:#ffd23f">⚖ Impuesto cargo 2: <b>${esc(x.nom && !/consumo/i.test(x.nom) ? x.nom : "Impoconsumo por valor")} ${nfmt(x.ic)}</b> · ✔ mayor valor de la compra</span>` : "") +
    `</div>`).join("") + `</div>`;
  const faltan = (c.todas_ic || []).filter(x => !x.ok);
  if(c.revisado) h += `<div class="bloque"><h3>Última revisión</h3>` + ((c.todas_ic || []).map(x =>
      `<div class="fila-dato"><span>${x.ok ? "✅" : "❌"} ${esc(x.nombre || x.codigo)}: impoconsumo ${nfmt(x.valor)}</span></div>`).join("")) +
    `<div class="fila-dato"><span>${Math.abs((c.total_siigo || 0) - (c.total_final || 0)) <= 100 ? "✅" : "❌"} Total en Siigo ${plata(c.total_siigo)} (debe ser ${plata(c.total_final)})</span></div>` +
    (c.prueba ? `<div class="fila-dato"><span>${c.prueba_sigue ? "❌ Falta borrar la línea de prueba" : "✅ Línea de prueba borrada"}</span></div>` : "") +
    (faltan.length ? "" : `<p class="nota" style="margin:6px 0 0">Los impuestos ya están; falta que el total cuadre.</p>`) + `</div>`;
  $("cpAjDetPanel").innerHTML = h;
}
$("cpAjDetPanel").addEventListener("click", e => {
  if(e.target.closest("[data-imagen]") && ajSel) abrirImagen(datosImgAjuste(ajSel));
});
$("btnCpAjRevisar").addEventListener("click", async () => {
  const c = ajSel; if(!c) return;
  const msg = $("cpAjDetEstado");
  msg.style.color = ""; msg.textContent = "Revisando en Siigo…";
  $("cpAjDetPanel").style.opacity = ".5";
  try{
    const d = await postAdmin({accion: "compras_impoconsumo"});
    ajustes = d.pendientes || []; guardarAjustes(); pintarBotonAjustes(); pintarAjustes();
    const sigue = ajustes.find(x => String(x.id) === String(c.id));
    if(!sigue){
      msg.textContent = "";
      alert(`✅ ${c.doc} quedó con el impoconsumo y el total de la factura (${plata(c.total_final)}).\n\n` +
        `Revisa en Siigo que "Impuesto como mayor valor de la compra" quedó marcado: eso no se puede ver desde la app.`);
      abrirAjustes();
      return;
    }
    ajSel = Object.assign(sigue, {revisado: true});
    msg.style.color = "#ff9a86";
    msg.textContent = "Todavía falta: mira la última revisión abajo.";
    pintarAjDet();
    $("cpAjDetPanel").scrollTop = $("cpAjDetPanel").scrollHeight;
  }catch(e){ msg.style.color = "#ff9a86"; msg.textContent = e.message; }
  finally{ $("cpAjDetPanel").style.opacity = ""; }
});
$("btnCpAjustes").addEventListener("click", abrirAjustes);
$("btnCpAjActualizar").addEventListener("click", () => cargarAjustes(false));
$("btnCpAjVolver").addEventListener("click", () => irMenu("cpMenuFact"));
$("btnCpAjDetVolver").addEventListener("click", () => abrir("cpAjustes"));
pintarBotonAjustes();

/* ══════════════ IMAGEN "CÓMO DEBE QUEDAR EN SIIGO" ══════════════
   Para facturas con impuestos adicionales al IVA: proveedor, NIT, factura, fecha, forma de pago, cada producto con
   cantidad, valor unitario, descuento, IVA e impoconsumo (mayor valor), totales y observaciones. Se dibuja aquí,
   se guarda en Drive (EDUMERCA/Compras/Ajuste impuestos) y se comparte con el menú del celular (WhatsApp). */
const totalesGuia = g => {
  let bruto = 0, desc = 0, iva = 0, ic = 0;
  (g || []).forEach(x => {
    const b = Number(x.cantidad) * Number(x.precio), d = Number(x.descuento) || 0;
    bruto += b; desc += d; iva += Math.round((b - d) * (Number(x.iva) || 0)) / 100; ic += Number(x.ic) || 0;
  });
  return {bruto, desc, base: bruto - desc, iva, ic, total: bruto - desc + iva + ic};
};
function partirFactura(num, pre, cons){
  if(pre || cons) return {pre: pre || "", cons: cons || ""};
  const m = /^(.*?)(\d+)$/.exec(String(num || "").replace(/[^0-9A-Za-z]/g, ""));
  return m ? {pre: m[1].toUpperCase(), cons: m[2]} : {pre: "", cons: String(num || "")};
}
function datosImgFactura(f){
  if(f.es_nota) return {titulo: "NOTA CRÉDITO DE PROVEEDOR", subtitulo: "EDUMERCA 122 · cómo registrarla en Siigo (devolución en compras)",
    proveedor: f.proveedor, nit: f.nit, factura: partirFactura(f.numero, f.prefijo, f.numero_prov), etiquetaFactura: "No. nota crédito",
    afecta: f.referencia ? f.referencia + (f.compra_afectada ? " (" + f.compra_afectada + " en Siigo)" : " (no está en Siigo)") : "",
    motivo: f.motivo_nota || "", fecha: f.fecha, vence: "", pago: "", doc: "", lineas: f.guia, observaciones: f.observaciones || "",
    tot: totalesGuia(f.guia), nombre: `NC__${f.fecha}__${f.numero}__${f.nit}`, id_siigo: "", tipo: "NC"};
  const pg = ((cola && cola.pagos) || []).find(x => x.id === pagoDe(f)) || {};
  return {proveedor: f.proveedor, nit: f.nit, factura: partirFactura(f.numero, f.prefijo, f.numero_prov), fecha: f.fecha,
    vence: pg.credito ? f.vence : "", pago: pg.nombre || "", doc: "", lineas: f.guia, observaciones: f.observaciones || "",
    tot: totalesGuia(f.guia), nombre: `${f.fecha}__${f.numero}__${f.nit}`, id_siigo: ""};
}
/* Forma de pago con la que arranca cada factura: SIEMPRE contado (desde dic-2026). Si la última vez con ese
   proveedor fue contado por transferencia, se respeta; si el servidor sugiere crédito, se cambia a contado · efectivo.
   Se puede cambiar a crédito a mano en "¿Cómo la pagaste?". */
function pagoDe(f){
  if(f.pagoElegido) return Number(f.pagoElegido);
  const pagos = (cola && cola.pagos) || [];
  const sug = pagos.find(x => x.id === Number(f.pago));
  if(sug && !sug.credito) return sug.id;
  const c = pagos.find(x => !x.credito);
  return c ? c.id : Number(f.pago);
}
const AVISO_CREDITO = "Después, cuando le pagues al proveedor, tienes que pasarla a PAGADA en Siigo: Facturas → Ver todas las facturas → " +
  "tócala → \"Crear recibo de pago\" (así queda pagada en Siigo y en Proveedores). Si no, sigue apareciendo como deuda.";
function datosImgAjuste(c){
  return {proveedor: c.proveedor, nit: c.nit, factura: partirFactura(c.factura), fecha: c.fecha_factura,
    vence: c.vence && c.vence !== c.fecha_factura ? c.vence : "", pago: c.pago || "", doc: c.doc, lineas: c.guia,
    observaciones: c.observaciones || "", tot: totalesGuia(c.guia), nombre: `${c.fecha_factura || ""}__${c.factura}__${c.nit || ""}__${c.doc}`,
    id_siigo: c.id};
}
const n0 = v => Number(v || 0).toLocaleString("es-CO", {maximumFractionDigits: 2});
const pz = v => "$" + Math.round(Number(v || 0)).toLocaleString("es-CO");
function envolver(ctx, texto, ancho){
  const out = [];
  String(texto || "").split("\n").forEach(par => {
    let lin = "";
    par.split(/\s+/).forEach(w => {
      const t = lin ? lin + " " + w : w;
      if(ctx.measureText(t).width > ancho && lin){ out.push(lin); lin = w; } else lin = t;
    });
    out.push(lin);
  });
  return out;
}
/* Dibuja la imagen; con ctx de medida solo calcula el alto */
function pintarImagen(ctx, d, W){
  const M = 40, AZ = "#1f3864", TX = "#1b1b1b", GR = "#666", AM = "#fff2cc";
  let y = 0;
  const txt = (t, x, yy, font, color, alin) => { ctx.font = font; ctx.fillStyle = color || TX; ctx.textAlign = alin || "left"; ctx.fillText(t, x, yy); };
  /* casilla dibujada (los símbolos ☑ no salen en todas las fuentes); devuelve dónde sigue el texto */
  const casilla = (x, yy, marcada, color) => {
    const t = 26, top = yy - t + 4;
    ctx.lineWidth = 3; ctx.strokeStyle = color; ctx.strokeRect(x, top, t, t);
    if(marcada){ ctx.beginPath(); ctx.moveTo(x + 5, top + 13); ctx.lineTo(x + 11, top + 20); ctx.lineTo(x + 22, top + 5); ctx.stroke(); }
    return x + t + 12;
  };
  // Encabezado
  ctx.fillStyle = AZ; ctx.fillRect(0, 0, W, 130);
  txt(d.titulo || "CÓMO DEBE QUEDAR EN SIIGO", M, 58, "bold 40px sans-serif", "#fff");
  txt(d.subtitulo || ("EDUMERCA 122 · Factura de compra (FC)" + (d.doc ? " · " + d.doc : "")), M, 104, "28px sans-serif", "#dfe6f3");
  y = 175;
  const fila = (et, val, negrita) => {
    txt(et, M, y, "26px sans-serif", GR);
    ctx.font = (negrita ? "bold " : "") + "30px sans-serif";
    envolver(ctx, val, W - M - 330).forEach((l, i) => { txt(l, 330, y + i * 38, (negrita ? "bold " : "") + "30px sans-serif"); if(i) y += 38; });
    y += 50;
  };
  fila("Proveedor", d.proveedor || "", true);
  fila("NIT", d.nit || "");
  fila(d.etiquetaFactura || "No. factura proveedor", (d.factura.pre ? d.factura.pre + "  ·  " : "") + d.factura.cons, true);
  if(d.afecta !== undefined) fila("Factura que afecta", d.afecta || "(el XML no lo dice)", true);
  if(d.motivo) fila("Motivo", d.motivo);
  fila("Fecha de elaboración", d.fecha ? fechaTxt(d.fecha) : "");
  if(d.pago) fila("Forma de pago", (d.pago || "") + (d.vence ? " · vence " + fechaTxt(d.vence) : ""));
  if((d.lineas || []).some(x => Number(x.ic) > 0)){
    let cx = casilla(M, y, true, AZ);
    txt("Incluye otros Impuestos cargo", cx, y, "bold 28px sans-serif", AZ);
    cx = casilla(M + 520, y, false, GR);
    txt("IVA / Impoconsumo incluido", cx, y, "28px sans-serif", GR);
    y += 40;
  }
  // Líneas
  ctx.fillStyle = AZ; ctx.fillRect(M, y, W - 2 * M, 4); y += 50;
  txt("PRODUCTOS (" + (d.lineas || []).length + ")", M, y, "bold 30px sans-serif", AZ); y += 20;
  (d.lineas || []).forEach((x, i) => {
    const conIc = Number(x.ic) > 0;
    const b = Number(x.cantidad) * Number(x.precio) - (Number(x.descuento) || 0);
    const totLin = b + Math.round(b * (Number(x.iva) || 0)) / 100 + (Number(x.ic) || 0);
    ctx.font = "bold 28px sans-serif";
    const nom = envolver(ctx, (i + 1) + ". " + (x.tipo === "Account" ? "Cuenta " : "") + x.codigo + " · " + (x.nombre || ""), W - 2 * M - 40);
    const alto = 24 + nom.length * 36 + 40 + 24 + (conIc ? 80 : 0) + 22;
    y += 16;
    ctx.fillStyle = conIc ? AM : "#f3f5f9"; ctx.fillRect(M, y, W - 2 * M, alto);
    let yy = y + 42;
    nom.forEach(l => { txt(l, M + 20, yy, "bold 28px sans-serif"); yy += 36; });
    txt("Cant " + n0(x.cantidad) + "    Valor unit. " + n0(x.precio) + (x.descuento ? "    Desc. " + n0(x.descuento) : ""), M + 20, yy, "28px sans-serif");
    txt(pz(totLin), W - M - 20, yy, "bold 28px sans-serif", TX, "right");
    yy += 40;
    txt("Impuesto cargo 1: " + (x.iva ? "IVA " + n0(x.iva) + "%" : "ninguno"), M + 20, yy, "26px sans-serif", GR);
    if(conIc){
      yy += 40;
      txt("Impuesto cargo 2: Impoconsumo por valor " + n0(x.ic), M + 20, yy, "bold 28px sans-serif", "#7a4b00");
      yy += 40;
      txt("Impuesto como mayor valor de la compra", casilla(M + 20, yy, true, "#7a4b00"), yy, "bold 26px sans-serif", "#7a4b00");
    }
    y += alto;
  });
  // Totales
  y += 40;
  const t = d.tot;
  const tl = (et, v, fuerte) => { txt(et, W - M - 330, y, (fuerte ? "bold 32px" : "28px") + " sans-serif", fuerte ? AZ : GR, "right");
    txt(pz(v), W - M, y, (fuerte ? "bold 34px" : "28px") + " sans-serif", fuerte ? AZ : TX, "right"); y += fuerte ? 52 : 40; };
  tl("Total bruto", t.bruto);
  if(t.desc) tl("Descuentos", -t.desc);
  tl("Subtotal", t.base);
  tl("IVA", t.iva);
  if(t.ic) tl("Impoconsumo", t.ic);
  y += 6; ctx.fillStyle = AZ; ctx.fillRect(W - M - 520, y - 34, 520, 3); y += 12;
  tl("TOTAL NETO", t.total, true);
  if(d.pago) txt("Forma de pago " + d.pago + ": valor " + pz(t.total), W - M, y, "bold 26px sans-serif", "#7a4b00", "right");
  y += 50;
  // Observaciones
  if(d.observaciones){
    txt("OBSERVACIONES (copiar en " + (d.tipo === "NC" ? "la nota" : "la factura") + ")", M, y, "bold 28px sans-serif", AZ); y += 16;
    ctx.font = "24px sans-serif";
    const ls = envolver(ctx, d.observaciones, W - 2 * M - 40);
    ctx.fillStyle = "#f3f5f9"; ctx.fillRect(M, y, W - 2 * M, ls.length * 32 + 30);
    y += 40;
    ls.forEach(l => { txt(l, M + 20, y, "24px sans-serif"); y += 32; });
    y += 10;
  }
  y += 30;
  txt("Generada " + new Date().toLocaleString("es-CO") + " · Edumerca app", M, y, "22px sans-serif", GR);
  return y + 30;
}
let imgActual = null;
async function abrirImagen(d){
  const W = 1080;
  const medir = document.createElement("canvas").getContext("2d");
  const alto = Math.ceil(pintarImagen(medir, d, W));
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = alto;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, alto);
  pintarImagen(ctx, d, W);
  const url = cv.toDataURL("image/png");
  imgActual = {d, url, drive: "", blob: await new Promise(r => cv.toBlob(r, "image/png"))};
  $("cpImgVista").src = url;
  $("btnCpImgDrive").disabled = true; $("btnCpImgDrive").style.opacity = ".45";
  abrir("cpImg");
  $("cpImgPanel").scrollTop = 0;
  // Se guarda en Drive en segundo plano
  const msg = $("cpImgEstado");
  msg.style.color = ""; msg.textContent = "Guardando en Drive…";
  try{
    const r = await postAdmin({accion: "compra_imagen", data: url.split(",")[1], nombre: d.nombre, id_siigo: d.id_siigo || "", tipo: d.tipo || ""});
    imgActual.drive = r.url;
    msg.textContent = "✓ Guardada en Drive: EDUMERCA/Compras/" + (d.tipo === "NC" ? "Notas credito" : "Ajuste impuestos");
    $("btnCpImgDrive").disabled = false; $("btnCpImgDrive").style.opacity = "1";
    if(d.id_siigo && ajSel && String(ajSel.id) === String(d.id_siigo)) ajSel.imagen = r.url;
  }catch(e){ msg.style.color = "#ff9a86"; msg.textContent = "No se guardó en Drive: " + e.message; }
}
$("btnCpImgCompartir").addEventListener("click", async () => {
  if(!imgActual) return;
  const d = imgActual.d;
  const texto = `${d.tipo === "NC" ? "Nota crédito" : "Factura"} ${d.factura.pre}${d.factura.cons} · ${d.proveedor} · total ${pz(d.tot.total)}: así debe quedar en Siigo.`;
  const file = new File([imgActual.blob], (d.nombre || "factura").replace(/[\\/:*?"<>|]/g, "-") + ".png", {type: "image/png"});
  try{
    if(navigator.canShare && navigator.canShare({files: [file]})){ await navigator.share({files: [file], title: "Factura para Siigo", text: texto}); return; }
  }catch(e){ if(e && e.name === "AbortError") return; }
  // Sin compartir archivos: enlace de Drive por WhatsApp, o descargar la imagen
  if(imgActual.drive){ window.open("https://wa.me/?text=" + encodeURIComponent(texto + " " + imgActual.drive), "_blank"); return; }
  const a = document.createElement("a"); a.href = imgActual.url; a.download = file.name; a.click();
});
/* La misma información de la imagen, como texto ordenado para WhatsApp (*negrita*, _cursiva_) */
function textoFactura(d){
  const L = [], t = d.tot, lineas = d.lineas || [];
  const conIc = lineas.some(x => Number(x.ic) > 0);
  L.push("*" + (d.titulo || "CÓMO DEBE QUEDAR EN SIIGO") + "*");
  L.push("_" + (d.subtitulo || ("EDUMERCA 122 · Factura de compra (FC)" + (d.doc ? " · " + d.doc : ""))) + "_");
  L.push("");
  L.push("*Proveedor:* " + (d.proveedor || ""));
  L.push("*NIT:* " + (d.nit || ""));
  L.push("*" + (d.etiquetaFactura || "No. factura proveedor") + ":* " + (d.factura.pre ? d.factura.pre + " · " : "") + d.factura.cons);
  if(d.afecta !== undefined) L.push("*Factura que afecta:* " + (d.afecta || "(el XML no lo dice)"));
  if(d.motivo) L.push("*Motivo:* " + d.motivo);
  if(d.fecha) L.push("*Fecha de elaboración:* " + fechaTxt(d.fecha));
  if(d.pago) L.push("*Forma de pago:* " + d.pago + (d.vence ? " · vence " + fechaTxt(d.vence) : ""));
  if(conIc) L.push("☑ *Incluye otros Impuestos cargo* · ☐ IVA / Impoconsumo incluido");
  L.push("");
  L.push("*PRODUCTOS (" + lineas.length + ")*");
  lineas.forEach((x, i) => {
    const b = Number(x.cantidad) * Number(x.precio) - (Number(x.descuento) || 0);
    const totLin = b + Math.round(b * (Number(x.iva) || 0)) / 100 + (Number(x.ic) || 0);
    L.push("");
    L.push("*" + (i + 1) + ". " + (x.tipo === "Account" ? "Cuenta " : "") + x.codigo + " · " + (x.nombre || "") + "*");
    L.push("Cant " + n0(x.cantidad) + " · Valor unit. " + n0(x.precio) + (x.descuento ? " · Desc. " + n0(x.descuento) : "") + " → " + pz(totLin));
    L.push("Impuesto cargo 1: " + (x.iva ? "IVA " + n0(x.iva) + "%" : "ninguno"));
    if(Number(x.ic) > 0){
      L.push("*Impuesto cargo 2: Impoconsumo por valor " + n0(x.ic) + "*");
      L.push("☑ Impuesto como mayor valor de la compra");
    }
  });
  L.push("");
  L.push("*TOTALES*");
  L.push("Total bruto: " + pz(t.bruto));
  if(t.desc) L.push("Descuentos: -" + pz(t.desc));
  L.push("Subtotal: " + pz(t.base));
  L.push("IVA: " + pz(t.iva));
  if(t.ic) L.push("Impoconsumo: " + pz(t.ic));
  L.push("*TOTAL NETO: " + pz(t.total) + "*");
  if(d.pago) L.push("_Forma de pago " + d.pago + ": valor " + pz(t.total) + "_");
  if(d.observaciones){ L.push(""); L.push("*Observaciones:*"); L.push(d.observaciones); }
  return L.join("\n");
}
$("btnCpImgTexto").addEventListener("click", async () => {
  if(!imgActual) return;
  const texto = textoFactura(imgActual.d);
  try{
    if(navigator.share){ await navigator.share({text: texto}); return; }
  }catch(e){ if(e && e.name === "AbortError") return; }
  // Sin menú de compartir: se abre WhatsApp con el texto (y queda copiado por si acaso)
  try{ await navigator.clipboard.writeText(texto); }catch(e){}
  window.open("https://wa.me/?text=" + encodeURIComponent(texto), "_blank");
});
$("btnCpImgDrive").addEventListener("click", () => { if(imgActual && imgActual.drive) window.open(imgActual.drive, "_blank"); });
$("btnCpImgVolver").addEventListener("click", () => {
  const atras = imgActual && imgActual.d.tipo !== "NC" && ajSel && imgActual.d.id_siigo && String(imgActual.d.id_siigo) === String(ajSel.id) ? "cpAjDet" : "cpDet";
  if(atras === "cpAjDet") pintarAjDet();
  abrir(atras);
});

/* ══════════════ DOCUMENTO SOPORTE ══════════════ */
let ds = null;
function abrirDs(){
  if(!ds) dsInicio();
  abrir("cpDs");
}
function dsInicio(){
  ds = null;
  $("dsAcciones").hidden = true;
  $("dsEstado").textContent = "";
  $("dsPanel").innerHTML = `<div class="bloque" style="text-align:center;display:flex;flex-direction:column;gap:12px">
    <p style="margin:0">Para compras <b>sin factura electrónica</b>: plaza, huevos, pan, abastos.</p>
    <button class="ppal" id="btnDsFoto" style="font-size:1.3rem;padding:22px">📷 Tomar foto o subir PDF</button>
    <p class="nota" style="margin:0">Claude lee el recibo y te propone los productos. Lo revisas aquí y se crea en Siigo <b>sin enviarlo a la DIAN</b>: lo transmites tú desde Siigo cuando lo revises.</p></div>`;
}
const aB64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = no; r.readAsDataURL(b); });
async function prepararArchivo(file){
  if(file.type === "application/pdf"){
    if(file.size > 15e6) throw new Error("El PDF pesa más de 15 MB");
    return {mime: file.type, data: await aB64(file)};
  }
  let bmp;
  try{ bmp = await createImageBitmap(file); }catch(e){ throw new Error("No pude abrir la imagen. Usa una foto JPG o PNG."); }
  const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.85));
  return {mime: "image/jpeg", data: await aB64(blob)};
}
$("dsArchivo").addEventListener("change", async e => {
  const file = e.target.files && e.target.files[0];
  e.target.value = "";
  if(!file) return;
  const msg = $("dsEstado"), t0 = Date.now();
  msg.style.color = ""; msg.textContent = "Claude está leyendo el documento… ";
  const reloj = setInterval(() => { msg.textContent = "Claude está leyendo el documento… " + Math.round((Date.now() - t0) / 1000) + "s"; }, 1000);
  $("dsPanel").style.opacity = ".5";
  try{
    const archivo = await prepararArchivo(file);
    const d = await postAdmin({accion: "ds_leer", archivo});
    const L = d.lectura || {};
    ds = {ident: String(L.proveedor_identificacion || ""), nombreLeido: L.proveedor_nombre || "", tercero: d.tercero,
      fecha: /^\d{4}-\d{2}-\d{2}$/.test(L.fecha || "") ? L.fecha : hoyISO(), numero: String(L.numero || ""),
      notas: L.notas || "", totalDoc: Number(L.total) || 0, soporte: d.soporte,
      lineas: d.lineas.map(l => ({descripcion: l.descripcion, cantidad: l.cantidad, valor: l.valor_total,
        producto: l.sugerido, candidatos: l.candidatos}))};
    msg.textContent = "";
    pintarDs();
  }catch(err){
    msg.style.color = "#ff9a86"; msg.textContent = "No se pudo leer: " + err.message;
  }finally{ clearInterval(reloj); $("dsPanel").style.opacity = ""; }
});
function dsTotal(){ return ds.lineas.reduce((s, l) => s + (Number(l.valor) || 0), 0); }
function pintarDs(){
  const t = ds.tercero;
  let h = `<div class="bloque" style="display:flex;flex-direction:column;gap:10px"><h3 style="margin:0">Proveedor</h3>
    <label class="campo">Cédula o NIT<input id="dsIdent" inputmode="numeric" value="${esc(ds.ident)}" autocomplete="off"></label>
    <p class="nota" style="margin:0">${esc(ds.nombreLeido || "")}${t ? (t.existe ? ` · <span style="color:#4fd6a8">✓ en Siigo: ${esc(t.nombre)}</span>`
      : ` · <span style="color:#ff9a86">⚠ no existe en Siigo: créalo con sus datos completos antes de crear el documento</span>`) : ""}</p>
    <div class="fechas"><label class="campo">Fecha<input id="dsFecha" type="date" value="${esc(ds.fecha)}"></label>
      <label class="campo">N° recibo (opcional)<input id="dsNumero" inputmode="numeric" value="${esc(ds.numero)}" autocomplete="off"></label></div>
    ${ds.soporte ? `<a href="${esc(ds.soporte.url)}" target="_blank" rel="noopener" style="color:var(--amarillo);font-size:.9rem">Ver el documento guardado en Drive</a>` : ""}
  </div>`;
  if(ds.notas) h += `<div class="bloque"><p class="nota" style="margin:0">🤖 ${esc(ds.notas)}</p></div>`;
  h += `<div class="bloque"><h3>Productos <small>toca el producto para cambiarlo</small></h3>` + ds.lineas.map((l, i) => `
    <div style="border-bottom:1px solid rgba(251,250,245,.14);padding:8px 0;display:flex;flex-direction:column;gap:6px">
      <div style="display:flex;justify-content:space-between;gap:8px"><span style="font-weight:600;font-size:.95rem">${esc(l.descripcion || "Línea agregada")}</span>
        <button class="quitar" data-quitar="${i}" aria-label="Quitar">×</button></div>
      <button class="chip" data-prod="${i}" style="text-transform:none;text-align:left;${l.producto ? "" : "border-color:#ff9a86;color:#ff9a86"}">${
        l.producto ? "📦 " + esc(l.producto.nombre) + (l.producto.aprendido ? " · usado antes" : "") : "⚠ Elegir producto de Siigo"}</button>
      <div class="fechas"><label class="campo">Cantidad<input data-cant="${i}" inputmode="decimal" value="${esc(l.cantidad)}"></label>
        <label class="campo">Valor total ($)<input data-valor="${i}" inputmode="numeric" value="${l.valor ? pesos(l.valor) : ""}"></label></div>
    </div>`).join("") +
    `<button class="sec chico" id="btnDsLinea" style="margin-top:8px">+ Agregar producto</button></div>`;
  const tot = dsTotal();
  h += `<div class="bloque"><div class="fila-dato"><span>Total</span><b>${plata(tot)}</b></div>${
    ds.totalDoc ? `<div class="fila-dato"><span>Total del documento</span><b style="color:${Math.abs(ds.totalDoc - tot) > 100 ? "#ff9a86" : "inherit"}">${plata(ds.totalDoc)}</b></div>` : ""}</div>`;
  $("dsPanel").innerHTML = h;
  $("dsAcciones").hidden = false;
}
function leerDs(){
  if(!ds) return;
  ds.ident = ($("dsIdent") || {}).value || ds.ident;
  ds.fecha = ($("dsFecha") || {}).value || ds.fecha;
  ds.numero = ($("dsNumero") || {}).value || "";
}
$("dsPanel").addEventListener("input", e => {
  if(!ds) return;
  const t = e.target;
  if(t.dataset.cant !== undefined) ds.lineas[Number(t.dataset.cant)].cantidad = Number(t.value.replace(",", ".")) || 0;
  if(t.dataset.valor !== undefined){
    const n = Number(t.value.replace(/\D/g, "")) || 0;
    ds.lineas[Number(t.dataset.valor)].valor = n; t.value = n ? pesos(n) : "";
  }
  if(t.dataset.cant !== undefined || t.dataset.valor !== undefined){
    const b = $("dsPanel").querySelector(".bloque:last-child b");
    if(b) b.textContent = plata(dsTotal());
  }
});
$("dsPanel").addEventListener("click", async e => {
  if(e.target.closest("#btnDsFoto")) return $("dsArchivo").click();
  if(!ds) return;
  leerDs();
  const q = e.target.closest("[data-quitar]");
  if(q){ ds.lineas.splice(Number(q.dataset.quitar), 1); pintarDs(); return; }
  const p = e.target.closest("[data-prod]");
  if(p){
    const l = ds.lineas[Number(p.dataset.prod)];
    const sug = (l.candidatos || []).slice();
    if(l.producto && !sug.some(c => c.codigo === l.producto.codigo)) sug.unshift(l.producto);
    const r = await elegirProducto(l.descripcion || "Producto", sug, String(l.descripcion || "").split(" ").slice(0, 2).join(" "));
    if(r){ l.producto = r; pintarDs(); }
    return;
  }
  if(e.target.closest("#btnDsLinea")){
    const r = await elegirProducto("Agregar producto", [], "");
    if(!r) return;
    ds.lineas.push({descripcion: r.nombre, cantidad: 1, valor: 0, producto: r, candidatos: []});
    pintarDs();
  }
});
$("btnDsCrear").addEventListener("click", async () => {
  if(!ds) return;
  leerDs();
  const ident = String(ds.ident).replace(/\D/g, "");
  if(!ident) return alert("Escribe la cédula o NIT del proveedor.");
  const sinProd = ds.lineas.filter(l => !l.producto);
  if(sinProd.length) return alert("Falta elegir el producto de:\n" + sinProd.map(l => "• " + (l.descripcion || "línea")).join("\n"));
  const malos = ds.lineas.filter(l => !(Number(l.cantidad) > 0) || !(Number(l.valor) > 0));
  if(malos.length) return alert("Cantidad y valor deben ser mayores que 0 en:\n" + malos.map(l => "• " + l.producto.nombre).join("\n"));
  const tot = dsTotal();
  if(!confirm(`¿Crear el documento soporte en Siigo?\n\nProveedor ${ident} · ${fechaTxt(ds.fecha)}\n${ds.lineas.length} productos · ${plata(tot)}\n\nQueda en Siigo SIN enviar a la DIAN.`)) return;
  const btn = $("btnDsCrear"); btn.disabled = true; btn.textContent = "Creando…";
  try{
    const d = await postAdmin({accion: "ds_crear", proveedor_identificacion: ident, fecha: ds.fecha, numero: ds.numero,
      total_documento: ds.totalDoc, soporte_id: ds.soporte && ds.soporte.id, soporte_url: ds.soporte && ds.soporte.url,
      lineas: ds.lineas.map(l => ({descripcion: l.descripcion, codigo: l.producto.codigo, cantidad: Number(l.cantidad), valor_total: Number(l.valor)}))});
    alert(`✅ Creado en Siigo: ${d.nombre} por ${plata(d.total)}.\n\n${d.enviado_dian ? "Se envió a la DIAN." :
      "NO se envió a la DIAN: revísalo en Siigo y transmítelo desde allá cuando estés seguro."}\n\nLa próxima vez que llegue un recibo de este proveedor, los productos se proponen solos.`);
    dsInicio();
  }catch(err){ alert("No se pudo crear: " + err.message); }
  finally{ btn.disabled = false; btn.textContent = "Crear en Siigo"; }
});
$("btnDsOtra").addEventListener("click", () => {
  if(ds && !confirm("¿Descartar este documento y tomar otra foto?")) return;
  dsInicio(); $("dsArchivo").click();
});
$("btnDsVolver").addEventListener("click", () => {
  if(ds && !confirm("¿Salir? Se pierde lo que no hayas creado en Siigo.")) return;
  ds = null; irMenu("cpMenuFact");
});
$("btnCpDs").addEventListener("click", abrirDs);

/* ══════════════ VER TODAS LAS FACTURAS ══════════════ */
let historial = null, vistaTodas = "aprobar", cargandoHist = false, pagos = null, cargandoPagos = false, estadoPago = "";
try{ pagos = JSON.parse(localStorage.getItem("cp_pagos") || "null"); }catch(e){ pagos = null; }
const COLOR_PAGO = {"PAGADA": "#4fd6a8", "PAGADA DE CONTADO": "#4fd6a8", "PAGADA SIN RECIBO": "#8fc9ff", "PENDIENTE": "#ffd23f", "VENCIDA": "#ff9a86", "PAGO PARCIAL": "#ff9a86", "FALTA RECIBO EN SIIGO": "#ff9a86"};
async function cargarPagos(){
  if(cargandoPagos) return;
  cargandoPagos = true;
  const msg = $("cpTodasEstado"), t0 = Date.now();
  msg.style.color = "";
  const reloj = setInterval(() => { msg.textContent = "Comparando compras y recibos de pago en Siigo… " + Math.round((Date.now() - t0) / 1000) + "s"; }, 1000);
  try{
    pagos = await postAdmin({accion: "compras_pagos"});
    try{ localStorage.setItem("cp_pagos", JSON.stringify(pagos)); }catch(e){}
    msg.textContent = "";
  }catch(e){ msg.style.color = "#ff9a86"; msg.textContent = (pagos ? "Mostrando la última copia · " : "") + e.message; }
  finally{ clearInterval(reloj); cargandoPagos = false; pintarTodas(); }
}
try{ historial = JSON.parse(localStorage.getItem("cp_historial") || "null"); }catch(e){ historial = null; }
async function abrirTodas(){
  abrir("cpTodas");
  pintarTodas();
  if(!cola) cargarCola(false).then(pintarTodas);
  await cargarHistorial();
}
async function cargarHistorial(){
  if(cargandoHist) return;
  cargandoHist = true;
  $("cpTodasEstado").style.color = ""; $("cpTodasEstado").textContent = "Cargando…";
  try{
    historial = await postAdmin({accion: "compras_historial"});
    try{ localStorage.setItem("cp_historial", JSON.stringify(historial)); }catch(e){}
    $("cpTodasEstado").textContent = "";
  }catch(e){
    $("cpTodasEstado").style.color = "#ff9a86";
    $("cpTodasEstado").textContent = (historial ? "Mostrando la última copia · " : "") + e.message;
  }finally{ cargandoHist = false; pintarTodas(); }
}
function pintarTodas(){
  const H = historial || {}, porAprobar = (cola && cola.facturas) || [];
  const grupos = {
    aprobar: ["Por aprobar", porAprobar.map(f => ({fecha: f.fecha, numero: f.numero, proveedor: f.proveedor, nit: f.nit,
               total: f.totales.xml, sub: f.lista ? "✓ lista" : "con pendientes", id: f.id}))],
    siigo: ["En Siigo", (H.en_siigo || []).map(f => ({fecha: f.fecha, numero: f.numero, proveedor: f.proveedor, nit: f.nit,
               total: f.total, sub: f.doc, url: f.pdf}))],
    subidas: ["Subidas desde la app", (H.subidas || []).map(f => ({fecha: String(f.fecha).slice(0, 10), numero: f.numero, proveedor: f.proveedor,
               nit: f.nit, total: f.total, sub: [f.tipo === "DS" ? "Documento soporte" : "Factura", f.doc, f.quien,
               /^CUADRA|SIN ENVIAR|ENVIADO/.test(f.conciliacion) ? f.conciliacion.toLowerCase() : "⚠ " + f.conciliacion].filter(Boolean).join(" · "),
               url: f.soporte}))],
    pagos: ["Pagos", ((pagos && pagos.filas) || []).filter(f => !estadoPago || f.estado === estadoPago).map(f => ({fecha: f.fecha,
               numero: f.factura + " · " + f.doc, proveedor: f.proveedor, nit: f.nit, total: f.total, pago: f,
               sub: `<b style="color:${COLOR_PAGO[f.estado] || "inherit"}">${esc(f.estado)}</b>` +
                 (f.saldo > 0.5 ? " · saldo " + plata(f.saldo) : "") + (f.saldo > 0.5 && f.vence ? " · vence " + esc(dmy(f.vence)) : "") +
                 (f.recibos ? " · " + esc(f.recibos) : "")}))],
    gastos: ["Gastos", (H.ignoradas || []).filter(f => /^gasto/i.test(f.motivo || "")).map(f => ({fecha: f.fecha, numero: f.numero,
               proveedor: f.proveedor, nit: f.nit, total: f.total, sub: "🧾 Gasto" + (f.quien ? " · " + f.quien : ""), ignorada: true}))],
    ignoradas: ["Ignoradas", (H.ignoradas || []).filter(f => !/^gasto/i.test(f.motivo || "")).map(f => ({fecha: f.fecha, numero: f.numero,
               proveedor: f.proveedor, nit: f.nit, total: f.total, sub: "Motivo: " + (f.motivo || "") + (f.quien ? " · " + f.quien : ""), ignorada: true}))]
  };
  $("cpTodasChips").innerHTML = Object.keys(grupos).map(k =>
    `<button class="chip" data-vt="${k}" aria-pressed="${vistaTodas === k}" style="text-transform:none">${grupos[k][0]} · ${grupos[k][1].length}</button>`).join("");
  const q = normal($("cpTodasBuscar").value.trim());
  const base = grupos[vistaTodas][1].filter(f => !q || normal(f.proveedor + " " + f.numero + " " + f.nit).includes(q));
  const valorT = f => Number(f.total) || 0;
  pintarFiltros("cpTodasFiltros", base, fx.todas);
  const lista = aplicarFiltros(base, fx.todas, valorT);
  $("cpTodasItems").innerHTML = lista.length ? htmlAgrupado(lista, fx.todas, valorT, (f, i) => `<button class="item" data-ti="${i}">
      <span class="cod">${esc(dmy(f.fecha).slice(0, 5))}</span>
      <span class="nom">${esc(f.proveedor || "Proveedor")}<small>${esc(f.numero)} · ${f.pago ? f.sub : esc(f.sub || "")}</small></span>
      <span class="pre">${plata(f.total)}<small>›</small></span></button>`)
    : `<div class="vacio">${historial || vistaTodas === "aprobar" ? (base.length ? "Ninguna factura con ese mes o proveedor." : "Nada por aquí.") : "Cargando…"}</div>`;
  $("cpTodasItems").dataset.vista = vistaTodas;
  pintarTodas.lista = lista;
  // Pagos: resumen por estado (toca uno para filtrar) y carga la primera vez
  if(vistaTodas === "pagos"){
    if(!pagos && !cargandoPagos) cargarPagos();
    if(pagos && !cargandoPagos){
      const c = pagos.conteo || {};
      $("cpTodasEstado").innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">` +
        [["", "Todas"], ...Object.keys(COLOR_PAGO).map(k => [k, k.charAt(0) + k.slice(1).toLowerCase()])].filter(([k]) => !k || c[k])
          .map(([k, t]) => `<button class="chip" data-est="${esc(k)}" aria-pressed="${estadoPago === k}" style="text-transform:none">${esc(t)}${k ? " · " + c[k] : ""}</button>`).join("") +
        `</div><span style="opacity:.7">Compras desde ${esc(dmy(pagos.desde))} · revisado ${esc(pagos.generado || "")}</span>`;
    }
  }else if(!cargandoHist && !/Cargando|Mostrando/.test($("cpTodasEstado").textContent)) $("cpTodasEstado").textContent = "";
}
$("cpTodasChips").addEventListener("click", e => {
  const b = e.target.closest("[data-vt]"); if(!b) return;
  vistaTodas = b.dataset.vt; pintarTodas(); $("cpTodasItems").scrollTop = 0;
});
$("cpTodasBuscar").addEventListener("input", pintarTodas);
$("cpTodasEstado").addEventListener("click", e => {
  const b = e.target.closest("[data-est]"); if(!b) return;
  estadoPago = b.dataset.est; pintarTodas();
});
escucharFiltros("cpTodasFiltros", fx.todas, pintarTodas);
$("cpTodasItems").addEventListener("click", async e => {
  const b = e.target.closest("[data-ti]"); if(!b) return;
  const f = (pintarTodas.lista || [])[Number(b.dataset.ti)]; if(!f) return;
  if(f.id){ sel = cola.facturas.find(x => x.id === f.id); if(sel) abrirDetalle(); return; }
  if(f.pago){
    const p = f.pago;
    if(p.saldo <= 0.5) return alert(`${p.proveedor} · ${p.doc}\n${p.estado}${p.recibos ? "\nRecibos: " + p.recibos : ""}`);
    const crear = async (idPago, nombre) => {
      if(!confirm(`¿Crear en Siigo el recibo de pago de ${p.doc} (${p.proveedor}) por ${plata(p.saldo)}, ${nombre}?`)) return;
      $("cpTodasEstado").textContent = "Creando recibo de pago…";
      try{
        const d = await postAdmin({accion: "compra_recibo", id: p.id, pago: idPago, fecha: hoyISO()});
        alert(`✅ Recibo ${d.recibo} por ${plata(d.valor)}. La factura queda pagada en Siigo y en Proveedores.`);
        cargarPagos();
      }catch(err){ $("cpTodasEstado").textContent = ""; alert("No se pudo: " + err.message); }
    };
    const ops = ((cola && cola.pagos) || []).filter(x => x.rp).map(x => ({t: "💵 Crear recibo de pago · " + x.nombre.replace("Contado · ", ""),
      sub: "Salda " + plata(p.saldo) + " en Siigo", fn: () => crear(x.rp, x.nombre.replace("Contado · ", ""))}));
    elegir(`${p.proveedor} · ${p.doc} · ${p.estado}`, ops.length ? ops : [{t: "Actualiza Por aprobar (↻) para cargar las formas de pago", fn: () => {}}]);
    return;
  }
  if(f.ignorada){
    elegir(f.proveedor + " · " + f.numero, [{t: "↩ Volver a Facturas por aprobar", sub: "Deja de estar ignorada", fn: async () => {
      try{
        const d = await postAdmin({accion: "compra_reactivar", nit: f.nit, numero: f.numero});
        historial.ignoradas = historial.ignoradas.filter(x => !(x.nit === f.nit && x.numero === f.numero));
        pintarTodas();
        alert(d.mensaje);
      }catch(err){ alert("No se pudo: " + err.message); }
    }}]);
    return;
  }
  if(f.url) window.open(f.url, "_blank");
  else alert(f.proveedor + "\n" + f.numero + "\n" + (f.sub || ""));
});
$("btnCpTodasActualizar").addEventListener("click", () => {
  if(vistaTodas === "pagos") return cargarPagos();
  cargarHistorial(); cargarCola(false).then(pintarTodas);
});
$("btnCpTodasVolver").addEventListener("click", () => irMenu("cpMenuFact"));
$("btnCpTodas").addEventListener("click", abrirTodas);

/* ══════════════ ORDENAR PROVEEDORES ══════════════ */
const ORDEN_PROV = [["nombre", "↕ Nombre A-Z"], ["debo", "↕ Lo que más les debo"], ["reciente", "↕ Compra más reciente"],
                    ["comprado", "↕ Lo que más les compro"], ["productos", "↕ Más productos"]];
let ordenProv = (function(){ try{ return localStorage.getItem("orden_prov") || "nombre"; }catch(e){ return "nombre"; } })();
(function(){
  const sel = document.createElement("select");
  sel.className = "sel-hora"; sel.id = "provOrden"; sel.style.flex = "none";
  sel.innerHTML = ORDEN_PROV.map(([v, t]) => `<option value="${v}"${v === ordenProv ? " selected" : ""}>${t}</option>`).join("");
  $("provChips").insertAdjacentElement("afterend", sel);
  sel.addEventListener("change", () => { ordenProv = sel.value; try{ localStorage.setItem("orden_prov", ordenProv); }catch(e){} pintarProveedores(); });
  const pintarProvApp = window.pintarProveedores;
  window.pintarProveedores = function(){
    const fecha = p => /^\d{4}-\d{2}-\d{2}$/.test(String(p.ultima_compra || "")) ? p.ultima_compra : "";
    const nom = (a, b) => String(a.nombre || "").localeCompare(String(b.nombre || ""), "es");
    const f = {
      nombre: nom,
      debo: (a, b) => (Number(b.pendiente) || 0) - (Number(a.pendiente) || 0) || nom(a, b),
      reciente: (a, b) => fecha(b).localeCompare(fecha(a)) || nom(a, b),
      comprado: (a, b) => (Number(b.total_comprado) || 0) - (Number(a.total_comprado) || 0) || nom(a, b),
      productos: (a, b) => (Number(b.productos) || 0) - (Number(a.productos) || 0) || nom(a, b)
    }[ordenProv] || nom;
    try{ provs.sort(f); }catch(e){}
    return pintarProvApp.apply(this, arguments);
  };
})();

/* ══════════════ ALERTAS DE PAGOS EN KPIs ══════════════ */
function abrirPagosFiltrado(estado){
  vistaTodas = "pagos"; estadoPago = estado || "";
  abrirTodas();
}
const pintarKpisApp = window.pintarKpis;
window.pintarKpis = function(){
  pintarKpisApp.apply(this, arguments);
  try{
    const pg = ((kpis || {}).alertas_compras || {}).pagos;
    const bloque = [...$("kpiPanel").querySelectorAll(".bloque")].find(b => /^Alertas/.test((b.querySelector("h3") || {}).textContent || ""));
    if(!bloque) return;
    const cont = bloque.querySelector("div");
    const fila = x => `<div class="fila-dato"><span>${esc(x.proveedor || "")}<small style="display:block;opacity:.65">${esc(x.doc)} · ${esc(x.factura || "")}${
      x.vence ? " · vence " + esc(dmy(x.vence)) : ""}</small></span><b>${plata(x.saldo)}</b></div>`;
    const det = (titulo, n, valor, clase, lista, estado, nota) => `<details class="alerta"><summary><span>${titulo}</span>
      <span class="num-alerta ${n ? clase : "cero"}">${n}</span></summary>
      <p class="nota" style="margin:0 0 6px">${nota}${n ? " · total " + plata(valor) : ""}</p>${(lista || []).map(fila).join("")}
      ${n ? `<button class="sec chico" data-ir-pagos="${estado}" style="margin-top:8px">Ver en Facturas → Pagos</button>` : ""}</details>`;
    const nota = pg ? `Revisado ${esc(pg.generado || "")}. ` : "Sin datos todavía: se revisa cada madrugada o al abrir Facturas → Ver todas → Pagos. ";
    const p = pg || {};
    const h = det("Facturas marcadas pagadas sin recibo en Siigo", p.n_falta_recibo || 0, p.valor_falta_recibo, "", p.falta_recibo,
        "FALTA RECIBO EN SIIGO", nota + "En la app están pagadas pero en Siigo siguen con saldo. Crea el recibo de pago desde Pagos.") +
      det("Facturas vencidas sin pagar", p.n_vencidas || 0, p.valor_vencidas, "", p.vencidas, "VENCIDA",
        nota + "A crédito, ya pasó su vencimiento y no tienen recibo de pago.") +
      det("Pagos parciales", p.n_parciales || 0, p.valor_parciales, "amarillo", p.parciales, "PAGO PARCIAL",
        nota + "Tienen recibo de pago pero aún queda saldo.");
    const g = ((kpis || {}).alertas_compras || {}).guardar;
    const hg = g && g.n ? `<details class="alerta"><summary><span>Compras subidas que no han movido el stock</span>
      <span class="num-alerta amarillo">${g.n}</span></summary><p class="nota" style="margin:0 0 6px">Ábrelas en Siigo → Editar → Guardar.</p>` +
      (g.lista || []).map(c => `<div class="fila-dato"><span>${esc(c.doc)}<small style="display:block;opacity:.65">${esc(c.proveedor)} · fac. ${esc(c.factura)}</small></span></div>`).join("") +
      `</details>` : "";
    /* Compras sin el impoconsumo agregado en Siigo, con los valores a poner */
    const ic = ((kpis || {}).alertas_compras || {}).impoconsumo;
    const hic = ic && ic.n ? `<details class="alerta"><summary><span>Facturas pendientes por ajuste de impuestos</span>
      <span class="num-alerta">${ic.n}</span></summary><p class="nota" style="margin:0 0 6px">Falta agregar el impoconsumo en Siigo.</p>` +
      (ic.lista || []).map(c => `<div class="fila-dato"><span>${esc(c.doc)}<small style="display:block;opacity:.65">${esc(c.proveedor)} · fac. ${esc(c.factura)}</small></span>
        <b>${plata(c.total_final)}</b></div>`).join("") +
      `<button class="sec chico" data-ir-ajustes="1" style="margin-top:8px">Ver el paso a paso</button></details>` : "";
    if(cont) cont.insertAdjacentHTML("afterbegin", hic + hg + h);
  }catch(e){ console.warn("Alertas de pagos:", e); }
  try{ pintarIgnorarIva(); }catch(e){ console.warn("Ignorar IVA:", e); }
  try{ pintarMargenes(); }catch(e){ console.warn("Márgenes:", e); }
  try{ pintarFacturaCostos(); }catch(e){ console.warn("Factura en alertas de costo:", e); }
  try{ agruparAlertas(); }catch(e){ console.warn("Agrupar alertas:", e); }
};
/* ══════════════ ALERTAS AGRUPADAS ══════════════
   Junta las listas sueltas del bloque Alertas en grupos (Márgenes, IVA, Costos, Pagos…). Cada grupo muestra cuántas
   hay por revisar (sin contar las ignoradas, que van aparte y al final del grupo). Los grupos en 0 bajan al final.
   Corre de último, cuando ya se pintaron todas las listas (las de index.html y las que agrega este archivo). */
const GRUPOS_ALERTAS = [
  ["margenes", "💲 Márgenes", /^Márgenes/i],
  ["desarmes", "✂ Desarmes", /desarmes/i],
  ["iva", "🧾 IVA e impuestos", /IVA|ajuste de impuestos/i],
  ["costos", "📈 Costos", /Costo fuera de lo normal|Vende a pérdida|Alertas de costo/i],
  ["pagos", "💳 Pagos a proveedores", /recibo en Siigo|vencidas sin pagar|Pagos parciales/i],
  ["facturas", "📄 Facturas y Siigo", /Facturas del correo|diferencia contra Siigo|Notas crédito|sin factura en el correo|movido el stock/i],
  ["proveedor", "🔗 Productos de proveedor", /registrado como varios|producto equivocado|Código Siigo que no existe|Productos de proveedor/i],
  ["inventario", "📦 Inventario y reposición", /Reponer|Agotados|Bajo el mínimo|Baja rotación|Sin venta/i],
  ["precio", "🏷 Cambios de precio", /Cambios de precio/i]
];
const GRUPOS_ABIERTOS = "kpi_grupos_abiertos";
function agruparAlertas(){
  const bloque = [...$("kpiPanel").querySelectorAll(".bloque")].find(b => /^Alertas/.test((b.querySelector("h3") || {}).textContent || ""));
  const cont = bloque && bloque.querySelector("div");
  if(!cont || cont.querySelector(":scope > details.grupo-al")) return;
  const abiertos = leerJSON(GRUPOS_ABIERTOS, []);
  const grupos = GRUPOS_ALERTAS.map(([id, titulo, re]) => ({id, titulo, re, hijos: []}));
  const otras = {id: "otras", titulo: "Otras alertas", hijos: []};
  [...cont.querySelectorAll(":scope > details.alerta")].forEach(d => {
    const t = (d.querySelector(":scope > summary > span") || {}).textContent || "";
    (grupos.find(g => g.re.test(t)) || otras).hijos.push(d);
  });
  const listos = grupos.concat(otras).filter(g => g.hijos.length).map(g => {
    let n = 0, ign = 0, urgente = false, amarillo = false, gris = false;
    // Dentro del grupo: primero lo que hay por revisar, al final lo ignorado
    const esIgn = d => /ignorad/i.test((d.querySelector(":scope > summary > span") || {}).textContent || "");
    g.hijos.sort((a, b) => esIgn(a) - esIgn(b));
    g.hijos.forEach(d => {
      const b = d.querySelector(":scope > summary .num-alerta"), v = parseInt(((b || {}).textContent || "").replace(/\D/g, ""), 10) || 0;
      if(esIgn(d)){ ign += v; return; }
      n += v;
      if(!v || !b) return;
      if(b.classList.contains("amarillo")) amarillo = true;
      else if(b.classList.contains("gris")) gris = true;
      else if(!b.classList.contains("cero")) urgente = true;
    });
    const clase = !n ? "cero" : urgente ? "" : amarillo ? "amarillo" : "gris";
    const g2 = document.createElement("details");
    g2.className = "alerta grupo-al"; g2.dataset.grupo = g.id;
    if(abiertos.includes(g.id)) g2.open = true;
    g2.innerHTML = `<summary><span>${g.titulo}</span><span style="display:flex;align-items:center;flex:none">${
      ign ? `<span class="grupo-al-ign">${ign} ign.</span>` : ""}<span class="num-alerta ${clase}">${n}</span></span></summary>
      <div class="grupo-al-cuerpo"></div>`;
    const cuerpo = g2.querySelector(".grupo-al-cuerpo");
    g.hijos.forEach(d => cuerpo.appendChild(d));
    return {g2, n};
  });
  // Los grupos con algo por revisar arriba (en el orden de la lista), los que están en 0 al final
  listos.filter(x => x.n).concat(listos.filter(x => !x.n)).forEach(x => cont.appendChild(x.g2));
}
$("kpiPanel").addEventListener("toggle", e => {
  const d = e.target; if(!d.classList || !d.classList.contains("grupo-al")) return;
  const a = leerJSON(GRUPOS_ABIERTOS, []).filter(id => id !== d.dataset.grupo);
  if(d.open) a.push(d.dataset.grupo);
  try{ guardar(GRUPOS_ABIERTOS, JSON.stringify(a)); }catch(err){}
}, true);
/* Alertas de costo ignoradas: hasta que llegue una compra nueva del producto. Se pueden reactivar. */
function pintarCostosIgnorados(){
  const ign = (kpis || {}).alertas_costos_ignoradas || [];
  if(!ign.length) return;
  const panel = $("kpiPanel");
  const h = `<details class="alerta"><summary><span>Alertas de costo ignoradas</span><span class="num-alerta cero">${ign.length}</span></summary>
    <p class="nota" style="margin:0 0 6px">No alertan hasta que entre una compra nueva del producto.</p>${ign.map((x, i) =>
    `<div class="fila-dato" style="display:flex;align-items:center"><span style="flex:1">${esc(x.nombre || x.codigo)}
      <small style="display:block;opacity:.7">${esc(x.alerta || "")}${x.doc ? ` · <b style="color:#8fc9ff">${esc(x.doc)}</b>` : ""} · ${esc(x.motivo || "")}${
        x.quien ? " · " + esc(x.quien) : ""}${x.ignorado ? " · " + esc(x.ignorado) : ""}</small></span>
      <button class="sec chico" data-ac-reactivar="${i}" style="margin-left:8px;padding:3px 10px;font-size:.8rem;flex:none">Reactivar</button></div>`).join("")}</details>`;
  const bloque = [...panel.querySelectorAll(".bloque")].find(b => /^Alertas/.test((b.querySelector("h3") || {}).textContent || ""));
  const cont = bloque && bloque.querySelector("div");
  if(cont) cont.insertAdjacentHTML("beforeend", h); else panel.insertAdjacentHTML("beforeend", `<div class="bloque"><h3>Costos</h3>${h}</div>`);
}
$("kpiPanel").addEventListener("click", async e => {
  const b = e.target.closest("[data-ac-reactivar]"); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  const x = ((kpis || {}).alertas_costos_ignoradas || [])[Number(b.dataset.acReactivar)];
  if(x) ignorarCostoAl(x, true, b);
});
/* Ignora (hasta la próxima compra del producto) o reactiva una alerta de costo. b: botón que muestra "…" mientras guarda. */
async function ignorarCostoAl(x, reactivar, b){
  let motivo = "";
  if(!reactivar){
    motivo = await preguntar(`${x.nombre} · ${x.alerta || ""}`, [
      ["🎁 Bonificación o promoción", "El proveedor dio un precio especial esta vez", "Bonificación o promoción"],
      ...(x.reparto ? [["🔀 Viene en pack", "El costo sale del reparto del pack, está bien", "Viene en pack"]] : []),
      ["✓ El costo está bien", "Ya se revisó la factura y es correcto", "Costo revisado"],
      ["✏️ Otro motivo", "Lo escribes tú", "otro"]]);
    if(!motivo) return;
    if(motivo === "otro"){
      const r = await pedirForm("¿Por qué se ignora?", [{id: "m", label: "Motivo", valor: "", inputmode: "text",
        validar: v => !!v.trim() || "Escribe el motivo"}], "Guardar");
      if(!r) return;
      motivo = r.m;
    }
  }else if(!confirm(`¿Reactivar la alerta de ${x.nombre}?`)) return;
  const txt = b ? b.textContent : "";
  if(b){ b.disabled = true; b.textContent = "…"; }
  try{
    const d = await postAdmin({accion: "costo_alerta_ignorar", clave_alerta: x.clave || "", codigo: x.codigo, nombre: x.nombre,
      alerta: x.alerta, doc: x.doc || "", fecha: x.fecha || "", motivo, reactivar});
    if(kpis){ kpis.alertas_costos = d.alertas_costos || []; kpis.alertas_costos_ignoradas = d.alertas_costos_ignoradas || []; }
    if(mrActual && mrActual.costo) cerrarMargen();
    window.pintarKpis();
  }catch(err){ if(b){ b.disabled = false; b.textContent = txt; } alert("No se guardó: " + err.message); }
}
/* Producto del proveedor que entró como productos distintos en Siigo (13): Ignorar hasta que entre otra compra, o Reactivar */
$("kpiPanel").addEventListener("click", async e => {
  const b = e.target.closest("[data-ppc-ignorar], [data-ppc-reactivar]"); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  const p = (((kpis || {}).alertas_compras) || {}).productos || {};
  const reactivar = b.dataset.ppcReactivar !== undefined;
  const x = reactivar ? (p.conflictos_ignorados || [])[Number(b.dataset.ppcReactivar)] : (p.conflictos || [])[Number(b.dataset.ppcIgnorar)];
  if(!x || !x.clave) return;
  if(!confirm(reactivar ? `¿Volver a alertar "${x.descripcion}"?`
    : `¿Ignorar el conflicto de "${x.descripcion}"?\n\nDeja de alertar hasta que entre otra compra de este producto en Siigo. ` +
      `Las facturas nuevas con este producto se asocian a mano en la app.`)) return;
  b.disabled = true; b.textContent = "…";
  try{
    const d = await postAdmin({accion: "pp_conflicto_ignorar", linea: x.clave, reactivar});
    if(d.productos && kpis && kpis.alertas_compras) kpis.alertas_compras.productos = d.productos;
    window.pintarKpis();
  }catch(err){ b.disabled = false; b.textContent = reactivar ? "Reactivar" : "Ignorar"; alert("No se guardó: " + err.message); }
});
/* Alertas de costo: la compra de Siigo, la factura, el PDF e Ignorar van en la ventana de cada producto (abrirCostoAl).
   Aquí solo se agrega la lista de las ignoradas. */
function pintarFacturaCostos(){ pintarCostosIgnorados(); }
/* ══════════════ MÁRGENES POR REVISAR (03_costos) ══════════════
   Productos cuyo último costo deja más de 35% de margen sobre la venta, con la compra de Siigo que lo dejó.
   La lista muestra lo básico; al tocar un producto se abre una ventana con el detalle (cantidades en la factura
   y en Siigo, factor, márgenes, costos) y abajo los botones Ver PDF e Ignorar / Reactivar. */
/* Cambios hechos desde este celular en los últimos 30 min: se aplican encima de lo que llegue del servidor, por si una
   carga de KPIs que ya venía en camino trae la lista de antes de ignorar. */
const MR_CAMBIOS = "kpi_mr_cambios";
function mrRecordar(x, reactivar, motivo){
  const c = leerJSON(MR_CAMBIOS, {}), ahora = Date.now();
  Object.keys(c).forEach(k => { if(ahora - c[k].t > 18e5) delete c[k]; });
  c[x.clave || x.codigo] = {t: ahora, reactivar, x: Object.assign({}, x, reactivar ? {} : {motivo, ignorado: "ahora", quien})};
  try{ guardar(MR_CAMBIOS, JSON.stringify(c)); }catch(e){}
}
function mrAplicarCambios(){
  if(!kpis) return;
  const c = leerJSON(MR_CAMBIOS, {}), ahora = Date.now();
  Object.keys(c).forEach(clave => {
    const z = c[clave]; if(!z || ahora - z.t > 18e5) return;
    const mismo = y => (y.clave || y.codigo) === clave;
    const rev = kpis.margenes_revisar || [], ign = kpis.margenes_ignorados || [];
    if(z.reactivar){ kpis.margenes_ignorados = ign.filter(y => !mismo(y)); }
    else{
      kpis.margenes_revisar = rev.filter(y => !mismo(y));
      if(!ign.some(mismo)) kpis.margenes_ignorados = [z.x].concat(ign);
    }
  });
}
function pintarMargenes(){
  try{ mrAplicarCambios(); }catch(e){}
  const k = kpis || {}, panel = $("kpiPanel");
  const lista = k.margenes_revisar || [], ign = k.margenes_ignorados || [];
  if(!lista.length && !ign.length) return;
  const fila = (x, i, tipo) => `<button class="item" data-mr-abrir="${tipo}:${i}" style="width:100%;text-align:left">
    <span class="nom" style="font-size:1rem">${esc(x.nombre || x.codigo)}
      <small style="display:block;font-size:.9rem;margin-top:2px">${x.doc ? `<b style="color:#8fc9ff">${esc(x.doc)}</b> · ` : ""}${
        esc(x.proveedor || x.nit || "")}${tipo === "ign" && x.motivo ? " · " + esc(x.motivo) : ""}</small></span>
    <span class="pre" style="font-size:1.05rem;color:${tipo === "ign" ? "inherit" : "#ff9a86"}">${
      x.margen_venta_pct != null ? num(x.margen_venta_pct) + "%" : ""}<small>›</small></span></button>`;
  let h = `<details class="alerta"><summary><span>Márgenes por revisar</span>
    <span class="num-alerta ${lista.length ? "" : "cero"}">${lista.length}</span></summary>
    <p class="nota" style="margin:0 0 6px">Más de 35% de margen sobre la venta con el último costo (sin las bonificaciones a $1).
    Toca un producto para ver el detalle y compararlo con la factura.</p>${lista.map((x, i) => fila(x, i, "rev")).join("")}</details>`;
  if(ign.length) h += `<details class="alerta"><summary><span>Márgenes ignorados</span><span class="num-alerta cero">${ign.length}</span></summary>
    <p class="nota" style="margin:0 0 6px">No alertan. Revisa que de verdad sean bonificaciones o márgenes reales.</p>${
      ign.map((x, i) => fila(x, i, "ign")).join("")}</details>`;
  const bloque = [...panel.querySelectorAll(".bloque")].find(b => /^Alertas/.test((b.querySelector("h3") || {}).textContent || ""));
  const cont = bloque && bloque.querySelector("div");
  if(cont) cont.insertAdjacentHTML("afterbegin", h);
  else panel.insertAdjacentHTML("beforeend", `<div class="bloque"><h3>Márgenes</h3>${h}</div>`);
}

/* Ventana sobrepuesta (ocupa ~85% de la pantalla, desde abajo) */
(function(){
  const st = document.createElement("style");
  st.textContent = `#mrVentana{position:fixed;inset:0;z-index:45;background:rgba(0,0,0,.55);display:flex;align-items:flex-end}
    #mrVentana[hidden]{display:none}
    #mrCaja{width:100%;max-width:640px;margin:0 auto;height:85vh;background:#171b24;color:#f2f2f2;border-radius:18px 18px 0 0;
      display:flex;flex-direction:column;box-shadow:0 -6px 24px rgba(0,0,0,.4);padding-bottom:env(safe-area-inset-bottom,0px)}
    #mrCuerpo{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:6px 16px 12px}
    #mrPie{flex:none;display:flex;gap:8px;padding:12px 16px;border-top:1px solid rgba(255,255,255,.12)}
    #mrPie > *{flex:1;text-align:center;font-size:1rem;padding:12px 8px;text-decoration:none}
    .mr-tit{font-size:1.2rem;font-weight:800;margin:0}
    .mr-sec{font-size:.8rem;text-transform:uppercase;letter-spacing:.05em;opacity:.6;margin:16px 0 6px}
    .mr-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
    .mr-d{background:rgba(255,255,255,.06);border-radius:10px;padding:10px 12px}
    .mr-d span{display:block;font-size:.8rem;opacity:.7}
    .mr-d b{display:block;font-size:1.15rem;margin-top:2px}
    .mr-d.ancho{grid-column:1/-1}
    .mr-flujo{display:flex;align-items:center;justify-content:space-between;gap:6px;text-align:center}
    .mr-flujo .mr-d{flex:1}
    .mr-x{font-size:1.3rem;opacity:.6}`;
  document.head.appendChild(st);
  const v = document.createElement("div");
  v.id = "mrVentana"; v.hidden = true;
  v.innerHTML = `<div id="mrCaja"><div style="display:flex;justify-content:center;padding:8px 0 2px">
      <div style="width:42px;height:5px;border-radius:3px;background:rgba(255,255,255,.3)"></div></div>
    <div id="mrCuerpo"></div><div id="mrPie"></div></div>`;
  document.body.appendChild(v);
  v.addEventListener("click", e => { if(e.target === v || e.target.closest("[data-mr-cerrar]")) cerrarMargen(); });
})();
let mrActual = null;
function cerrarMargen(){ $("mrVentana").hidden = true; mrActual = null; }
function abrirMargen(tipo, i){
  const k = kpis || {};
  const x = ((tipo === "ign" ? k.margenes_ignorados : k.margenes_revisar) || [])[i];
  if(!x) return;
  mrActual = {x, reactivar: tipo === "ign"};
  const d = (t, val, ancho, color) => `<div class="mr-d${ancho ? " ancho" : ""}"><span>${t}</span><b${color ? ` style="color:${color}"` : ""}>${val}</b></div>`;
  const p = v => v === "" || v == null ? "—" : plata(Number(v));
  const pc = v => v === "" || v == null ? "—" : num(v) + "%";
  const fx = x.factor ? String(x.factor) : "";
  let h = `<p class="mr-tit">${esc(x.nombre || x.codigo)}</p>
    <p class="nota" style="margin:2px 0 0">${esc(x.codigo || "")}${x.categoria ? " · " + esc(x.categoria) : ""}</p>`;
  if(tipo === "ign") h += `<div class="mr-d ancho" style="margin-top:12px;border:1px solid rgba(255,255,255,.15)">
    <span>Ignorado${x.ignorado ? " el " + esc(x.ignorado) : ""}${x.quien ? " por " + esc(x.quien) : ""}</span><b>${esc(x.motivo || "")}</b></div>`;
  h += `<p class="mr-sec">Margen</p><div class="mr-g">
      ${d("Sobre la venta", pc(x.margen_venta_pct), false, tipo === "ign" ? "" : "#ff9a86")}
      ${d("Sobre el costo", pc(x.margen_costo_pct))}
    </div>
    <p class="mr-sec">Cantidades de la última compra</p>
    <div class="mr-flujo">
      ${d("En la factura", x.cant_factura != null && x.cant_factura !== "" ? num(x.cant_factura) : "—")}
      <span class="mr-x">×</span>
      ${d("Factor", fx ? esc(fx) : "—", false, fx && fx !== "1" ? "#ffd23f" : "")}
      <span class="mr-x">=</span>
      ${d("En Siigo", x.cant_siigo != null && x.cant_siigo !== "" ? num(x.cant_siigo) : "—")}
    </div>
    ${x.reparto ? `<p class="nota" style="margin:6px 0 0;opacity:1">🔀 Reparto: cada unidad de la factura${
      x.reparto_desc ? " (" + esc(x.reparto_desc) + ")" : ""} se reparte en ${esc(x.reparto)}. La cantidad en la factura es la de la línea completa.</p>` : ""}
    ${x.factor_otro_proveedor ? `<p class="nota" style="margin:6px 0 0">Factor tomado de la asociación de este producto con otro proveedor.</p>` : ""}
    ${!fx ? `<p class="nota" style="margin:6px 0 0">No encontré el factor en Productos_proveedor para este producto (compra subida a mano o sin asociar).</p>`
      : fx !== "1" && x.cant_factura != null && Number(x.cant_factura) === Number(fx) ? `<p class="nota" style="margin:6px 0 0;color:#ffd23f;opacity:1">⚠ El factor es igual a la cantidad de la factura: revisa si quedó mal puesto.</p>` : ""}
    <p class="mr-sec">Costo y precio por unidad</p><div class="mr-g">
      ${x.costo_total != null && x.costo_total !== "" ? d("Costo total (con IVA e impuestos)", p(x.costo_total), true, "#8fc9ff") : ""}
      ${d("Último costo (sin IVA)", p(x.costo_ultimo))}
      ${d("Costo promedio (sin IVA)", p(x.costo_promedio))}
      ${d("Precio de venta", p(x.precio))}
      ${d("Precio sin IVA" + (x.iva !== "" && x.iva != null ? " (IVA " + num(x.iva) + "%)" : ""), p(x.precio_sin_iva))}
    </div>
    <p class="mr-sec">Factura</p><div class="mr-g">
      ${d("Compra en Siigo", x.doc ? esc(x.doc) : "—", false, "#8fc9ff")}
      ${d("Factura del proveedor", x.factura_prov ? esc(x.factura_prov) : "—")}
      ${d("Proveedor", esc(x.proveedor || "—") + (x.nit ? `<small style="display:block;font-size:.8rem;font-weight:400;opacity:.7">NIT ${esc(x.nit)}</small>` : ""), true)}
      ${d("Fecha", x.fecha ? esc(dmy(x.fecha)) : "—", true)}
    </div>`;
  $("mrCuerpo").innerHTML = h;
  $("mrCuerpo").scrollTop = 0;
  $("mrPie").innerHTML = (x.pdf ? `<a class="sec" href="${esc(x.pdf)}" target="_blank" rel="noopener">📄 Ver PDF</a>` : "") +
    `<button class="${tipo === "ign" ? "sec" : "ppal"}" data-mr-accion="1">${tipo === "ign" ? "↩ Reactivar" : "✅ Ignorar"}</button>` +
    `<button class="sec" data-mr-cerrar="1" style="flex:.6">Cerrar</button>`;
  $("mrVentana").hidden = false;
  $("mrCuerpo").scrollTop = 0;                           // ya visible: oculta no se puede mover el scroll
}
/* Alerta de costo (vende a pérdida, costo subió/bajó, margen bajo…): ventana con todo el detalle.
   Cómo quedó registrado en Siigo (código, cantidad, factor), la descripción del proveedor, si viene en un pack y qué
   parte del costo le tocó, costos, precio, factura y abajo Ver PDF / Ignorar. Sin los datos nuevos (servidor viejo)
   muestra "—" en lo que falte. */
function abrirCostoAl(codigo){
  const x = ((kpis || {}).alertas_costos || []).find(a => String(a.codigo) === String(codigo));
  if(!x) return;
  mrActual = {x, costo: true};
  const d = (t, val, ancho, color) => `<div class="mr-d${ancho ? " ancho" : ""}"><span>${t}</span><b${color ? ` style="color:${color}"` : ""}>${val}</b></div>`;
  const vacio = v => v === "" || v == null || !isFinite(Number(v));
  const p = v => vacio(v) ? "—" : plata(Number(v));
  const nn = v => vacio(v) ? "—" : num(Number(v));
  const perdida = /p[ée]rdida/i.test(x.alerta || ""), mp = vacio(x.margen_pesos) ? null : Number(x.margen_pesos);
  const fx = x.factor ? String(x.factor) : "";
  // IVA del producto: el que manda el servidor, o sacado de precio con y sin IVA
  const ivaPct = !vacio(x.iva) ? Number(x.iva)
    : !vacio(x.precio) && !vacio(x.precio_sin_iva) && Number(x.precio_sin_iva) > 0
      ? Math.round((Number(x.precio) / Number(x.precio_sin_iva) - 1) * 100) : null;
  let h = `<p class="mr-tit">${esc(x.nombre || x.codigo)}</p>
    <p class="nota" style="margin:2px 0 0">Código Siigo ${esc(String(x.codigo || ""))}${
      ivaPct != null ? ` · <b style="opacity:1">IVA ${num(ivaPct)}%</b>` : ""}${x.categoria ? " · " + esc(x.categoria) : ""}</p>
    <div class="mr-d ancho" style="margin-top:12px;border:1px solid ${perdida ? "rgba(255,154,134,.6)" : "rgba(255,210,63,.5)"}">
      <span>Alerta</span><b style="color:${perdida ? "#ff9a86" : "#ffd23f"}">${esc(x.alerta || "")}</b></div>${
      /^costo (subió|bajó)/.test(x.alerta || "") ? `<div style="margin-top:4px">${detalleCostoAl(x)}</div>` : ""}`;
  h += `<p class="mr-sec">Precio y margen por unidad</p><div class="mr-g">
      ${d("Precio de venta", p(x.precio))}
      ${d("Precio sin IVA", p(x.precio_sin_iva))}
      ${d(mp != null && mp < 0 ? "Pierde por unidad" : "Deja por unidad", mp == null ? "—" : plata(Math.abs(mp)), false, mp != null && mp < 0 ? "#ff9a86" : "")}
      ${d("Margen sobre la venta", vacio(x.margen_venta_pct) ? "—" : num(x.margen_venta_pct) + "%", false, mp != null && mp < 0 ? "#ff9a86" : "")}
    </div>
    <p class="mr-sec">Costo por unidad</p><div class="mr-g">
      ${!vacio(x.costo_total) ? d("Costo total (con IVA e impuestos)", p(x.costo_total), true, "#8fc9ff") : ""}
      ${d("Último costo (sin IVA)", p(x.costo_ultimo))}
      ${d("Costo promedio (sin IVA)", p(x.costo_promedio))}
      ${!vacio(x.costo_anterior) ? d("Compra anterior (sin IVA)", p(x.costo_anterior) + `<small style="display:block;font-size:.8rem;font-weight:400;opacity:.7">${
        [x.fecha_anterior ? dmy(x.fecha_anterior) : "", x.doc_anterior || "", x.proveedor_anterior || ""].filter(Boolean).map(esc).join(" · ")}</small>`, true) : ""}
    </div>
    <p class="mr-sec">Cómo quedó registrado en Siigo</p>
    <div class="mr-flujo">
      ${d("En la factura", nn(x.cant_factura))}
      <span class="mr-x">×</span>
      ${d("Factor", fx ? esc(fx) : "—", false, fx && fx !== "1" ? "#ffd23f" : "")}
      <span class="mr-x">=</span>
      ${d("En Siigo", nn(x.cant_siigo))}
    </div>
    <div class="mr-g" style="margin-top:8px">
      ${d("Descripción del proveedor", x.desc_proveedor ? esc(x.desc_proveedor) + (x.cod_proveedor ? `<small style="display:block;font-size:.8rem;font-weight:400;opacity:.7">Código del proveedor ${esc(x.cod_proveedor)}</small>` : "") : "—", true)}
    </div>
    ${x.factor_otro_proveedor ? `<p class="nota" style="margin:6px 0 0">Factor tomado de la asociación de este producto con otro proveedor.</p>` : ""}
    ${!fx && x.cant_siigo !== undefined ? `<p class="nota" style="margin:6px 0 0">No encontré este producto en Productos_proveedor (compra subida a mano o sin asociar).</p>` : ""}
    ${x.cant_siigo === undefined ? `<p class="nota" style="margin:6px 0 0">El servidor todavía no manda la cantidad ni el factor: salen cuando se actualice.</p>` : ""}`;
  if(x.reparto){
    const ps = x.reparto_partes || [];
    h += `<p class="mr-sec">🔀 Viene en un pack</p>
      <p class="nota" style="margin:0 0 6px;opacity:1">Cada unidad de la factura${x.desc_proveedor ? " (" + esc(x.desc_proveedor) + ")" : ""} se reparte en ${esc(x.reparto)}.
      El costo del pack se divide según el precio de venta de cada producto.</p>` +
      (ps.length ? ps.map(z => {
        const yo = String(z.codigo) === String(x.codigo).replace(/^0+(?=\d)/, "");
        return `<div class="fila-dato"${yo ? ` style="background:rgba(143,201,255,.12);border-radius:8px;padding-left:6px"` : ""}><span>${num(z.cantidad)} × ${esc(z.nombre)}${
          yo ? " <small style=\"color:#8fc9ff\">(este)</small>" : ""}<small style="display:block;opacity:.7">se vende a ${p(z.precio)}</small></span><b>${vacio(z.pct) ? "—" : num(z.pct) + "%"}<small style="display:block;font-weight:400;font-size:.72rem;opacity:.7;text-align:right">del costo</small></b></div>`;
      }).join("") + `<p class="nota" style="margin:4px 0 0">Porcentaje con los precios de venta de hoy. Si al pack le falta un producto, su costo se lo cargan los demás.</p>` : "");
  }else if(fx){
    h += `<p class="nota" style="margin:8px 0 0">No viene en pack: la línea de la factura entra directo como este producto.</p>`;
  }
  h += `<p class="mr-sec">Factura de la última compra</p><div class="mr-g">
      ${d("Compra en Siigo", x.doc ? esc(x.doc) : "—", false, "#8fc9ff")}
      ${d("Factura del proveedor", x.factura_prov ? esc(x.factura_prov) : "—")}
      ${d("Proveedor", esc(x.proveedor || "—") + (x.nit ? `<small style="display:block;font-size:.8rem;font-weight:400;opacity:.7">NIT ${esc(x.nit)}</small>` : ""), true)}
      ${d("Fecha", x.fecha ? esc(dmy(x.fecha)) : "—", true)}
    </div>`;
  $("mrCuerpo").innerHTML = h;
  $("mrCuerpo").scrollTop = 0;
  $("mrPie").innerHTML = (x.pdf ? `<a class="sec" href="${esc(x.pdf)}" target="_blank" rel="noopener">📄 Ver PDF</a>` : "") +
    `<button class="ppal" data-ca-accion="1">✅ Ignorar</button>` +
    `<button class="sec" data-mr-cerrar="1" style="flex:.6">Cerrar</button>`;
  $("mrVentana").hidden = false;
  $("mrCuerpo").scrollTop = 0;                           // ya visible: oculta no se puede mover el scroll
}
$("kpiPanel").addEventListener("click", e => {
  const b = e.target.closest("[data-ca-abrir]"); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  abrirCostoAl(b.dataset.caAbrir);
});
$("mrPie").addEventListener("click", e => {
  const b = e.target.closest("[data-ca-accion]"); if(!b || !mrActual || !mrActual.costo) return;
  ignorarCostoAl(mrActual.x, false, b);
});
$("kpiPanel").addEventListener("click", e => {
  const b = e.target.closest("[data-mr-abrir]"); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  const [tipo, i] = b.dataset.mrAbrir.split(":");
  abrirMargen(tipo, Number(i));
});
$("mrPie").addEventListener("click", async e => {
  const b = e.target.closest("[data-mr-accion]"); if(!b || !mrActual) return;
  const {x, reactivar} = mrActual;
  let motivo = "";
  if(!reactivar){
    motivo = await preguntar(`${x.nombre} · margen ${num(x.margen_venta_pct)}%`, [
      ["🎁 Bonificación", "El proveedor regaló unidades y el costo bajó", "Bonificación"],
      ["💲 Margen real", "El costo está bien y el producto deja ese margen", "Margen real"],
      ["✏️ Otro motivo", "Lo escribes tú", "otro"]]);
    if(!motivo) return;
    if(motivo === "otro"){
      const r = await pedirForm("¿Por qué el margen está bien?", [{id: "m", label: "Motivo", valor: "", inputmode: "text",
        validar: v => !!v.trim() || "Escribe el motivo"}], "Guardar");
      if(!r) return;
      motivo = r.m;
    }
  }else if(!confirm(`¿Reactivar ${x.nombre}? Vuelve a alertar si el margen sigue alto.`)) return;
  // La ventana se cierra ya y se vuelve a KPIs; el cambio se ve de una vez y se guarda en el servidor por detrás
  cerrarMargen();
  const k = kpis || {}, mismo = y => y === x || (x.clave && y.clave === x.clave);
  const antes = {rev: k.margenes_revisar || [], ign: k.margenes_ignorados || []};
  if(kpis){
    if(reactivar){ kpis.margenes_ignorados = antes.ign.filter(y => !mismo(y)); kpis.margenes_revisar = [x].concat(antes.rev); }
    else{
      kpis.margenes_revisar = antes.rev.filter(y => !mismo(y));
      kpis.margenes_ignorados = [Object.assign({}, x, {motivo, ignorado: "ahora", quien})].concat(antes.ign.filter(y => !mismo(y)));
    }
  }
  mrRecordar(x, reactivar, motivo);
  const msg = $("kpiEstado");
  msg.textContent = "Guardando " + (x.nombre || x.codigo) + "…";
  repintarMargenes();
  try{
    const d = await postAdmin({accion: "margen_ignorar", clave_margen: x.clave, codigo: x.codigo, nombre: x.nombre, nit: x.nit,
      numero: x.factura_prov, doc: x.doc, proveedor: x.proveedor, pdf: x.pdf || "", margen: x.margen_venta_pct,
      detalle: {categoria: x.categoria, costo_ultimo: x.costo_ultimo, costo_promedio: x.costo_promedio, precio: x.precio,
        precio_sin_iva: x.precio_sin_iva, iva: x.iva, margen_costo_pct: x.margen_costo_pct, cant_factura: x.cant_factura,
        cant_siigo: x.cant_siigo, factor: x.factor, fecha: x.fecha},
      motivo, reactivar});
    if(kpis && Array.isArray(d.margenes_revisar)){ kpis.margenes_revisar = d.margenes_revisar; kpis.margenes_ignorados = d.margenes_ignorados || []; }
    msg.textContent = "✓ " + (reactivar ? "Reactivado: " : "Ignorado: ") + (x.nombre || x.codigo);
  }catch(err){
    if(kpis){ kpis.margenes_revisar = antes.rev; kpis.margenes_ignorados = antes.ign; }
    try{ const c = leerJSON(MR_CAMBIOS, {}); delete c[x.clave || x.codigo]; guardar(MR_CAMBIOS, JSON.stringify(c)); }catch(e){}
    msg.textContent = "";
    alert("No se guardó: " + err.message);
  }
  repintarMargenes();
});
/* Repinta los KPIs sin cerrar las listas de márgenes que estaban abiertas y guarda la copia del celular,
   para que al volver a entrar no aparezcan otra vez los que ya se ignoraron. */
function repintarMargenes(){
  const abiertas = [...$("kpiPanel").querySelectorAll("details.alerta[open] > summary > span:first-child")].map(s => s.textContent);
  const y = window.scrollY;
  try{ if(kpis) guardar("kpis", JSON.stringify(kpis)); }catch(e){}
  window.pintarKpis();
  $("kpiPanel").querySelectorAll("details.alerta > summary > span:first-child").forEach(s => {
    if(abiertas.includes(s.textContent)) s.closest("details").open = true;
  });
  window.scrollTo(0, y);
}
/* ══════════════ ALERTAS DE IVA: IGNORAR / REACTIVAR ══════════════
   Cada alerta de la revisión de IVA lleva un botón "Ignorar" (ej. pagos a la contadora que no son productos).
   Lo ignorado deja de alertar y queda en "Ignorados en la revisión de IVA", donde se puede reactivar. */
function pintarIgnorarIva(){
  const k = kpis || {}, panel = $("kpiPanel");
  const alertas = k.alertas_iva || [], ign = k.alertas_iva_ignorados || [];
  const boton = a => `<button class="sec chico" data-iva-ignorar="${esc(a.codigo)}" data-iva-nombre="${esc(a.nombre || "")}"
    style="margin-left:8px;padding:3px 10px;font-size:.8rem;flex:none">Ignorar</button>`;
  // 1. Botón dentro de la fila que ya pinta la app (en el bloque de alertas de IVA)
  const filas = [...panel.querySelectorAll(".fila-dato, li")].filter(el => {
    const caja = el.closest("details, .bloque");
    const tit = caja && (caja.querySelector("summary, h3") || {}).textContent || "";
    return /IVA|impuesto/i.test(tit) && !el.querySelector("[data-iva-ignorar]");
  });
  const sinFila = [];
  alertas.forEach(a => {
    if(a.codigo && panel.querySelector(`[data-iva-ignorar="${CSS.escape(String(a.codigo))}"]`)) return;   // ya trae sus botones
    const el = filas.find(x => (a.codigo && x.textContent.includes(String(a.codigo))) || (a.nombre && x.textContent.includes(a.nombre)));
    if(el){ el.style.display = el.style.display || "flex"; el.style.alignItems = "center"; el.insertAdjacentHTML("beforeend", boton(a)); }
    else sinFila.push(a);
  });
  // 2. Las que no se encontraron en pantalla y la lista de ignorados (para reactivar)
  const fila = (a, acc) => `<div class="fila-dato" style="display:flex;align-items:center"><span style="flex:1">${esc(a.nombre || a.codigo)}<small style="display:block;opacity:.65">${
    esc(a.codigo)}${a.estado ? " · " + esc(a.estado) : ""}${a.detalle ? " · " + esc(a.detalle) : ""}${a.motivo ? " · " + esc(a.motivo) : ""}${
    a.fecha ? " · " + esc(a.fecha) : ""}</small></span>${acc}</div>`;
  let h = "";
  if(sinFila.length) h += `<details class="alerta"><summary><span>Revisión de IVA: productos para revisar</span>
    <span class="num-alerta amarillo">${sinFila.length}</span></summary>
    <p class="nota" style="margin:0 0 6px">Si no es un producto (ej. pago a la contadora), tócalo en "Ignorar" y deja de alertar.</p>${sinFila.map(a => fila(a, boton(a))).join("")}</details>`;
  if(ign.length) h += `<details class="alerta"><summary><span>Ignorados en la revisión de IVA</span><span class="num-alerta cero">${ign.length}</span></summary>
    <p class="nota" style="margin:0 0 6px">No generan alerta. "Reactivar" los vuelve a revisar.</p>${ign.map(a => fila(a,
      `<button class="sec chico" data-iva-reactivar="${esc(a.codigo)}" data-iva-nombre="${esc(a.nombre || "")}" style="margin-left:8px;padding:3px 10px;font-size:.8rem;flex:none">Reactivar</button>`)).join("")}</details>`;
  if(!h) return;
  const bloque = [...panel.querySelectorAll(".bloque")].find(b => /^Alertas/.test((b.querySelector("h3") || {}).textContent || ""));
  const cont = bloque && bloque.querySelector("div");
  if(cont) cont.insertAdjacentHTML("beforeend", h);
  else panel.insertAdjacentHTML("beforeend", `<div class="bloque"><h3>Revisión de IVA</h3>${h}</div>`);
}
/* Ver factura: el PDF de la compra que generó la alerta (la ventana se abre ya para que el celular no la bloquee) */
async function ivaVerFactura(a, b){
  if(a.pdf){ window.open(a.pdf, "_blank"); return; }
  const w = window.open("", "_blank");
  b.disabled = true; const txt = b.textContent; b.textContent = "Buscando…";
  try{
    const d = await postAdmin({accion: "iva_factura", codigo: a.codigo, documento: a.documento, factura: a.factura, nit: a.nit});
    const url = d.url || d.correo;
    if(!url){ if(w) w.close(); alert(d.mensaje || "No encontré la factura"); return; }
    if(!d.url) alert((d.mensaje || "No encontré el PDF") + ". Te abro la búsqueda en el correo.");
    if(d.url) a.pdf = d.url;
    if(w) w.location.href = url; else window.open(url, "_blank");
  }catch(err){ if(w) w.close(); alert("No se pudo abrir la factura: " + err.message); }
  finally{ b.disabled = false; b.textContent = txt; }
}
/* Modificar IVA: pone en la ficha del producto en Siigo el IVA que cobró la factura (no deja poner otro).
   Si la factura cobró 0%, solo se elige si el producto es excluido o exento. */
function ivaModificar(a, b){
  const fac = String(a.iva_factura ?? "").trim(), sii = String(a.iva_siigo ?? "").trim();
  const cambiar = async (v, t) => {
    if(!confirm(`¿Poner en Siigo el IVA de la factura a ${a.nombre}?\n\nSiigo ${sii}% → ${t}\n\nEl precio al público queda igual.`)) return;
    b.disabled = true; b.textContent = "Cambiando…";
    try{
      const d = await postAdmin({accion: "iva_producto", codigo: a.codigo, nombre: a.nombre, iva: v});
      if(kpis){ kpis.alertas_iva = d.alertas_iva || []; kpis.alertas_iva_ignorados = d.alertas_iva_ignorados || kpis.alertas_iva_ignorados || []; }
      repintarMargenes();
      alert("✓ " + (d.mensaje || "IVA cambiado en Siigo"));
    }catch(err){ b.disabled = false; b.textContent = "✏️ Poner IVA de la factura"; alert("No se cambió: " + err.message); }
  };
  if(fac === "19" || fac === "5") return cambiar(fac, "IVA " + fac + "%");
  if(fac === "0") return elegir(`La factura cobró 0% a ${a.nombre}: ¿cómo queda en Siigo?`, [
    {t: "Excluido (0%)", sub: "No causa IVA (la mayoría de productos de la canasta básica)", fn: () => cambiar("0X", "Excluido (0%)")},
    {t: "Exento (0%)", sub: "Gravado a tarifa 0%", fn: () => cambiar("0E", "Exento (0%)")}]);
  alert(`La factura cobró ${fac || "?"}% de IVA: ese porcentaje no se puede poner desde la app. Revísalo en Siigo.`);
}
$("kpiPanel").addEventListener("click", e => {
  const b = e.target.closest("[data-iva-factura], [data-iva-modificar]"); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  const cod = b.dataset.ivaFactura || b.dataset.ivaModificar;
  const a = ((kpis || {}).alertas_iva || []).find(x => String(x.codigo) === cod); if(!a) return;
  if(b.dataset.ivaFactura) ivaVerFactura(a, b); else ivaModificar(a, b);
});
$("kpiPanel").addEventListener("click", async e => {
  const b = e.target.closest("[data-iva-ignorar], [data-iva-reactivar]"); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  const reactivar = !!b.dataset.ivaReactivar, codigo = b.dataset.ivaIgnorar || b.dataset.ivaReactivar, nombre = b.dataset.ivaNombre;
  let motivo = "";
  if(!reactivar){
    const r = await pedirForm("Ignorar en la revisión de IVA", [{id: "m", label: `${nombre || codigo} (${codigo}) deja de alertar. Motivo (opcional, ej. pago a la contadora)`,
      valor: "", inputmode: "text"}], "Ignorar");
    if(!r) return;
    motivo = r.m || "";
  }else if(!confirm(`¿Reactivar ${nombre || codigo}? Vuelve a alertar si el IVA no coincide.`)) return;
  b.disabled = true; b.textContent = "…";
  try{
    const d = await postAdmin({accion: "iva_ignorar", codigo, nombre, motivo, reactivar});
    if(kpis){ kpis.alertas_iva = d.alertas_iva || []; kpis.alertas_iva_ignorados = d.alertas_iva_ignorados || []; }
    window.pintarKpis();
  }catch(err){ b.disabled = false; b.textContent = reactivar ? "Reactivar" : "Ignorar"; alert("No se guardó: " + err.message); }
});
$("kpiPanel").addEventListener("click", e => {
  if(e.target.closest("[data-ir-ajustes]")){ abrirAjustes(); return; }
  const b = e.target.closest("[data-ir-pagos]"); if(!b) return;
  abrirPagosFiltrado(b.dataset.irPagos);
});
})();
