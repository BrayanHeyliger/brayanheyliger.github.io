(function(){
"use strict";
var D=document,H=D.documentElement,EN=H.lang==="en";
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function $(s,r){return (r||D).querySelector(s)}function $$(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s))}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
var M=window.AryMascots;if(M&&reduce)M.CFG.calm=true;

/* ---------- arranque: el vaso se llena ---------- */
(function(){
  var pg=$("#boot .pg"),lb=$("#boot .lb b"),t0=performance.now(),dur=reduce?200:1500,L=409;
  function step(t){var u=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-u,3);
    if(pg)pg.style.strokeDashoffset=String(L*(1-e));if(lb)lb.textContent=Math.round(e*100)+"%";
    if(u<1)requestAnimationFrame(step);else setTimeout(function(){H.classList.add("ready")},220)}
  requestAnimationFrame(step);
  setTimeout(function(){H.classList.add("ready")},3000);
})();

/* ---------- barra de progreso al bajar ---------- */
var bar=$("#bar");
function onScroll(){var h=D.documentElement.scrollHeight-innerHeight;if(bar)bar.style.transform="scaleX("+(h>0?scrollY/h:0)+")"}
addEventListener("scroll",onScroll,{passive:true});onScroll();

/* ---------- burbujas que suben en el héroe ---------- */
var hero=$(".hero");
if(hero&&!reduce){for(var i=0;i<16;i++){var p=D.createElement("i");p.className="pt";var s=6+Math.random()*14;
  p.style.cssText="left:"+(Math.random()*100)+"%;width:"+s+"px;height:"+s+"px;--sx:"+(Math.random()*60-30)+"px;animation-duration:"+(9+Math.random()*9)+"s;animation-delay:"+(-Math.random()*16)+"s";
  hero.insertBefore(p,hero.firstChild)}}

/* ---------- aparecer al bajar ---------- */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.15,rootMargin:"0px 0px -40px 0px"});
$$(".rv,.viz").forEach(function(el){io.observe(el)});

/* ---------- números que cuentan ---------- */
function countUp(el,to,ms,fmt){var t0=performance.now();function f(t){var u=Math.min(1,(t-t0)/ms),v=Math.round(to*(1-Math.pow(1-u,3)));el.textContent=fmt?fmt(v):v;if(u<1)requestAnimationFrame(f)}requestAnimationFrame(f)}
var nf={format:function(v){return String(v).replace(/\B(?=(\d{3})+(?!\d))/g,EN?",":".")}};
var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target;cio.unobserve(el);
  if(el.dataset.to!=null)countUp(el,+el.dataset.to,1200);
  else if(el.dataset.goal){var go=function(){countUp(el,+el.dataset.goal,1500,function(v){return nf.format(v)})};go();if(!reduce)setInterval(go,5000)}
})},{threshold:.5});
$$("[data-to],[data-goal]").forEach(function(el){cio.observe(el)});

/* ---------- texto que se escribe ---------- */
var ty=$(".typed i");
if(ty&&!reduce){(async function(){var w=["Plip","Aju","Lumi"],k=0;await sleep(2600);
  while(true){var s=w[k++%w.length];for(var n=ty.textContent.length;n>0;n--){ty.textContent=ty.textContent.slice(0,-1);await sleep(55)}
    for(var j=1;j<=s.length;j++){ty.textContent=s.slice(0,j);await sleep(95)}await sleep(2400)}})()}

/* ---------- teléfono del héroe: cae una gota y cambia de compañero ---------- */
var vp=$("#vphone");
if(vp){
  var imgs=$$(".s img",vp),drop=$(".drop",vp),plus=$(".plus",vp),stat=$(".stat span",vp),k=0;
  function label(n){return EN?n+"'s lagoon is filling up":"La laguna de "+n+" se llena"}
  (async function(){
    await new Promise(function(r){var t=setInterval(function(){if(H.classList.contains("ready")){clearInterval(t);r()}},60)});
    if(reduce)return;await sleep(1400);
    while(true){
      drop.classList.remove("go");void drop.offsetWidth;drop.classList.add("go");
      await sleep(900);plus.classList.remove("go");void plus.offsetWidth;plus.classList.add("go");
      await sleep(2600);
      imgs[k].classList.remove("on");k=(k+1)%imgs.length;imgs[k].classList.add("on");stat.textContent=label(imgs[k].dataset.n);
      await sleep(1600);
    }
  })();
}

/* ---------- inclinación suave de los teléfonos con el mouse ---------- */
if(!reduce&&matchMedia("(hover:hover)").matches){$$("[data-par]").forEach(function(ph){var box=ph.closest(".ph");
  box.addEventListener("mousemove",function(e){var r=box.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    ph.style.transform="perspective(900px) rotateY("+(x*10)+"deg) rotateX("+(-y*8)+"deg)"+(ph.previousElementSibling&&ph.previousElementSibling.classList.contains("phone")?" rotate(4deg)":"")});
  box.addEventListener("mouseleave",function(){ph.style.transform=""})})}

