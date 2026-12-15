(function(){
'use strict';
var D=document,H=D.documentElement;
var $=function(s,r){return (r||D).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s))};
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var sleep=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
H.classList.add('js');
(function(){var b=$('.mode');if(!b)return;
 b.addEventListener('click',function(){var d=H.dataset.theme==='dark'?'light':'dark';H.dataset.theme=d;try{localStorage.setItem('av',d)}catch(e){}
  var m=$('meta[name=theme-color]');if(m)m.content=d==='dark'?'#0b0c16':'#f5f5f7'});
})();

/* ---------- arranque: anillo que carga ---------- */
(function boot(){
  var b=$('#boot');
  if(!b){H.classList.add('ready');return}
  var pg=$('.pg',b),lb=$('.lb b',b),t0=performance.now(),dur=reduce?200:1250;
  function f(t){
    var k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);
    if(pg)pg.style.strokeDashoffset=377*(1-e);
    if(lb)lb.textContent=Math.round(e*100)+'%';
    if(k<1)requestAnimationFrame(f);else setTimeout(function(){H.classList.add('ready');setTimeout(function(){b.remove()},700)},150);
  }
  requestAnimationFrame(f);
})();

/* ---------- barra de progreso ---------- */
var bar=$('#bar');
function onScroll(){
  var m=H.scrollHeight-innerHeight;
  if(bar)bar.style.transform='scaleX('+(m>0?scrollY/m:0)+')';
  $$('.phone[data-par]').forEach(function(p){
    var r=p.getBoundingClientRect(),c=(r.top+r.height/2-innerHeight/2)/innerHeight;
    p.style.setProperty('--py',(-c*26).toFixed(1)+'px');
    p.style.setProperty('--rt',(c*2.2).toFixed(2)+'deg');
  });
}
if(!reduce){addEventListener('scroll',onScroll,{passive:true})}
onScroll();

/* ---------- aparecer al bajar ---------- */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.18,rootMargin:'0px 0px -6% 0px'});
$$('.rv,.viz').forEach(function(el){io.observe(el)});

/* ---------- partículas ---------- */
var hero=$('.hero');
if(hero&&!reduce){
  for(var i=0;i<16;i++){
    var s=D.createElement('span');s.className='pt';
    s.style.left=(Math.random()*100)+'%';
    var z=4+Math.random()*9;s.style.width=s.style.height=z+'px';
    s.style.animationDuration=(9+Math.random()*10)+'s';
    s.style.animationDelay=(-Math.random()*14)+'s';
    hero.appendChild(s);
  }
}

/* ---------- texto que se escribe ---------- */
var EN=document.documentElement.lang==='en';
var ty=$('.typed i');
if(ty){
  var words=EN?['your photos','your videos','your notes','your passwords','your documents']:['tus fotos','tus videos','tus notas','tus contraseñas','tus documentos'],wi=0;
  (async function(){
    if(reduce){ty.textContent=words[0];return}
    while(true){
      var w=words[wi%words.length];
      for(var k=1;k<=w.length;k++){ty.textContent=w.slice(0,k);await sleep(70)}
      await sleep(1500);
      for(k=w.length;k>=0;k--){ty.textContent=w.slice(0,k);await sleep(35)}
      await sleep(260);wi++;
    }
  })();
}

