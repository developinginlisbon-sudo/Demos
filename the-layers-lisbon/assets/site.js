(function(){
  var root = document.documentElement, body = document.body, $ = function(id){ return document.getElementById(id); };
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ body.classList.add('ready'); }); });

  /* menu */
  var btn = document.getElementById('menuBtn'), ov = document.getElementById('menuOv');
  function setMenu(open){
    body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open); ov.setAttribute('aria-hidden', !open);
    btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    body.style.overflow = open ? 'hidden' : '';
    if (open){ var f = ov.querySelector('a'); setTimeout(function(){ if (body.classList.contains('menu-open')) f.focus(); }, 50); }
    else if (document.activeElement && ov.contains(document.activeElement)) btn.focus();
  }
  btn.addEventListener('click', function(){ setMenu(!body.classList.contains('menu-open')); });
  ov.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ setMenu(false); }); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') setMenu(false); });

  /* hora de Lisboa e estado */
  function lisbon(){
    var p = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Lisbon', hour:'2-digit', minute:'2-digit', hourCycle:'h23', weekday:'short'}).formatToParts(new Date());
    var g = function(t){ return p.find(function(x){return x.type===t}).value; };
    return { h:+g('hour'), m:g('minute'), wd:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday')) };
  }
  function update(){
    var t = lisbon(), barDay = (t.wd === 5 || t.wd === 6);
    var day = t.h >= 9 && t.h < 17, bar = barDay && t.h >= 17 && t.h < 22;
    var txt = day ? 'Aberto · até às 17h' : bar ? 'Bar aberto · até às 22h' : (t.h < 9 ? 'Abre hoje às 9h' : 'Abre amanhã às 9h');
    var open = day || bar;
    ['dot','dot2'].forEach(function(id){ var d = $(id); if (d) d.classList.toggle('on', open); });
    var short = day ? 'Aberto' : bar ? 'Bar aberto' : 'Fechado', every = 'Todos os dias · 9h–17h';
    /* traduzido por nos (curto), para caber na barra em qualquer lingua */
    var lm = document.cookie.match(/googtrans=\/pt\/([a-z]{2})/), L = lm ? lm[1] : 'pt';
    var T = {
      en:{'Aberto · até às 17h':'Open · until 5pm','Bar aberto · até às 22h':'Bar open · until 10pm','Abre hoje às 9h':'Opens today 9am','Abre amanhã às 9h':'Opens tomorrow 9am','Aberto':'Open','Bar aberto':'Bar open','Fechado':'Closed','Todos os dias · 9h–17h':'Every day · 9am–5pm'},
      es:{'Aberto · até às 17h':'Abierto · hasta 17h','Bar aberto · até às 22h':'Bar abierto · hasta 22h','Abre hoje às 9h':'Abre hoy 9h','Abre amanhã às 9h':'Abre mañana 9h','Aberto':'Abierto','Bar aberto':'Bar abierto','Fechado':'Cerrado','Todos os dias · 9h–17h':'Todos los días · 9h–17h'},
      fr:{'Aberto · até às 17h':'Ouvert · jusqu’à 17h','Bar aberto · até às 22h':'Bar ouvert · jusqu’à 22h','Abre hoje às 9h':'Ouvre à 9h','Abre amanhã às 9h':'Ouvre demain 9h','Aberto':'Ouvert','Bar aberto':'Bar ouvert','Fechado':'Fermé','Todos os dias · 9h–17h':'Tous les jours · 9h–17h'},
      de:{'Aberto · até às 17h':'Offen · bis 17 Uhr','Bar aberto · até às 22h':'Bar offen · bis 22 Uhr','Abre hoje às 9h':'Öffnet heute 9 Uhr','Abre amanhã às 9h':'Öffnet morgen 9 Uhr','Aberto':'Offen','Bar aberto':'Bar offen','Fechado':'Zu','Todos os dias · 9h–17h':'Täglich · 9–17 Uhr'},
      it:{'Aberto · até às 17h':'Aperto · fino alle 17','Bar aberto · até às 22h':'Bar aperto · fino alle 22','Abre hoje às 9h':'Apre oggi alle 9','Abre amanhã às 9h':'Apre domani alle 9','Aberto':'Aperto','Bar aberto':'Bar aperto','Fechado':'Chiuso','Todos os dias · 9h–17h':'Tutti i giorni · 9–17'}
    }[L];
    function tr(x){ return T && T[x] || x; }
    ['statusTxt','statusS','statusTxt2'].forEach(function(id){ if ($(id)) $(id).classList.add('notranslate'); });
    $('statusTxt').textContent = tr(txt);
    if ($('statusS')) $('statusS').textContent = tr(short);
    if ($('statusTxt2')) $('statusTxt2').textContent = tr(open ? txt : every);
    $('clock').textContent = 'São ' + String(t.h).padStart(2,'0') + ':' + t.m + ' em Lisboa · ' + (open ? 'estamos abertos' : 'voltamos às 9h');
    var hrs = $('hrs'); if (!hrs) return;
    hrs.querySelector('[data-k="day"]').classList.toggle('today', day);
    hrs.querySelector('[data-k="bar"]').classList.toggle('today', bar || (barDay && !day));
  }
  update(); setInterval(update, 30000);

  /* vídeo */
  var vid = $('heroVid'), vt = $('vidToggle') || document.createElement('button');
  if (vid){
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches){ vid.removeAttribute('autoplay'); vid.pause(); vt.textContent = '▶'; vt.setAttribute('aria-label','Reproduzir vídeo'); }
  vt.addEventListener('click', function(){
    if (vid.paused){ vid.play(); vt.textContent = '❚❚'; vt.setAttribute('aria-label','Pausar vídeo'); }
    else { vid.pause(); vt.textContent = '▶'; vt.setAttribute('aria-label','Reproduzir vídeo'); }
  });
  }

  /* reveals */
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold:0, rootMargin:'0px 0px 15% 0px'});
  document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });

  /* tabs */
  var tabs = document.querySelectorAll('.tab');
  tabs.forEach(function(t){
    t.addEventListener('click', function(){
      tabs.forEach(function(o){
        var on = o === t; o.setAttribute('aria-selected', on);
        document.getElementById(o.getAttribute('aria-controls')).classList.toggle('on', on);
      });
    });
  });

  var tabList = Array.prototype.slice.call(tabs);
  tabList.forEach(function(t, i){
    t.setAttribute('tabindex', t.getAttribute('aria-selected') === 'true' ? '0' : '-1');
    t.addEventListener('keydown', function(e){
      var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabList.length - 1 : -1;
      if (n < 0) return; e.preventDefault(); n = (n + tabList.length) % tabList.length; tabList[n].focus(); tabList[n].click();
    });
    t.addEventListener('click', function(){ tabList.forEach(function(o){ o.setAttribute('tabindex', o === t ? '0' : '-1'); }); });
  });

  /* pausa animações e vídeo fora do ecrã */
  if ('IntersectionObserver' in window){
    var offIO = new IntersectionObserver(function(es){
      es.forEach(function(e){ e.target.classList.toggle('anim-off', !e.isIntersecting); });
    }, {rootMargin:'120px 0px'});
    document.querySelectorAll('.spinner, .srow, .pz, .band').forEach(function(el){ offIO.observe(el); });
    if (vid){
    var userPaused = false, vReady = false, vInView = true;
    /* só arranca com folga no buffer: nunca começa e depois trava */
    var tryPlay = function(){ if (vReady && vInView && vid.paused && !userPaused && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) vid.play().catch(function(){}); };
    var checkBuf = function(){
      if (vReady) return;
      var d = vid.duration, b = vid.buffered, end = b.length ? b.end(b.length - 1) : 0;
      if (d && end >= Math.min(d - 0.2, 3.5)){ vReady = true; tryPlay(); }
    };
    ['progress','canplaythrough','loadeddata'].forEach(function(ev){ vid.addEventListener(ev, checkBuf); });
    /* rede de segurança (iOS pode não encher o buffer sem play) */
    var force = function(){ if (!vReady){ vReady = true; tryPlay(); } };
    vid.addEventListener('suspend', function(){ if (vid.readyState >= 2) setTimeout(function(){ if (vid.networkState !== 2) force(); }, 300); });
    vid.addEventListener('loadeddata', function(){ setTimeout(force, 9000); }, {once:true});
    vid.addEventListener('waiting', function(){ if (!vReady) vid.pause(); });
    new IntersectionObserver(function(es){
      es.forEach(function(e){ vInView = e.isIntersecting; if (e.isIntersecting) tryPlay(); else if (!vid.paused) vid.pause(); });
    }, {threshold:0}).observe(vid);
    vt.addEventListener('click', function(){ userPaused = vid.paused; });
    /* fontes do vídeo: versão leve no telemóvel */
    var loadVid = function(){
      var mob = window.matchMedia('(max-width:899px)').matches;
      vid.querySelectorAll('source[data-src]').forEach(function(s){ var u = s.getAttribute('data-src'); s.src = mob ? u.replace('hero.', 'hero-m.') : u; s.removeAttribute('data-src'); });
      /* telemóvel: H.264 primeiro (descodificado pelo hardware, sem engasgos) */
      if (mob){ var m4 = vid.querySelector('source[type="video/mp4"]'); if (m4) vid.insertBefore(m4, vid.firstChild); }
      vid.preload = 'auto'; vid.load();
    };
    /* começa já (não espera pelas outras imagens): o poster é o 1.º frame, a passagem é invisível */
    loadVid();
    }
  }

  /* letras do logótipo */
  var PAL = ['var(--lilac)','var(--yellow)','var(--red)','var(--pink)','var(--green)','var(--blue)'];
  document.querySelectorAll('.x').forEach(function(el){
    var n = 0, txt = el.textContent; el.textContent = '';
    txt.split(/(\s+)/).forEach(function(word){
      if (!word) return;
      if (/^\s+$/.test(word)){ el.appendChild(document.createTextNode(' ')); return; }
      var w = document.createElement('span'); w.style.whiteSpace = 'nowrap';
      word.split('').forEach(function(ch){ var c = document.createElement('span'); c.className = 'ch'; c.textContent = ch; c.style.setProperty('--lc', PAL[(n++) % PAL.length]); w.appendChild(c); });
      el.appendChild(w);
    });
  });

  /* ---------- encomendas ---------- */
  var WA = '351926115089';
  /* preços: carta NiT 2024; os marcados com * são estimativas para a demo */
  var MENU = {
    twist:{n:'The Twist', p:12}, salmon:{n:'Salmon toast', p:14}, ovos:{n:'Ovos, abacate & pão', p:11}, salada:{n:'Salada de feijão branco', p:11}, granola:{n:'Iogurte & granola', p:8}, papas:{n:'Papas de aveia e coco', p:10},
    capuorange:{n:'Capuorange', p:5}, caramel:{n:'Latte salted caramel', p:5}, cappuccino:{n:'Cappuccino', p:3.5}, latte:{n:'Latte', p:4.5}, espresso:{n:'Espresso', p:1.5}, v60:{n:'Filtro V60', p:4.5},
    matcha:{n:'Iced matcha latte', p:5}, icedlatte:{n:'Iced latte', p:4.5}, icedtea:{n:'Chá gelado de laranja', p:4}, coldbrew:{n:'Cold brew', p:4.5}, picante:{n:'Vermelho picante', p:5},
    waffle:{n:'Waffle cake', p:5}, basque:{n:'Basque cheesecake', p:5}, carrot:{n:'Carrot cake', p:5}, bun:{n:'Cinnamon bun', p:3.5}, 'ck-limao':{n:'Cookie de limão', p:1.8}, 'ck-nutella':{n:'Cookie de Nutella', p:2}, 'ck-choco':{n:'Cookie de chocolate branco', p:2.5}
  };
  function eur(v){ return (Math.round(v*100)/100).toFixed(2).replace('.', ',').replace(',00','') + '€'; }
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem('tl-cart') || '{}') || {}; } catch(e){ cart = {}; }
  function variant(id){ var p = id.split('|'); if (p.length === 2 && MENU[p[0]] && !MENU[id]) MENU[id] = {n:MENU[p[0]].n + (p[1] === 'sem' ? ' · sem leite' : ' · leite de ' + p[1]), p:MENU[p[0]].p}; }
  Object.keys(cart).forEach(variant);
  Object.keys(cart).forEach(function(k){ if (!MENU[k] || cart[k] < 1) delete cart[k]; });
  function save(){ try { localStorage.setItem('tl-cart', JSON.stringify(cart)); } catch(e){} }
  function nItems(){ return Object.keys(cart).reduce(function(a,k){ return a + cart[k]; }, 0); }
  function total(){ return Object.keys(cart).reduce(function(a,k){ return a + cart[k]*MENU[k].p; }, 0); }

  document.querySelectorAll('[data-add]').forEach(function(li){
    var id = li.getAttribute('data-add'), it = MENU[id]; if (!it) return;
    var buy = document.createElement('div'); buy.className = 'buy';
    buy.innerHTML = '<span class="price">' + eur(it.p) + '</span><div class="stp"><button class="sub" type="button" aria-label="Tirar um ' + it.n + '">−</button><span class="q" aria-live="polite"></span><button class="add" type="button" aria-label="Adicionar ' + it.n + '">+</button></div>';
    li.appendChild(buy);
    buy.querySelector('.sub').addEventListener('click', function(){ add(id, -1); });
    buy.querySelector('.add').addEventListener('click', function(){ add(id, 1); this.classList.remove('pop'); void this.offsetWidth; this.classList.add('pop'); });
  });

  var fab = document.getElementById('cartFab');
  function add(id, d){
    cart[id] = (cart[id] || 0) + d; if (cart[id] <= 0) delete cart[id];
    save(); render();
    if (d > 0){ fab.classList.remove('bump'); void fab.offsetWidth; fab.classList.add('bump'); }
  }
  var TRASH = '<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M216,48H180V36A28,28,0,0,0,152,8H104A28,28,0,0,0,76,36V48H40a12,12,0,0,0,0,24h4V208a20,20,0,0,0,20,20H192a20,20,0,0,0,20-20V72h4a12,12,0,0,0,0-24ZM100,36a4,4,0,0,1,4-4h48a4,4,0,0,1,4,4V48H100Zm88,168H68V72H188ZM116,104v64a12,12,0,0,1-24,0V104a12,12,0,0,1,24,0Zm48,0v64a12,12,0,0,1-24,0V104a12,12,0,0,1,24,0Z"/></svg>';
  /* lixo: apaga a encomenda toda de uma vez */
  (function(){
    var x = document.getElementById('drClose'); if (!x || document.getElementById('drClear')) return;
    var c = document.createElement('button'); c.type = 'button'; c.id = 'drClear'; c.className = 'dr-clear';
    c.setAttribute('aria-label', 'Apagar tudo'); c.innerHTML = TRASH + '<span>Apagar tudo</span>';
    c.onclick = function(){ cart = {}; save(); render(); };
    x.parentNode.insertBefore(c, x);
  })();
  function render(){
    var n = nItems(), t = total();
    document.getElementById('fabN').textContent = n;
    document.getElementById('fabT').textContent = eur(t);
    fab.classList.toggle('show', n > 0 && !body.classList.contains('cart-open'));
    document.querySelectorAll('[data-add]').forEach(function(li){
      var b = li.querySelector('.add'); if (!b) return; var q = cart[li.getAttribute('data-add')] || 0;
      li.querySelector('.stp').classList.toggle('on', q > 0); li.querySelector('.stp .q').textContent = q > 0 ? q : '';
    });
    var ul = document.getElementById('lines'); ul.innerHTML = '';
    Object.keys(cart).forEach(function(k){
      var li = document.createElement('li');
      li.innerHTML = '<div><b>' + MENU[k].n + '</b><small>' + eur(MENU[k].p) + '</small></div><div class="qty"><button type="button" aria-label="' + (cart[k] === 1 ? 'Remover' : 'Menos') + '">' + (cart[k] === 1 ? TRASH : '−') + '</button><span>' + cart[k] + '</span><button type="button" aria-label="Mais">+</button></div><span class="lt">' + eur(cart[k]*MENU[k].p) + '</span>';
      var bs = li.querySelectorAll('button'); bs[0].onclick = function(){ add(k, -1); }; bs[1].onclick = function(){ add(k, 1); };
      ul.appendChild(li);
    });
    var clr = document.getElementById('drClear'); if (clr) clr.hidden = n === 0;
    document.getElementById('empty').hidden = n > 0;
    document.getElementById('checkout').hidden = n === 0;
    document.getElementById('oTot').textContent = eur(t);
  }

  /* horários de levantamento (hora de Lisboa, 9h–17h) */
  function slots(){
    var t = lisbon(), now = t.h*60 + (+t.m), first = Math.ceil((now + 20)/15)*15, out = [], tomorrow = false;
    if (first < 9*60 + 15) first = 9*60 + 15;
    if (first > 16*60 + 45){ first = 9*60 + 15; tomorrow = true; }
    for (var m = first; m <= 16*60 + 45; m += 15){
      var lab = String(Math.floor(m/60)).padStart(2,'0') + ':' + String(m%60).padStart(2,'0');
      out.push((tomorrow ? 'Amanhã · ' : (out.length === 0 ? 'Hoje · o mais cedo possível · ' : 'Hoje · ')) + lab);
    }
    var sel = document.getElementById('oTime'); sel.innerHTML = '';
    out.forEach(function(o){ var op = document.createElement('option'); op.textContent = o; sel.appendChild(op); });
  }

  var drawer = document.getElementById('drawer'), lastFocus = null;
  function openCart(){
    lastFocus = document.activeElement; slots(); render();
    if (nItems() > 0){ document.getElementById('stepCart').hidden = false; document.getElementById('stepDone').hidden = true; }
    body.classList.add('cart-open'); drawer.setAttribute('aria-hidden','false'); fab.classList.remove('show');
    setTimeout(function(){ document.getElementById('drClose').focus(); }, 300);
  }
  function closeCart(){
    body.classList.remove('cart-open'); drawer.setAttribute('aria-hidden','true'); render();
    if (lastFocus) lastFocus.focus();
  }
  document.getElementById('fabBtn').onclick = openCart;
  /* prisão de foco na gaveta e no menu */
  document.addEventListener('keydown', function(e){
    if (e.key !== 'Tab') return;
    var root = body.classList.contains('cart-open') ? drawer : body.classList.contains('menu-open') ? ov : null;
    if (!root) return;
    var els = Array.prototype.filter.call(root.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'), function(x){ return !x.disabled && x.offsetParent !== null; });
    if (root === ov) els.unshift(btn);
    if (!els.length) return;
    var first = els[0], last = els[els.length - 1], a = document.activeElement;
    if (!root.contains(a) && a !== btn){ e.preventDefault(); first.focus(); }
    else if (e.shiftKey && a === first){ e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last){ e.preventDefault(); first.focus(); }
  });
  /* esconde o carrinho enquanto se desce a página; volta quando se pára ou sobe */
  var lastY = scrollY, fabT = null;
  addEventListener('scroll', function(){
    var y = scrollY; if (y > lastY + 4) fab.classList.add('away'); else if (y < lastY - 4) fab.classList.remove('away');
    lastY = y; clearTimeout(fabT); fabT = setTimeout(function(){ fab.classList.remove('away'); }, 900);
  }, {passive:true});
  document.getElementById('drClose').onclick = closeCart;
  document.getElementById('scrim').onclick = closeCart;
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && body.classList.contains('cart-open')) closeCart(); });
  document.getElementById('toMenu').onclick = function(){ closeCart(); };
  if ($('startOrder')) $('startOrder').onclick = function(){
    if (nItems() > 0) return openCart();
    document.getElementById('t-brunch').click(); document.getElementById('carta').scrollIntoView({behavior:'smooth'});
  };
  var mPick = document.getElementById('mPick'), mDel = document.getElementById('mDel');
  function mode(pick){
    mPick.setAttribute('aria-pressed', pick); mDel.setAttribute('aria-pressed', !pick);
    document.getElementById('pickForm').hidden = !pick; document.getElementById('delForm').hidden = pick;
  }
  mPick.onclick = function(){ mode(true); }; mDel.onclick = function(){ mode(false); };

  document.getElementById('oSend').onclick = function(){
    var name = document.getElementById('oName').value.trim(), phone = document.getElementById('oPhone').value.trim(), err = document.getElementById('oErr');
    if (!name || phone.replace(/\D/g,'').length < 9){ err.textContent = 'Indica o teu nome e um telefone válido para confirmarmos.'; return; }
    err.textContent = '';
    var code = 'TL-' + String(Math.floor(1000 + Math.random()*9000)), when = document.getElementById('oTime').value, note = document.getElementById('oNote').value.trim();
    var lines = Object.keys(cart).map(function(k){ return cart[k] + '× ' + MENU[k].n + ' — ' + eur(cart[k]*MENU[k].p); });
    var msg = 'Olá The Layers! Encomenda ' + code + ' para levantar.\n\n' + lines.join('\n') + '\n\nTotal: ' + eur(total()) + '\nLevantamento: ' + when + '\nNome: ' + name + '\nTelefone: ' + phone + (note ? '\nNotas: ' + note : '');
    waUrl = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    window.open(waUrl, '_blank', 'noopener');
    doneState(false);
    document.getElementById('dCode').textContent = code;
    document.getElementById('dWhen').textContent = when + ' · ' + name;
    var dl = document.getElementById('dLines'); dl.innerHTML = '';
    Object.keys(cart).forEach(function(k){ var li = document.createElement('li'); li.innerHTML = '<span>' + cart[k] + '× ' + MENU[k].n + '</span><span>' + eur(cart[k]*MENU[k].p) + '</span>'; dl.appendChild(li); });
    var tl = document.createElement('li'); tl.innerHTML = '<b>Total</b><b>' + eur(total()) + '</b>'; dl.appendChild(tl);
    document.getElementById('stepCart').hidden = true; document.getElementById('stepDone').hidden = false;
  };
  /* o carrinho só se esvazia quando o cliente confirma que enviou a mensagem */
  var waUrl = '';
  function doneState(ok){
    var i = document.getElementById('dIcon'); if (!i) return;
    i.textContent = ok ? '✓' : '…'; i.classList.toggle('wait', !ok);
    document.getElementById('dHead').textContent = ok ? 'Pedido enviado' : 'Falta só carregar em enviar no WhatsApp';
    document.getElementById('dWait').hidden = ok; document.getElementById('dOk').hidden = !ok;
  }
  if ($('dSent')){
    $('dSent').onclick = function(){ cart = {}; save(); doneState(true); };
    $('dAgain').onclick = function(){ if (waUrl) window.open(waUrl, '_blank', 'noopener'); };
    $('dBack').onclick = function(){ document.getElementById('stepCart').hidden = false; document.getElementById('stepDone').hidden = true; };
  }
  document.getElementById('newOrder').onclick = function(){
    document.getElementById('stepCart').hidden = false; document.getElementById('stepDone').hidden = true; render(); closeCart();
  };

  /* bolos inteiros */
  var ckd = $('ckd'), dmin = new Date(Date.now() + 2*864e5);
  if (ckd){
  ckd.min = dmin.toISOString().slice(0,10);
  document.getElementById('cakeForm').addEventListener('submit', function(e){
    e.preventDefault();
    var n = document.getElementById('ckn').value.trim(), ph = document.getElementById('ckp').value.trim(), d = ckd.value, er = document.getElementById('ckErr');
    er.style.color = ''; if (!n || ph.replace(/\D/g,'').length < 9 || !d){ er.textContent = 'Preenche a data, o nome e o telefone.'; return; }
    if (d < ckd.min){ er.textContent = 'Precisamos de pelo menos 48h. Escolhe uma data a partir de ' + ckd.min.split('-').reverse().join('/') + '.'; return; }
    er.textContent = '';
    var msg = 'Olá The Layers! Queria encomendar um bolo inteiro.\n\nBolo: ' + document.getElementById('ck').value + '\nTamanho: ' + document.getElementById('cks').value + '\nPara: ' + d.split('-').reverse().join('/') + '\nNome: ' + n + '\nTelefone: ' + ph;
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    er.style.color = 'var(--ink)'; er.textContent = 'Pedido enviado. Respondemos com o preço e a confirmação.';
  });
  }
  render();

  /* prato a prato */
  var PV = [
    ['twist','twist','Brunch',['Omelete enrolada','Brioche tostado','Verdes','Pickles da casa']],
    ['salmon','salmao','Brunch',['Salmão curado','Ricotta','Endro','Alcaparras']],
    ['matcha','pv-matcha','Frio',['Matcha batido','Leite','Muito gelo']],
    ['ovos','ovos','Brunch',['Ovos cozidos','Abacate','Fruta','Pão de fermentação lenta']],
    ['icedlatte','d-iced-latte','Frio',['Espresso duplo','Leite gelado']],
    ['salada','salada','Brunch',['Feijão branco','Molho verde','Tomate','Cebola em pickle']],
    ['icedtea','d-iced-tea','Frio',['Chá de laranja','Laranja desidratada']],
    ['granola','granola','Brunch',['Iogurte','Granola crocante','Pêssego','Maracujá']],
    ['picante','pv-picante','Da estação',['Frutos vermelhos','Malagueta','Gelo']],
    ['coldbrew','pv-cold-brew','Frio',['Extração a frio','12 horas','Suave']],
    [{n:'Tuna tataki', p:'16€'},'tuna','Sex–Sáb · noite',['Atum selado','Legumes coloridos','Fatiado fino']],
    [{n:'Cocktails', p:'desde 10€'},'cocktail','Sex–Sáb · noite',['Negroni','Margarita','Lychee gin tónico']],
    [{n:'Amêndoa picante', p:'5€'},'amendoa','Sex–Sáb · noite',['Amêndoa tostada','Chili']],
    [{n:'Vinho a copo', p:'desde 7,5€'},'spritz','Sex–Sáb · noite',['Branco','Pét-nat','Tinto','Laranja']]
  ];
  var pvGrid = $('pvGrid'), pvSec = $('provar'), pvCur = null;
  if (pvGrid){
  function pvShow(i, tile){
    var d = PV[i], dish = typeof d[0] === 'string' ? MENU[d[0]] : d[0];
    pvSec.classList.add('picked');
    document.getElementById('pvWhen').textContent = d[2];
    document.getElementById('pvName').textContent = dish.n;
    document.getElementById('pvIng').innerHTML = d[3].map(function(x){ return '<li>' + x + '</li>'; }).join('');
    document.getElementById('pvPrice').textContent = typeof dish.p === 'number' ? eur(dish.p) : dish.p;
    var b = document.getElementById('pvAdd'); b.hidden = typeof d[0] !== 'string'; pvCur = typeof d[0] === 'string' ? d[0] : null;
    pvGrid.querySelectorAll('.pv-t').forEach(function(t){ t.setAttribute('aria-pressed', t === tile); });
  }
  PV.forEach(function(d, i){
    var dish = typeof d[0] === 'string' ? MENU[d[0]] : d[0], li = document.createElement('li');
    li.innerHTML = '<button class="pv-t" type="button" aria-pressed="false" aria-label="' + dish.n + '"><img src="assets/menu/' + d[1] + '.webp" alt="" loading="lazy" decoding="async">' + (i % 5 === 2 ? '<span class="tg">' + d[2] + '</span>' : '') + '</button>';
    var t = li.firstChild;
    t.addEventListener('click', function(){ pvShow(i, t); });
    t.addEventListener('mouseenter', function(){ if (matchMedia('(hover:hover) and (min-width:900px)').matches) pvShow(i, t); });
    pvGrid.appendChild(li);
  });
  var more = document.createElement('li');
  more.innerHTML = '<a class="pv-t more" href="#carta"><div><span>E muito<br>mais</span><small>A carta completa ↓</small></div></a>';
  pvGrid.appendChild(more);
  document.getElementById('pvAdd').onclick = function(){ if (pvCur){ add(pvCur, 1); this.textContent = 'Adicionado ✓'; var b = this; setTimeout(function(){ b.textContent = 'Adicionar +'; }, 1200); } };
  /* autocolante que segue o cursor */
  var yum = document.getElementById('yum');
  if (matchMedia('(hover:hover)').matches){
    pvGrid.addEventListener('mousemove', function(e){
      var on = !!e.target.closest('.pv-t:not(.more)');
      yum.classList.toggle('on', on);
      yum.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) scale(' + (on ? 1 : .4) + ') rotate(-10deg)';
    });
    pvGrid.addEventListener('mouseleave', function(){ yum.classList.remove('on'); });
  }
  }

  /* monta o teu */
  var BYO = {
    drink:[['espresso','Espresso'],['cappuccino','Cappuccino'],['latte','Latte'],['caramel','Salted caramel'],['capuorange','Capuorange'],['icedlatte','Iced latte'],['matcha','Matcha']],
    milk:[['vaca','Vaca'],['aveia','Aveia'],['amêndoa','Amêndoa'],['sem','Sem leite']],
    sweet:[['bun','Cinnamon bun'],['basque','Basque'],['carrot','Carrot cake'],['waffle','Waffle cake'],['ck-limao','Cookie limão'],['','Nada, obrigado']]
  };
  var pick = {drink:'latte', milk:'vaca', sweet:'bun'};
  if ($('byoAdd')){
  document.querySelectorAll('.byo-step').forEach(function(st){
    var k = st.getAttribute('data-step'), box = st.querySelector('.opts');
    BYO[k].forEach(function(o){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'opt';
      b.innerHTML = o[1] + (MENU[o[0]] ? '<small>' + eur(MENU[o[0]].p) + '</small>' : '');
      b.setAttribute('aria-pressed', pick[k] === o[0]);
      b.onclick = function(){ pick[k] = o[0]; box.querySelectorAll('.opt').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); byoRender(); };
      box.appendChild(b);
    });
  });
  /* o leite escolhido aparece sempre; o Capuorange (espresso com sumo de laranja) não leva leite */
  function byoId(){
    if (pick.drink === 'capuorange') return 'capuorange';
    if (pick.drink === 'espresso' && pick.milk === 'sem') return 'espresso';
    return pick.drink + '|' + pick.milk;
  }
  var milkBox = document.querySelector('.byo-step[data-step="milk"]');
  function byoRender(){
    var id = byoId(); variant(id);
    if (milkBox){ var noMilk = pick.drink === 'capuorange'; milkBox.classList.toggle('off', noMilk);
      milkBox.querySelectorAll('.opt').forEach(function(x){ x.disabled = noMilk; }); }
    var t = MENU[id].p + (pick.sweet ? MENU[pick.sweet].p : 0);
    document.getElementById('byoTxt').innerHTML = MENU[id].n + (pick.sweet ? '<span>+ ' + MENU[pick.sweet].n + '</span>' : '<span>sem doce</span>');
    document.getElementById('byoAdd').textContent = 'Adicionar · ' + eur(t);
  }
  document.getElementById('byoAdd').onclick = function(){
    var id = byoId(); variant(id); add(id, 1); if (pick.sweet) add(pick.sweet, 1);
    var b = this, old = b.textContent; b.textContent = 'Adicionado ✓'; setTimeout(function(){ byoRender(); }, 1300);
  };
  byoRender();
  }

  /* deck de fotos */
  var slides = [
    {img:'assets/ig/horario.webp', alt:'Placa da porta: the LAYERS, the world is a layer cake', t:'Na porta está escrito <b>“the world is a layer cake”</b>. Cá dentro, levamos isso à letra.'},
    {img:'assets/ig/sala-luz.webp', alt:'Sala com candeeiros laranja e chão de azulejo', t:'Candeeiros laranja, azulejo branco e mesas grandes. Uma <b>sala de estar</b> no meio da avenida.'},
    {img:'assets/ig/mural-portatil.webp', alt:'Cliente ao portátil debaixo do mural ilustrado', t:'Traz o portátil: <b>Wi‑Fi grátis</b>, tomadas e café para a tarde toda, debaixo do nosso mural.'},
    {img:'assets/ig/cao-camisola.webp', alt:'Cão de camisola na esplanada', t:'Os patudos também são <b>clientes da casa</b>. Há água fresca e festas garantidas.'}
  ];
  var deck = $('deck');
  if (deck){
  var slideT = document.getElementById('slideT'), count = document.getElementById('count');
  var cards = slides.map(function(s, i){
    var c = document.createElement('div'); c.className = 'card';
    c.innerHTML = '<img src="'+s.img+'" alt="'+s.alt+'" loading="lazy" draggable="false">';
    deck.appendChild(c); return c;
  });
  var idx = 0;
  function layout(){
    cards.forEach(function(c, i){
      var pos = (i - idx + cards.length) % cards.length;
      c.style.zIndex = cards.length - pos;
      c.style.transform = 'translate(' + (pos*14) + 'px,' + (pos*-8) + 'px) rotate(' + (pos*3.5) + 'deg) scale(' + (1 - pos*.035) + ')';
      c.style.opacity = pos > 3 ? 0 : 1;
      c.setAttribute('aria-hidden', pos !== 0);
    });
    slideT.classList.add('swap');
    setTimeout(function(){ slideT.innerHTML = slides[idx].t; slideT.classList.remove('swap'); }, 200);
    count.textContent = String(idx+1).padStart(2,'0') + ' / ' + String(slides.length).padStart(2,'0');
  }
  function go(d){ idx = (idx + d + cards.length) % cards.length; layout(); }
  document.getElementById('next').addEventListener('click', function(){ go(1); });
  document.getElementById('prev').addEventListener('click', function(){ go(-1); });
  var sx = 0, dx = 0, drag = null;
  deck.addEventListener('pointerdown', function(e){
    var top = cards[idx]; if (!top.contains(e.target)) return;
    drag = top; sx = e.clientX; dx = 0; top.classList.add('dragging'); top.setPointerCapture(e.pointerId);
  });
  deck.addEventListener('pointermove', function(e){
    if (!drag) return; dx = e.clientX - sx;
    drag.style.transform = 'translate(' + dx + 'px,' + (Math.abs(dx)*-.05) + 'px) rotate(' + (dx*.05) + 'deg)';
  });
  function end(){
    if (!drag) return; drag.classList.remove('dragging');
    var d = dx; drag = null;
    if (Math.abs(d) > 70) go(d < 0 ? 1 : -1); else layout();
  }
  deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end);
  layout();
  }
})();

