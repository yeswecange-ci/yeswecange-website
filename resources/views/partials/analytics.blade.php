{{-- Mesure d'audience : rien n'est téléchargé tant que le visiteur n'a pas accepté (voir partials/cookie-banner). --}}
<script>
(function () {
  var loaded = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };

  function add(src) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }

  window.ywcLoadAnalytics = function () {
    if (loaded) return;
    loaded = true;
    gtag('js', new Date());
    gtag('config', 'G-18HS5TGXZ5');
    add('https://www.googletagmanager.com/gtag/js?id=G-18HS5TGXZ5');
    dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    add('https://www.googletagmanager.com/gtm.js?id=GTM-PDG9W7Q5');
  };

  try {
    if (localStorage.getItem('ywc_cookie_consent') === 'accepted') window.ywcLoadAnalytics();
  } catch (e) {}
})();
</script>