/* ---------- pruébalo ---------- */
var pn=$("#panel");
if(pn&&M){
  var stg=$(".stagem",pn),vEl=$(".amt .v",pn),bi=$(".bar2 i",pn),bub=$(".bub",pn),conf=$(".conf",pn),GOAL=2000,ml=0,key="plip",touched=false,done=false;
  var mz=new M.Mascot(stg,key,0);
  var T=EN?{hi:"Hi! Can I have some water?",yum:["Yum, thank you!","So refreshing!","Keep it coming!","Almost there!"],full:"Goal reached! You did it!",love:"I love you so much",empty:"I'm empty again. Water, please?"}
          :{hi:"¡Hola! ¿Me das agua?",yum:["¡Mmm, gracias!","¡Qué fresquita!","¡Sigue así!","¡Ya casi llegamos!"],full:"¡Meta cumplida! ¡Lo lograste!",love:"Te quiero mucho",empty:"Me quedé vacío. ¿Me das agua?"};
  function say(t){bub.style.opacity=0;setTimeout(function(){bub.textContent=t;bub.style.opacity=1},150)}
  function show(){vEl.textContent=nf.format(ml);bi.style.width=Math.min(100,ml/GOAL*100)+"%";mz.setLevel(ml/GOAL)}
  function confetti(){if(reduce)return;var c=["#1683F0","#38BDF8","#FFB347","#34C77B","#FF7FB8","#A78BFA"];
    for(var i=0;i<46;i++){var e=D.createElement("i");e.style.cssText="left:"+(Math.random()*100)+"%;background:"+c[i%c.length]+";--cx:"+(Math.random()*120-60)+"px;--cr:"+(Math.random()*720-360)+"deg;animation-delay:"+(Math.random()*.4)+"s;animation-duration:"+(1.4+Math.random()*.9)+"s";
      conf.appendChild(e);setTimeout(function(x){return function(){x.remove()}}(e),2600)}}
  function add(n){
    if(n===0){ml=0;done=false;show();say(T.empty);return}
    ml=Math.min(GOAL,ml+n);show();mz.drink();
    if(ml>=GOAL&&!done){done=true;setTimeout(function(){mz.goal();confetti();say(T.full)},300)}
    else if(!done)say(T.yum[Math.min(3,Math.floor(ml/GOAL*4))]);
  }
  $$(".acts button",pn).forEach(function(b){b.addEventListener("click",function(){touched=true;add(+b.dataset.ml)})});
  $$(".pk button",pn).forEach(function(b){b.addEventListener("click",function(){touched=true;$$(".pk button",pn).forEach(function(x){x.classList.toggle("on",x===b)});mz.setKey(b.dataset.k);mz.setLevel(ml/GOAL,true)})});
  var hugT;
  stg.addEventListener("pointerdown",function(e){touched=true;e.preventDefault();hugT=setTimeout(function(){mz.hugStart();say(T.love);stg._hug=1},380)});
  function up(){clearTimeout(hugT);if(stg._hug){stg._hug=0;mz.hugEnd()}else mz.tickle()}
  stg.addEventListener("pointerup",up);stg.addEventListener("pointerleave",function(){clearTimeout(hugT);if(stg._hug){stg._hug=0;mz.hugEnd()}});
  stg.addEventListener("contextmenu",function(e){e.preventDefault()});
  show();
  /* demostración mientras nadie lo toca */
  var vis=false;new IntersectionObserver(function(es){vis=es[0].isIntersecting},{threshold:.3}).observe(pn);
  (async function(){if(reduce)return;await sleep(1500);
    while(!touched){if(!vis){await sleep(400);continue}
      if(ml>=GOAL){await sleep(2600);if(touched)break;add(0);await sleep(1600);continue}
      add(ml<1000?250:500);await sleep(1700)}})();
}

/* ---------- mascotas del cierre ---------- */
if(M)$$(".final .trio [data-m]").forEach(function(el,i){var m=new M.Mascot(el,el.dataset.m,+el.dataset.l);
  if(!reduce)setInterval(function(){m.hop(18,450)},3200+i*700)});

/* ---------- niveles de la isla (v2) ---------- */
(function(){var w=document.querySelector(".lv");if(!w)return;
  var bs=[].slice.call(w.querySelectorAll(".lvb")),im=[].slice.call(w.querySelectorAll(".lvp img")),ds=[].slice.call(w.querySelectorAll(".lvd p")),cur=0,auto=true,vis=false,tm;
  function go(i,run){cur=i;bs.forEach(function(b,k){b.classList.toggle("on",k==i);b.classList.remove("run")});
    im.forEach(function(x,k){x.classList.toggle("on",k==i)});ds.forEach(function(x,k){x.classList.toggle("on",k==i)});
    if(run){void bs[i].offsetWidth;bs[i].classList.add("run")}}
  function tick(){clearTimeout(tm);if(!auto)return;if(vis){go((cur+1)%bs.length,true)}tm=setTimeout(tick,3600)}
  bs.forEach(function(b,k){b.addEventListener("click",function(){auto=false;clearTimeout(tm);go(k,false)})});
  var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!vis&&auto&&!rm){vis=true;go(cur,true);clearTimeout(tm);tm=setTimeout(tick,3600)}vis=v},{threshold:.35}).observe(w);
})();
})();