/* idiomas: o site é escrito em português; as outras 5 línguas são traduzidas na própria página (Google), sem sair do site */
(function(){
  var m = document.cookie.match(/googtrans=\/pt\/([a-z]{2})/), cur = m ? m[1] : 'pt';
  function setCookie(v){
    var exp = v ? '' : ';expires=Thu, 01 Jan 1970 00:00:00 GMT', h = location.hostname;
    document.cookie = 'googtrans=' + (v || '') + ';path=/' + exp;
    if (h.indexOf('.') > 0) document.cookie = 'googtrans=' + (v || '') + ';path=/;domain=.' + h.split('.').slice(-2).join('.') + exp;
  }
  function go(l){ if (l === cur) return; setCookie(l === 'pt' ? '' : '/pt/' + l); location.reload(); }
  document.querySelectorAll('[data-lang]').forEach(function(a){
    var l = a.getAttribute('data-lang'); a.href = '#';
    if (l === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    a.classList.add('notranslate');
    a.onclick = function(e){ e.preventDefault(); go(l); };
  });
  document.querySelectorAll('.srow, .logo, .bp-route, .bp-q, .dd q').forEach(function(x){ x.classList.add('notranslate'); });
  if (cur !== 'pt'){
    document.documentElement.lang = cur;
    var CARTA = {en:'Menu', es:'Carta', fr:'Carte', de:'Speisekarte', it:'Menù'};
    document.querySelectorAll('.bar .lnk[href="menu.html"]').forEach(function(a){ a.textContent = CARTA[cur]; a.classList.add('notranslate'); });
    /* faixas animadas: as letras estao separadas, por isso traduzimos nos */
    var BANDS = {
      'café & brunch':    {en:'Coffee & brunch', es:'Café y brunch', fr:'Café & brunch', de:'Kaffee & Brunch', it:'Caffè & brunch'},
      'bolos em camadas': {en:'Layer cakes', es:'Tartas por capas', fr:'Gâteaux à étages', de:'Schichttorten', it:'Torte a strati'},
      'vinho à sexta':    {en:'Wine on Fridays', es:'Vino los viernes', fr:'Vin le vendredi', de:'Freitags Wein', it:'Vino il venerdì'},
      'todos os dias':    {en:'every day', es:'todos los días', fr:'tous les jours', de:'jeden Tag', it:'tutti i giorni'},
      'cães bem-vindos':  {en:'dogs welcome', es:'perros bienvenidos', fr:'chiens bienvenus', de:'Hunde willkommen', it:'cani benvenuti'},
      'wi-fi & tomadas':  {en:'wi-fi & sockets', es:'wi-fi y enchufes', fr:'wi-fi & prises', de:'WLAN & Steckdosen', it:'wi-fi & prese'}
    };
    document.querySelectorAll('.srow .bw').forEach(function(sp){
      var t = BANDS[sp.textContent.trim().toLowerCase()]; if (t && t[cur]) sp.textContent = t[cur];
    });
    document.querySelectorAll('.srow .trk > span').forEach(function(sp){
      var key = sp.textContent.replace(/\s+/g, ' ').trim().toLowerCase(), t = BANDS[key] && BANDS[key][cur];
      if (!t) return;
      var letters = sp.querySelectorAll('.lw, .lb');
      if (!letters.length){ sp.textContent = t; return; }
      var cls = [].map.call(letters, function(l){ return l.className; }), amp = sp.querySelector('.sc'), html = '', k = 0;
      t.split('').forEach(function(ch){
        if (ch === ' ') html += ' ';
        else if (ch === '&' && amp){ html += amp.outerHTML; }
        else html += '<span class="' + cls[k++ % cls.length] + '">' + ch.replace('&', '&amp;') + '</span>';
      });
      sp.innerHTML = html;
    });
    /* titulos em duas partes (contorno + destaque): traducao feita a mao, o tradutor partia o sentido */
    var HEADS = {
      'café, brunch|e bolos em camadas.|todos os dias.': {en:['Coffee, brunch','and layer cakes.','Every day.'], es:['Café, brunch','y tartas por capas.','Todos los días.'], fr:['Café, brunch','et gâteaux à étages.','Tous les jours.'], de:['Kaffee, Brunch','und Schichttorten.','Jeden Tag.'], it:['Caffè, brunch','e torte a strati.','Tutti i giorni.']},
      'escolhe a tua|camada': {en:['Choose your','layer'], es:['Elige tu','capa'], fr:['Choisis ton','étage'], de:['Wähle deine','Schicht'], it:['Scegli il tuo','strato']},
      'as nossas|camadas': {en:['Our','layers'], es:['Nuestras','capas'], fr:['Nos','étages'], de:['Unsere','Schichten'], it:['I nostri','strati']},
      'uma sala de estar|na avenida': {en:['A living room','on the avenue'], es:['Una sala de estar','en la avenida'], fr:['Un salon','sur l’avenue'], de:['Ein Wohnzimmer','an der Avenida'], it:['Un salotto','sul viale']},
      'frases da|casa': {en:['Sayings from the','house'], es:['Frases de la','casa'], fr:['Les phrases de la','maison'], de:['Sprüche aus dem','Haus'], it:['Frasi della','casa']},
      'manhãs de panquecas,|noites de vinho.': {en:['Pancake mornings,','wine nights.'], es:['Mañanas de tortitas,','noches de vino.'], fr:['Matins pancakes,','soirées vin.'], de:['Pancake-Morgen,','Weinabende.'], it:['Mattine di pancake,','serate di vino.']},
      'vê o que está|a sair do balcão|antes de todos.': {en:['See what’s','coming off the counter','before anyone else.'], es:['Mira lo que','sale de la barra','antes que nadie.'], fr:['Vois ce qui','sort du comptoir','avant tout le monde.'], de:['Sieh, was','frisch vom Tresen kommt,','vor allen anderen.'], it:['Guarda cosa','esce dal bancone','prima di tutti.']}
    };
    var HPAL = ['var(--lilac)','var(--yellow)','var(--red)','var(--pink)','var(--green)','var(--blue)'];
    document.querySelectorAll('h1, h2').forEach(function(h){
      if (!h.querySelector('.x')) return;
      var parts = [].filter.call(h.children, function(c){ return c.tagName === 'SPAN'; });
      var key = parts.map(function(c){ return c.textContent.replace(/\s+/g, ' ').trim().toLowerCase(); }).join('|'), t = HEADS[key] && HEADS[key][cur];
      if (!t) return;
      h.classList.add('notranslate');
      parts.forEach(function(c, i){
        if (!c.classList.contains('x')){ c.textContent = t[i]; return; }
        c.textContent = ''; var n = 0;
        t[i].split(/(\s+)/).forEach(function(word){
          if (!word) return;
          if (/^\s+$/.test(word)){ c.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.style.whiteSpace = 'nowrap';
          word.split('').forEach(function(ch){ var e = document.createElement('span'); e.className = 'ch'; e.textContent = ch; e.style.setProperty('--lc', HPAL[(n++) % HPAL.length]); w.appendChild(e); });
          c.appendChild(w);
        });
      });
    });
    /* horas (9h–17h) ficam como estao: o tradutor parte-as */
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), re = /\d{1,2}h\s?[–-]\s?\d{1,2}h/, nodes = [], n;
    while ((n = tw.nextNode())) if (re.test(n.nodeValue) && !n.parentNode.closest('script,style,.notranslate')) nodes.push(n);
    nodes.forEach(function(t){
      var m2 = t.nodeValue.match(re), r = t.splitText(m2.index); r.splitText(m2[0].length);
      var w = document.createElement('span'); w.className = 'notranslate'; r.parentNode.replaceChild(w, r); w.appendChild(r);
    });
    /* a pagina fica escondida ate a traducao estar feita: nunca se ve o portugues a piscar */
    (function(){
      var root = document.documentElement, ref = document.querySelector('.bar .lnk[href="casa.html"]'), t0 = Date.now();
      function show(){ document.dispatchEvent(new Event('trdone')); root.classList.remove('tr-wait'); }
      (function wait(){
        var done = root.classList.contains('translated-ltr') && (!ref || ref.textContent.trim().toLowerCase() !== 'a casa');
        if (done) return setTimeout(show, 60);
        if (Date.now() - t0 > 3000) return show();
        setTimeout(wait, 40);
      })();
    })();
    window.gtInit = function(){ new google.translate.TranslateElement({pageLanguage:'pt', includedLanguages:'en,es,fr,de,it', autoDisplay:false}, 'gtEl'); };
    var d = document.createElement('div'); d.id = 'gtEl'; d.hidden = true; document.body.appendChild(d);
    var sc = document.createElement('script'); sc.src = 'https://translate.google.com/translate_a/element.js?cb=gtInit'; sc.async = true; sc.onerror = function(){ document.documentElement.classList.remove('tr-wait'); }; document.body.appendChild(sc);
  }
  var b = document.getElementById('langBtn'), ul = document.getElementById('langList');
  if (!b) return;
  document.getElementById('langCur').textContent = cur.toUpperCase();
  b.classList.add('notranslate');
  function set(o){ ul.hidden = !o; b.setAttribute('aria-expanded', o); }
  b.onclick = function(e){ e.stopPropagation(); set(ul.hidden); };
  document.addEventListener('click', function(e){ if (!ul.hidden && !ul.contains(e.target)) set(false); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !ul.hidden){ set(false); b.focus(); } });
})();