/* ---------- patrón ---------- */
var C=[50,150,250],NS='http://www.w3.org/2000/svg';
function Pad(root){
  var svg=D.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 300 300');
  var pl=D.createElementNS(NS,'polyline'),lv=D.createElementNS(NS,'line');
  lv.setAttribute('opacity','0');svg.appendChild(pl);svg.appendChild(lv);root.appendChild(svg);
  var dots=[];
  for(var i=0;i<9;i++){var d=D.createElement('i');d.className='dot';d.style.left=(C[i%3]/3)+'%';d.style.top=(C[(i/3)|0]/3)+'%';root.appendChild(d);dots.push(d)}
  var seq=[],drawing=false,token=0,self={};
  function P(i){return {x:C[i%3],y:C[(i/3)|0]}}
  function render(){
    pl.setAttribute('points',seq.map(function(i){var p=P(i);return p.x+','+p.y}).join(' '));
    dots.forEach(function(d,i){d.classList.toggle('on',seq.indexOf(i)>-1)});
  }
  function add(i){
    if(seq.indexOf(i)>-1)return;
    if(seq.length){
      var a=seq[seq.length-1],ax=a%3,ay=(a/3)|0,bx=i%3,by=(i/3)|0;
      if(Math.abs(ax-bx)%2===0&&Math.abs(ay-by)%2===0){var m=((ay+by)/2)*3+(ax+bx)/2;if(seq.indexOf(m)<0)seq.push(m)}
    }
    seq.push(i);render();
  }
  self.reset=function(){token++;seq=[];render();lv.setAttribute('opacity','0');root.classList.remove('bad')};
  self.play=async function(path,step){
    var my=++token;seq=[];render();
    for(var k=0;k<path.length;k++){if(my!==token)return false;add(path[k]);await sleep(step||230)}
    return my===token;
  };
  self.seq=function(){return seq.slice()};
  /* interacción */
  function xy(e){var r=root.getBoundingClientRect();return {x:(e.clientX-r.left)*300/r.width,y:(e.clientY-r.top)*300/r.height}}
  function hit(p){for(var i=0;i<9;i++){var q=P(i);if(Math.hypot(q.x-p.x,q.y-p.y)<42)return i}return -1}
  self.interactive=function(cb){
    root.addEventListener('pointerdown',function(e){
      e.preventDefault();token++;seq=[];render();root.classList.remove('bad');drawing=true;
      try{root.setPointerCapture(e.pointerId)}catch(_){}
      var h=hit(xy(e));if(h>-1)add(h);
    });
    root.addEventListener('pointermove',function(e){
      if(!drawing)return;var p=xy(e),h=hit(p);if(h>-1)add(h);
      if(seq.length){var l=P(seq[seq.length-1]);lv.setAttribute('x1',l.x);lv.setAttribute('y1',l.y);lv.setAttribute('x2',p.x);lv.setAttribute('y2',p.y);lv.setAttribute('opacity','1')}
    });
    function end(){
      if(!drawing)return;drawing=false;lv.setAttribute('opacity','0');
      if(seq.length)cb(seq.slice());
    }
    root.addEventListener('pointerup',end);root.addEventListener('pointercancel',end);
  };
  return self;
}
/* degradado compartido */
var defs=D.createElementNS(NS,'svg');defs.setAttribute('width','0');defs.setAttribute('height','0');defs.style.position='absolute';
defs.innerHTML='<defs><linearGradient id="pgrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="300" y2="300"><stop offset="0" stop-color="#b9a8ff"/><stop offset="1" stop-color="#7fb0ff"/></linearGradient></defs>';
D.body.appendChild(defs);

/* visibilidad para pausar animaciones largas */
function watch(el){
  var st={vis:false,w:[]};
  new IntersectionObserver(function(es){st.vis=es[0].isIntersecting;if(st.vis){st.w.splice(0).forEach(function(r){r()})}},{threshold:.2}).observe(el);
  st.when=function(){return st.vis?Promise.resolve():new Promise(function(r){st.w.push(r)})};
  return st;
}

/* ---------- teléfono del héroe: se dibuja y abre solo ---------- */
var vp=$('#vphone');
if(vp){
  var hp=Pad($('.pad',vp)),vs=watch(vp),stat=$('.stat',vp),paths=[[0,3,6,7,8,5,2,4],[6,3,0,1,2,5,8,4],[0,4,8,7,6,3]];
  (async function(){
    await new Promise(function(r){var t=setInterval(function(){if(H.classList.contains('ready')){clearInterval(t);r()}},60)});
    await sleep(900);var n=0;
    if(reduce){vp.classList.add('open');stat.textContent=EN?'● VAULT OPEN':'● BÓVEDA ABIERTA';return}
    while(true){
      await vs.when();
      hp.reset();vp.classList.remove('open');stat.textContent=EN?'● LOCKED · AES-256':'● BLOQUEADA · AES-256';
      var ok=await hp.play(paths[n++%paths.length],250);
      if(!ok)continue;
      await sleep(350);vp.classList.add('open');stat.textContent=EN?'● VAULT OPEN':'● BÓVEDA ABIERTA';
      await sleep(3600);
      vp.classList.remove('open');await sleep(900);
    }
  })();
}

