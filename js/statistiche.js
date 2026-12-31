/* Cloudflare Web Analytics: statistiche di navigazione anonime e aggregate, SENZA cookie
   (nessun consenso richiesto). Spostato qui da index.html il 31/12/2026, cosi' la CSP
   della home non ha piu' bisogno di 'unsafe-inline' in script-src.
   Se si accende il token, aggiornare anche il ?v= di questo file in index.html. */
(function () {
  // 👉 Incolla qui il token del beacon (Cloudflare › Analytics & Logs › Web Analytics › Add a site).
  //    Finché resta vuoto, nessuno script di analytics viene caricato (stato al 17/11/2026: spento).
  //    Se lo accendi, aggiorna l'informativa (privacy.body in js/data.js), che oggi dice che il sito non usa statistiche.
  var CF_BEACON_TOKEN = "";
  if (CF_BEACON_TOKEN) {
    var s = document.createElement("script");
    s.defer = true;
    s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.setAttribute("data-cf-beacon", '{"token":"' + CF_BEACON_TOKEN + '"}');
    document.head.appendChild(s);
  }
})();
