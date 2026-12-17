(function(){
  // Modo oscuro / claro
  var root = document.documentElement, tb = document.querySelector('.theme');
  function setLabel(){ if (tb) tb.setAttribute('aria-label', root.dataset.theme === 'dark' ? tb.dataset.light : tb.dataset.dark); }
  function apply(th){ root.dataset.theme = th; var m=document.querySelector('meta[name=theme-color]'); if (m) m.content = th === 'dark' ? '#100E16' : '#FBF7F1'; setLabel(); }
  apply(root.dataset.theme || 'light');
  if (tb) tb.addEventListener('click', function(){
    var th = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(th); try { localStorage.setItem('hm-theme', th); } catch(e){}
  });
  // Aparecer al hacer scroll
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {rootMargin: '0px 0px -6% 0px'});
    els.forEach(function(el){ io.observe(el); });
  } else { els.forEach(function(el){ el.classList.add('in'); }); }
  // Personajes: saltan y saludan al tocarlos
  var hello = (window.HM && window.HM.hello) || '{n} · {a}';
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
})();
