/* SANO · demo Developing in Lisbon */
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- idioma: PT (base) / EN escrito à mão ---------- */
  var EN = document.documentElement.lang === 'en';
  var nodes = $$('[data-en]');
  nodes.forEach(function(el){ el.setAttribute('data-pt', el.innerHTML); });
  var labelled = $$('[data-en-label]');
  labelled.forEach(function(el){ el.setAttribute('data-pt-label', el.getAttribute('aria-label') || ''); });
  var langBtns = $$('.lang [data-lang]');
  function applyLang(){
    nodes.forEach(function(el){ el.innerHTML = EN ? el.getAttribute('data-en') : el.getAttribute('data-pt'); });
    labelled.forEach(function(el){ el.setAttribute('aria-label', EN ? el.getAttribute('data-en-label') : el.getAttribute('data-pt-label')); });
    document.documentElement.lang = EN ? 'en' : 'pt';
    langBtns.forEach(function(b){ b.setAttribute('aria-pressed', (b.getAttribute('data-lang') === 'en') === EN); });
    if (dName) setDay(dayIdx, true);
  }
  langBtns.forEach(function(b){
    b.addEventListener('click', function(){
      var want = b.getAttribute('data-lang') === 'en';
      if (want === EN) return;
      EN = want; try { localStorage.setItem('sano-lang', EN ? 'en' : 'pt'); } catch(e){}
      applyLang();
    });
  });

  /* ---------- gaveta de navegação (M3 modal navigation drawer) ---------- */
  var drawer = $('drawer'), scrim = $('scrim'), mBtn = $('menuBtn'), cBtn = $('closeBtn'), main = $('main');
  var lastFocus = null, closeT = 0;
  function openDrawer(){
    clearTimeout(closeT);
    lastFocus = document.activeElement;
    scrim.hidden = false;
    requestAnimationFrame(function(){ scrim.classList.add('on'); drawer.classList.add('on'); });
    drawer.setAttribute('aria-hidden', 'false');
    mBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('lock');
    if (main) main.inert = true;
    setTimeout(function(){ cBtn.focus(); }, 60);
  }
  function closeDrawer(){
    scrim.classList.remove('on'); drawer.classList.remove('on');
    drawer.setAttribute('aria-hidden', 'true');
    mBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('lock');
    if (main) main.inert = false;
    closeT = setTimeout(function(){ scrim.hidden = true; }, 260);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (drawer){
    mBtn.addEventListener('click', openDrawer);
    cBtn.addEventListener('click', closeDrawer);
    scrim.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', function(e){
      if (!drawer.classList.contains('on')) return;
      if (e.key === 'Escape'){ closeDrawer(); return; }
      if (e.key === 'Tab'){
        var f = $$('#drawer a, #drawer button'); var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
      }
    });
    window.matchMedia('(min-width:900px)').addEventListener('change', function(m){ if (m.matches && drawer.classList.contains('on')) closeDrawer(); });
  }

  /* ---------- barra do início: transparente dentro da hero, sólida ao descer ---------- */
  var hb = document.querySelector('.bar-home');
  if (hb){
    var onS = function(){ hb.classList.toggle('solid', window.scrollY > 40); };
    window.addEventListener('scroll', onS, {passive:true}); onS();
  }

  /* ---------- a semana ---------- */
  var WEEK = [
    {pt:'Hazelnut SANO Jar', en:'Hazelnut SANO Jar', img:'jar-avela', alt:'SANO Jar de avelã'},
    {pt:'Green Machine', en:'Green Machine', img:'green-machine', alt:'Smoothie Green Machine'},
    {pt:'Strawberry SANO Jar', en:'Strawberry SANO Jar', img:'jar-morango', alt:'SANO Jar de morango'},
    {pt:'Cappuccino & Banana Bread', en:'Cappuccino & Banana Bread', img:'banana-bread', alt:'Banana bread e cappuccino'},
    {pt:'Overnight Oats', en:'Overnight Oats', img:'overnight-oats', alt:'Overnight oats com granola'}
  ];
  var dayIdx = 0, days = $$('.day'), dImg = $('dayImg'), dName = $('dayName');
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
  if (dName){
    days.forEach(function(d, k){
      d.addEventListener('click', function(){ setDay(k); });
      d.addEventListener('keydown', function(e){
        var n = e.key === 'ArrowRight' ? k + 1 : e.key === 'ArrowLeft' ? k - 1 : -1;
        if (n < 0 || n >= days.length) return; e.preventDefault(); days[n].focus(); setDay(n);
      });
    });
    if ('IntersectionObserver' in window){
      var wk = new IntersectionObserver(function(es){ if (es[0].isIntersecting){ WEEK.forEach(function(w){ new Image().src = 'assets/img/' + w.img + '.webp'; }); wk.disconnect(); } }, {rootMargin:'600px 0px'});
      wk.observe($('semana'));
    }
  }

  /* ---------- filtros do menu (M3 filter chips, escolha única) ---------- */
  var chips = $$('.chip'), items = $$('.item');
  chips.forEach(function(c){
    c.addEventListener('click', function(){
      chips.forEach(function(o){ o.setAttribute('aria-pressed', o === c); });
      var f = c.getAttribute('data-f');
      items.forEach(function(it){ var on = f === 'all' || it.getAttribute('data-c') === f; it.hidden = !on; if (on) it.classList.add('in'); });
    });
  });

  /* ---------- aparecer ao descer (antes de entrar no ecrã) ---------- */
  if ('IntersectionObserver' in window && !reduced){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold:0, rootMargin:'0px 0px 15% 0px'});
    $$('.reveal').forEach(function(el){ io.observe(el); });
  } else $$('.reveal').forEach(function(el){ el.classList.add('in'); });

  /* ---------- vídeo do topo: versão leve no telemóvel, só arranca com buffer ---------- */
  var vid = $('heroVid'), vt = $('vidToggle');
  function vtState(paused){
    vt.classList.toggle('paused', paused);
    vt.setAttribute('aria-label', paused ? (EN ? 'Play video' : 'Reproduzir vídeo') : (EN ? 'Pause video' : 'Pausar vídeo'));
  }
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
    vtState(userPaused);
    vt.addEventListener('click', function(){
      if (vid.paused){ userPaused = false; vReady = true; vid.play().catch(function(){}); vtState(false); }
      else { userPaused = true; vid.pause(); vtState(true); }
    });
    if ('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ vInView = es[0].isIntersecting; if (vInView) tryPlay(); else if (!vid.paused) vid.pause(); }).observe(vid);
    }
  }

  /* ---------- vídeo dos clientes (com som, só ao tocar) ---------- */
  var cv = $('cliVid'), cp = $('cliPlay');
  if (cv){
    cp.addEventListener('click', function(){ cv.controls = true; cv.play().catch(function(){}); });
    cv.addEventListener('play', function(){ cv.parentNode.classList.add('playing'); if (vid && !vid.paused){ userPaused = true; vid.pause(); vtState(true); } });
    cv.addEventListener('ended', function(){ cv.parentNode.classList.remove('playing'); });
  }

  /* ---------- faixa pára fora do ecrã ---------- */
  var band = document.querySelector('.band .trk');
  if (band && 'IntersectionObserver' in window){
    new IntersectionObserver(function(es){ band.style.animationPlayState = es[0].isIntersecting ? 'running' : 'paused'; }, {rootMargin:'100px 0px'}).observe(band);
  }

  if (EN) applyLang(); else if (dName) setDay(0, true);
})();
