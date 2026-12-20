/* Música de fondo: en bucle, volumen bajo, empieza con el primer toque o clic y se apaga con el botón. */
(function () {
  var me = document.currentScript;
  if (!me) return;
  var es = (document.documentElement.lang || "es").slice(0, 2) !== "en";
  var color = me.getAttribute("data-accent") || "#D4B26A";
  var src = me.src.replace(/js\/musica\.js(\?.*)?$/, "audio/tema.mp3");
  var KEY = "musica_apagada", TKEY = "musica_t";
  function get(s, k) { try { return s.getItem(k); } catch (e) { return null; } }
  function set(s, k, v) { try { s.setItem(k, v); } catch (e) {} }

  var a = document.createElement("audio");
  a.src = src; a.loop = true; a.volume = 0.25; a.preload = "auto";
  a.setAttribute("playsinline", ""); a.setAttribute("webkit-playsinline", ""); a.style.display = "none";
  document.body.appendChild(a);
  var t0 = parseFloat(get(sessionStorage, TKEY));
  if (t0 > 0) a.addEventListener("loadedmetadata", function () { try { a.currentTime = t0 % (a.duration || 1e9); } catch (e) {} }, { once: true });

  var css = document.createElement("style");
  css.textContent = ".musica-btn{position:fixed;right:16px;bottom:16px;z-index:9999;width:48px;height:48px;border-radius:50%;" +
    "border:1px solid " + color + ";background:rgba(4,14,16,.88);color:" + color + ";display:grid;place-items:center;cursor:pointer;padding:0}" +
    ".musica-btn:hover{background:" + color + ";color:#06100f}.musica-btn svg{width:22px;height:22px}" +
    ".musica-btn[aria-pressed=false] .w{display:none}.musica-btn[aria-pressed=true] .x{display:none}" +
    ".musica-btn:focus-visible{outline:2px solid #fff;outline-offset:3px}";
  document.head.appendChild(css);

  var b = document.createElement("button");
  b.className = "musica-btn"; b.type = "button";
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="w" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/><path class="x" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
  function label(on) {
    var l = on ? (es ? "Apagar la música" : "Turn the music off") : (es ? "Encender la música" : "Turn the music on");
    b.setAttribute("aria-label", l); b.title = l; b.setAttribute("aria-pressed", on ? "true" : "false");
  }
  var off = get(localStorage, KEY) === "1";
  label(false);
  a.addEventListener("playing", function () { label(true); });
  a.addEventListener("pause", function () { label(false); });
  document.body.appendChild(b);

  var started = false;
  function play() {
    var p;
    try { p = a.play(); } catch (e) { return; }
    if (p && p.then) p.then(function () { started = true; detach(); }, function () {});
    else { started = true; detach(); }
  }
  var evs = ["pointerup", "keydown", "touchend", "click"];
  function first(e) { if (e.target === b) return; if (!off && !started) play(); }
  function detach() { evs.forEach(function (n) { window.removeEventListener(n, first, true); }); }
  evs.forEach(function (n) { window.addEventListener(n, first, true); });
  if (!off) play();

  b.addEventListener("click", function () {
    if (!a.paused) { a.pause(); off = true; set(localStorage, KEY, "1"); }
    else { off = false; set(localStorage, KEY, "0"); play(); }
  });
  a.addEventListener("error", function () { if (b.parentNode) b.parentNode.removeChild(b); });
  a.addEventListener("timeupdate", function () { set(sessionStorage, TKEY, String(a.currentTime)); });
  // Mientras suena un tema de la página, la música de fondo se detiene; al terminar, vuelve si estaba encendida.
  var resume = false;
  document.addEventListener("play", function (e) {
    if (e.target === a || !e.target || e.target.tagName !== "AUDIO") return;
    if (!a.paused) { resume = true; a.pause(); }
  }, true);
  function track(e) {
    if (e.target === a || !e.target || e.target.tagName !== "AUDIO") return;
    if (resume && !off) { resume = false; play(); }
  }
  document.addEventListener("pause", track, true);
  document.addEventListener("ended", track, true);
})();
