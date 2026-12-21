// Barre « Sur cette page » : toutes les sections se suivent ; le lien de la section lue est souligné.
(() => {
  const nav = document.querySelector('.jump');
  if (!nav) return;
  const L = [...nav.querySelectorAll('a')], S = L.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
  let cur = null;
  function mark() {
    const line = nav.getBoundingClientRect().bottom + 24;
    let i = -1;
    S.forEach((s, k) => { if (s.getBoundingClientRect().top <= line) i = k; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) i = S.length - 1;
    const a = L[i] || null;
    if (a === cur) return;
    cur && cur.removeAttribute('aria-current');
    cur = a;
    if (!a) return;
    a.setAttribute('aria-current', 'true');
    const r = nav.getBoundingClientRect(), t = a.getBoundingClientRect();
    if (t.left < r.left || t.right > r.right) nav.scrollBy({ left: t.left - r.left - (r.width - t.width) / 2 });
  }
  let q = false;
  addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; mark(); }); } }, { passive: true });
  addEventListener('resize', mark);
  mark();

  // Annonce de démonstration : changer de langue
  document.querySelectorAll('.ad-lang').forEach(g => {
    const B = [...g.querySelectorAll('button')], ad = g.closest('.ad'), V = [...ad.querySelectorAll('.ad-text')];
    B.forEach((b, j) => b.addEventListener('click', () => {
      B.forEach((x, k) => x.setAttribute('aria-pressed', k === j));
      V.forEach((v, k) => v.hidden = k !== j);
    }));
  });
})();

// Mode clair / sombre
(() => {
  const b = document.querySelector('.theme'), root = document.documentElement, meta = document.querySelector('meta[name=theme-color]');
  const sync = () => { const l = root.dataset.theme === 'light'; b && b.setAttribute('aria-pressed', l); meta && meta.setAttribute('content', l ? '#f6f8fb' : '#0a0f1e'); };
  sync();
  b && b.addEventListener('click', () => {
    if (root.dataset.theme === 'light') delete root.dataset.theme; else root.dataset.theme = 'light';
    try { localStorage.setItem('theme', root.dataset.theme || 'dark'); } catch (e) {}
    sync();
  });
})();

// Bulle de contact : le message n'apparaît qu'une fois le haut de page passé.
// Le rond « A » l'ouvre ou le ferme ; la croix le ferme, et le choix est retenu pour les visites suivantes.
(() => {
  const f = document.getElementById('fab');
  if (!f) return;
  const x = f.querySelector('.fab-x'), av = f.querySelector('.fab-av');
  const set = open => {
    f.classList.toggle('closed', !open);
    av && av.setAttribute('aria-expanded', open);
    try { localStorage.setItem('fab', open ? '1' : '0'); } catch (e) {}
  };
  try { if (localStorage.getItem('fab') === '0') { f.classList.add('closed'); av && av.setAttribute('aria-expanded', false); } } catch (e) {}
  x && x.addEventListener('click', () => set(false));
  av && av.addEventListener('click', () => set(f.classList.contains('closed')));

  const hero = document.querySelector('#top > div') || document.querySelector('#top');
  f.classList.add('wait');
  const check = () => {
    if (hero.getBoundingClientRect().bottom > innerHeight * .5) return;
    f.classList.remove('wait');
    removeEventListener('scroll', check);
  };
  if (hero) { addEventListener('scroll', check, { passive: true }); check(); } else f.classList.remove('wait');
})();

// Menu de langue : se ferme au clic ailleurs ou avec Échap.
(() => {
  const d = document.querySelector('.lng');
  if (!d) return;
  document.addEventListener('click', e => { if (d.open && !d.contains(e.target)) d.open = false; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && d.open) { d.open = false; d.querySelector('summary').focus(); } });
})();
