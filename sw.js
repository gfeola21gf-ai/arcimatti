// Arcimatti: con la rete prende SEMPRE l'ultima versione; senza rete (o rete lentissima) usa la copia salvata.
var V = 'arcimatti-33';
var FILES = ['./', 'index.html', 'app.js', 'carte.js', 'stile.css', 'manifest.webmanifest', 'icona.svg', 'icona-180.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) {
    c.add('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js').catch(function () {});
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })).then(function () {
      // i 150 disegni: si salvano con calma, uno alla volta (se uno manca il gioco funziona lo stesso)
      ['i', 'e', 's'].forEach(function (t) { for (var n = 1; n <= 50; n++) c.add(new Request('arte/' + t + n + '.svg', { cache: 'reload' })).catch(function () {}); });
    });
  }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k != V; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method != 'GET') return;
  var mine = new URL(req.url).origin == self.location.origin;
  e.respondWith(caches.open(V).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      if (!mine) { // font e libreria QR: prima la copia salvata
        var n = fetch(req).then(function (r) { if (r && (r.ok || r.type == 'opaque')) c.put(req, r.clone()); return r; }).catch(function () { return hit; });
        return hit || n;
      }
      // file del gioco: prima la rete (senza cache del browser), al massimo 3 secondi, poi la copia salvata
      var net = fetch(req, { cache: 'no-cache' }).then(function (r) { if (r && r.ok) c.put(req, r.clone()); return r; });
      if (!hit) return net;
      return Promise.race([net.catch(function () { return hit; }), new Promise(function (ok) { setTimeout(function () { ok(hit); }, 3000); })]);
    });
  }));
});
