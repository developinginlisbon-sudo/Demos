/* SANO · demo Developing in Lisbon */
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var main = $('main');

  /* ---------- idioma: PT (base) / EN ---------- */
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
    status(); renderCart(); fillTimes();
  }
  langBtns.forEach(function(b){
    b.addEventListener('click', function(){
      var want = b.getAttribute('data-lang') === 'en';
      if (want === EN) return;
      EN = want; try { localStorage.setItem('sano-lang', EN ? 'en' : 'pt'); } catch(e){}
      applyLang();
    });
  });

  /* ---------- painéis modais (gaveta e pedido): foco preso, Esc, fundo inerte ---------- */
  function modal(panel, scrim, closeBtn, opener){
    var last = null, t = 0;
    function open(){
      clearTimeout(t); last = document.activeElement;
      scrim.hidden = false;
      requestAnimationFrame(function(){ scrim.classList.add('on'); panel.classList.add('on'); });
      panel.setAttribute('aria-hidden', 'false');
      if (opener) opener.setAttribute('aria-expanded', 'true');
      document.body.classList.add('lock'); if (main) main.inert = true;
      document.body.classList.add('modal');
      setTimeout(function(){ closeBtn.focus(); }, 60);
    }
    function close(){
      scrim.classList.remove('on'); panel.classList.remove('on');
      panel.setAttribute('aria-hidden', 'true');
      if (opener) opener.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('lock', 'modal'); if (main) main.inert = false;
      t = setTimeout(function(){ scrim.hidden = true; }, 260);
      if (last && last.focus) last.focus();
    }
    closeBtn.addEventListener('click', close);
    scrim.addEventListener('click', close);
    document.addEventListener('keydown', function(e){
      if (!panel.classList.contains('on')) return;
      if (e.key === 'Escape'){ close(); return; }
      if (e.key === 'Tab'){
        var f = $$('a[href], button, input, select', panel).filter(function(x){ return x.offsetParent !== null; });
        var first = f[0], lastF = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first){ e.preventDefault(); lastF.focus(); }
        else if (!e.shiftKey && document.activeElement === lastF){ e.preventDefault(); first.focus(); }
      }
    });
    return {open:open, close:close, isOpen:function(){ return panel.classList.contains('on'); }};
  }
  var drawer = $('drawer'), mBtn = $('menuBtn');
  var dr = drawer ? modal(drawer, $('scrim'), $('closeBtn'), mBtn) : null;
  if (dr){
    mBtn.addEventListener('click', dr.open);
    $$('.dr-item', drawer).forEach(function(a){ a.addEventListener('click', function(){ if (a.pathname === location.pathname) dr.close(); }); });
  }

  /* ---------- aberto agora? (hora de Lisboa, 9h–16h todos os dias) ---------- */
  function lisbonNow(){
    try {
      var p = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/Lisbon', hour:'2-digit', minute:'2-digit', hour12:false}).formatToParts(new Date());
      var g = function(t){ return +p.filter(function(x){ return x.type === t; })[0].value; };
      return (g('hour') % 24) * 60 + g('minute');
    } catch(e){ var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  }
  var OPEN = 9 * 60, CLOSE = 16 * 60;
  function status(){
    var m = lisbonNow(), open = m >= OPEN && m < CLOSE;
    var txt = open ? (EN ? 'Open now · until 4pm' : 'Aberto agora · até às 16h')
      : m < OPEN ? (EN ? 'Opens today at 9am' : 'Abre hoje às 9h')
      : (EN ? 'Opens tomorrow at 9am' : 'Abre amanhã às 9h');
    $$('[data-status]').forEach(function(el){ el.textContent = txt; el.classList.toggle('open', open); });
  }
  status(); setInterval(status, 60000);

  /* ---------- carrossel da hero ---------- */
  var sl = $$('#slides .sl'), dots = $$('#slides .dot'), cur = 0, timer = 0;
  function go(k){
    sl[cur].classList.remove("on"); if (dots[cur]) dots[cur].setAttribute("aria-pressed", "false");
    cur = (k + sl.length) % sl.length;
    sl[cur].classList.add("on"); if (dots[cur]) dots[cur].setAttribute("aria-pressed", "true");
    var nx = sl[(cur + 1) % sl.length]; if (nx.loading === 'lazy') nx.loading = 'eager';
  }
  function auto(){ clearInterval(timer); if (!reduced) timer = setInterval(function(){ if (!document.hidden) go(cur + 1); }, 5000); }
  var opts = document.querySelector('.hero-cta');
  if (opts && $('obar') && 'IntersectionObserver' in window){
    new IntersectionObserver(function(es){ $('obar').classList.toggle('away', es[0].isIntersecting); }).observe(opts);
  }
  if (sl.length){
    dots.forEach(function(d, k){ d.addEventListener('click', function(){ go(k); auto(); }); });
    sl[1].loading = 'eager';
    auto();
  }

  /* ---------- pilhas de fotos (Monte): a da frente passa para trás ---------- */
  $$('.stack-w').forEach(function(w){
    var im = $$('.stack img', w), top = 0;
    function lay(){ im.forEach(function(x, k){ var p = (k - top + im.length) % im.length; x.setAttribute('data-p', Math.min(p, 3)); x.setAttribute('aria-hidden', p ? 'true' : 'false'); }); }
    $$('.sn', w).forEach(function(b){ b.addEventListener('click', function(){ top = (top + +b.getAttribute('data-d') + im.length) % im.length; lay(); }); });
    lay();
  });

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
  }

  /* ---------- acordeão: abrir a categoria do link (#jars, #cafe…) ---------- */
  function openHash(){
    var t = location.hash && document.querySelector(location.hash);
    if (t && t.tagName === 'DETAILS'){ t.open = true; }
  }
  openHash(); window.addEventListener('hashchange', openHash);

  /* ---------- takeaway: carrinho guardado no navegador ---------- */
  var KEY = 'sano-cart', cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){ cart = {}; }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch(e){} }
  function eur(c){ return Math.floor(c / 100) + ',' + String(c % 100).padStart(2, '0') + ' €'; }
  function ids(){ return Object.keys(cart); }
  function count(){ return ids().reduce(function(s, k){ return s + cart[k].q; }, 0); }
  function total(){ return ids().reduce(function(s, k){ return s + cart[k].q * cart[k].p; }, 0); }
  function nm(it){ return EN ? it.ne : it.n; }
  var live = document.createElement('p');
  live.setAttribute('role', 'status'); live.className = 'sr'; live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
  document.body.appendChild(live);

  var list = $('cartList'), empty = $('cartEmpty'), form = $('coForm'), done = $('coDone');
  function I(n){ return '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function renderCart(){
    var n = count(), t = total();
    $$('.cart-n').forEach(function(el){ el.textContent = n; if (!el.closest('.obar')) el.hidden = !n; });
    $$('.cart-t').forEach(function(el){ el.textContent = eur(t); });
    $$('.obar-c').forEach(function(el){ el.hidden = !n; });
    $$('.obar').forEach(function(el){ el.classList.toggle('has', n > 0); });
    if (!list) return;
    list.innerHTML = ids().map(function(k){
      var it = cart[k], name = esc(nm(it));
      return '<li data-k="' + esc(k) + '"><span class="c-n">' + name + '</span><span class="c-p">' + eur(it.p * it.q) + '</span>' +
        '<div class="step"><button type="button" data-d="-1" aria-label="' + (it.q === 1 ? (EN ? 'Remove ' : 'Retirar ') : (EN ? 'One less ' : 'Menos um ')) + name + '">' + I(it.q === 1 ? 'trash' : 'minus') + '</button>' +
        '<output aria-label="' + (EN ? 'Quantity' : 'Quantidade') + '">' + it.q + '</output>' +
        '<button type="button" data-d="1" aria-label="' + (EN ? 'One more ' : 'Mais um ') + name + '">' + I('plus') + '</button></div></li>';
    }).join('');
    var has = n > 0;
    empty.hidden = has || !done.hidden; form.hidden = !has || !done.hidden;
    $('coTotal').textContent = eur(t);
  }
  if (list) list.addEventListener('click', function(e){
    var b = e.target.closest('button[data-d]'); if (!b) return;
    var k = b.closest('li').getAttribute('data-k'), d = +b.getAttribute('data-d');
    cart[k].q += d; if (cart[k].q <= 0) delete cart[k];
    save(); renderCart();
    var again = list.querySelector('li[data-k="' + k + '"] button[data-d="' + d + '"]') || list.querySelector('button') || $('sheetX');
    again.focus();
  });
  $$('.add').forEach(function(b){
    b.addEventListener('click', function(){
      var k = b.getAttribute('data-id');
      if (!cart[k]) cart[k] = {n:b.getAttribute('data-n'), ne:b.getAttribute('data-n-en'), p:+b.getAttribute('data-price'), q:0};
      cart[k].q++; save(); renderCart();
      if (done && !done.hidden){ done.hidden = true; renderCart(); }
      b.classList.add('ok'); setTimeout(function(){ b.classList.remove('ok'); }, 500);
      live.textContent = (EN ? 'Added: ' : 'Adicionado: ') + nm(cart[k]) + ' · ' + count() + ' · ' + eur(total());
    });
  });
  var clr = $('cartClear');
  if (clr) clr.addEventListener('click', function(){ cart = {}; save(); renderCart(); $('sheetX').focus(); });

  /* horas de levantamento: de 15 em 15 min, a partir de agora + 15 */
  function hm(m){ return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }
  function fillTimes(){
    var sel = $('coTime'); if (!sel) return;
    var keep = sel.value, now = lisbonNow(), from = Math.max(OPEN, Math.ceil((now + 15) / 15) * 15), day = EN ? 'Today' : 'Hoje';
    if (from > CLOSE - 15){ from = OPEN; day = EN ? 'Tomorrow' : 'Amanhã'; }
    var h = '';
    for (var m = from; m <= CLOSE - 15; m += 15) h += '<option value="' + day + ' ' + hm(m) + '">' + day + ' · ' + hm(m) + '</option>';
    sel.innerHTML = h;
    if (keep) Array.prototype.forEach.call(sel.options, function(o){ if (o.value.split(' ')[1] === keep.split(' ')[1]) sel.value = o.value; });
  }

  var sheet = $('sheet'), sh = sheet ? modal(sheet, $('sheetScrim'), $('sheetX'), null) : null;
  var obar = $('obar');
  function openSheet(e){
    if (!count() && done.hidden){
      var tk = $('takeaway');
      if (tk){ e.preventDefault(); var acc = $('smoothies'); if (acc) acc.open = true; (acc || tk).scrollIntoView({behavior:reduced ? 'auto' : 'smooth', block:'start'}); history.replaceState(null, '', '#takeaway'); }
      return;
    }
    e.preventDefault(); fillTimes(); renderCart(); sh.open();
  }
  if (sh){
    $$('#obar, .top-order').forEach(function(a){ a.addEventListener('click', openSheet); });
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var name = $('coName').value.trim(); if (!name){ $('coName').focus(); return; }
      var code = 'SANO-' + Math.random().toString(36).slice(2, 6).toUpperCase().replace(/[0O1IL]/g, '7');
      var when = $('coTime').value, note = $('coNote').value.trim();
      var lines = ids().map(function(k){ var it = cart[k]; return it.q + '× ' + nm(it) + ' — ' + eur(it.q * it.p); });
      var msg = (EN ? 'Hi SANO! Takeaway order ' : 'Olá SANO! Pedido de takeaway ') + code + '\n\n' + lines.join('\n') +
        '\n\nTotal: ' + eur(total()) + '\n' + (EN ? 'Pickup: ' : 'Levantar: ') + when + '\n' + (EN ? 'Name: ' : 'Nome: ') + name +
        (note ? '\n' + (EN ? 'Notes: ' : 'Notas: ') + note : '') + '\n' + (EN ? 'I will pay at pickup.' : 'Pago ao levantar.');
      copy(msg);
      $('doneCode').textContent = code; $('doneMsg').textContent = msg;
      cart = {}; save();
      done.hidden = false; renderCart();
      $('doneIg').focus();
    });
    $('doneCopy').addEventListener('click', function(){ copy($('doneMsg').textContent); live.textContent = EN ? 'Copied' : 'Copiado'; });
    $('doneNew').addEventListener('click', function(){ done.hidden = true; renderCart(); sh.close(); });
  }
  function copy(t){
    if (navigator.clipboard && window.isSecureContext){ navigator.clipboard.writeText(t).catch(function(){ legacy(t); }); }
    else legacy(t);
  }
  function legacy(t){
    var a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch(e){} a.remove();
  }
  renderCart();

  /* ---------- aparecer ao descer ---------- */
  if ('IntersectionObserver' in window && !reduced){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold:0, rootMargin:'0px 0px 15% 0px'});
    $$('.reveal').forEach(function(el){ io.observe(el); });
  } else $$('.reveal').forEach(function(el){ el.classList.add('in'); });

  /* ---------- vídeo dos clientes (com som, só ao tocar) ---------- */
  var cv = $('cliVid'), cp = $('cliPlay');
  if (cv){
    cp.addEventListener('click', function(){ cv.controls = true; cv.play().catch(function(){}); });
    cv.addEventListener('play', function(){ cv.parentNode.classList.add('playing'); });
    cv.addEventListener('ended', function(){ cv.parentNode.classList.remove('playing'); });
  }

  /* ---------- faixa pára fora do ecrã ---------- */
  var band = document.querySelector('.band .trk');
  if (band && 'IntersectionObserver' in window){
    new IntersectionObserver(function(es){ band.style.animationPlayState = es[0].isIntersecting ? 'running' : 'paused'; }, {rootMargin:'100px 0px'}).observe(band);
  }

  /* ---------- transição entre páginas ---------- */
  var veil = document.querySelector('.veil'), root = document.documentElement;
  if (root.classList.contains('tr-in')) setTimeout(function(){ root.classList.remove('tr-in'); }, 350);
  window.addEventListener('pageshow', function(e){ if (e.persisted && veil){ veil.classList.remove('on'); root.classList.remove('tr-in'); } });
  document.addEventListener('click', function(e){
    var a = e.target.closest('a[href]');
    if (!a || !veil || reduced || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download') || a.origin !== location.origin) return;
    if (a.pathname === location.pathname) return;
    e.preventDefault();
    try { sessionStorage.setItem('sano-tr', '1'); } catch(x){}
    veil.classList.add('on');
    setTimeout(function(){ location.href = a.href; }, 650);
  });

  if (EN) applyLang(); else if (dName) setDay(0, true);
})();

/* destaques: progresso do scroll (0 ao entrar no ecrã, 1 quando chega a ~1/3 do ecrã) → --p */
(function(){
  var els = Array.prototype.slice.call(document.querySelectorAll('[data-hl]'));
  if (!els.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach(function(e){ e.style.setProperty('--p', 1); }); return; }
  var ticking = false;
  function update(){
    ticking = false;
    var vh = window.innerHeight;
    els.forEach(function(e){
      var r = e.getBoundingClientRect();
      var p = (vh * 0.95 - r.top) / (vh * 0.6);
      p = Math.max(0, Math.min(1, p));
      p = p * p * (3 - 2 * p);
      e.style.setProperty('--p', p.toFixed(3));
    });
  }
  function req(){ if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', req, {passive:true});
  window.addEventListener('resize', req);
  update();
})();