/* ---------- pruébalo tú ---------- */
var pn=$('#panel');
if(pn){
  var ip=Pad($('.pad',pn)),msg=$('.msg',pn),relock;
  function say(t,c){msg.textContent=t;msg.className='msg '+(c||'')}
  ip.interactive(function(s){
    clearTimeout(relock);
    if(s.length>=4){
      say(EN?'● Pattern correct · vault open':'● Patrón correcto · bóveda abierta','ok');pn.classList.add('open');
      relock=setTimeout(function(){pn.classList.remove('open');ip.reset();say(EN?'Draw a pattern of 4 dots or more':'Dibuja un patrón de 4 puntos o más')},4800);
    }else{
      var p=$('.pad',pn);p.classList.add('bad');say(EN?'● Too short · connect at least 4 dots':'● Muy corto · une al menos 4 puntos','no');
      setTimeout(function(){ip.reset();say(EN?'Draw a pattern of 4 dots or more':'Dibuja un patrón de 4 puntos o más')},900);
    }
  });
  /* demostración mientras nadie la toca */
  var ps=watch(pn),touched=false;pn.addEventListener('pointerdown',function(){touched=true});
  (async function(){
    await sleep(1200);
    while(!touched){
      await ps.when();if(touched)break;
      var ok=await ip.play([2,4,6,7,8],260);
      if(touched||!ok)break;
      await sleep(900);if(touched)break;ip.reset();await sleep(1800);
    }
  })();
}
/* patrón decorativo del cierre */
var fp=$('#finalpad');
if(fp){var fpd=Pad(fp),fw=watch(fp);(async function(){while(true){await fw.when();await fpd.play([0,1,2,5,8,7,6,3,4],200);await sleep(1400);fpd.reset();await sleep(500)}})()}

/* ---------- cifrado en vivo ---------- */
var cg=$('#crypt');
if(cg){
  var rows=$$('.files li span',cg),hexs=rows.map(function(r){var n=r.dataset.n.length,s='';for(var i=0;i<n;i++)s+='0123456789abcdef'[Math.random()*16|0];return s});
  var lbl=$('.prog .row b',cg),mode=$('.prog .row span',cg),fill=$('.prog',cg),btns=$$('.sw button',cg),state='clear',run=0,cv=watch(cg),user=false;
  function show(i,enc,k){var n=rows[i].dataset.n,h=hexs[i],cut=Math.round(k*n.length),o='';
    for(var j=0;j<n.length;j++){o+=enc?(j<cut?h[j]:n[j]):(j<cut?n[j]:h[j])}rows[i].textContent=o}
  async function go(enc){
    var my=++run,t0=performance.now(),dur=reduce?10:1500;
    btns.forEach(function(b){b.classList.toggle('on',(b.dataset.m==='enc')===enc)});
    mode.textContent=EN?(enc?'Encrypting with AES-256…':'Decrypting with your pattern…'):(enc?'Cifrando con AES-256…':'Descifrando con tu patrón…');
    while(my===run){
      var k=Math.min(1,(performance.now()-t0)/dur);
      rows.forEach(function(_,i){show(i,enc,Math.max(0,Math.min(1,k*1.3-i*.1)))});
      fill.style.setProperty('--p',Math.round(k*100)+'%');lbl.textContent=Math.round(k*100)+'%';
      if(k>=1)break;await new Promise(function(r){requestAnimationFrame(r)});
    }
    if(my===run)mode.textContent=EN?(enc?'Unreadable without your pattern':'File opened'):(enc?'Ilegible sin tu patrón':'Archivo abierto');
  }
  btns.forEach(function(b){b.addEventListener('click',function(){user=true;go(b.dataset.m==='enc')})});
  rows.forEach(function(r,i){r.textContent=r.dataset.n});
  (async function(){
    var enc=true;
    while(true){
      await cv.when();if(user)break;
      await go(enc);await sleep(2600);enc=!enc;
    }
  })();
}

/* ---------- contadores ---------- */
var co=new IntersectionObserver(function(es){es.forEach(function(e){
  if(!e.isIntersecting)return;co.unobserve(e.target);
  var el=e.target,to=+el.dataset.to,t0=performance.now(),dur=reduce?10:1400;
  (function f(t){var k=Math.min(1,(t-t0)/dur),v=1-Math.pow(1-k,3);el.textContent=Math.round(to*v);if(k<1)requestAnimationFrame(f)})(t0);
})},{threshold:.6});
$$('[data-to]').forEach(function(el){co.observe(el)});
})();