/* ancoras: o destino fica sempre enquadrado logo abaixo da barra, mesmo que imagens e letras carreguem depois do salto */
(function(){
  function off(){ var b = document.querySelector('.bar'); return (b ? b.getBoundingClientRect().height : 64) + 12; }
  function go(id, smooth){
    var t = id && document.getElementById(id); if (!t) return false;
    var ty = 0, tf = getComputedStyle(t).transform;
    if (tf && tf !== 'none' && window.DOMMatrix) ty = new DOMMatrix(tf).m42;
    var y = t.getBoundingClientRect().top - ty + scrollY - off();
    window.scrollTo({top: Math.max(0, y), behavior: smooth ? 'smooth' : 'auto'});
    return true;
  }
  var h = decodeURIComponent(location.hash.slice(1));
  if (h && document.getElementById(h)){
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    var userMoved = false, stop = function(){ userMoved = true; };
    ['wheel','touchstart','keydown'].forEach(function(e){ addEventListener(e, stop, {once:true, passive:true}); });
    var fix = function(){ if (!userMoved) go(h); };
    fix(); addEventListener('load', function(){ fix(); setTimeout(fix, 300); setTimeout(fix, 900); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fix);
    document.addEventListener('trdone', function(){ fix(); setTimeout(fix, 150); });
  }
  /* link para a propria pagina (sem #): sobe ao topo de imediato, sem recarregar */
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || a.target === '_blank') return;
    var u = new URL(a.getAttribute('href'), location.href);
    if (u.origin !== location.origin || u.pathname !== location.pathname || u.hash) return;
    e.preventDefault();
    if (document.body.classList.contains('menu-open')) document.getElementById('menuBtn').click();
    window.scrollTo({top: 0, behavior: 'auto'});
  });
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a || e.defaultPrevented) return;
    var u = new URL(a.getAttribute('href'), location.href);
    if (u.pathname !== location.pathname || !u.hash || u.hash === '#') return;
    var id = decodeURIComponent(u.hash.slice(1)); if (!document.getElementById(id)) return;
    e.preventDefault(); history.pushState(null, '', u.hash);
    var b = document.body;
    if (b.classList.contains('menu-open')){ document.getElementById('menuBtn').click(); setTimeout(function(){ go(id, false); }, 60); }
    else go(id, false);
  });
})();

