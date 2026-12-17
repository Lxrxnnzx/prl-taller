(function(){
  var $ = function(id){ return document.getElementById(id); };

  var DB = { found: [], misses: [], chk: {}, hist: [], trivBest: 0, simBest: 0, bit: [], pin: PIN };
  try{ var raw = localStorage.getItem('prl_v2'); if(raw) DB = Object.assign(DB, JSON.parse(raw)); }catch(e){}
  function save(){ try{ localStorage.setItem('prl_v2', JSON.stringify(DB)); }catch(e){} }
  function today(){ var d = new Date(); return d.toLocaleDateString('es-ES') + ' ' + d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}); }

  var nav = $('nav');
  nav.innerHTML = '';
  MODS.forEach(function(m){
    var b = document.createElement('button');
    b.dataset.k = m[0];
    b.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+m[2]+'"/></svg><span>'+m[1]+'</span>';
    b.onclick = function(){ go(m[0]); };
    nav.appendChild(b);
  });
  function go(k){
    MODS.forEach(function(m){ $('s-'+m[0]).classList.toggle('on', m[0]===k); });
    Array.prototype.forEach.call(nav.children, function(b){
      if(b.dataset.k===k) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current');
    });
    $('tTitle').textContent = TITLES[k][0];
    $('tSub').textContent = TITLES[k][1];
    window.scrollTo({top:0, behavior:'smooth'});
    if(k==='informe') buildInf();
    if(k==='rcp') buildRcp();
  }
  $('cFecha').textContent = today();

  function pct(){
    var a = DB.found.length/10, b = countChk()/12, c = DB.trivBest/10, d = DB.simBest/6;
    return Math.round(((a+b+c+d)/4)*100);
  }
  function refresh(){
    $('cRiesgo').textContent = 'Riesgos ' + DB.found.length + '/10';
    $('kRiesgo').textContent = DB.found.length + '/10';
    $('kChk').textContent = Math.round(countChk()/12*100) + ' %';
    $('kTriv').textContent = DB.trivBest + '/10';
    $('kSim').textContent = DB.simBest + '/6';
    $('sidePct').textContent = 'Progreso global: ' + pct() + ' %';
    $('cRiesgo').className = 'chip' + (DB.found.length===10 ? ' ok' : ' warn');
    save();
  }
  var tilesBox = $('tiles');
  tilesBox.innerHTML = '';
  TILES.forEach(function(t){
    var b = document.createElement('button');
    b.className = 'tile';
    b.innerHTML = '<b>'+t[1]+'</b><span>'+t[2]+'</span>';
    b.onclick = function(){ go(t[0]); };
    tilesBox.appendChild(b);
  });

  var modal = $('modal');
  function openM(title, html){
    $('mTitle').textContent = title;
    $('mBody').innerHTML = html;
    modal.classList.add('on');
    var f = modal.querySelector('input, button.pri');
    if(f) f.focus();
  }
  function closeM(){ modal.classList.remove('on'); }
  $('mClose').onclick = closeM;
  modal.onclick = function(e){ if(e.target===modal) closeM(); };
  document.addEventListener('keydown', function(e){ if(e.key==='Escape') closeM(); });

  function source(){ return '<!DOCTYPE html>\n' + document.documentElement.outerHTML; }
  $('btnDownload').onclick = function(){
    try{
      var blob = new Blob([source()], {type:'text/html;charset=utf-8'});
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'index.html';
      document.body.appendChild(a); a.click(); a.remove();
      $('dlMsg').textContent = 'Copia de index.html descargada. Necesita las carpetas css y js al lado.';
    }catch(e){
      $('dlMsg').textContent = 'El navegador bloqueó la descarga. Usa «Copiar código fuente».';
    }
  };
  $('btnCopy').onclick = function(){
    openM('Código fuente de esta página', '<p class="muted">Solo el HTML. Los estilos y la lógica están en css/estilos.css y js/app.js.</p><textarea class="mono" id="srcOut" style="min-height:300px" readonly></textarea><div class="row" style="margin-top:8px"><button class="pri" id="srcSel">Seleccionar todo</button></div>');
    $('srcOut').value = source();
    $('srcSel').onclick = function(){ $('srcOut').focus(); $('srcOut').select(); try{ document.execCommand('copy'); $('srcSel').textContent = 'Copiado'; }catch(e){} };
  };

  $('btnProfesor').onclick = function(){
    openM('Modo profesor', '<label class="f" for="pin">PIN</label><input type="password" id="pin" placeholder="' + DB.pin + '" inputmode="numeric"><p class="muted" style="margin-top:8px">PIN por defecto: ' + PIN + '. Cámbialo en js/datos.js.</p><div class="row" style="margin-top:8px"><button class="pri" id="pinOk">Entrar</button></div><div id="pinMsg" class="muted"></div>');
    $('pinOk').onclick = function(){
      if($('pin').value.trim() !== DB.pin){ $('pinMsg').textContent = 'PIN incorrecto.'; return; }
      openM('Panel del profesor', '<ul><li>Riesgos marcados: ' + DB.found.length + '/10</li><li>Checklist: ' + countChk() + '/12</li><li>Mejor trivial: ' + DB.trivBest + '/10</li><li>Mejor simulacro: ' + DB.simBest + '/6</li><li>Registros de turno: ' + DB.hist.length + '</li><li>Entradas de bitácora: ' + DB.bit.length + '</li></ul><p class="muted">Soluciones: salida bloqueada, extintor tapado, operario sin casco, amoladora sin resguardo, regleta sobrecargada, cables en el paso, escalera sin bloquear, cajas mal apiladas, charco sin señalizar, luminaria suelta.</p><div class="row"><button class="ghost" id="wipe">Borrar todo el progreso</button></div>');
      $('wipe').onclick = function(){
        DB = { found: [], misses: [], chk: {}, hist: [], trivBest: 0, simBest: 0, bit: [], pin: PIN };
        save(); location.reload();
      };
    };
  };

  var hits = $('hits'), detLog = $('detLog');
  function paintDet(){
    hits.innerHTML = '';
    HZ.concat(DEC).forEach(function(h){
      var isH = HZ.indexOf(h) > -1;
      var done = isH ? DB.found.indexOf(h.id) > -1 : DB.misses.indexOf(h.id) > -1;
      var g = document.createElementNS('http://www.w3.org/2000/svg','g');
      g.setAttribute('class','hit');
      var c = document.createElementNS('http://www.w3.org/2000/svg','circle');
      c.setAttribute('class','hz');
      c.setAttribute('cx',h.x); c.setAttribute('cy',h.y); c.setAttribute('r',24);
      c.setAttribute('fill', done ? (isH ? 'rgba(21,128,61,.3)' : 'rgba(185,28,28,.26)') : 'transparent');
      c.setAttribute('stroke', done ? (isH ? '#15803d' : '#b91c1c') : 'rgba(77,84,93,.4)');
      c.setAttribute('stroke-width','2');
      if(!done) c.setAttribute('stroke-dasharray','4 4');
      g.appendChild(c);
      g.onclick = function(){ pick(h); };
      hits.appendChild(g);
    });
    $('detState').textContent = DB.found.length + ' de 10';
    refresh();
  }
  function log(txt, cls){
    var d = document.createElement('div');
    d.className = cls; d.textContent = txt;
    detLog.insertBefore(d, detLog.firstChild);
  }
  function pick(h){
    if(HZ.indexOf(h) > -1){
      if(DB.found.indexOf(h.id) > -1) return;
      DB.found.push(h.id);
      log('Correcto: ' + h.t + '. ' + h.d, 'ok');
      if(DB.found.length === 10) log('Inspección completa. Pasa al checklist del turno.', 'ok');
    } else {
      if(DB.misses.indexOf(h.id) > -1) return;
      DB.misses.push(h.id);
      log('Fallo: ' + h.t + '. ' + h.d, 'no');
    }
    paintDet();
  }
  $('btnHint').onclick = function(){
    var pend = HZ.filter(function(h){ return DB.found.indexOf(h.id) < 0; });
    if(!pend.length){ log('No queda nada por encontrar.', 'ok'); return; }
    var h = pend[Math.floor(Math.random()*pend.length)];
    log('Pista: mira la zona de «' + h.t.toLowerCase() + '».', 'ok');
    var c = hits.children[HZ.indexOf(h)];
    if(c){ c.classList.add('pulse'); setTimeout(function(){ c.classList.remove('pulse'); }, 4000); }
  };
  $('btnResetDet').onclick = function(){ DB.found = []; DB.misses = []; detLog.innerHTML = ''; paintDet(); };

  var ITEMS = [].concat.apply([], GRUPOS.map(function(g){ return g[1]; }));
  function countChk(){ return ITEMS.filter(function(_, i){ return DB.chk[i]; }).length; }
  var chkList = $('chkList');
  chkList.innerHTML = '';
  GRUPOS.forEach(function(g){
    var h = document.createElement('div');
    h.className = 'grp'; h.textContent = g[0];
    chkList.appendChild(h);
    g[1].forEach(function(txt){
      var i = ITEMS.indexOf(txt);
      var row = document.createElement('label');
      row.className = 'item';
      var cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = !!DB.chk[i];
      cb.onchange = function(){ DB.chk[i] = cb.checked; updChk(); };
      var sp = document.createElement('span'); sp.textContent = txt;
      row.appendChild(cb); row.appendChild(sp);
      chkList.appendChild(row);
    });
  });
  function updChk(){
    var n = countChk(), pc = Math.round(n/ITEMS.length*100);
    $('chkBar').style.width = pc + '%';
    $('chkBarWrap').setAttribute('aria-valuenow', n);
    $('chkMsg').textContent = n + ' de ' + ITEMS.length + (n===ITEMS.length ? ' · turno listo' : '');
    refresh();
  }
  $('btnCerrarTurno').onclick = function(){
    var n = countChk();
    DB.hist.unshift({f: today(), n: n});
    DB.hist = DB.hist.slice(0,10);
    save(); renderHist();
    var d = document.createElement('div');
    d.className = 'fb ' + (n===ITEMS.length ? 'ok' : 'no');
    d.textContent = n === ITEMS.length ? 'Turno cerrado al 100 %. Registro guardado.' : 'Turno cerrado con ' + n + ' de ' + ITEMS.length + '. Revisa lo pendiente.';
    $('hist').prepend(d);
  };
  function renderHist(){
    var box = $('hist');
    Array.prototype.slice.call(box.querySelectorAll('.reg')).forEach(function(x){ x.remove(); });
    DB.hist.forEach(function(h){
      var d = document.createElement('div');
      d.className = 'reg muted';
      d.textContent = h.f + ' · ' + h.n + '/12 comprobados';
      box.appendChild(d);
    });
  }
  $('btnResetChk').onclick = function(){
    DB.chk = {};
    Array.prototype.forEach.call(chkList.querySelectorAll('input'), function(c){ c.checked = false; });
    updChk();
  };
  renderHist(); updChk();

  var qOrder = [], qi = 0, qs = 0, qTimer = null, qLeft = 0;
  var trivBox = $('trivBox');
  function newRound(){
    qOrder = BANK.map(function(_, i){ return i; }).sort(function(){ return Math.random()-.5; }).slice(0,10);
    qi = 0; qs = 0; renderQ();
  }
  function renderQ(){
    clearInterval(qTimer);
    trivBox.innerHTML = '';
    if(qi >= qOrder.length){
      if(qs > DB.trivBest) DB.trivBest = qs;
      refresh();
      trivBox.innerHTML = '<p><strong>Resultado: ' + qs + ' de 10.</strong> ' + (qs >= 8 ? 'Nivel suficiente para entrar al taller.' : 'Repasa la guía y repite.') + '</p>';
      var b = document.createElement('button');
      b.className = 'pri'; b.textContent = 'Nueva ronda';
      b.onclick = newRound;
      trivBox.appendChild(b);
      return;
    }
    var it = BANK[qOrder[qi]];
    var meta = document.createElement('div');
    meta.className = 'row';
    meta.style.justifyContent = 'space-between';
    meta.innerHTML = '<span class="chip">Pregunta ' + (qi+1) + ' de 10</span><span class="chip" id="qTime">20 s</span>';
    var q = document.createElement('p'); q.style.marginTop = '10px'; q.style.fontWeight = '500'; q.textContent = it[0];
    trivBox.appendChild(meta); trivBox.appendChild(q);
    var answered = false;
    it[1].forEach(function(txt, i){
      var b = document.createElement('button');
      b.className = 'opt'; b.textContent = txt;
      b.onclick = function(){ if(answered) return; answered = true; answer(i, it); };
      trivBox.appendChild(b);
    });
    qLeft = 20;
    qTimer = setInterval(function(){
      qLeft--;
      var t = $('qTime');
      if(t) t.textContent = qLeft + ' s';
      if(qLeft <= 0){ clearInterval(qTimer); if(!answered){ answered = true; answer(-1, it); } }
    }, 1000);
  }
  function answer(i, it){
    clearInterval(qTimer);
    var opts = trivBox.querySelectorAll('.opt');
    Array.prototype.forEach.call(opts, function(o){ o.disabled = true; });
    var ok = i === it[2];
    if(i > -1) opts[i].classList.add(ok ? 'good' : 'bad');
    if(!ok && i > -1) opts[it[2]].classList.add('good');
    if(ok) qs++;
    var f = document.createElement('div');
    f.className = 'fb ' + (ok ? 'ok' : 'no');
    f.textContent = (ok ? 'Correcto. ' : (i === -1 ? 'Tiempo agotado. ' : 'No. ')) + it[3];
    var n = document.createElement('button');
    n.className = 'pri'; n.textContent = qi === qOrder.length-1 ? 'Ver resultado' : 'Siguiente';
    n.onclick = function(){ qi++; renderQ(); };
    trivBox.appendChild(f); trivBox.appendChild(n);
  }

  var si = 0, ss = 0, simBox = $('simBox');
  function renderS(){
    simBox.innerHTML = '';
    if(si >= SIM.length){
      if(ss > DB.simBest) DB.simBest = ss;
      refresh();
      simBox.innerHTML = '<p><strong>Evacuación terminada: ' + ss + ' de 6 decisiones correctas.</strong></p>';
      var b = document.createElement('button');
      b.className = 'pri'; b.textContent = 'Repetir';
      b.onclick = function(){ si = 0; ss = 0; renderS(); };
      simBox.appendChild(b);
      return;
    }
    var it = SIM[si];
    var h = document.createElement('span'); h.className = 'chip'; h.textContent = 'Paso ' + (si+1) + ' de 6';
    var q = document.createElement('p'); q.style.marginTop = '10px'; q.style.fontWeight = '500'; q.textContent = it.q;
    simBox.appendChild(h); simBox.appendChild(q);
    it.o.forEach(function(txt, i){
      var b = document.createElement('button');
      b.className = 'opt'; b.textContent = txt;
      b.onclick = function(){
        Array.prototype.forEach.call(simBox.querySelectorAll('.opt'), function(o){ o.disabled = true; });
        var ok = i === it.a;
        b.classList.add(ok ? 'good' : 'bad');
        if(!ok) simBox.querySelectorAll('.opt')[it.a].classList.add('good');
        if(ok) ss++;
        var f = document.createElement('div'); f.className = 'fb ' + (ok?'ok':'no'); f.textContent = it.e;
        var n = document.createElement('button'); n.className = 'pri'; n.textContent = 'Continuar';
        n.onclick = function(){ si++; renderS(); };
        simBox.appendChild(f); simBox.appendChild(n);
      };
      simBox.appendChild(b);
    });
  }

  function renderGuia(filtro){
    var box = $('guiaBox');
    box.innerHTML = '';
    var f = (filtro||'').toLowerCase();
    var list = GUIA.filter(function(g){
      return !f || (g.n + ' ' + (g.d||'') + ' ' + (g.r||[]).join(' ') + ' ' + (g.m||[]).join(' ')).toLowerCase().indexOf(f) > -1;
    });
    if(!list.length){ box.innerHTML = '<p class="muted">Sin resultados para «' + filtro + '».</p>'; return; }
    list.forEach(function(g){
      var d = document.createElement('div');
      d.className = 'card';
      var p = document.createElement('p');
      p.style.fontWeight = '500'; p.style.margin = '0 0 4px'; p.textContent = g.n;
      d.appendChild(p);
      if(g.tipo === 'glos'){
        var t = document.createElement('p'); t.className = 'muted'; t.textContent = g.d; d.appendChild(t);
      } else {
        var pill = document.createElement('span');
        pill.className = 'pill'; pill.textContent = g.tipo === 'puesto' ? 'puesto' : 'ficha de herramienta';
        d.appendChild(pill);
        var a = document.createElement('p'); a.className = 'grp'; a.textContent = 'Riesgos';
        var u1 = document.createElement('ul');
        g.r.forEach(function(x){ var li = document.createElement('li'); li.textContent = x; u1.appendChild(li); });
        var b = document.createElement('p'); b.className = 'grp'; b.textContent = 'Medidas';
        var u2 = document.createElement('ul');
        g.m.forEach(function(x){ var li = document.createElement('li'); li.textContent = x; u2.appendChild(li); });
        d.appendChild(a); d.appendChild(u1); d.appendChild(b); d.appendChild(u2);
      }
      box.appendChild(d);
    });
  }
  $('busca').oninput = function(){ renderGuia(this.value); };

  var built = false;
  function buildRcp(){
    if(built) return; built = true;
    var box = $('rcpBox');
    var ol = document.createElement('ol');
    RCP.forEach(function(t){ var li = document.createElement('li'); li.textContent = t; ol.appendChild(li); });
    box.appendChild(ol);
    var n = document.createElement('p');
    n.className = 'muted';
    n.textContent = 'Si hay dos reanimadores, se alterna cada dos minutos. Con DESA disponible, encender y seguir sus instrucciones.';
    box.appendChild(n);
  }
  var ctx = null, metro = null, beats = 0;
  $('btnMetro').onclick = function(){
    if(!ctx){ try{ ctx = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){} }
    beats = 0; $('btnMetro').disabled = true; $('btnMetroStop').disabled = false;
    metro = setInterval(function(){
      beats++;
      $('beatCount').textContent = beats + ' compresiones · ' + (Math.floor(beats/30) >= 1 ? 'ciclo de 30 completado' : 'ciclo en curso');
      $('beat').classList.add('on');
      setTimeout(function(){ $('beat').classList.remove('on'); }, 90);
      if(ctx){
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 880; g.gain.value = .08;
        o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + .05);
      }
    }, 545);
  };
  $('btnMetroStop').onclick = function(){
    clearInterval(metro); $('btnMetro').disabled = false; $('btnMetroStop').disabled = true;
  };

  function buildInf(){
    var total = pct();
    $('infBox').innerHTML = '<ul>' +
      '<li>Riesgos detectados en inspección: ' + DB.found.length + '/10</li>' +
      '<li>Checklist del turno: ' + countChk() + '/12</li>' +
      '<li>Mejor resultado en trivial: ' + DB.trivBest + '/10</li>' +
      '<li>Mejor resultado en simulacro: ' + DB.simBest + '/6</li>' +
      '<li>Turnos cerrados registrados: ' + DB.hist.length + '</li>' +
      '<li>Progreso global: ' + total + ' %</li></ul>' +
      '<p class="muted">' + (total >= 80 ? 'Nivel alto: el equipo puede usar el puesto con supervisión.' : total >= 50 ? 'Nivel medio: repasar los módulos pendientes antes de la práctica.' : 'Nivel inicial: completar la inspección y el checklist.') + '</p>';
  }
  $('btnInfCopy').onclick = function(){
    var t = 'INFORME PRL · ' + today() + '\nRiesgos: ' + DB.found.length + '/10\nChecklist: ' + countChk() + '/12\nTrivial: ' + DB.trivBest + '/10\nSimulacro: ' + DB.simBest + '/6\nProgreso: ' + pct() + ' %\n';
    $('infOut').value = t;
    $('infOut').focus(); $('infOut').select();
    try{ document.execCommand('copy'); }catch(e){}
  };
  $('btnInfPrint').onclick = function(){ try{ window.print(); }catch(e){} };

  function esc(s){ return String(s||'').replace(/[&<>]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]; }); }
  var bList = $('bList');
  function renderB(){
    bList.innerHTML = '';
    if(!DB.bit.length){ bList.innerHTML = '<p class="muted">Sin entradas todavía.</p>'; return; }
    DB.bit.forEach(function(en, i){
      var d = document.createElement('div');
      d.className = 'card';
      d.innerHTML = '<p style="font-weight:500;margin:0 0 4px">' + esc(en.who) + '</p>' +
        '<p class="grp">Petición</p><p>' + esc(en.ask) + '</p>' +
        '<p class="grp">Respuesta</p><p>' + esc(en.got) + '</p>' +
        '<p class="grp">Cambio propio</p><p>' + esc(en.chg) + '</p>';
      var del = document.createElement('button');
      del.className = 'ghost sm'; del.textContent = 'Borrar';
      del.onclick = function(){ DB.bit.splice(i,1); save(); renderB(); };
      d.appendChild(del);
      bList.appendChild(d);
    });
  }
  $('bAdd').onclick = function(){
    var w = $('bWho').value.trim(), a = $('bAsk').value.trim(), g = $('bGot').value.trim(), c = $('bChg').value.trim();
    if(!w || !a || !c){ $('bWho').focus(); return; }
    DB.bit.push({who:w, ask:a, got:g, chg:c});
    ['bWho','bAsk','bGot','bChg'].forEach(function(id){ $(id).value = ''; });
    save(); renderB();
  };
  $('bExport').onclick = function(){
    var out = 'BITÁCORA PRL\n\n';
    DB.bit.forEach(function(en, i){
      out += (i+1) + '. ' + en.who + '\nPetición: ' + en.ask + '\nRespuesta: ' + en.got + '\nCambio propio: ' + en.chg + '\n\n';
    });
    $('bOut').value = out;
  };
  $('bJson').onclick = function(){
    $('bOut').value = JSON.stringify({bitacora: DB.bit, resultados: {riesgos: DB.found.length, trivial: DB.trivBest, simulacro: DB.simBest}}, null, 2);
  };

  paintDet(); renderGuia(''); renderS(); newRound(); renderB(); refresh();
  go('panel');
  if('serviceWorker' in navigator && location.protocol !== 'file:'){
    navigator.serviceWorker.register('./sw.js').catch(function(){});
  }
})();