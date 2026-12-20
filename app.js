// Arcimatti — interfaccia. Ogni telefono è il tavolo di un solo stregone.
// Una cosa alla volta: 1) scegli le carte  2) bersaglio e velocità  3) lancio  4) nuovo round.
(function () {
  var app = document.getElementById('app'), modal = document.getElementById('modal');
  var KEY = 'arcimatti-partita', KEYN = 'arcimatti-nomi', KEYH = 'arcimatti-aiuto-visto';
  var G = null, anim = false;
  try { G = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (G && !Array.isArray(G.hand)) G = null;
  if (G) setHP(G.others);

  function save() { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  // ---------- disegni ----------
  var SV = function (p) { return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + p + '</svg>'; };
  var GL = {
    passione: '<path d="M12 21.5s-8-4.8-10.2-10A5.6 5.6 0 0 1 12 6.2a5.6 5.6 0 0 1 10.2 5.3C20 16.7 12 21.5 12 21.5z"/>',
    sballo: '<path d="M12 1.5c1.2 3.6 3.4 5 3.4 8.4 0 2-1.5 3.6-3.4 3.6S8.6 11.9 8.6 9.9c0-3.4 2.2-4.8 3.4-8.4zM3 12.5c3.6-.2 6.3 1.6 7.4 4.6-3.4 1.3-7 .2-7.4-4.6zm18 0c-.4 4.8-4 5.9-7.4 4.6 1.1-3 3.8-4.8 7.4-4.6zM10.8 16h2.4v6.5h-2.4z"/>',
    tenebra: '<path d="M12 1.5a9 9 0 0 0-9 9c0 3.3 1.6 5.6 3.4 6.8v4.2h11.2v-4.2c1.8-1.2 3.4-3.5 3.4-6.8a9 9 0 0 0-9-9z"/><circle cx="8.6" cy="11" r="2.3" fill="#fff"/><circle cx="15.4" cy="11" r="2.3" fill="#fff"/>',
    rock: '<path d="M14 1L3.5 13.5h7.2L9.5 23 20.5 9.8h-7.2z"/>',
    caos: '<path d="M12 3.2a8.8 8.8 0 1 0 8.8 8.8h-3a5.8 5.8 0 1 1-5.8-5.8 3.2 3.2 0 1 1-3.2 3.2h-3A6.2 6.2 0 1 0 12 3.2z"/>'
  };
  var SY = {
    T: SV('<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2.8"/><circle cx="12" cy="12" r="3.4"/><path d="M12 0v5M12 19v5M0 12h5M19 12h5" stroke="currentColor" stroke-width="2.8"/>'),
    HP: SV('<path d="M12 21.5s-8-4.8-10.2-10A5.6 5.6 0 0 1 12 6.2a5.6 5.6 0 0 1 10.2 5.3C20 16.7 12 21.5 12 21.5z"/>'),
    SH: SV('<path d="M12 1.5l9 3.3v6.4c0 5.6-3.9 10.2-9 11.8-5.1-1.6-9-6.2-9-11.8V4.8z"/>'),
    CARD: SV('<rect x="5" y="2.5" width="14" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M9 12l3-4 3 4-3 4z"/>'),
    SKULL: SV(GL.tenebra.replace(/#fff/g, '#fff4d8')),
    DIE: SV('<rect x="2.5" y="2.5" width="19" height="19" rx="4.5" fill="#fff" stroke="currentColor" stroke-width="2.4"/><circle cx="8" cy="8" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="16" cy="16" r="1.9"/>'),
    D1: SV('<rect x="2.5" y="2.5" width="19" height="19" rx="4.5" fill="#fff" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="2.4"/>'),
    FAST: SV('<path d="M3 4l8 8-8 8V4zm9 0l8 8-8 8V4z"/>'),
    I: SV('<path d="M12 1l2.6 7.4L22 11l-7.4 2.6L12 21l-2.6-7.4L2 11l7.4-2.6z"/>'),
    E: SV('<path d="M9 2h6v2h-1v5l6 10a2 2 0 0 1-1.8 3H5.8A2 2 0 0 1 4 19l6-10V4H9z"/>'),
    S: SV('<path d="M12 0l2.4 6.2L20.5 3.5l-2.7 6.1L24 12l-6.2 2.4 2.7 6.1-6.1-2.7L12 24l-2.4-6.2-6.1 2.7 2.7-6.1L0 12l6.2-2.4L3.5 3.5l6.1 2.7z"/>'),
    QR: SV('<path d="M3 3h8v8H3zm2 2v4h4V5zm8-2h8v8h-8zm2 2v4h4V5zM3 13h8v8H3zm2 2v4h4v-4zm8-2h3v3h-3zm5 0h3v3h-3zm-5 5h3v3h-3zm5 0h3v3h-3zm-2.5-2.5h3v3h-3z"/>'),
    MENU: SV('<path d="M3 5h18v3H3zM3 10.5h18v3H3zM3 16h18v3H3z"/>'),
    X: SV('<path d="M5.6 3.5L12 9.9l6.4-6.4 2.1 2.1L14.1 12l6.4 6.4-2.1 2.1L12 14.1l-6.4 6.4-2.1-2.1L9.9 12 3.5 5.6z"/>'),
    HELP: SV('<path d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21zm.2 16.8a1.6 1.6 0 1 1 0-3.2 1.6 1.6 0 0 1 0 3.2zm2.2-7.3c-1 .7-1.3 1-1.3 2.2h-2.4c0-2 .7-2.7 1.8-3.5.8-.6 1.2-1 1.2-1.7 0-.8-.6-1.4-1.6-1.4s-1.7.6-1.8 1.7H7.9c.1-2.4 1.8-3.9 4.3-3.9 2.4 0 4.1 1.4 4.1 3.4 0 1.4-.8 2.3-1.9 3.2z"/>'),
    MEGA: SV('<path d="M2 9.5v5h3.5L13 19V5L5.5 9.5zM15.5 8.5a4.5 4.5 0 0 1 0 7M18 5.5a8.5 8.5 0 0 1 0 13" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M2 9.5v5h3.5L13 19V5L5.5 9.5z"/>')
  };
  // ogni tipo ha il suo colore: blu Innesco, verde Essenza, viola Scarica (cambia solo il simbolo)
  var TC = { I: '#2f74c8', E: '#2e9a5e', S: '#8a4fc4' }, TN = { I: 'blu', E: 'verde', S: 'viola' };
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function glyph(el, cls) { return '<span class="glyph ' + (cls || '') + '" style="--el:' + EL[el].c + '">' + SV(GL[el]) + '</span>'; }

  // testo delle carte: parole brevi + mirino, e tabellina per i dadi (come sulle carte vere)
  function tok(t) {
    return esc(t).replace(/\{(EL:)?([A-Za-z0-9]+)\}/g, function (m, el, k) {
      if (el) return glyph(k, 'xs');
      if (k == 'T') return '<span class="w t" title="Bersaglio">' + SY.T + '</span>';
      if (k == 'ALL') return '<span class="w all">Tutti</span>';
      if (k == 'ME') return '<span class="w me">Tu</span>';
      if (k == 'RND') return '<span class="w rnd">A caso</span>';
      if (k == 'L') return '<span class="w lr">Sinistra</span>';
      if (k == 'R') return '<span class="w lr">Destra</span>';
      if (k == 'LR') return '<span class="w lr">Vicini</span>';
      if (k == 'FORTE') return '<span class="w fo">Più forte</span>';
      if (k == 'DEBOLE') return '<span class="w de">Più debole</span>';
      if (k == 'MANO') return '<span class="w fo">Più carte</span>';
      return SY[k] ? '<span class="ic ic-' + k + '">' + SY[k] + '</span>' : m;
    });
  }
  // carte senza dadi: una frase semplice, coi numeri in grassetto
  function descHTML(d) {
    return '<span class="desc">' + esc(d).replace(/(&#?\w+;)|(\d+)/g, function (m, e, n) { return e || '<b>' + n + '</b>'; }).replace(/\{EL:(\w+)\}/g, function (m, e) { return glyph(e, 'xs') + ' ' + EL[e].n; }) + '</span>';
  }
  function fxHTML(t) {
    var lines = t.split('\n'), uq = false, dice = false, one = false, tiers = [], rows = [], rest = [];
    lines.forEach(function (l) {
      if (l == '{DIE}') { dice = true; return; }
      if (l == '{DIEU}') { dice = true; uq = true; return; }
      if (l == '{D1}') { one = true; return; }
      var m = l.match(/^(1-4|5-9|10\+) (.*)$/);
      if (m) { tiers.push(m[2]); return; }
      if (l.indexOf(' / ') > 0) {
        var w = l.match(/^(\{[A-Z]+\}) (.*)$/), vals = w[2].split(' / '), last = vals[2].split(' ');
        vals[2] = last[0]; rows.push({ who: w[1], vals: vals, tail: last.slice(1).join(' ') }); return;
      }
      rest.push(l);
    });
    var h = '';
    if (one) h += '<span class="roll">' + SY.D1 + 'Tira 1 dado</span>';
    if (dice) {
      h += '<span class="roll">' + SY.DIE + (uq ? 'Tira 1 dado per simbolo diverso' : 'Tira') + '</span><span class="t3' + (rows.length ? ' r' : '') + '">' + (rows.length ? '<i></i>' : '') + '<b>1-4</b><b>5-9</b><b>10+</b>';
      if (tiers.length) h += tiers.map(function (c) { return '<span>' + tok(c) + '</span>'; }).join('');
      rows.forEach(function (r) { h += '<span class="who">' + tok(r.who) + '</span>' + r.vals.map(function (v) { return '<span>' + esc(v) + (r.tail ? ' ' + tok(r.tail) : '') + '</span>'; }).join(''); });
      h += '</span>';
    }
    h += rest.map(function (l) { return '<span class="ln">' + tok(l).replace(/^(pari|dispari|5\+|1-2|3-4|5-6|3-6) /, '<b class="tag">$1</b> ') + '</span>'; }).join('');
    return h;
  }

  // ---------- suoni (sintetizzati, niente file) ----------
  var AC = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state == 'suspended') AC.resume(); return AC; }
  function tone(f, d, type, vol, slide) {
    var a = ac(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(vol || .12, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d);
  }
  var SND = {
    tick: function () { tone(500 + Math.random() * 500, .04, 'square', .05); },
    land: function () { tone(180, .12, 'triangle', .2, 90); },
    hit: function () { tone(220, .25, 'sawtooth', .16, 50); },
    heal: function () { tone(660, .12, 'sine', .14); setTimeout(function () { tone(990, .18, 'sine', .12); }, 90); },
    shield: function () { tone(330, .2, 'triangle', .14, 660); },
    boom: function () { tone(120, .5, 'sawtooth', .22, 30); },
    tap: function () { tone(880, .03, 'square', .04); }
  };
  function buzz(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }

  // ---------- dadi ----------
  var PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function dieHTML(v, cls) { var s = ''; for (var i = 0; i < 9; i++) s += '<i class="' + (PIPS[v].indexOf(i) >= 0 ? 'on' : '') + '"></i>'; return '<span class="die ' + (cls || '') + '">' + s + '</span>'; }
  function setDie(el, v) { el.querySelectorAll('i').forEach(function (p, i) { p.className = PIPS[v].indexOf(i) >= 0 ? 'on' : ''; }); }
  async function rollAnim(els, finals, ms) {
    els.forEach(function (e) { e.classList.add('roll'); });
    var end = Date.now() + (ms || 650);
    while (Date.now() < end) { els.forEach(function (e) { setDie(e, 1 + Math.floor(Math.random() * 6)); }); SND.tick(); await sleep(60); }
    els.forEach(function (e, i) { e.classList.remove('roll'); setDie(e, finals[i]); });
    SND.land(); buzz(20);
  }
  var TIER = ['debole', 'medio', 'forte'];

  // ---------- partita ----------
  function newDeck() { var ids = []; CARDS.forEach(function (c) { ids.push(c.id); }); return shuffle(ids); }
  function draw(upto) {
    while (G.hand.length < upto) {
      if (!G.deck.length) { if (!G.discard.length) break; G.deck = shuffle(G.discard); G.discard = []; }
      G.hand.push(G.deck.pop());
    }
  }
  function setHP(o) { HP = Math.min(40, 10 + 5 * ((o || []).length + 1)); MAXHP = HP + 5; }
  function live() { return G.others.filter(function (o) { return (G.dead || []).indexOf(o) < 0; }); }
  function newGame(name, others) {
    setHP(others);
    G = { dead: [], name: name, others: others, hp: HP, alive: true, deck: newDeck(), discard: [], hand: [], sel: {}, target: others[0] || null,
      phase: 'build', res: null, extra: 0, round: 1, curse: false, fresh: true };
    draw(HAND); save();
  }
  function selIds() { return ['I', 'E', 'S'].filter(function (s) { return G.sel[s] != null; }).map(function (s) { return G.hand[G.sel[s]]; }); }
  function isSel(i) { return ['I', 'E', 'S'].some(function (s) { return G.sel[s] === i; }); }
  function elCount(el) { return selIds().filter(function (id) { return CARD[id].el == el; }).length; }
  function comboOf(id) { var k = CARD[id]; return ['I', 'E', 'S'].some(function (s) { return s != k.s && G.sel[s] != null && CARD[G.hand[G.sel[s]]].el == k.el; }); }
  function nextRound() {
    var idx = ['I', 'E', 'S'].map(function (s) { return G.sel[s]; }).filter(function (i) { return i != null; }).sort(function (a, b) { return b - a; });
    if (G.phase == 'done') idx.forEach(function (i) { G.discard.push(G.hand.splice(i, 1)[0]); });
    G.sel = {}; G.res = null; G.phase = 'build'; G.round++; G.curse = false;
    if (G.alive) draw(Math.min(MAXHAND, HAND + G.extra));
    G.extra = 0; G.fresh = true; save(); render();
  }
  function changeHP(d) {
    if (d < 0) {
      G.hp = Math.max(0, G.hp + d); SND.hit(); buzz(80); fx('flash');
      if (G.hp <= 0 && G.alive) { G.alive = false; SND.boom(); buzz([100, 60, 200]); }
    } else { G.hp = Math.min(MAXHP, G.hp + d); if (G.hp > 0) G.alive = true; SND.heal(); }
    save(); render(); bump(d < 0 ? 'ouch' : 'yay');
  }
  function fx(cls) { document.body.classList.remove(cls); void document.body.offsetWidth; document.body.classList.add(cls); setTimeout(function () { document.body.classList.remove(cls); }, 600); }
  function bump(cls) { var b = document.querySelector('.hp'); if (!b) return; b.classList.remove(cls); void b.offsetWidth; b.classList.add(cls); }

  // ---------- disegno della schermata ----------
  // la mano è sempre in ordine di consegna: Innesco, poi Essenza, poi Scarica (le scelte seguono le carte)
  function sortHand() {
    var o = G.hand.map(function (id, i) { return { id: id, i: i }; });
    o.sort(function (a, b) { return ('IES'.indexOf(CARD[a.id].s) - 'IES'.indexOf(CARD[b.id].s)) || (a.i - b.i); });
    var map = {}; o.forEach(function (c, k) { map[c.i] = k; });
    G.hand = o.map(function (c) { return c.id; });
    ['I', 'E', 'S'].forEach(function (s) { if (G.sel[s] != null) G.sel[s] = map[G.sel[s]]; });
  }
  function render() {
    if (!G) return setup();
    if (G.phase == 'build') sortHand();
    document.body.classList.add('playing');
    // i disegni già mostrati si riusano così come sono: niente lampeggio quando la schermata si ridisegna
    var keep = {};
    app.querySelectorAll('.m-art img').forEach(function (im) { var k = im.getAttribute('src'); (keep[k] = keep[k] || []).push(im); });
    app.innerHTML = '<div class="tbl"><main class="mid">' + midHTML() + '</main><aside class="side">' + sideHTML() + '</aside></div>';
    app.querySelectorAll('.m-art img').forEach(function (im) { var l = keep[im.getAttribute('src')]; if (l && l.length) im.replaceWith(l.shift()); });
    bind();
    G.fresh = false;
  }

  function sideHTML() {
    var cls = !G.alive ? 'dead' : G.hp <= 5 ? 'low' : '';
    return '<button class="hp ' + cls + '" id="hp" aria-label="Vita ' + G.hp + '. Tocca per cambiarla">' + SY.HP + '<b>' + G.hp + '</b>' +
      '</button>' +
      '<button class="sbtn" id="dadi" aria-label="Dadi">' + SY.D1 + '</button>' +
      '<button class="sbtn" id="aiuto" aria-label="Come si gioca">' + SY.HELP + '</button>' +
      '<button class="sbtn" id="menu" aria-label="Menu">' + SY.MENU + '</button>';
  }

  function cardHTML(id, i, o) {
    o = o || {};
    var k = CARD[id];
    return '<button class="card' + (o.combo ? ' cb' : '') + (o.on ? ' on' : '') + (o.deal ? ' deal' : '') + '" data-i="' + i + '" style="--tc:' + TC[k.s] + (o.deal ? ';animation-delay:' + (o.n * 40) + 'ms' : '') + '">' +
      '<span class="c-top">' + glyph(k.el) + '<span class="c-r">' + (o.on ? '<span class="pick">' + SV('<path d="M9 16.2l-4.2-4.2-1.4 1.4L9 19 21 7l-1.4-1.4z"/>') + 'In gioco</span>' : '') + (o.combo ? '<span class="combo">+1 ' + SY.DIE + '</span>' : '') + (k.v ? '<span class="c-spd" title="Velocità">' + SY.FAST + k.v + '</span>' : '') + '</span></span>' +
      '<span class="c-nm">' + esc(cap(k.n)) + '</span><span class="c-fx">' + (k.d ? descHTML(k.d) : fxHTML(k.t)) + '</span>' +
      '</button>';
  }

  // sul tavolo: la carta scelta, grande e leggibile (toccala per toglierla)
  // sul tavolo: solo un blocco chiuso col nome (l'effetto si legge nella mano). Toccalo per toglierlo.
  function seatHTML(s) {
    var i = G.sel[s];
    if (i == null) return '<div class="seat" style="--tc:' + TC[s] + '"><span class="s-ic">' + SY[s] + '</span><span class="s-nm">' + SLOT[s] + '</span></div>';
    var k = CARD[G.hand[i]], n = /\{DIE\}/.test(k.t) ? Math.max.apply(null, selIds().map(function (id) { return elCount(CARD[id].el); })) : 1;
    return '<button class="seat full" data-slot="' + s + '" style="--tc:' + TC[s] + '">' + glyph(k.el, 'sm') + '<span class="s-nm">' + esc(cap(k.n)) + '</span>' +
      (n > 1 ? '<span class="t-dice">' + SY.DIE + '×' + n + '</span>' : '') +
      (alone(k, selIds().map(function (id) { return CARD[id]; })) && /−/.test(k.t) ? '<span class="t-half" title="Senza combo: danni a metà">½</span>' : '') + '<span class="t-x">' + SY.X + '</span></button>';
  }
  // in mano: tutte le carte insieme, ognuna con il suo effetto leggibile
  function miniHTML(c, k) {
    var x = CARD[c.id], on = isSel(c.i), cb = !on && comboOf(c.id);
    return '<button class="mc' + (on ? ' on' : '') + (G.fresh ? ' deal' : '') + '" data-i="' + c.i + '" data-s="' + x.s + '" style="--tc:' + TC[x.s] + (G.fresh ? ';animation-delay:' + (k * 45) + 'ms' : '') + '">' +
      '<span class="m-g">' + glyph(x.el, 'xs') + '</span>' +
      '<span class="m-nm"><span>' + esc(cap(x.n)) + '</span></span>' +
      '<span class="m-s">' + (x.v ? '<span class="m-spd">' + SY.FAST + x.v + '</span>' : '') + '</span>' +
      '<span class="m-art"><img src="arte/' + c.id + '.svg" alt=""></span>' +
      '<span class="m-fx' + (x.d && x.d.length > 70 ? ' long' : '') + '">' + (x.d ? descHTML(x.d) : fxHTML(x.t)) + '</span>' +
      (cb ? '<span class="m-cb">Combo</span>' : '') + '</button>';
  }

  function midHTML() {
    if (!G.alive && G.phase != 'cast' && G.phase != 'done') return ghostHTML();
    if (G.phase == 'build') {
      var all = G.hand.map(function (id, i) { return { id: id, i: i }; }), N = all.length;
      return '<div class="tavolo">' + ['I', 'E', 'S'].map(seatHTML).join('') + '<button class="next" id="ready" ' + (selIds().length ? '' : 'disabled') + '>Avanti</button></div>' +
        '<div class="mano"><div class="fan" style="--cols:' + Math.max(3, Math.ceil(N / 2)) + '">' + all.map(miniHTML).join('') + '</div></div>';
    }
    if (G.phase == 'ready') {
      var ids = selIds();
      return '<div class="ready"><div class="r-nm">' + esc(spellName(ids)) + '</div>' +
        '<div class="r-mid"><div class="r-ord"><div class="r-spd">' + SY.CARD + '<b>' + ids.length + '</b><span>' + (ids.length == 1 ? 'carta' : 'carte') + '</span></div>' +
        '<div class="r-spd sec">' + SY.FAST + '<b>' + (speedOf(ids) || '–') + '</b><span>velocità</span></div></div>' +

        '</div><div class="acts"><button class="ghost" id="back">Indietro</button><button class="go" id="cast">Lancia!</button></div>' +
        '<p class="tip">Mostrate i telefoni. Parte chi ha meno carte; a parità, la velocità più alta. Ancora pari? Tirate un dado.</p></div>';
    }
    return '<div class="stage" id="stage">' + resultHTML(G.phase == 'done') + '</div>';
  }

  // il lancio: le carte dell'incantesimo grandi sul tavolo (come dal vivo). Si risolvono una alla volta toccandole;
  // il bersaglio si sceglie solo quando la carta lo chiede.
  var animStep = -1;
  function resHTML(st) {
    return (st.dice.length ? '<span class="dice">' + st.dice.map(function (v) { return dieHTML(v); }).join('') +
        (st.dice.length > 1 ? '<b class="sum">= ' + st.sum + '</b>' : '') +
        (st.plain ? '' : st.duel ? '<b class="tier t1">sfida</b>' : st.parity ? '<b class="tier t1">' + (st.sum % 2 ? 'dispari' : 'pari') + '</b>' : '<b class="tier t' + st.tier + '">' + TIER[st.tier] + '</b>') + '</span>' : '') +
      '<span class="ln">' + st.lines.map(function (l) { return '<span class="pill ' + l.kind + '">' + esc(l.text) + '</span>'; }).join('') + '</span>';
  }
  function resultHTML() {
    var R = G.res, n = R.ids.length, next = R.steps.length, pick = '';
    var h = '<div class="st-nm">' + esc(R.name) + '</div><div class="cast-row"><div class="spell" style="--n:' + n + '">';
    R.ids.forEach(function (id, si) {
      var st = R.steps[si], now = si == next && !R.done, wait = si > next;
      var card = miniHTML({ id: id, i: -1 }, 0).replace('<button class="mc', '<div class="mc sc').replace(/<\/button>$/, '</div>');
      var box;
      if (st) box = '<div class="res' + (si == animStep ? ' wait' : '') + '">' + resHTML(st) + '</div>';
      else if (now && needsTarget(id) && live().length) { box = '<div class="res ask"><span class="r-q2">' + SY.T + ASK[targetKind(id)] + '</span></div>';
        pick = '<div class="res ask pick"><span class="r-q2">' + SY.T + ASK[targetKind(id)] + '</span><div class="chips">' +
        live().map(function (o) { return '<button class="chip" data-t="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div></div>'; }
      else if (now) box = '<div class="res ask"><button class="go res-go" data-go="1">Risolvi</button></div>';
      else box = '<div class="res idle">Dopo</div>';
      h += '<div class="cstep' + (now ? ' live' : '') + (wait ? ' later' : '') + (st ? ' did' : '') + '" data-s="' + si + '">' + card + box + '</div>';
    });
    h += '</div><div class="cast-end" id="tail">' + (R.done && animStep < 0 ? summaryHTML() : pick ||
      '<div class="hint">' + SY.HELP.replace('<svg', '<svg class="hi"') + '<span>Tocca le carte una alla volta e leggile ad alta voce.</span></div>') + '</div></div>';
    return h;
  }
  function summaryHTML() {
    return '<div class="acts"><button class="go" id="next">Nuovo round</button></div><p class="tip">Premilo quando hanno lanciato tutti.</p>';
  }

  function ghostHTML() {
    return '<div class="ghost-v"><span class="skull">' + SY.SKULL + '</span><h2>Sei morto!</h2>' +
      '<p class="tip">Una volta per round puoi maledire un vivo: tira il dado. 3-5: −1, 6: −3.</p>' +
      '<div class="bigdice" id="gd"></div><div class="bigsum" id="gs"></div>' +
      '<div class="acts"><button class="go" id="curse" ' + (G.curse ? 'disabled' : '') + '>Maledici</button>' +
      '<button class="ghost" id="next2">Nuovo round</button><button class="ghost" id="ng">Nuova partita</button></div></div>';
  }

  // ---------- azioni ----------
  function bind() {
    var q = function (s) { return app.querySelector(s); }, b;
    q('#hp').onclick = hpPanel;
    q('#dadi').onclick = dicePanel;
    q('#menu').onclick = menuPanel;
    q('#aiuto').onclick = helpPanel;
    app.querySelectorAll('.mc').forEach(function (el) {
      el.onclick = function () {
        if (justDragged) return;
        var i = +el.dataset.i, s = CARD[G.hand[i]].s;
        if (G.sel[s] === i) delete G.sel[s]; else G.sel[s] = i;
        SND.tap(); save(); render();
      };
      el.addEventListener('touchstart', function (e) { startPress(el, e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
      el.addEventListener('mousedown', function (e) { if (e.button === 0) startPress(el, e.clientX, e.clientY); });
    });
    app.querySelectorAll('.seat.full').forEach(function (el) { el.onclick = function () { delete G.sel[el.dataset.slot]; SND.tap(); save(); render(); }; });
    app.querySelectorAll('.chip[data-t]').forEach(function (el) { el.onclick = function () { castNext(el.dataset.t); }; });
    app.querySelectorAll('[data-go]').forEach(function (el) { el.onclick = function () { castNext(null); }; });
    app.querySelectorAll('.cstep.live .mc').forEach(function (el) {
      el.style.pointerEvents = 'auto';
      el.onclick = function () {
        var ask = app.querySelector('.res.ask .chips');
        if (ask) { ask.classList.remove('nudge'); void ask.offsetWidth; ask.classList.add('nudge'); SND.tap(); } else castNext(null);
      };
    });
    if ((b = q('#ready'))) b.onclick = function () { G.phase = 'ready'; SND.shield(); save(); render(); };
    if ((b = q('#back'))) b.onclick = function () { G.phase = 'build'; save(); render(); };
    if ((b = q('#cast'))) b.onclick = cast;
    if ((b = q('#next'))) b.onclick = nextRound;
    if ((b = q('#next2'))) b.onclick = nextRound;
    if ((b = q('#ng'))) b.onclick = function () { newGame(G.name, G.others); render(); };
    if ((b = q('#curse'))) b.onclick = curse;

  }

  // ---------- riordino: tieni premuta una carta e trascinala ----------
  var drag = null, justDragged = false;
  function startPress(el, x, y) {
    if (drag && drag.on) return;
    if (drag && drag.timer) clearTimeout(drag.timer);
    drag = { el: el, x0: x, y0: y, x: x, y: y, on: false };
    drag.timer = setTimeout(beginDrag, 280);
  }
  function beginDrag() {
    if (!drag) return;
    var el = drag.el, r = el.getBoundingClientRect();
    drag.on = true; drag.row = el.parentNode; drag.dx = drag.x0 - r.left; drag.dy = drag.y0 - r.top;
    var g = el.cloneNode(true); g.classList.remove('deal'); g.classList.add('drag-ghost');
    g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
    document.body.appendChild(g); drag.ghost = g; el.classList.add('drag-hole');
    moveGhost(); SND.tap(); buzz(30);
  }
  function moveGhost() { drag.ghost.style.transform = 'translate(' + (drag.x - drag.dx) + 'px,' + (drag.y - drag.dy) + 'px) rotate(4deg) scale(1.06)'; }
  function onMove(x, y, e) {
    if (!drag) return;
    drag.x = x; drag.y = y;
    if (!drag.on) { if (Math.abs(x - drag.x0) > 10 || Math.abs(y - drag.y0) > 10) { clearTimeout(drag.timer); drag = null; } return; }
    if (e && e.cancelable) e.preventDefault();
    moveGhost();
    // la carta più vicina al dito decide dove infilarla (funziona su una riga e su più righe)
    var best = null, bd = 1e12;
    Array.prototype.forEach.call(drag.row.children, function (c) {
      if (c === drag.el || c.dataset.s != drag.el.dataset.s) return;
      var r = c.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, d = (x - cx) * (x - cx) + (y - cy) * (y - cy) * .5;
      if (d < bd) { bd = d; best = { c: c, cx: cx }; }
    });
    if (best) { var ref = x < best.cx ? best.c : best.c.nextSibling; if (ref !== drag.el) drag.row.insertBefore(drag.el, ref); }
    var hand = app.querySelector('.hand'); if (hand) { var hr = hand.getBoundingClientRect(); if (x < hr.left + 34) hand.scrollLeft -= 12; else if (x > hr.right - 34) hand.scrollLeft += 12; }
  }
  function onEnd() {
    if (!drag) return;
    clearTimeout(drag.timer);
    if (!drag.on) { drag = null; return; }
    drag.ghost.remove(); drag.el.classList.remove('drag-hole');
    var order = Array.prototype.map.call(drag.row.children, function (c) { return +c.dataset.i; });
    var pos = order.slice().sort(function (a, b) { return a - b; }), h = G.hand.slice();
    pos.forEach(function (p, k) { h[p] = G.hand[order[k]]; });
    ['I', 'E', 'S'].forEach(function (s) { var k = order.indexOf(G.sel[s]); if (G.sel[s] != null && k >= 0) G.sel[s] = pos[k]; });
    G.hand = h; drag = null; justDragged = true; setTimeout(function () { justDragged = false; }, 400);
    save(); render();
  }
  document.addEventListener('touchmove', function (e) { onMove(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false });
  document.addEventListener('mousemove', function (e) { onMove(e.clientX, e.clientY, e); });
  ['touchend', 'touchcancel', 'mouseup'].forEach(function (t) { document.addEventListener(t, onEnd); });
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('.card')) e.preventDefault(); });

  function cast() {
    var ids = selIds(); if (!ids.length) return;
    G.res = newSpell({ hp: G.hp, alive: G.alive }, ids, live());
    G.phase = 'cast'; SND.shield(); save(); render();
  }

  // risolve la prossima carta: dadi che rotolano, poi gli effetti uno per uno
  async function castNext(target) {
    if (anim || !G.res || G.res.done) return;
    anim = true;
    var R = G.res, si = R.steps.length, oldHp = G.hp;
    var st = castStep(R, target);
    G.hp = R.me.hp; G.alive = R.me.alive;
    if (R.done) { G.extra = R.extra; G.phase = 'done'; }
    save();
    animStep = si; render();
    var el = app.querySelector('[data-s="' + si + '"]');
    if (el) {
      var pills = el.querySelectorAll('.pill'); pills.forEach(function (p) { p.style.visibility = 'hidden'; });
      var tag = el.querySelector('.tier'), sum = el.querySelector('.sum');
      if (tag) tag.style.visibility = 'hidden'; if (sum) sum.style.visibility = 'hidden';
      el.querySelector('.res').classList.remove('wait'); el.querySelector('.res').classList.add('anim');
      el.classList.add('live');
      if (st.dice.length) { await rollAnim(Array.prototype.slice.call(el.querySelectorAll('.die')), st.dice, 700); if (tag) tag.style.visibility = ''; if (sum) sum.style.visibility = ''; await sleep(200); }
      else await sleep(150);
      for (var p = 0; p < pills.length; p++) {
        pills[p].style.visibility = ''; pills[p].style.animation = 'none'; void pills[p].offsetWidth; pills[p].style.animation = '';
        var kd = st.lines[p].kind;
        if (kd == 'dmg') { SND.hit(); if (st.lines[p].n >= 5) fx('shake'); }
        else if (kd == 'self') { SND.hit(); fx('flash'); buzz(80); }
        else if (kd == 'heal') SND.heal(); else if (kd == 'shield') SND.shield(); else if (kd == 'exec' || kd == 'dead') SND.boom();
        await sleep(260);
      }
      await sleep(250);
    }
    animStep = -1; anim = false;
    render();
    if (G.hp != oldHp) bump(G.hp < oldHp ? 'ouch' : 'yay');
    if (R.done && R.summary.length) SND.boom();
  }

  async function curse() {
    if (G.curse) return; G.curse = true; save();
    var v = 1 + Math.floor(Math.random() * 6), box = document.getElementById('gd');
    box.innerHTML = dieHTML(1, 'lg'); document.getElementById('curse').disabled = true;
    await rollAnim([box.firstChild], [v], 900);
    document.getElementById('gs').textContent = v <= 2 ? 'Niente' : v <= 5 ? 'Un vivo a scelta −1' : 'Un vivo a scelta −3!';
    if (v >= 3) SND.boom();
  }

  // ---------- finestre ----------
  function openModal(html, onBind) {
    modal.innerHTML = '<div class="pan">' + html + '</div>'; modal.hidden = false;
    modal.onclick = function (e) { if (e.target == modal) closeModal(); };
    modal.querySelectorAll('[data-close]').forEach(function (c) { c.onclick = closeModal; });
    onBind && onBind(modal);
  }
  function closeModal() { modal.hidden = true; modal.innerHTML = ''; }
  var CLOSE = '<button class="x" data-close aria-label="Chiudi">' + SY.X + '</button>';

  // ---------- invita: QR code + manda il link ----------
  var LINK = 'https://gfeola21gf-ai.github.io/arcimatti/', QR_LIB = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
  function loadQR() {
    return new Promise(function (ok, ko) {
      if (window.qrcode) return ok();
      var sc = document.createElement('script'); sc.src = QR_LIB; sc.onload = ok; sc.onerror = ko; document.head.appendChild(sc);
    });
  }
  function invitePanel() {
    openModal('<div class="hd"><h2>Invita</h2>' + CLOSE + '</div>' +
      '<div class="invite"><div class="qr" id="qr"><span class="tip">Un attimo…</span></div>' +
      '<div class="inv-r"><p>Gli amici inquadrano il codice con la fotocamera: si apre Arcimatti.</p>' +
      '<div class="link">gfeola21gf-ai.github.io/arcimatti</div>' +
      '<button class="go" id="share">Manda il link</button></div></div>',
      function (m) {
        loadQR().then(function () {
          var q = qrcode(0, 'M'); q.addData(LINK); q.make();
          m.querySelector('#qr').innerHTML = q.createSvgTag(8, 2);
        }).catch(function () { m.querySelector('#qr').innerHTML = '<span class="tip">Senza rete non riesco a disegnare il codice: usa «Manda il link».</span>'; });
        m.querySelector('#share').onclick = async function () {
          var b = this;
          try {
            if (navigator.share) await navigator.share({ title: 'Arcimatti', text: 'Giochiamo ad Arcimatti!', url: LINK });
            else { await navigator.clipboard.writeText(LINK); b.textContent = 'Link copiato'; }
          } catch (e) {}
        };
      });
  }

  function hpPanel() {
    openModal('<div class="hd"><h2><span class="ic-HP">' + SY.HP + '</span>' + G.hp + '</h2>' + CLOSE + '</div>' +
      '<p class="tip">Ti hanno colpito? Togli i punti.</p>' +
      '<div class="grid">' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return '<button class="red" data-d="-' + n + '">−' + n + '</button>'; }).join('') + '</div>' +
      '<div class="grid">' + [1, 2, 3].map(function (n) { return '<button class="ghost" data-d="' + n + '">+' + n + '</button>'; }).join('') +
      '<button class="ghost" data-d="4">+4</button><button class="ghost" data-d="5">+5</button></div>' +
      '<div class="grid two"><button class="ghost" id="disc">Scarta 1 carta a caso</button><button class="dark" id="die">Sono morto</button></div>',
      function (m) {
        m.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { closeModal(); changeHP(+b.dataset.d); }; });
        m.querySelector('#disc').onclick = function () {
          var free = G.hand.map(function (_, i) { return i; }).filter(function (i) { return !isSel(i); });
          if (!free.length) { closeModal(); return; }
          var i = free[Math.floor(Math.random() * free.length)], id = G.hand[i];
          G.hand.splice(i, 1); G.discard.push(id);
          ['I', 'E', 'S'].forEach(function (s) { if (G.sel[s] != null && G.sel[s] > i) G.sel[s]--; });
          save(); SND.hit(); render();
          openModal('<div class="hd"><h2>Scartata</h2>' + CLOSE + '</div><div class="row one">' + cardHTML(id, 0) + '</div>');
        };
        m.querySelector('#die').onclick = function () { closeModal(); changeHP(-G.hp); };
      });
  }

  function dicePanel() {
    var n = 1;
    openModal('<div class="hd"><h2>Dadi</h2>' + CLOSE + '</div>' +
      '<div class="grid">' + [1, 2, 3, 4, 5].map(function (k) { return '<button class="ghost" data-n="' + k + '">' + k + '</button>'; }).join('') + '</div>' +
      '<div class="bigdice" id="bd"></div><div class="bigsum" id="bs"></div><button class="go" id="roll">Tira</button>',
      function (m) {
        var pick = function (k) { n = k; m.querySelectorAll('[data-n]').forEach(function (b) { b.className = +b.dataset.n == k ? '' : 'ghost'; }); var h = ''; for (var i = 0; i < k; i++) h += dieHTML(6, 'lg'); m.querySelector('#bd').innerHTML = h; m.querySelector('#bs').textContent = ''; };
        m.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { pick(+b.dataset.n); }; });
        pick(1);
        m.querySelector('#roll').onclick = async function () {
          var btn = this; btn.disabled = true;
          var v = []; for (var i = 0; i < n; i++) v.push(1 + Math.floor(Math.random() * 6));
          await rollAnim(Array.prototype.slice.call(m.querySelectorAll('#bd .die')), v, 800);
          var s = v.reduce(function (a, b) { return a + b; }, 0);
          m.querySelector('#bs').textContent = (n > 1 ? s + ' in tutto' : s) + ', ' + TIER[T(s)];
          btn.disabled = false;
        };
      });
  }

  function menuPanel() {
    openModal('<div class="hd"><h2>Menu</h2>' + CLOSE + '</div>' +
      '<button class="ghost inv-btn" id="m-inv">' + SY.QR + 'Invita gli amici</button>' +
      '<div class="grid two"><button id="m-new">Nuova partita</button><button class="ghost" id="m-pl">Cambia giocatori</button></div>' +
      (G.others.length ? '<p class="tip">Chi è fuori dal gioco? Toccalo: «sinistra» e «destra» lo saltano.</p><div class="chips dead-pick">' +
        G.others.map(function (o) { return '<button class="chip' + ((G.dead || []).indexOf(o) >= 0 ? ' out' : '') + '" data-dead="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div>' : '') +
      '<p class="tip">Round ' + G.round + ' · ' + esc(G.name) + (G.others.length ? ' contro ' + esc(G.others.join(', ')) : '') + '</p>',
      function (m) {
        m.querySelectorAll('[data-dead]').forEach(function (b) { b.onclick = function () {
          var d = G.dead = G.dead || [], j = d.indexOf(b.dataset.dead);
          if (j >= 0) d.splice(j, 1); else d.push(b.dataset.dead);
          b.classList.toggle('out', j < 0); SND.tap(); save(); render();
        }; });
        m.querySelector('#m-inv').onclick = invitePanel;
        m.querySelector('#m-new').onclick = function () { if (!confirm('Ricominciare da capo? La partita in corso si perde.')) return; closeModal(); newGame(G.name, G.others); render(); };
        m.querySelector('#m-pl').onclick = function () { closeModal(); G = null; try { localStorage.removeItem(KEY); } catch (e) {} setup(); };
      });
  }

  // le regole: 4 passi illustrati + cosa vuol dire una carta
  function rulesHTML() {
    var ex = CARD.s1;
    return '<div class="howto">' +
      '<ol class="steps">' +
      '<li><span class="big">' + SY.I + SY.E + SY.S + '</span>Scegli fino a 3 carte, una per tipo</li>' +
      '<li><span class="big">' + SY.CARD + SY.FAST + '</span>Parte chi ha meno carte; a parità, la velocità più alta</li>' +
      '<li><span class="big">' + SY.DIE + '</span>Lancia e tocca le carte una alla volta: il bersaglio lo scegli lì</li>' +
      '<li><span class="big hp-ic">' + SY.HP + '</span>Si parte da 20 vita, massimo 25. Ti colpiscono? Tocca il cuore e togli i punti</li></ol>' +
      '<div class="anat"><div class="row one">' + cardHTML(ex.id, 0) + '</div><ul>' +
      '<li><span class="tcs">' + ['I', 'E', 'S'].map(function (t) { return '<i style="background:' + TC[t] + '"></i>'; }).join('') + '</span><span><b>Colore = tipo.</b> Blu Innesco, verde Essenza, viola Scarica. Tocca una carta della mano: si illumina d\'oro e il suo nome va sul tavolo.</span></li>' +
      '<li>' + glyph('passione', 'sm') + '<span><b>Simbolo.</b> <b>Combo</b>: una carta fa i danni pieni solo se nell\'incantesimo c\'è un\'altra carta col suo simbolo; da sola fa metà danni (sul tavolo vedi ½). Le carte coi dadi tirano tanti dadi quanti sono i simboli uguali (2 uguali = 2 dadi, 3 = 3). Molte carte premiano i simboli tutti uguali o tutti diversi.</span></li>' +
      '<li><span class="c-spd">' + SY.FAST + '4</span><span><b>Velocità.</b> Solo sulle Scariche: decide chi parte quando avete lo stesso numero di carte.</span></li>' +
      '<li><span class="w t">' + SY.T + '</span><span><b>Bersaglio</b>: il mirino è uno a scelta. Poi <span class="w lr">Sinistra</span> <span class="w lr">Destra</span> <span class="w lr">Vicini</span> (chi ti siede accanto), <span class="w fo">Più forte</span> e <span class="w de">Più debole</span> (chi ha più o meno vita), <span class="w fo">Più carte</span> (chi ne ha di più in mano), <span class="w all">Tutti</span>, <span class="w rnd">A caso</span>, <span class="w me">Tu</span>.</span></li>' +
      '<li><span class="t3 mini"><b>1-4</b><b>5-9</b><b>10+</b></span><span><b>Somma dei dadi</b>: più è alta, più fa male.</span></li>' +
      '</ul></div>' +
      '<p class="tip">Ritocca una carta per toglierla. Tienila premuta e trascinala per riordinare il suo gruppo.</p><div class="glyphs">' + Object.keys(EL).map(function (e) { return '<span>' + glyph(e, 'sm') + EL[e].n + '</span>'; }).join('') + '</div></div>';
  }
  function helpPanel() {
    openModal('<div class="hd"><h2>Come si gioca</h2>' + CLOSE + '</div>' + rulesHTML() + '<button class="go" data-close>Ho capito</button>');
    try { localStorage.setItem(KEYH, '1'); } catch (e) {}
  }

  // ---------- avvio ----------
  function setup(resume) {
    document.body.classList.remove('playing');
    var saved = {}; try { saved = JSON.parse(localStorage.getItem(KEYN)) || {}; } catch (e) {}
    app.innerHTML = '<div class="setup"><div class="in">' +
      '<h1 class="logo">Arcimatti</h1>' +
      '<label class="box"><span>Il tuo nome</span><input id="nm" maxlength="14" autocomplete="nickname" value="' + esc(saved.name || '') + '" placeholder="Gianlu il Fulminato"></label>' +
      '<div class="box"><span>Gli altri, in senso orario: dal primo alla tua sinistra all\'ultimo alla tua destra</span><div class="slots" id="ot"></div></div>' +
      '<div class="s-acts">' + (resume ? '<button class="go" id="cont">Continua · round ' + G.round + '</button><button class="ghost" id="go">Nuova partita</button>' : '<button class="go" id="go">Inizia</button>') +
      '<button class="ghost inv-btn" id="inv">' + SY.QR + 'Invita</button></div>' +
      '<p class="tip">Ognuno apre Arcimatti sul suo telefono. Su iPhone: Condividi, poi Aggiungi a Home.</p></div></div>';
    var slots = document.getElementById('ot'), so = (saved.others || []).slice();
    function addSlot(v) {
      var k = slots.children.length;
      if (k >= 7) return;
      var l = document.createElement('label'); l.className = 'slot';
      l.innerHTML = '<b>' + (k + 1) + '</b><input maxlength="14" placeholder="' + (k == 0 ? 'alla tua sinistra' : 'poi') + '">';
      l.querySelector('input').value = v || '';
      l.querySelector('input').oninput = function () { var ins = slots.querySelectorAll('input'); if (ins[ins.length - 1].value.trim()) addSlot(''); };
      slots.appendChild(l);
    }
    so.forEach(addSlot); while (slots.children.length < Math.min(7, Math.max(3, so.length + 1))) addSlot('');
    document.getElementById('inv').onclick = invitePanel;
    if (resume) document.getElementById('cont').onclick = function () { ac(); render(); };
    document.getElementById('go').onclick = function () {
      if (resume && !confirm('Nuova partita? Quella in corso si perde.')) return;
      var name = document.getElementById('nm').value.trim() || 'Io';
      var others = Array.prototype.map.call(slots.querySelectorAll('input'), function (i) { return i.value.trim(); }).filter(Boolean).slice(0, 7);
      try { localStorage.setItem(KEYN, JSON.stringify({ name: name, others: others })); } catch (e) {}
      ac(); newGame(name, others); render();
      var seen = false; try { seen = !!localStorage.getItem(KEYH); } catch (e) {}
      if (!seen) helpPanel();
    };
  }

  // all'apertura: se c'è una partita salvata, chiedo se continuarla (così si vede anche «Invita»)
  if (G) setup(true); else render();
})();
