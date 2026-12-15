/* AryWater: las 3 mascotas (Plip, Aju, Lumi) como SVG vivo.
   Mismo dibujo que los diseños aprobados (design/gen.py), con el agua animada. */
(function () {
  "use strict";
  var T = window.T || function (s) { return s; }; // en la web no hace falta traducir el tipo
  var NAVY = "#10213F";

  function f1(n) { return Math.round(n * 10) / 10; }

  var SLOPE = 0; // inclinación del agua (pendiente local), la pone Mascot.draw
  function wavePath(x0, x1, y, amp, wl, phase, bottom, openTop) {
    var n = 32, pts = [];
    for (var i = 0; i <= n; i++) {
      var x = x0 + (x1 - x0) * i / n;
      pts.push(f1(x) + "," + f1(y + SLOPE * (x - 100) + amp * Math.sin(2 * Math.PI * (x / wl) + phase)));
    }
    var d = "M" + pts[0] + " L" + pts.slice(1).join(" ");
    if (openTop) return d;
    return d + " L" + x1 + "," + bottom + " L" + x0 + "," + bottom + " Z";
  }

  function mood(level) {
    if (level < 0.34) return "low";
    if (level < 0.95) return "mid";
    return "full";
  }

  var FACE = null; // "happy" | "sleep" | "yawn": cara temporal sin cambiar el agua
  function eye(x, y, r, m) {
    if (FACE === "happy") m = "full";
    if (FACE === "sleep" || FACE === "yawn") {
      return '<path d="M' + (x - r) + ',' + (y - 1) + ' Q' + x + ',' + f1(y + r * 0.9) + ' ' + (x + r) + ',' + (y - 1) + '" fill="none" stroke="' + NAVY + '" stroke-width="' + f1(r * 0.42) + '" stroke-linecap="round"/>';
    }
    if (m === "low") {
      return '<path d="M' + (x - r) + ',' + y + ' A' + r + ',' + f1(r * 0.9) + ' 0 0 0 ' + (x + r) + ',' + y + ' Z" fill="' + NAVY + '"/>' +
        '<path d="M' + (x - r - 2) + ',' + (y - 1) + ' L' + (x + r + 2) + ',' + (y - 1) + '" stroke="' + NAVY + '" stroke-width="3.2" stroke-linecap="round"/>';
    }
    if (m === "full") {
      return '<path d="M' + (x - r) + ',' + (y + 3) + ' Q' + x + ',' + f1(y - r * 1.3) + ' ' + (x + r) + ',' + (y + 3) + '" fill="none" stroke="' + NAVY + '" stroke-width="' + f1(r * 0.5) + '" stroke-linecap="round"/>';
    }
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + f1(r * 0.82) + '" ry="' + r + '" fill="' + NAVY + '"/>' +
      '<circle cx="' + f1(x + r * 0.28) + '" cy="' + f1(y - r * 0.38) + '" r="' + f1(r * 0.34) + '" fill="#fff"/>' +
      '<circle cx="' + f1(x - r * 0.3) + '" cy="' + f1(y + r * 0.4) + '" r="' + f1(r * 0.14) + '" fill="#fff" opacity="0.8"/>';
  }

  function mouth(cx, cy, w, m, uid) {
    if (FACE === "happy") m = "full";
    if (FACE === "sleep") return '<ellipse cx="' + cx + '" cy="' + (cy + 2) + '" rx="' + f1(w * 0.12) + '" ry="' + f1(w * 0.09) + '" fill="' + NAVY + '"/>';
    if (FACE === "yawn") return '<ellipse cx="' + cx + '" cy="' + (cy + 4) + '" rx="' + f1(w * 0.26) + '" ry="' + f1(w * 0.34) + '" fill="' + NAVY + '"/><ellipse cx="' + cx + '" cy="' + f1(cy + 4 + w * 0.18) + '" rx="' + f1(w * 0.14) + '" ry="' + f1(w * 0.1) + '" fill="#FF7FA6"/>';
    if (m === "low") {
      return '<path d="M' + (cx - w / 2) + ',' + cy + ' q' + (w / 4) + ',-4 ' + (w / 2) + ',0 t' + (w / 2) + ',0" fill="none" stroke="' + NAVY + '" stroke-width="3.2" stroke-linecap="round"/>';
    }
    if (m === "mid") {
      return '<path d="M' + (cx - w / 2) + ',' + cy + ' Q' + cx + ',' + f1(cy + w * 0.55) + ' ' + (cx + w / 2) + ',' + cy + '" fill="none" stroke="' + NAVY + '" stroke-width="3.6" stroke-linecap="round"/>';
    }
    var d = "M" + (cx - w / 2) + "," + cy + " Q" + cx + "," + f1(cy + w * 1.15) + " " + (cx + w / 2) + "," + cy + " Z";
    return '<clipPath id="' + uid + 'm"><path d="' + d + '"/></clipPath>' +
      '<path d="' + d + '" fill="' + NAVY + '" stroke="' + NAVY + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<ellipse cx="' + cx + '" cy="' + f1(cy + w * 0.62) + '" rx="' + f1(w * 0.28) + '" ry="' + f1(w * 0.2) + '" fill="#FF7FA6" clip-path="url(#' + uid + 'm)"/>';
  }

  function blush(x, y, rx, m) {
    if (m === "low") return "";
    var op = m === "mid" ? 0.62 : 0.8;
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + f1(rx * 0.55) + '" fill="#FF6F9F" opacity="' + op + '"/>';
  }

  function sparkle(x, y, s, delay) {
    var c = "#FFE680";
    return '<path class="aw-spark" style="animation-delay:' + (delay || 0) + 's;transform-origin:' + x + 'px ' + y + 'px" d="M' + x + ',' + (y - s) +
      ' Q' + f1(x + s * 0.18) + ',' + f1(y - s * 0.18) + ' ' + (x + s) + ',' + y +
      ' Q' + f1(x + s * 0.18) + ',' + f1(y + s * 0.18) + ' ' + x + ',' + (y + s) +
      ' Q' + f1(x - s * 0.18) + ',' + f1(y + s * 0.18) + ' ' + (x - s) + ',' + y +
      ' Q' + f1(x - s * 0.18) + ',' + f1(y - s * 0.18) + ' ' + x + ',' + (y - s) + ' Z" fill="' + c + '"/>';
  }

  // Capa de agua: las olas y burbujas se mueven cada cuadro (ver Mascot.tick)
  function waterLayer(uid, clip, top, bottom, x0, x1, g0, g1, bubbles) {
    var s = '<defs><linearGradient id="' + uid + 'w" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + g0 + '"/><stop offset="1" stop-color="' + g1 + '"/></linearGradient></defs>' +
      '<g clip-path="url(#' + clip + ')">' +
      '<path data-w="back" fill="' + g0 + '" opacity="0.45"/>' +
      '<path data-w="b6"/><path data-w="b5"/><path data-w="b4"/><path data-w="b3"/><path data-w="b2"/><path data-w="b1"/>' +
      '<path data-w="front" fill="url(#' + uid + 'w)"/>' +
      '<path data-w="l6" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/><path data-w="l5" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/>' +
      '<path data-w="l4" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/><path data-w="l3" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/>' +
      '<path data-w="l2" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/><path data-w="l1" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/>' +
      '<path data-w="line" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="2.5"/>';
    bubbles.forEach(function (b, i) {
      s += '<circle data-b="' + i + '" cx="' + b[0] + '" cy="-50" r="' + b[2] + '" fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="1.6"/>';
    });
    return s + "</g>";
  }

  function shadow(cx, cy, rx, extra) {
    return '<ellipse class="aw-shadow" cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + (extra || 9) + '" fill="#000"/>';
  }


  // ---------------------------------------------------------------- accesorios (se dibujan sobre la mascota)
  var ACC = {
    lentes: function (cx, cy, d, col) {
      var w = d * 0.69, h = d * 0.44, r = f1(h * 0.43), c = col || "#1B2B4A";
      var xl = f1(cx - d / 2 - w / 2), xr = f1(cx + d / 2 - w / 2), y = f1(cy - h / 2);
      return '<rect x="' + xl + '" y="' + y + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + r + '" fill="' + c + '"/>' +
        '<rect x="' + xr + '" y="' + y + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + r + '" fill="' + c + '"/>' +
        '<path d="M' + f1(cx - d / 2 + w / 2) + ' ' + f1(cy - h * 0.15) + ' Q' + cx + ' ' + f1(cy - h * 0.4) + ' ' + f1(cx + d / 2 - w / 2) + ' ' + f1(cy - h * 0.15) + '" fill="none" stroke="' + c + '" stroke-width="' + f1(d * 0.08) + '"/>' +
        '<path d="M' + f1(+xl + w * 0.18) + ' ' + f1(+y + h * 0.25) + ' l' + f1(w * 0.27) + ' 0 M' + f1(+xr + w * 0.18) + ' ' + f1(+y + h * 0.25) + ' l' + f1(w * 0.27) + ' 0" stroke="#fff" stroke-opacity="0.7" stroke-width="' + f1(d * 0.05) + '" stroke-linecap="round"/>';
    },
    corona: function (x, y, k) {
      return '<g transform="translate(' + f1(x - 100 * k) + ' ' + f1(y - 60 * k) + ') scale(' + k + ')">' +
        '<path d="M66 60 L74 26 L90 46 L100 18 L110 46 L126 26 L134 60 Z" fill="#FFC83D" stroke="#E89B12" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="100" cy="44" r="5" fill="#FF6F9F"/><circle cx="80" cy="50" r="3.5" fill="#38D6FF"/><circle cx="120" cy="50" r="3.5" fill="#38D6FF"/></g>';
    },
    gorro: function (x, y, k) {
      return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') scale(' + k + ') rotate(8)">' +
        '<path d="M-24 4 L2 -60 L26 4 Z" fill="#FF7FB8" stroke="#E2559A" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M-15 -18 L18 -18 M-6 -40 L10 -40" stroke="#FFD45C" stroke-width="6"/>' +
        '<circle cx="2" cy="-62" r="8" fill="#FFD45C"/></g>';
    },
    sombrero: function (x, y, k) {
      return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') scale(' + k + ')">' +
        '<ellipse cx="0" cy="0" rx="56" ry="13" fill="#E8B04A" stroke="#C99231" stroke-width="2.5"/>' +
        '<path d="M-30 -2 L-26 -40 Q0 -50 26 -40 L30 -2 Z" fill="#E8B04A" stroke="#C99231" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<rect x="-29" y="-14" width="58" height="9" fill="#C2553D"/></g>';
    },
    bufanda: function (x, y, w) {
      var a = f1(x - w / 2), b = f1(x + w / 2);
      return '<path d="M' + a + ' ' + (y - 8) + ' Q' + x + ' ' + (y + 6) + ' ' + b + ' ' + (y - 8) + ' L' + b + ' ' + (y + 6) + ' Q' + x + ' ' + (y + 20) + ' ' + a + ' ' + (y + 6) + ' Z" fill="#5BE3A1" stroke="#2BB37A" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<rect x="' + f1(x + w * 0.16) + '" y="' + (y + 6) + '" width="17" height="34" rx="6" fill="#5BE3A1" stroke="#2BB37A" stroke-width="2.5"/>' +
        '<path d="M' + f1(x + w * 0.16 + 3) + ' ' + (y + 22) + ' l11 0 M' + f1(x + w * 0.16 + 3) + ' ' + (y + 31) + ' l11 0" stroke="#2BB37A" stroke-width="2.5"/>';
    },
    flotador: function (x, y, rx) {
      var ry = f1(rx * 0.34);
      return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="#FF6B6B" stroke-width="17"/>' +
        '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="#FFFFFF" stroke-width="17" pathLength="100" stroke-dasharray="12.5 12.5"/>' +
        '<ellipse cx="' + x + '" cy="' + f1(y - 4) + '" rx="' + f1(rx - 6) + '" ry="' + f1(ry - 4) + '" fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="2.5"/>';
    },
    audifonos: function (cx, cy, r) {
      return '<path d="M' + (cx - r) + ' ' + cy + ' A' + r + ' ' + f1(r * 1.05) + ' 0 0 1 ' + (cx + r) + ' ' + cy + '" fill="none" stroke="#9C8BFF" stroke-width="9" stroke-linecap="round"/>' +
        '<rect x="' + (cx - r - 11) + '" y="' + (cy - 8) + '" width="22" height="38" rx="10" fill="#9C8BFF"/><rect x="' + (cx - r - 5) + '" y="' + (cy - 2) + '" width="10" height="26" rx="5" fill="#7A66F0"/>' +
        '<rect x="' + (cx + r - 11) + '" y="' + (cy - 8) + '" width="22" height="38" rx="10" fill="#9C8BFF"/><rect x="' + (cx + r - 5) + '" y="' + (cy - 2) + '" width="10" height="26" rx="5" fill="#7A66F0"/>';
    },
    mono: function (x, y, k) {
      return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') scale(' + k + ') rotate(-12)">' +
        '<path d="M0 0 L-24 -14 Q-28 0 -24 14 Z" fill="#FF7FB8" stroke="#E2559A" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M0 0 L24 -14 Q28 0 24 14 Z" fill="#FF7FB8" stroke="#E2559A" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<circle cx="0" cy="0" r="7" fill="#E2559A"/></g>';
    }
  };
  // Dónde va cada accesorio en cada mascota (caja local de 200x250)
  var ANCHOR = {
    plip: { lentes: [100, 152, 48], corona: [100, 62, 0.72], gorro: [100, 60, 0.75], sombrero: [100, 64, 0.68], bufanda: [100, 196, 120], flotador: [100, 206, 76], audifonos: [100, 132, 74], mono: [100, 48, 1.05] },
    aju: { lentes: [100, 112, 64], corona: [100, 60, 1], gorro: [100, 58, 1], sombrero: [100, 60, 1], bufanda: [100, 168, 86], flotador: [100, 208, 58], audifonos: [100, 112, 74], mono: [146, 62, 1] },
    lumi: { lentes: [100, 88, 44], corona: [100, 34, 0.85], gorro: [100, 32, 0.9], sombrero: [100, 34, 0.85], bufanda: [100, 126, 128], flotador: [100, 178, 58], audifonos: [100, 96, 74], mono: [138, 40, 0.9] }
  };
  function accFor(key, acc) {
    if (!acc || !ACC[acc] || !ANCHOR[key]) return "";
    var a = ANCHOR[key][acc];
    return '<g class="aw-acc">' + ACC[acc](a[0], a[1], a[2]) + "</g>";
  }
  // Ícono suelto del accesorio para las tarjetas de Logros
  var TILE = { lentes: [0, 0, 64, "#2E4A7A"], corona: [0, 22, 0.95], gorro: [0, 30, 0.75], sombrero: [0, 18, 0.8], bufanda: [0, -14, 80], flotador: [0, 0, 32], audifonos: [0, -6, 32], mono: [0, 0, 1.4] };
  function accIcon(acc) {
    var t = TILE[acc]; if (!t) return "";
    var vb = acc === "flotador" ? "-50 -40 100 80" : acc === "audifonos" ? "-55 -50 110 100" : acc === "bufanda" ? "-55 -40 110 95" : "-60 -45 120 90";
    return '<svg viewBox="' + vb + '" aria-hidden="true">' + ACC[acc](t[0], t[1], t[2], t[3]) + "</svg>";
  }

  var DEFS = {
    plip: {
      name: "Plip", kind: T("La gota"), accent: "#38D6FF", accent2: "#1F7FFF", accentLight: "#0A8BC2",
      water: { top: 40, bottom: 230, x0: 20, x1: 180, bubbles: [[70, .2, 4], [128, .45, 3], [92, .75, 5], [140, .15, 2.5]] },
      draw: function (level, m, uid, acc) {
        var body = "M100 14 C100 14 28 104 28 156 C28 199 60 230 100 230 C140 230 172 199 172 156 C172 104 100 14 100 14 Z";
        var arms = "";
        [-1, 1].forEach(function (side) {
          var x0 = 100 + side * 66;
          if (m === "full") arms += '<path class="aw-wave-arm" style="transform-origin:' + x0 + 'px 150px" d="M' + x0 + ',150 Q' + (x0 + side * 20) + ',135 ' + (x0 + side * 22) + ',112" fill="none" stroke="#7FD3F2" stroke-width="10" stroke-linecap="round"/>';
          else arms += '<path d="M' + x0 + ',168 Q' + (x0 + side * 16) + ',180 ' + (x0 + side * 14) + ',196" fill="none" stroke="#7FD3F2" stroke-width="10" stroke-linecap="round"/>';
        });
        var w = this.water;
        var out = shadow(100, 240, 62) +
          '<ellipse cx="78" cy="231" rx="15" ry="8" fill="#2C7FD8"/><ellipse cx="122" cy="231" rx="15" ry="8" fill="#2C7FD8"/>' +
          arms +
          '<clipPath id="' + uid + 'c"><path d="' + body + '"/></clipPath>' +
          '<path d="' + body + '" fill="#E4F7FF"/>' +
          waterLayer(uid, uid + "c", w.top, w.bottom, w.x0, w.x1, "#62E6FF", "#1F7FFF", w.bubbles) +
          '<path d="' + body + '" fill="none" stroke="#9BE2FA" stroke-width="4"/>' +
          '<ellipse cx="66" cy="120" rx="9" ry="22" transform="rotate(28 66 120)" fill="#fff" opacity="0.75"/>' +
          '<circle cx="80" cy="92" r="4.5" fill="#fff" opacity="0.75"/>' +
          blush(62, 172, 13, m) + blush(138, 172, 13, m) +
          '<g class="aw-eyes" style="transform-origin:100px 152px">' + eye(76, 152, 11, m) + eye(124, 152, 11, m) + '</g>' +
          mouth(100, 174, 24, m, uid) + accFor("plip", acc);
        if (m === "full") out += sparkle(30, 70, 11, 0) + sparkle(172, 60, 8, .5) + sparkle(182, 120, 6, 1) + sparkle(18, 128, 6, 1.4);
        return out;
      }
    },
    aju: {
      name: "Aju", kind: T("El ajolote"), accent: "#FF7FB8", accent2: "#22B4D6", accentLight: "#D23A80",
      water: { top: 52, bottom: 234, x0: 10, x1: 190, bubbles: [[80, .3, 4], [124, .55, 3], [100, .85, 5], [60, .1, 2.5], [140, .2, 3]] },
      draw: function (level, m, uid, acc) {
        var gill = { low: ["#C9A6C0", "#DCC2D6"], mid: ["#FF86B9", "#FFB3D3"], full: ["#FF5FA2", "#FFC2DC"] }[m];
        var out = shadow(100, 240, 64);
        if (m === "full") out += '<circle class="aw-halo" cx="100" cy="115" r="98" fill="' + gill[0] + '" opacity="0.16"/>';
        out += '<path class="aw-tail" style="transform-origin:140px 192px" d="M138 200 C175 205 190 180 196 160 C186 186 165 196 140 186 Z" fill="#E9C8E6" stroke="#D9AFD6" stroke-width="3"/>';
        [-1, 1].forEach(function (side) {
          var g = '<g class="aw-gills" style="transform-origin:' + (100 + side * 66) + 'px 106px;animation-delay:' + (side > 0 ? .15 : 0) + 's">';
          [[-26, -38], [0, -5], [26, 30]].forEach(function (p) {
            var x0 = 100 + side * 66, y0 = 106 + p[0], a = p[1] * Math.PI / 180;
            var x1 = f1(x0 + side * 34 * Math.cos(a)), y1 = f1(y0 + 34 * Math.sin(a));
            g += '<path d="M' + x0 + ',' + y0 + ' L' + x1 + ',' + y1 + '" stroke="' + gill[0] + '" stroke-width="15" stroke-linecap="round"/>' +
              '<path d="M' + x0 + ',' + y0 + ' L' + x1 + ',' + y1 + '" stroke="' + gill[1] + '" stroke-width="5" stroke-linecap="round"/>';
          });
          out += g + "</g>";
        });
        var head = '<ellipse cx="100" cy="112" rx="76" ry="60"/>';
        var bodyy = '<ellipse cx="100" cy="190" rx="46" ry="44"/>';
        var w = this.water;
        out += '<ellipse cx="74" cy="231" rx="14" ry="8" fill="#E2B6DE"/><ellipse cx="126" cy="231" rx="14" ry="8" fill="#E2B6DE"/>' +
          '<clipPath id="' + uid + 'c">' + head + bodyy + '</clipPath>' +
          '<g fill="#FBE9F6">' + head + bodyy + '</g>' +
          waterLayer(uid, uid + "c", w.top, w.bottom, w.x0, w.x1, "#7DF3E6", "#22B4D6", w.bubbles) +
          '<g fill="none" stroke="#E7BEE2" stroke-width="4">' + head + '<path d="M66 166 A46 44 0 0 0 134 166"/></g>' +
          '<ellipse cx="62" cy="88" rx="16" ry="8" transform="rotate(-25 62 88)" fill="#fff" opacity="0.7"/>' +
          blush(52, 130, 13, m) + blush(148, 130, 13, m) +
          '<g class="aw-eyes" style="transform-origin:100px 112px">' + eye(68, 112, 10, m) + eye(132, 112, 10, m) + '</g>';
        if (FACE) out += mouth(100, FACE === "happy" ? 132 : 134, FACE === "happy" ? 34 : 30, m, uid);
        else if (m === "low") out += mouth(100, 136, 30, m, uid);
        else if (m === "mid") out += '<path d="M80,132 Q100,146 120,132" fill="none" stroke="' + NAVY + '" stroke-width="3.6" stroke-linecap="round"/>';
        else out += mouth(100, 132, 34, m, uid);
        out += accFor("aju", acc);
        if (m === "full") out += sparkle(26, 40, 10, 0) + sparkle(178, 34, 8, .6) + sparkle(190, 96, 6, 1.1);
        return out;
      }
    },
    lumi: {
      name: "Lumi", kind: T("La medusa"), accent: "#9C8BFF", accent2: "#4FD8FF", accentLight: "#5F49E0",
      water: { top: 30, bottom: 132, x0: 20, x1: 180, bubbles: [[70, .2, 4], [130, .5, 3], [100, .8, 3.5]] },
      draw: function (level, m, uid, acc) {
        var bell = "M28 122 C28 62 60 26 100 26 C140 26 172 62 172 122 " +
          "Q158 134 143 124 Q122 136 100 124 Q78 136 57 124 Q42 134 28 122 Z";
        var tcol = { low: "#B9B0DE", mid: "#A99BFF", full: "#C3A8FF" }[m];
        var out = '<ellipse class="aw-shadow" data-lumi-shadow cx="100" cy="242" rx="52" ry="8" fill="#000"/>';
        out += '<g data-lift>';
        out += '<defs><radialGradient id="' + uid + 'g"><stop offset="0" stop-color="#8FF0FF" stop-opacity="0.35"/>' +
          '<stop offset="1" stop-color="#8FF0FF" stop-opacity="0"/></radialGradient></defs>' +
          '<circle data-glow cx="100" cy="100" r="110" fill="url(#' + uid + 'g)" opacity="0"/>';
        [58, 84, 116, 142].forEach(function (x, i) {
          var sw = (i === 1 || i === 2) ? 10 : -10;
          out += '<g class="aw-tent" style="transform-origin:' + x + 'px 126px;animation-delay:' + (i * 0.22) + 's">' +
            '<path d="M' + x + ',126 C' + (x + sw) + ',150 ' + (x - sw) + ',172 ' + x + ',196 S' + (x + sw) + ',224 ' + (x - sw / 2) + ',236" fill="none" stroke="' + tcol + '" stroke-width="7" stroke-linecap="round"/>';
          if (m !== "low") {
            for (var k = 0; k < 3; k++) {
              out += '<circle class="aw-dot" style="animation-delay:' + (k * .4 + i * .15) + 's" cx="' + Math.round(x + (k === 1 ? sw : -sw) * 0.5) + '" cy="' + (150 + k * 30) + '" r="2.6" fill="#E9FDFF"/>';
            }
          }
          out += "</g>";
        });
        var w = this.water;
        out += '<clipPath id="' + uid + 'c"><path d="' + bell + '"/></clipPath>' +
          '<path d="' + bell + '" fill="#F0ECFF"/>' +
          waterLayer(uid, uid + "c", w.top, w.bottom, w.x0, w.x1, "#6BEBFF", "#7A63FF", w.bubbles) +
          '<path d="' + bell + '" fill="none" stroke="#D2C8FF" stroke-width="4" stroke-linejoin="round"/>' +
          '<ellipse cx="62" cy="62" rx="8" ry="18" transform="rotate(38 62 62)" fill="#fff" opacity="0.75"/>' +
          blush(60, 104, 11, m) + blush(140, 104, 11, m) +
          '<g class="aw-eyes" style="transform-origin:100px 88px">' + eye(78, 88, 10, m) + eye(122, 88, 10, m) + '</g>' +
          mouth(100, 106, 22, m, uid) + accFor("lumi", acc) + '</g>';
        if (m === "full") out += sparkle(22, 40, 10, 0) + sparkle(182, 30, 8, .5) + sparkle(186, 140, 6, .9) + sparkle(14, 150, 6, 1.3);
        return out;
      }
    }
  };

  var uidSeq = 0;
  var live = [];
  var EYE_Y = { plip: 152, aju: 112, lumi: 88 }, EYE_R = { plip: 11, aju: 10, lumi: 10 };
  var FEET = [100, 238];
  var CFG = { calm: false };            // calm: sin saltos, sin olas, sin inclinar (Reducir movimiento / Animaciones apagadas)

  function easeOut3(u) { return 1 - Math.pow(1 - u, 3); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  // Una mascota viva dentro de un elemento. setLevel() la llena con suavidad.
  function Mascot(el, key, level, opts) {
    opts = opts || {};
    this.el = el;
    this.key = key;
    this.uid = "m" + (++uidSeq);
    this.level = level;
    this.shown = level;
    this.still = !!opts.still;
    this.phase = Math.random() * 6;
    this.phx = 0;
    this.mood = null;
    this.layers = opts.layers || null;
    this.acc = opts.acc || null;
    this.face = null; this.faceUntil = 0;
    this.hops = [];
    this.tickleT = -1e9; this.squashT = -1e9;
    this.hug = 0; this.hugTarget = 0; this.hugV = 0;
    this.tilt = 0; this.tiltTarget = 0; this.tiltOn = false;
    this.sleep = false;
    var now = performance.now();
    this.nextBlink = now + rnd(1200, 4000); this.blinkT = -1e9;
    this.nextLook = now + rnd(3000, 7000); this.lookT = -1e9; this.lookDir = 1;
    this.nextHop = now + rnd(4000, 8000);
    this.wiggleT = -1e9; this.wiggleA = 8;
    this.lastT = now;
    el.classList.add("aw-mascot", "aw-" + key);
    el._m = this;
    this.render();
    live.push(this);
  }
  Mascot.prototype.render = function () {
    var d = DEFS[this.key];
    this.mood = mood(this.shown);
    FACE = this.face;
    var art = d.draw(this.shown, this.mood, this.uid, this.acc);
    FACE = null;
    var zz = this.face === "sleep" ? '<g class="aw-zzz"><text x="150" y="40">z</text><text x="166" y="22">z</text><text x="182" y="4">z</text></g>' : "";
    this.el.innerHTML = '<svg viewBox="-12 -12 224 266" class="aw-svg mood-' + this.mood + (this.face ? " face-" + this.face : "") + '" aria-hidden="true"><g class="aw-floor"></g><g data-pose><g class="aw-body">' +
      art + "</g></g>" + zz + '<g class="aw-fx"></g></svg>';
    this.svg = this.el.firstChild;
    this.pose = this.svg.querySelector("[data-pose]");
    this.fx = this.svg.querySelector(".aw-fx");
    // la sombra del piso queda fuera del cuerpo: se achica cuando salta
    var floor = this.svg.querySelector(".aw-floor");
    this.shadowEl = this.svg.querySelector(".aw-shadow");
    if (this.shadowEl) floor.appendChild(this.shadowEl);
    // ojos: un grupo para mirar alrededor y parpadear
    var eyes = this.svg.querySelector(".aw-eyes");
    if (eyes) {
      var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      eyes.parentNode.insertBefore(g, eyes); g.appendChild(eyes);
      this.look = g;
    } else this.look = null;
    this.waves = {};
    var self = this;
    this.svg.querySelectorAll("[data-w]").forEach(function (p) { self.waves[p.getAttribute("data-w")] = p; });
    this.bubbles = Array.prototype.slice.call(this.svg.querySelectorAll("[data-b]"));
    this.lift = this.svg.querySelector("[data-lift]");
    this.glow = this.svg.querySelector("[data-glow]");
    this.lumiShadow = this.svg.querySelector("[data-lumi-shadow]");
    this.draw(performance.now());
  };
  Mascot.prototype.setKey = function (key) {
    if (key === this.key) return;
    this.el.classList.remove("aw-" + this.key);
    this.key = key;
    this.el.classList.add("aw-" + key);
    this.render();
    this.hop(16, 350);
  };
  // layers: [{f: parte de la meta, c: color o null para el agua}] de abajo hacia arriba
  Mascot.prototype.setLayers = function (layers) { this.layers = layers; if (this.svg) this.draw(performance.now()); };
  Mascot.prototype.setAcc = function (acc) { if (acc === this.acc) return; this.acc = acc; this.render(); };
  Mascot.prototype.setLevel = function (level, instant) {
    this.level = Math.max(0, Math.min(1, level));
    if (instant) { this.shown = this.level; if (mood(this.shown) !== this.mood) this.render(); else this.draw(performance.now()); }
  };
  Mascot.prototype.setFace = function (face, ms) {
    this.faceUntil = ms ? performance.now() + ms : 0;
    if (face === this.face) return;
    this.face = face; this.render();
  };
  // ------------------------------------------------ movimientos
  Mascot.prototype.hop = function (h, dur, delay) {
    if (CFG.calm || this.still) return;
    this.hops.push({ t0: performance.now() + (delay || 0), h: h || 20, dur: dur || 450 });
  };
  Mascot.prototype.react = function () {               // compatibilidad: un saltito con salpicón
    this.splash = 1; this.hop(12, 400);
  };
  Mascot.prototype.tickle = function () {
    var now = performance.now();
    if (this.sleep) { this.wake(); }
    this.squashT = now; this.tickleT = now; this.wiggleT = now; this.wiggleA = 8;
    this.splash = Math.max(this.splash || 0, 0.5);
    this.hop(10, 400, 120);
    this.setFace("happy", 1700);
  };
  Mascot.prototype.drink = function () {                 // al llegar la gota
    this.splash = 1; this.squashT = performance.now();
    this.hop(20, 450, 60);
    if (this.sleep) this.wake();
    this.setFace("happy", 1200);
  };
  Mascot.prototype.goal = function () {
    var self = this;
    [[34, 500, 0], [26, 500, 520], [18, 450, 1040]].forEach(function (h) { self.hop(h[0], h[1], h[2]); });
    this.wiggleT = performance.now(); this.wiggleA = 5;
    this.splash = 1;
    this.setFace("happy", 3000);
  };
  Mascot.prototype.hugStart = function () {
    if (this.sleep) this.wake();
    this.hugTarget = 1; this.setFace("happy", 0);
    var self = this;
    clearInterval(this._hearts);
    this.heart(); this._hearts = setInterval(function () { self.heart(); }, 320);
  };
  Mascot.prototype.hugEnd = function () {
    this.hugTarget = 0; clearInterval(this._hearts);
    this.setFace("happy", 900);
  };
  Mascot.prototype.heart = function () {
    if (!this.fx || CFG.calm) return;
    var x = rnd(60, 140), h = document.createElementNS("http://www.w3.org/2000/svg", "path");
    h.setAttribute("d", "M0 3 C-6 -3 -12 2 -6 8 L0 13 L6 8 C12 2 6 -3 0 3 Z");
    h.setAttribute("fill", ["#FF5FA2", "#FF7FB8", "#FF8FA3"][Math.floor(Math.random() * 3)]);
    h.setAttribute("class", "aw-heart");
    h.style.setProperty("--hx", f1(rnd(-14, 14)) + "px");
    h.setAttribute("transform", "translate(" + f1(x) + " " + f1(rnd(70, 110)) + ")");
    var wrap = document.createElementNS("http://www.w3.org/2000/svg", "g");
    wrap.appendChild(h); this.fx.appendChild(wrap);
    setTimeout(function () { wrap.remove(); }, 1300);
  };
  Mascot.prototype.setTilt = function (deg) {           // ángulo del iPhone en grados (derecha abajo = positivo)
    if (CFG.calm) deg = 0;
    this.tiltOn = true; this.tiltTarget = Math.max(-25, Math.min(25, deg));
  };
  Mascot.prototype.sleepNow = function (on) {
    if (on === this.sleep) return;
    this.sleep = on; this.setFace(on ? "sleep" : null, 0);
  };
  Mascot.prototype.wake = function () { this.sleep = false; this._woke = performance.now(); this.setFace(null, 0); };
  Mascot.prototype.yawn = function () { if (!this.sleep) this.setFace("yawn", 1500); };

  Mascot.prototype.draw = function (t) {
    var d = DEFS[this.key], w = d.water, lv = this.shown;
    var dt = Math.min(0.05, Math.max(0, (t - this.lastT) / 1000)); this.lastT = t;
    var wy = w.bottom - lv * (w.bottom - w.top);
    if (lv >= 0.999) wy = w.top - 12;
    var calm = CFG.calm;
    // inclinación: resorte de ~120 ms hacia el ángulo real
    if (this.tiltOn || Math.abs(this.tilt) > 0.01) this.tilt += (this.tiltTarget - this.tilt) * (1 - Math.exp(-dt / 0.12));
    var tiltDeg = calm || this.still ? 0 : this.tilt;
    var sl = -Math.tan(tiltDeg * Math.PI / 180);
    this.phx += 12 * (this.splash || 0) * dt;
    var ph = this.still ? 0 : this.phase + t / 1000 * 3.2 + this.phx;
    var amp = calm ? 0 : 4.5 * (1 + (this.splash || 0) * 4.5) * (1 + Math.abs(tiltDeg) / 4 * 0.25);
    SLOPE = sl;
    if (this.waves.back) this.waves.back.setAttribute("d", wavePath(w.x0, w.x1, wy - 2, calm ? 0 : 4, 52, 1.6 - ph * 0.8, w.bottom + 40));
    // Capas por bebida (abajo el agua, arriba lo demás). Sin capas: una sola agua.
    var L = this.layers && this.layers.length > 1 ? this.layers : null, n = L ? Math.min(L.length, 7) : 1;
    var tops = [wy];
    if (L) {
      var sum = 0, cum = 0, k;
      for (k = 0; k < n; k++) sum += L[k].f;
      tops = [];
      for (k = 0; k < n; k++) {
        cum += sum > 0 ? L[k].f / sum : 0;
        var h = cum * lv, y = w.bottom - h * (w.bottom - w.top);
        if (h >= 0.999) y = w.top - 12;
        tops.push(y);
      }
    }
    if (this.waves.front) this.waves.front.setAttribute("d", wavePath(w.x0, w.x1, tops[0], amp, 46, ph, w.bottom + 40));
    for (var bi = 1; bi <= 6; bi++) {
      var bp = this.waves["b" + bi], lp = this.waves["l" + bi];
      if (!bp) continue;
      if (L && bi < n) {
        bp.setAttribute("fill", L[bi].c);
        bp.setAttribute("d", wavePath(w.x0, w.x1, tops[bi], amp, 46, ph + 0.9 * bi, w.bottom + 40));
      } else bp.setAttribute("d", "");
      if (L && bi < n) lp.setAttribute("d", wavePath(w.x0, w.x1, tops[bi - 1], amp, 46, ph + 0.9 * (bi - 1), 0, true));
      else lp.setAttribute("d", "");
    }
    if (this.waves.line) this.waves.line.setAttribute("d", wavePath(w.x0, w.x1, tops[n - 1], amp, 46, ph + (L ? 0.9 * (n - 1) : 0), 0, true));
    SLOPE = 0;
    var span = w.bottom - wy - 18;
    for (var i = 0; i < this.bubbles.length; i++) {
      var b = w.bubbles[i];
      var rise = this.still ? b[1] : ((b[1] + t / (4000 + i * 700)) % 1);
      var yy = w.bottom - 6 - rise * (span + 6);
      var surf = wy + sl * (b[0] - 100);
      var visible = lv > 0.05 && yy > surf + 8 && yy < w.bottom - 4;
      var bub = this.bubbles[i];
      bub.setAttribute("cy", visible ? f1(yy) : -50);
      bub.setAttribute("cx", f1(b[0] + (this.still ? 0 : Math.sin(t / 700 + i) * 2.5)));
    }
    if (this.lift) {
      var bob = this.still || calm ? 0 : Math.sin(2 * Math.PI * 0.25 * t / 1000) * 6 * (0.4 + lv * 0.6);
      this.lift.setAttribute("transform", "translate(0 " + f1(-lv * 18 + bob) + ")");
      if (this.glow) this.glow.setAttribute("opacity", 0);
      if (this.lumiShadow) {
        this.lumiShadow.setAttribute("rx", Math.round(52 - lv * 14));
        this.lumiShadow.style.opacity = "calc(var(--m-shadow) * " + f1(1 - lv * 0.43) + ")";
      }
    }
    if (this.still) { if (this.pose) this.pose.removeAttribute("transform"); return; }
    // ---- pose: respirar, flotar, saltos, cosquillas, abrazo
    var ts = t / 1000, sx = 1, sy = 1, dy = 0, rot = 0;
    var bf = this.sleep ? 0.25 : 0.45, ba = this.sleep ? 0.028 : 0.018;
    var br = Math.sin(2 * Math.PI * bf * ts);
    if (!calm) { sy += ba * br; sx -= ba * 0.5 * br; }
    if (!calm && !this.lift && !this.sleep) dy += -1.5 - 1.5 * Math.sin(2 * Math.PI * 0.35 * ts);
    // Plip: saltitos de vez en cuando
    if (this.key === "plip" && !calm && !this.sleep && t > this.nextHop) { this.hop(9, 380); this.nextHop = t + rnd(5000, 9000); }
    var air = 0;
    for (var hi = this.hops.length - 1; hi >= 0; hi--) {
      var hp = this.hops[hi], u = (t - hp.t0) / hp.dur;
      if (u < 0) continue;
      if (u <= 1) { var y2 = 4 * u * (1 - u); dy -= hp.h * y2; air = Math.max(air, hp.h * y2); sy *= 1 + 0.05 * Math.sin(Math.PI * u); sx *= 1 - 0.03 * Math.sin(Math.PI * u); }
      else if (u <= 1 + 220 / hp.dur) { var v = (u - 1) * hp.dur / 220, k2 = Math.sin(Math.PI * v) * 0.08; sy *= 1 - k2; sx *= 1 + k2 * 0.7; }
      else this.hops.splice(hi, 1);
    }
    var sq = (t - this.squashT) / 120;
    if (sq >= 0 && sq < 1) { var ks = Math.sin(Math.PI * sq); sx *= 1 + 0.06 * ks; sy *= 1 - 0.06 * ks; }
    var wt = (t - this.wiggleT) / 1000;
    if (!calm && wt >= 0 && wt < 1.6) rot += this.wiggleA * Math.sin(2 * Math.PI * 5 * wt) * Math.exp(-2.2 * wt) * (this.wiggleA < 8 ? 0.6 : 1);
    // abrazo con resorte al soltar
    var kspr = 180, damp = 2 * 0.6 * Math.sqrt(kspr);
    this.hugV += (kspr * (this.hugTarget - this.hug) - damp * this.hugV) * dt;
    this.hug += this.hugV * dt;
    if (!calm) { sx *= 1 + 0.08 * this.hug; sy *= 1 - 0.08 * this.hug; }
    this.pose.setAttribute("transform", "translate(" + FEET[0] + " " + f1(FEET[1] + dy) + ") rotate(" + f1(rot) + ") scale(" + sx.toFixed(4) + " " + sy.toFixed(4) + ") translate(" + (-FEET[0]) + " " + (-FEET[1]) + ")");
    if (this.shadowEl) {
      var sk = Math.max(0.55, 1 - air / 60);
      this.shadowEl.setAttribute("transform", "translate(100 240) scale(" + sk.toFixed(3) + ") translate(-100 -240)");
    }
    // ---- ojos: parpadear y mirar alrededor (o hacia el lado bajo al inclinar)
    if (this.look) {
      var ey = EYE_Y[this.key], er = EYE_R[this.key], kb = 1;
      if (!this.face) {
        if (t > this.nextBlink) { this.blinkT = t; this.nextBlink = t + rnd(2500, 5000); }
        var bu = (t - this.blinkT) / 160;
        if (bu >= 0 && bu < 1) kb = Math.max(0.1, Math.abs(Math.cos(Math.PI * bu)));
      }
      var lx = 0;
      if (!this.face && !calm) {
        if (Math.abs(tiltDeg) > 2) lx = 0.45 * er * Math.max(-1, Math.min(1, tiltDeg / 12));
        else {
          if (t > this.nextLook) { this.lookT = t; this.lookDir = -this.lookDir; this.nextLook = t + rnd(6000, 10000); }
          var lu = t - this.lookT;
          if (lu >= 0 && lu < 1000) {
            var e = lu < 300 ? easeOut3(lu / 300) : lu < 700 ? 1 : 1 - easeOut3((lu - 700) / 300);
            lx = 0.45 * er * e * this.lookDir;
          }
        }
      }
      this.look.setAttribute("transform", "translate(" + f1(lx) + " " + f1(ey * (1 - kb)) + ") scale(1 " + kb.toFixed(3) + ")");
    }
    if (this.face && this.faceUntil && t > this.faceUntil) { this.faceUntil = 0; this.face = this.sleep ? "sleep" : null; this.render(); }
  };
  Mascot.prototype.destroy = function () {
    var i = live.indexOf(this);
    if (i >= 0) live.splice(i, 1);
  };

  function loop(t) {
    for (var i = live.length - 1; i >= 0; i--) {
      var m = live[i];
      if (!document.body.contains(m.el)) { clearInterval(m._hearts); live.splice(i, 1); continue; }
      if (Math.abs(m.shown - m.level) > 0.0005) {
        m.shown += (m.level - m.shown) * 0.06;
        if (Math.abs(m.shown - m.level) < 0.002) m.shown = m.level;
        if (mood(m.shown) !== m.mood) { m.render(); continue; }
      }
      if (m.splash) { m.splash *= 0.967; if (m.splash < 0.02) m.splash = 0; }
      if (!m.still || m.splash) m.draw(t);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  window.AryMascots = { DEFS: DEFS, ORDER: ["plip", "aju", "lumi"], Mascot: Mascot, mood: mood, accIcon: accIcon, CFG: CFG, ACC_ORDER: ["lentes", "gorro", "bufanda", "corona", "flotador", "audifonos", "sombrero", "mono"] };
})();