/* sobre nos: abre e fecha com animacao, e a pagina desliza ate la */
(function(){
  var d = document.getElementById('sobre'); if (!d) return;
  var s = d.querySelector('summary'), busy = false;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function barH(){ var b = document.querySelector('.bar'); return b ? b.getBoundingClientRect().height : 0; }
  function glide(){
    var y0 = scrollY, y1 = d.getBoundingClientRect().top + scrollY - barH(), t0 = performance.now(), dur = 750;
    if (reduce){ window.scrollTo(0, y1); return; }
    (function step(now){ var t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
      window.scrollTo(0, y0 + (y1 - y0) * e); if (t < 1) requestAnimationFrame(step); })(t0);
  }
  s.addEventListener('click', function(e){
    e.preventDefault(); if (busy) return;
    var closed = s.offsetHeight;
    if (!d.open){
      d.open = true;
      if (reduce || !d.animate){ glide(); return; }
      var full = d.scrollHeight; busy = true;
      d.style.overflow = 'hidden';
      var a = d.animate({height: [closed + 'px', full + 'px']}, {duration: 650, easing: 'cubic-bezier(.22,1,.36,1)'});
      var inner = d.querySelector('.hs');
      if (inner) inner.animate({opacity: [0, 1], transform: ['translateY(30px)', 'none']}, {duration: 700, delay: 120, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards'});
      glide();
      a.onfinish = function(){ d.style.overflow = ''; busy = false; };
    } else {
      if (reduce || !d.animate){ d.open = false; return; }
      busy = true; d.style.overflow = 'hidden';
      var a2 = d.animate({height: [d.offsetHeight + 'px', closed + 'px']}, {duration: 450, easing: 'cubic-bezier(.4,0,.2,1)'});
      a2.onfinish = function(){ d.open = false; d.style.overflow = ''; busy = false; };
    }
  });
  if (location.hash === '#sobre' || location.hash === '#historia'){ d.open = true; }
})();

/* separadores da carta: tira a sombra quando ja se chegou ao fim */
document.querySelectorAll('.tabs').forEach(function(t){
  function chk(){ t.classList.toggle('at-end', t.scrollLeft + t.clientWidth >= t.scrollWidth - 4); }
  t.addEventListener('scroll', chk, {passive:true}); addEventListener('resize', chk); chk();
});
