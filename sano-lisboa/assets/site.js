/* SANO · demo Developing in Lisbon */
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- idioma: PT (base) / EN escrito à mão ---------- */
  var EN = document.documentElement.lang === 'en';
  var nodes = document.querySelectorAll('[data-en]');
  nodes.forEach(function(el){ el.setAttribute('data-pt', el.innerHTML); });
  function applyLang(){
    nodes.forEach(function(el){ el.innerHTML = EN ? el.getAttribute('data-en') : el.getAttribute('data-pt'); });
    document.documentElement.lang = EN ? 'en' : 'pt';
    var b = $('lang'); if (b){
      b.children[0].classList.toggle('on', !EN); b.children[1].classList.toggle('on', EN);
      b.setAttribute('aria-label', EN ? 'Switch to Portuguese' : 'Mudar para inglês');
    }
    setDay(dayIdx, true);
  }
  $('lang').addEventListener('click', function(){
    EN = !EN; try { localStorage.setItem('sano-lang', EN ? 'en' : 'pt'); } catch(e){}
    applyLang();
  });

  /* ---------- a semana ---------- */
  var WEEK = [
    {pt:'Hazelnut SANO Jar', en:'Hazelnut SANO Jar', img:'jar-avela', alt:'SANO Jar de avelã'},
    {pt:'Green Machine', en:'Green Machine', img:'green-machine', alt:'Smoothie Green Machine'},
    {pt:'Strawberry SANO Jar', en:'Strawberry SANO Jar', img:'jar-morango', alt:'SANO Jar de morango'},
    {pt:'Cappuccino & Banana Bread', en:'Cappuccino & Banana Bread', img:'banana-bread', alt:'Banana bread e cappuccino'},
    {pt:'Overnight Oats', en:'Overnight Oats', img:'overnight-oats', alt:'Overnight oats com granola'}
  ];
  var dayIdx = 0, days = document.querySelectorAll('.day'), dImg = $('dayImg'), dName = $('dayName');
  function setDay(i, instant){
    dayIdx = i;
    days.forEach(function(d, k){ d.setAttribute('aria-selected', k === i); d.tabIndex = k === i ? 0 : -1; });
    var w = WEEK[i]; dName.textContent = EN ? w.en : w.pt;
    var src = 'assets/img/' + w.img + '.webp';
    if (dImg.getAttribute('src') === src) return;
    if (instant || reduced){ dImg.src = src; dImg.alt = w.alt; return; }
    var pre = new Image(); pre.src = src;
    dImg.classList.add('swap');
    setTimeout(function(){ dImg.src = src; dImg.alt = w.alt; (pre.decode ? pre.decode() : Promise.resolve()).catch(function(){}).then(function(){ dImg.classList.remove('swap'); }); }, 180);
  }
  days.forEach(function(d, k){
    d.addEventListener('click', function(){ setDay(k); });
    d.addEventListener('keydown', function(e){
      var n = e.key === 'ArrowRight' ? k + 1 : e.key === 'ArrowLeft' ? k - 1 : -1;
      if (n < 0 || n >= days.length) return; e.preventDefault(); days[n].focus(); setDay(n);
    });
  });
  /* pré-carrega as fotos da semana quando a secção se aproxima */
  if ('IntersectionObserver' in window){
    var wk = new IntersectionObserver(function(es){ if (es[0].isIntersecting){ WEEK.forEach(function(w){ new Image().src = 'assets/img/' + w.img + '.webp'; }); wk.disconnect(); } }, {rootMargin:'600px 0px'});
    wk.observe($('semana'));
  }

  /* ---------- filtros do menu ---------- */
  var tabs = document.querySelectorAll('.tab'), items = document.querySelectorAll('.item');
  tabs.forEach(function(t, k){
    t.addEventListener('click', function(){
      tabs.forEach(function(o){ o.setAttribute('aria-selected', o === t); });
      var f = t.getAttribute('data-f');
      items.forEach(function(it){ var on = f === 'all' || it.getAttribute('data-c') === f; it.hidden = !on; if (on) it.classList.add('in'); });
    });
  });

  /* ---------- aparecer ao descer (antes de entrar no ecrã) ---------- */
  if ('IntersectionObserver' in window && !reduced){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold:0, rootMargin:'0px 0px 15% 0px'});
    document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });
  } else document.querySelectorAll('.reveal').forEach(function(el){ el.classList.add('in'); });

  /* ---------- vídeo do topo: versão leve no telemóvel, só arranca com buffer ---------- */
  var vid = $('heroVid'), vt = $('vidToggle');
  if (vid){
    var userPaused = reduced, vReady = false, vInView = true;
    var tryPlay = function(){ if (vReady && vInView && vid.paused && !userPaused) vid.play().catch(function(){}); };
    var checkBuf = function(){
      if (vReady) return;
      var d = vid.duration, b = vid.buffered, end = b.length ? b.end(b.length - 1) : 0;
      if (d && end >= Math.min(d - 0.2, 3.5)){ vReady = true; tryPlay(); }
    };
    ['progress','canplaythrough','loadeddata'].forEach(function(ev){ vid.addEventListener(ev, checkBuf); });
    var force = function(){ if (!vReady){ vReady = true; tryPlay(); } };
    vid.addEventListener('suspend', function(){ if (vid.readyState >= 2) setTimeout(function(){ if (vid.networkState !== 2) force(); }, 300); });
    vid.addEventListener('loadeddata', function(){ setTimeout(force, 9000); }, {once:true});
    var mob = window.matchMedia('(max-width:899px)').matches;
    vid.querySelectorAll('source[data-src]').forEach(function(s){ var u = s.getAttribute('data-src'); s.src = mob ? u.replace('hero.', 'hero-m.') : u; s.removeAttribute('data-src'); });
    vid.preload = 'auto'; vid.load();
    if (reduced){ vt.textContent = '▶'; vt.setAttribute('aria-label', 'Reproduzir vídeo'); }
    vt.addEventListener('click', function(){
      if (vid.paused){ userPaused = false; vReady = true; vid.play().catch(function(){}); vt.textContent = '❚❚'; vt.setAttribute('aria-label','Pausar vídeo'); }
      else { userPaused = true; vid.pause(); vt.textContent = '▶'; vt.setAttribute('aria-label','Reproduzir vídeo'); }
    });
    if ('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ vInView = es[0].isIntersecting; if (vInView) tryPlay(); else if (!vid.paused) vid.pause(); }).observe(vid);
    }
  }

  /* ---------- vídeo dos clientes (com som, só ao tocar) ---------- */
  var cv = $('cliVid'), cp = $('cliPlay');
  if (cv){
    cp.addEventListener('click', function(){ cv.controls = true; cv.play().catch(function(){}); });
    cv.addEventListener('play', function(){ cv.parentNode.classList.add('playing'); if (vid && !vid.paused){ vid.pause(); } });
    cv.addEventListener('ended', function(){ cv.parentNode.classList.remove('playing'); });
  }

  /* ---------- faixa pára fora do ecrã ---------- */
  var band = document.querySelector('.band .trk');
  if (band && 'IntersectionObserver' in window){
    new IntersectionObserver(function(es){ band.style.animationPlayState = es[0].isIntersecting ? 'running' : 'paused'; }, {rootMargin:'100px 0px'}).observe(band);
  }

  if (EN) applyLang(); else setDay(0, true);
})();
