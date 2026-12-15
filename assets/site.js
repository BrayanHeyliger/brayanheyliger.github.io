(function(){
  // Modo oscuro / claro
  var root = document.documentElement, tb = document.querySelector('.theme');
  function setLabel(){ if (tb) tb.setAttribute('aria-label', root.dataset.theme === 'dark' ? tb.dataset.light : tb.dataset.dark); }
  function apply(th){ root.dataset.theme = th; var m=document.querySelector('meta[name=theme-color]'); if (m) m.content = th === 'dark' ? '#0A0C11' : '#F5F6FB'; setLabel(); }
  apply(root.dataset.theme || 'dark');
  if (tb) tb.addEventListener('click', function(){
    var th = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(th); try { localStorage.setItem('hm-theme', th); } catch(e){}
  });
  var hello = (window.HM && window.HM.hello) || '{n} · {a}';
  // Aparecer al hacer scroll
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {rootMargin: '0px 0px -8% 0px'});
    els.forEach(function(el){ io.observe(el); });
  } else { els.forEach(function(el){ el.classList.add('in'); }); }

  // Personajes: saltan y saludan al tocarlos
  var say = document.querySelector('.say'), t;
  document.querySelectorAll('.m').forEach(function(m){
    m.addEventListener('click', function(){
      m.classList.remove('jump'); void m.offsetWidth; m.classList.add('jump');
      if (navigator.vibrate) { try { navigator.vibrate(10); } catch(e){} }
      say.textContent = hello.replace('{n}', m.dataset.name).replace('{a}', m.dataset.app);
      say.classList.add('on'); clearTimeout(t);
      t = setTimeout(function(){ say.classList.remove('on'); }, 1800);
    });
    m.addEventListener('animationend', function(e){ if (e.animationName === 'jump') m.classList.remove('jump'); });
  });

  // Cartas: se inclinan y brillan con el puntero
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var still = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!fine || still) return;
  document.querySelectorAll('.card').forEach(function(c){
    c.addEventListener('pointermove', function(e){
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.classList.add('live');
      c.style.setProperty('--ry', ((x - .5) * 14).toFixed(2) + 'deg');
      c.style.setProperty('--rx', ((.5 - y) * 12).toFixed(2) + 'deg');
      c.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    });
    c.addEventListener('pointerleave', function(){
      c.classList.remove('live');
      c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg');
    });
  });
})();
