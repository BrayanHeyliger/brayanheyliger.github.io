/* AryBite: Avi, el aguacate. Dibujado en SVG para que se mueva de verdad.
   Las líneas "hierven" como en una animación dibujada a mano: tres filtros con semilla distinta que se turnan.
   Poses: feliz, hambre (tenedor), chef (gorro), celebra (brazos arriba y bufanda), cafe (bufanda y taza). */
(function () {
  "use strict";
  var INK = "#3B2F2A", SKIN = "#86B566", SKIN_D = "#6E9E52", RIM = "#A9CB8A", FLESH = "#F4ECB8", PIT = "#B5744A", BLUSH = "#F2A9A0", SCARF = "#D9623B";

  // Filtros de trazo a mano (se agregan una vez a la página)
  function defs() {
    if (document.getElementById("ab-rough")) return;
    var d = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    d.setAttribute("id", "ab-rough"); d.setAttribute("width", "0"); d.setAttribute("height", "0");
    d.setAttribute("aria-hidden", "true"); d.style.position = "absolute";
    var f = "";
    for (var i = 0; i < 3; i++) {
      f += '<filter id="rough' + i + '" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="' + (i * 7 + 3) + '" result="n"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="n" scale="' + (i === 1 ? 2.2 : 1.8) + '" xChannelSelector="R" yChannelSelector="G"/></filter>';
    }
    d.innerHTML = f;
    document.body.appendChild(d);
  }

  function arms(pose) {
    if (pose === "celebra") {
      return '<g class="av-arm l"><path d="M30 92 C 20 84 15 70 17 58" fill="none" stroke="' + INK + '" stroke-width="9.5" stroke-linecap="round"/><path d="M30 92 C 20 84 15 70 17 58" fill="none" stroke="' + SKIN + '" stroke-width="5.5" stroke-linecap="round"/></g>' +
        '<g class="av-arm r"><path d="M90 92 C 100 84 105 70 103 58" fill="none" stroke="' + INK + '" stroke-width="9.5" stroke-linecap="round"/><path d="M90 92 C 100 84 105 70 103 58" fill="none" stroke="' + SKIN + '" stroke-width="5.5" stroke-linecap="round"/></g>';
    }
    var r = '<g class="av-arm r"><ellipse cx="101" cy="100" rx="6" ry="10" transform="rotate(-14 101 100)" fill="' + SKIN_D + '" stroke="' + INK + '" stroke-width="2.6"/></g>';
    if (pose === "hambre") {
      r = '<g class="av-arm r"><path d="M104 104 L 112 52" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M106 54 L 107 40 M 112 54 L 112 39 M 118 55 L 117 41 M 106 54 Q 112 60 118 55" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>' +
        '<ellipse cx="102" cy="102" rx="6" ry="9.5" transform="rotate(-10 102 102)" fill="' + SKIN_D + '" stroke="' + INK + '" stroke-width="2.6"/></g>';
    }
    return '<g class="av-arm l"><ellipse cx="19" cy="100" rx="6" ry="10" transform="rotate(14 19 100)" fill="' + SKIN_D + '" stroke="' + INK + '" stroke-width="2.6"/></g>' + r;
  }

  function face(expr) {
    var eyes = '<g class="av-eyes"><circle cx="50" cy="71" r="3.7" fill="#2A221E"/><circle cx="70" cy="71" r="3.7" fill="#2A221E"/>' +
      '<circle cx="51.3" cy="69.6" r="1.25" fill="#fff"/><circle cx="71.3" cy="69.6" r="1.25" fill="#fff"/></g>';
    if (expr === "feliz2") eyes = '<g class="av-eyes"><path d="M46 72 Q 50 67 54 72 M 66 72 Q 70 67 74 72" fill="none" stroke="#2A221E" stroke-width="2.6" stroke-linecap="round"/></g>';
    var mouth = expr === "come" ? '<ellipse class="av-mouth" cx="60" cy="82" rx="3.6" ry="4" fill="#7A3B2E" stroke="' + INK + '" stroke-width="1.6"/>'
      : expr === "wow" ? '<ellipse class="av-mouth" cx="60" cy="82" rx="2.8" ry="3.2" fill="#7A3B2E"/>'
      : '<path class="av-mouth" d="M54.5 79.5 Q 60 85.5 65.5 79.5" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>';
    return eyes + '<ellipse cx="42.5" cy="79" rx="5.2" ry="2.9" fill="' + BLUSH + '" opacity=".8"/><ellipse cx="77.5" cy="79" rx="5.2" ry="2.9" fill="' + BLUSH + '" opacity=".8"/>' + mouth;
  }

  function svg(pose, o) {
    o = o || {};
    pose = pose || "feliz";
    var hat = pose === "chef";
    var scarf = pose === "celebra" || pose === "cafe";
    var top = hat
      ? '<g class="av-hat"><path d="M38 34 C 26 34 24 18 36 16 C 36 4 52 2 56 10 C 62 0 80 4 80 14 C 94 12 96 32 82 34 Z" fill="#fff" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<path d="M38 33 L 82 33 L 82 44 Q 60 47 38 44 Z" fill="#fff" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/></g>'
      : '<g class="av-leaf"><path d="M60 21 Q 60 12 64 7" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M64 8 C 69 0 83 -1 88 3 C 83 9 72 12 64 8 Z" fill="' + SKIN + '" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M67 7 Q 76 4 84 3.5" fill="none" stroke="' + SKIN_D + '" stroke-width="1.4" stroke-linecap="round"/></g>';
    var pit = '<g class="av-pit"><circle cx="60" cy="102" r="17" fill="' + PIT + '" stroke="' + INK + '" stroke-width="2.6"/>' +
      '<ellipse cx="53.5" cy="95" rx="5" ry="3.3" transform="rotate(-24 53.5 95)" fill="#E3B08E" opacity=".85"/>' +
      '<path d="M57 114 L 70 101" stroke="' + INK + '" stroke-width="1" opacity=".35"/></g>';
    var cup = pose === "cafe"
      ? '<g class="av-cup"><path class="av-steam" d="M56 90 Q 53 86 56 83 Q 59 80 56 76 M 64 90 Q 61 86 64 83 Q 67 80 64 76" fill="none" stroke="' + INK + '" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>' +
        '<rect x="47" y="93" width="26" height="22" rx="4" fill="#F3E9DA" stroke="' + INK + '" stroke-width="2.6"/>' +
        '<path d="M73 98 C 81 98 81 109 73 109" fill="none" stroke="' + INK + '" stroke-width="2.6"/></g>'
      : "";
    var sc = scarf
      ? '<g class="av-scarf"><path d="M24 90 Q 60 99 96 90 L 97 98 Q 60 106 23 98 Z" fill="' + SCARF + '" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M80 96 L 86 124 L 77 125 L 72 99" fill="' + SCARF + '" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M36 93 L 36 99 M 48 95 L 48 101 M 60 96 L 60 102 M 72 95 L 72 101" stroke="#F7D7C4" stroke-width="1.3"/></g>'
      : "";
    var size = o.size ? ' width="' + o.size + '" height="' + Math.round(o.size * 145 / 120) + '"' : "";
    return '<svg class="avi pose-' + pose + '" viewBox="-6 -6 132 151"' + size + ' role="img" aria-label="Avi">' +
      '<ellipse class="av-shadow" cx="60" cy="139" rx="34" ry="4.5" fill="' + INK + '" opacity=".09"/>' +
      '<g class="av-all" filter="url(#rough0)"><g class="av-bob">' +
      '<ellipse cx="47" cy="135" rx="9" ry="4" fill="' + SKIN_D + '" stroke="' + INK + '" stroke-width="2.4"/><ellipse cx="73" cy="135" rx="9" ry="4" fill="' + SKIN_D + '" stroke="' + INK + '" stroke-width="2.4"/>' +
      (pose === "celebra" ? arms(pose) : "") +
      (hat ? "" : top) +
      '<path class="av-skin" d="M60 19 C 45 19 39 34 34 52 C 28 72 15 88 15 105 C 15 125 34 135 60 135 C 86 135 105 125 105 105 C 105 88 92 72 86 52 C 81 34 75 19 60 19 Z" fill="' + SKIN + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M60 28 C 49 28 45 41 41 57 C 36 75 25 89 25 105 C 25 120 40 127 60 127 C 80 127 95 120 95 105 C 95 89 84 75 79 57 C 75 41 71 28 60 28 Z" fill="' + FLESH + '" stroke="' + RIM + '" stroke-width="3"/>' +
      '<path d="M88 74 L 82 80 M 92 84 L 85 90 M 94 94 L 88 99" stroke="' + INK + '" stroke-width="1.1" stroke-linecap="round" opacity=".3"/>' +
      (pose !== "celebra" ? arms(pose) : "") +
      (hat ? top : "") + '<g class="av-face">' + face(o.expr) + "</g>" + pit + sc + cup +
      "</g></g></svg>";
  }

  // Monta a Avi en un elemento, con vida: respira, parpadea, la hoja se mece y las líneas hierven.
  var live = [];
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function mount(el, pose, o) {
    if (!el) return null;
    defs();
    o = o || {};
    el.innerHTML = svg(pose, o);
    var s = el.firstChild, all = s.querySelector(".av-all");
    s.classList.add("alive");
    if (o.still || reduce) { s.classList.remove("alive"); all.removeAttribute("filter"); }
    var api = {
      el: el, svg: s, all: all, pose: pose,
      set: function (p, expr) { var cls = s.className.baseVal; el.innerHTML = svg(p, { expr: expr }); s = el.firstChild; all = s.querySelector(".av-all"); api.svg = s; api.all = all; api.pose = p; s.setAttribute("class", cls.replace(/pose-\S+/, "pose-" + p)); if (o.still || reduce) all.removeAttribute("filter"); },
      hop: function () { s.classList.remove("hop"); void s.getBoundingClientRect(); s.classList.add("hop"); },
      wiggle: function () { s.classList.remove("wig"); void s.getBoundingClientRect(); s.classList.add("wig"); },
      chew: function () { api.set(api.pose, "come"); api.hop(); setTimeout(function () { api.set(api.pose, "feliz2"); }, 520); setTimeout(function () { api.set(api.pose); }, 1300); }
    };
    if (!o.still) live.push(api);
    el.onclick = el.onclick || function () { api.wiggle(); if (window.AryHaptic) window.AryHaptic("light"); };
    return api;
  }
  // Líneas que hierven (12 cuadros por segundo, como dibujo animado). Se detiene si la app no se ve.
  var k = 0;
  setInterval(function () {
    if (reduce || document.hidden) return;
    k = (k + 1) % 3;
    live = live.filter(function (a) { return a.el.isConnected; });
    live.forEach(function (a) { if (a.all && a.all.getAttribute("filter")) a.all.setAttribute("filter", "url(#rough" + k + ")"); });
    var r = document.querySelectorAll(".boil");
    for (var i = 0; i < r.length; i++) r[i].setAttribute("filter", "url(#rough" + k + ")");
  }, 160);

  window.AryAvi = { svg: svg, mount: mount, defs: defs };
})();
