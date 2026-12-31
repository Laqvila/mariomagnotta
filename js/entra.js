/* Pagina app/entra.html: conferma email e nuova password dai collegamenti di Supabase.
   Spostato qui dallo script in linea il 31/12/2026, per la CSP script-src 'self'. */
(function () {
  var URL_API = 'https://ikstmmedshpskgnwsmio.supabase.co';
  var CHIAVE = 'sb_publishable_VY5Dw27ra3dNFxdRiQ_5ZQ_MxCHa_PK';

  var $ = function (id) { return document.getElementById(id); };
  function mostra(quale) {
    ['carica', 'password', 'confermata', 'guasto'].forEach(function (s) { $(s).hidden = s !== quale; });
  }
  function dillo(testo, ok) {
    $('esito').textContent = testo || '';
    $('esito').className = 'esito ' + (testo ? (ok ? 'si' : 'no') : '');
  }

  // Supabase mette i gettoni nel frammento: #access_token=…&type=recovery. Dalla query si leggono
  // solo gli errori: un gettone scritto lì sarebbe già finito nei registri del server.
  var p = new URLSearchParams((location.hash || '').replace(/^#/, ''));
  var q = new URLSearchParams(location.search || '');
  var token = p.get('access_token');
  var tipo = p.get('type') || '';
  var errore = p.get('error_description') || p.get('error') || q.get('error_description') || q.get('error');

  // I gettoni restano solo in memoria: via subito dall'indirizzo e dalla cronologia del browser
  // (il refresh_token permette di entrare nell'account anche dopo la scadenza dell'access_token).
  if (location.hash || location.search) {
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
  }

  // Il testo dell'errore sta nell'indirizzo, quindi può scriverlo chiunque prepari un link:
  // si mostrano solo i messaggi noti di Supabase, per gli altri basta la spiegazione della pagina.
  var ERRORI_NOTI = ['Email link is invalid or has expired', 'Token has expired or is invalid'];

  // Chiude la sessione aperta dal collegamento (solo questa, non quelle dell'app): qui non serve più.
  function chiudiSessione() {
    var t = token;
    token = null;
    if (!t) return;
    fetch(URL_API + '/auth/v1/logout?scope=local', {
      method: 'POST', keepalive: true,
      headers: { apikey: CHIAVE, Authorization: 'Bearer ' + t }
    }).catch(function () {});
  }

  if (errore) { mostra('guasto'); if (ERRORI_NOTI.indexOf(errore) >= 0) dillo(errore, false); }
  else if (token && tipo === 'recovery') { mostra('password'); }
  else if (token) { mostra('confermata'); $('apri').hidden = false; chiudiSessione(); }
  else { mostra('guasto'); }

  $('apri').addEventListener('click', function () { location.href = 'magnotta://auth'; });

  $('modulo').addEventListener('submit', function (e) {
    e.preventDefault();
    var a = $('p1').value, b = $('p2').value;
    if (a.length < 8) return dillo('La password deve avere almeno 8 caratteri.', false);
    if (a !== b) return dillo('Le due password non coincidono.', false);
    $('invia').disabled = true;
    dillo('Sto salvando…', true);
    fetch(URL_API + '/auth/v1/user', {
      method: 'PUT',
      headers: { apikey: CHIAVE, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: a })
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (j) { return { ok: r.ok, corpo: j }; });
    }).then(function (r) {
      if (!r.ok) throw new Error((r.corpo && (r.corpo.msg || r.corpo.message)) || 'errore');
      chiudiSessione();
      $('modulo').reset();
      mostra('confermata');
      $('confermata').querySelector('h1').textContent = 'Password cambiata';
      $('confermata').querySelector('p').textContent = 'Ora torna nell’app e accedi con la password nuova.';
      $('apri').hidden = false;
      dillo('Fatto.', true);
    }).catch(function (err) {
      $('invia').disabled = false;
      var m = String(err && err.message || '');
      if (/expired|invalid/i.test(m)) dillo('Il collegamento è scaduto: chiedine un altro dall’app.', false);
      else dillo('Non ci sono riuscito: ' + m, false);
    });
  });
})();
