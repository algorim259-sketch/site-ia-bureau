// Onglets : une seule section visible à la fois, sans faire défiler la page.
(() => {
  const nav = document.querySelector('.jump'), box = document.getElementById('contenu');
  if (!nav || !box) return;
  const L = [...nav.querySelectorAll('a')], ids = L.map(a => a.hash.slice(1));
  document.body.classList.add('tabbed');
  nav.setAttribute('role', 'tablist');
  L.forEach(a => { a.setAttribute('role', 'tab'); a.setAttribute('aria-controls', a.hash.slice(1)); });
  ids.forEach(i => document.getElementById(i).setAttribute('role', 'tabpanel'));

  // mode : 0 = ne pas bouger, 1 = remonter en haut des onglets si on est plus bas, 2 = aller aux onglets
  function show(id, mode) {
    if (!ids.includes(id)) return false;
    L.forEach(a => a.setAttribute('aria-selected', a.hash === '#' + id));
    ids.forEach(i => document.getElementById(i).classList.toggle('on', i === id));
    const tab = L.find(a => a.hash === '#' + id), r = nav.getBoundingClientRect(), t = tab.getBoundingClientRect();
    if (t.left < r.left || t.right > r.right) nav.scrollBy({ left: t.left - r.left - (r.width - t.width) / 2 });
    const head = document.querySelector('header').offsetHeight, y = box.getBoundingClientRect().top + scrollY - head;
    if (mode === 2 || (mode === 1 && scrollY > y)) scrollTo({ top: y, behavior: mode === 2 && document.readyState === 'complete' ? 'smooth' : 'auto' });
    return true;
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.hash.slice(1);
    if (show(id, L.includes(a) ? 1 : 2)) { e.preventDefault(); history.replaceState(null, '', '#' + id); }
  });
  addEventListener('hashchange', () => show(location.hash.slice(1), 2));
  const h = location.hash.slice(1);
  show(ids.includes(h) ? h : ids[0], ids.includes(h) ? 2 : 0);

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

// Bulle de contact : le rond « A » ouvre ou ferme le message, la croix le ferme pour la visite
(() => {
  const f = document.getElementById('fab');
  if (!f) return;
  const x = f.querySelector('.fab-x'), av = f.querySelector('.fab-av');
  const set = open => {
    f.classList.toggle('closed', !open);
    av && av.setAttribute('aria-expanded', open);
    try { sessionStorage.setItem('fab', open ? '1' : '0'); } catch (e) {}
  };
  try { if (sessionStorage.getItem('fab') === '0') set(false); } catch (e) {}
  x && x.addEventListener('click', () => set(false));
  av && av.addEventListener('click', () => set(f.classList.contains('closed')));
})();
