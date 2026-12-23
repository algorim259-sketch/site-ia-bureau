// Statistiques GoatCounter (sans cookies) : visites, clics WhatsApp et demandes de rappel.
// Pour ne pas compter ses propres visites : ouvrir une fois https://altit-ia.co.il/#toggle-goatcounter sur chaque appareil.
(() => {
  const CODE = 'altit-ia'; // nom choisi sur goatcounter.com
  const s = document.createElement('script');
  s.async = true;
  s.dataset.goatcounter = 'https://' + CODE + '.goatcounter.com/count';
  s.src = 'https://gc.zgo.at/count.js';
  document.head.appendChild(s);

  const lang = document.documentElement.lang.slice(0, 2);
  const ev = (path, title) => window.goatcounter && goatcounter.count && goatcounter.count({ path: path + '-' + lang, title: title + ' (' + lang + ')', event: true });

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="wa.me/"]');
    if (!a) return;
    const devis = a.closest('.cmp') && (a.classList.contains('main') ? 'bureau' : 'essentiel');
    const lieu = devis || (a.closest('.fab, #fab') ? 'bulle' : a.closest('header') ? 'en-tete' : a.closest('footer') ? 'pied' : a.closest('.hero') ? 'haut' : a.closest('.mbar') ? 'barre-mobile' : a.closest('.final') ? 'fin' : (a.closest('section[id]') || { id: 'autre' }).id);
    ev('whatsapp-' + lieu, 'Clic WhatsApp : ' + lieu);
  });
  document.addEventListener('rappel-envoye', () => ev('formulaire-rappel', 'Demande de rappel envoyée'));
})();
