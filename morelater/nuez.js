/* Nuez con vida: el mismo movimiento que la app (Shared/NuezView.swift, NuezMotion).
   Si cambias algo aquí, cámbialo también allí y en Herramientas/dibujos/nuez_video.py.
   Uso: <div class="nz" data-mood="wave|happy|cheer|sleepy"><img src="img/nuez-saluda.png" alt=""></div>
   Sin JavaScript o con «reducir movimiento» se queda el dibujo quieto. */
(function () {
  "use strict";
  if (!window.requestAnimationFrame) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var base = (document.currentScript && document.currentScript.getAttribute("data-img")) || "img/nuez/";

  function rnd(i, salt) { var x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); }
  function clamp(x) { return Math.min(Math.max(x, 0), 1); }
  function smooth(x) { var c = clamp(x); return c * c * (3 - 2 * c); }
  function easeOut(x) { var c = clamp(x); return 1 - Math.pow(1 - c, 3); }
  function win(t, period) { var k = Math.floor(t / period); return [k, t - k * period]; }
  var TAU = Math.PI * 2;

  function newPose() {
    return { tailFrame: 0, tailAngle: 0, headAngle: 0, look: 0, blink: false, chew: false, headDY: 0,
             armsDY: 0, armsAngle: 0, waveAngle: 0, hop: 0, squash: 1, breathe: 1, lean: 0 };
  }
  function tail(t, period, chance, p) {
    p.tailAngle = 3 * Math.sin(t * TAU / 3.1);
    var w = win(t, period), k = w[0], lt = w[1];
    if (rnd(k, 3) >= chance) return;
    var start = rnd(k, 4) * (period - 0.8), flicks = rnd(k, 5) < 0.5 ? 2 : 3, each = 0.2, x = lt - start;
    if (x < 0 || x >= flicks * each) return;
    var q = x / each - Math.floor(x / each);
    p.tailFrame = Math.min(5, Math.floor(q * 6));
    p.tailAngle += 14 * Math.sin(q * Math.PI);
  }
  function head(t, p) {
    var w = win(t, 1.7), k = w[0], lt = w[1];
    function target(i) { var r = rnd(i, 7), look = r < 0.3 ? -1 : (r < 0.62 ? 0 : 1); return [look, look * 6 + (rnd(i, 8) - 0.5) * 18]; }
    var t0 = target(k - 1), t1 = target(k), q = easeOut(lt / 0.09);
    p.headAngle = t0[1] + (t1[1] - t0[1]) * q;
    p.look = q > 0.5 ? t1[0] : t0[0];
    if (lt > 0.09 && lt < 0.25) p.headAngle += Math.sin((lt - 0.09) / 0.16 * Math.PI) * (t1[1] > t0[1] ? 1.5 : -1.5);
  }
  function blink(t, p) {
    var w = win(t, 3.7), k = w[0], lt = w[1], at = 0.4 + rnd(k, 11) * 2.8, twice = rnd(k, 12) < 0.3;
    if ((lt > at && lt < at + 0.12) || (twice && lt > at + 0.22 && lt < at + 0.34)) p.blink = true;
  }
  function alert(t, p) {
    var w = win(t, 7.1), k = w[0], lt = w[1];
    if (rnd(k, 51) >= 0.55) return;
    var a = 3.4, b = 4.5;
    if (lt <= a || lt >= b + 0.15) return;
    var up = smooth((lt - a) / 0.12) * (1 - smooth((lt - b) / 0.15));
    p.squash = 1 + 0.06 * up;
    p.hop = Math.max(p.hop, 3 * up);
  }
  function hop(x, height, p) {
    if (x < 0 || x >= 0.55) return;
    if (x < 0.1) { p.squash = 1 - 0.1 * smooth(x / 0.1); }
    else if (x < 0.4) { var q = (x - 0.1) / 0.3; p.hop = height * Math.sin(q * Math.PI); p.squash = 1 + 0.08 * Math.sin(q * Math.PI) * (q < 0.5 ? 1 : 0.4); }
    else { p.squash = 1 - 0.09 * Math.sin((x - 0.4) / 0.15 * Math.PI); }
  }
  function pose(mood, t) {
    var p = newPose(), w, lt;
    p.breathe = 1 + 0.012 * Math.sin(t * TAU / 2.4);
    if (mood === "sleepy") {
      p.blink = true;
      p.breathe = 1 + 0.03 * Math.sin(t * TAU / 3.6);
      p.headAngle = -4 + 3 * Math.sin(t * TAU / 3.6 - 0.6);
      p.tailAngle = 2.5 * Math.sin(t * TAU / 5);
    } else if (mood === "happy") {
      tail(t, 2.9, 0.65, p); blink(t, p);
      w = win(t, 5.2); lt = w[1];
      var s0 = 0.8, s1 = 3.0;
      if (rnd(w[0], 21) < 0.75 && lt > s0 - 0.2 && lt < s1 + 0.25) {
        var lift = smooth((lt - (s0 - 0.2)) / 0.2) * (1 - smooth((lt - s1) / 0.25));
        p.armsDY = -13 * lift; p.headAngle = -5 * lift;
        if (lt > s0 && lt < s1) {
          var chew = Math.sin((lt - s0) * TAU * 7);
          p.chew = chew > 0; p.headDY = chew > 0 ? 1.2 : 0;
          p.armsAngle = 6 * Math.sin((lt - s0) * TAU * 1.6);
        }
      } else {
        head(t, p);
        var h = win(t, 4.6);
        if (rnd(h[0], 31) < 0.7) hop(h[1] - 0.6 - rnd(h[0], 32) * 0.8, 14, p);
        alert(t, p);
      }
    } else if (mood === "wave") {
      tail(t, 2.6, 0.7, p); blink(t, p);
      lt = win(t, 3.4)[1];
      if (lt < 1.7) {
        var amp = smooth(lt / 0.2) * (1 - smooth((lt - 1.45) / 0.25));
        p.waveAngle = 24 * Math.sin(lt * TAU * 3.2) * amp;
        p.headAngle = -6 * amp; p.lean = -2 * amp; p.look = -1;
      } else { head(t, p); alert(t, p); }
    } else { // cheer
      tail(t, 1.9, 0.8, p); blink(t, p); head(t, p);
      w = win(t, 1.5);
      if (rnd(w[0], 41) < 0.85) hop(w[1] - 0.2, 20, p);
      p.armsAngle = 7 * Math.sin(t * TAU * 3.6);
    }
    return p;
  }

  // Puntos de giro en el lienzo de 260 x 262 (pies en 102, 242)
  function org(x, y) { return (x / 260 * 100).toFixed(2) + "% " + (y / 262 * 100).toFixed(2) + "%"; }
  var FEET = org(102, 242), TAIL = org(116, 220), NECK = org(102, 170), SHOULDER = org(68, 182), CHEST = org(102, 192);
  function pct(v) { return (v / 262 * 100).toFixed(3) + "%"; }
  var ARMS = { happy: ["brazos-bellota"], cheer: ["brazos-arriba"], wave: ["brazo-quieto", "brazo-saluda"], sleepy: ["brazos-abajo"] };
  var HEADS = ["izq", "centro", "der", "izq-parpadea", "centro-parpadea", "der-parpadea", "come"];

  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function img(name, parent, origin) {
    var i = el("img", "nz-p", parent); i.src = base + "nuezc-" + name + ".png"; i.alt = ""; i.decoding = "async";
    if (origin) i.style.transformOrigin = origin;
    return i;
  }

  function build(host) {
    var mood = host.getAttribute("data-mood") || "happy";
    if (!ARMS[mood]) mood = "happy";
    var rig = el("div", "nz-rig");
    rig.style.transformOrigin = FEET;
    var tails = [];
    for (var f = 0; f < 6; f++) tails.push(img("cola-" + f, rig, TAIL));
    var body = el("div", "nz-body", rig); body.style.transformOrigin = FEET;
    img("cuerpo", body).classList.add("nz-on-always");
    var heads = {};
    HEADS.forEach(function (n) { heads[n] = img("cabeza-" + n, body, NECK); });
    var arms = ARMS[mood].map(function (n) {
      var a = img(n, body, mood === "wave" ? SHOULDER : CHEST); a.classList.add("nz-on-always"); return a;
    });
    host.appendChild(rig);
    var seed = Math.random() * 500, shownTail = -1, shownHead = "";
    return {
      host: host,
      draw: function (now) {
        var p = pose(mood, now / 1000 + seed);
        if (p.tailFrame !== shownTail) {
          if (shownTail >= 0) tails[shownTail].style.visibility = "hidden";
          tails[p.tailFrame].style.visibility = "visible"; shownTail = p.tailFrame;
        }
        tails[p.tailFrame].style.transform = "rotate(" + p.tailAngle.toFixed(2) + "deg)";
        var hn = p.chew ? "come" : (p.look < 0 ? "izq" : (p.look > 0 ? "der" : "centro")) + (p.blink ? "-parpadea" : "");
        if (hn !== shownHead) {
          if (shownHead) heads[shownHead].style.visibility = "hidden";
          heads[hn].style.visibility = "visible"; shownHead = hn;
        }
        heads[hn].style.transform = "rotate(" + p.headAngle.toFixed(2) + "deg) translateY(" + pct(p.headDY) + ")";
        if (mood === "happy") arms[0].style.transform = "translateY(" + pct(p.armsDY) + ") rotate(" + p.armsAngle.toFixed(2) + "deg)";
        else if (mood === "cheer") arms[0].style.transform = "rotate(" + p.armsAngle.toFixed(2) + "deg)";
        else if (mood === "wave") arms[1].style.transform = "rotate(" + p.waveAngle.toFixed(2) + "deg)";
        body.style.transform = "scale(1," + p.breathe.toFixed(4) + ")";
        rig.style.transform = "translateY(" + pct(-p.hop) + ") scale(" + (1 / Math.sqrt(p.squash)).toFixed(4) + "," + p.squash.toFixed(4) + ") rotate(" + p.lean.toFixed(2) + "deg)";
      }
    };
  }

  var css = ".nz{position:relative;aspect-ratio:200/228}" +
    ".nz>img:first-child{display:block;width:100%;height:auto}" +
    ".nz.nz-on>img:first-child{visibility:hidden}" +
    ".nz .nz-rig{position:absolute;left:-15%;top:-10.526%;width:130%;height:114.912%;pointer-events:none}" +
    ".nz .nz-body{position:absolute;inset:0}" +
    ".nz img.nz-p{position:absolute;left:0;top:0;width:100%;height:100%;max-width:none;visibility:hidden;animation:none}" +
    ".nz img.nz-p.nz-on-always{visibility:visible}";

  var items = [], running = false, visible = new Set();
  function loop(now) {
    if (!running) return;
    items.forEach(function (it) { if (visible.has(it.host)) it.draw(now); });
    requestAnimationFrame(loop);
  }
  function start() { if (!running && items.length) { running = true; requestAnimationFrame(loop); } }
  function stop() { running = false; }

  function init() {
    if (reduce && reduce.matches) return;
    var hosts = document.querySelectorAll(".nz[data-mood]");
    if (!hosts.length) return;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
    }) : null;
    Array.prototype.forEach.call(hosts, function (h) {
      var it = build(h);
      it.draw(performance.now());
      h.classList.add("nz-on");
      items.push(it);
      if (io) io.observe(h); else visible.add(h);
    });
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
    start();
  }
  if (reduce && reduce.addEventListener) reduce.addEventListener("change", function () { if (reduce.matches) stop(); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
