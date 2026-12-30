// Animations au défilement. Sans JavaScript, ou si l'appareil demande moins de mouvement, tout s'affiche normalement.
// Barre de progression en haut de page
(() => {
  const b = document.getElementById('bar'), d = document.documentElement;
  if (!b) return;
  const go = () => { b.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, d.scrollHeight - innerHeight))})`; };
  addEventListener('scroll', go, { passive: true });
  addEventListener('resize', go);
  go();
})();

(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  document.documentElement.classList.add('anim');
  const EASE = 'cubic-bezier(.2,.7,.2,1)';
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const hide = e => e.classList.add('pre');
  const show = (e, delay = 0, from = 'translateY(14px)', ms = 500) => {
    e.classList.remove('pre');
    e.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: ms, delay, easing: EASE, fill: 'backwards' });
  };
  const watch = (els, fn, margin = '0px 0px -10% 0px') => {
    const io = new IntersectionObserver(en => {
      const v = en.filter(e => e.isIntersecting);
      v.forEach((e, i) => { io.unobserve(e.target); fn(e.target, i); });
    }, { rootMargin: margin });
    els.forEach(e => io.observe(e));
    return io;
  };
  const below = e => e.getBoundingClientRect().top > innerHeight * .9;

  // Cartes, étapes et portrait : apparition l'une après l'autre
  const cards = $('#contenu .grid > .card, .steps > .card, .why > li, .pricing > .card, .me > *').filter(below);
  cards.forEach(hide);
  watch(cards, (e, i) => show(e, i * 90));

  // Tableau des formules : les coches se posent ligne par ligne
  const ticks = $('.cmp .ok').filter(below);
  ticks.forEach(hide);
  watch(ticks, (e, i) => { e.style.display = 'inline-block'; show(e, 150 + i * 70, 'scale(.3)', 350); }, '0px 0px -15% 0px');

  // Démo : les documents arrivent, la demande s'écrit, puis Claude remplit le résultat
  const count = (td, delay) => {
    const txt = td.dataset.txt || (td.dataset.txt = td.textContent), m = txt.match(/\d[\d\s,]*\d/);
    if (!m) return;
    const end = +m[0].replace(/\D/g, ''), sep = (m[0].match(/\D/) || [''])[0], t0 = performance.now() + delay, ms = 900;
    const run = td.dataset.run = String(t0);
    td.style.fontVariantNumeric = 'tabular-nums';
    const tick = t => {
      if (td.dataset.run !== run) return;
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      td.textContent = p === 1 ? txt : txt.replace(m[0], String(Math.round(end * (1 - (1 - p) ** 3))).replace(/\B(?=(\d{3})+$)/g, sep));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  // Prix du tableau : ils défilent jusqu'au bon montant
  const prices = $('.cmp .price td').filter(below).map(td => {
    const s = document.createElement('span');
    s.textContent = td.textContent; td.replaceChildren(s); hide(s);
    return s;
  });
  watch(prices, s => { s.parentElement.style.width = s.parentElement.offsetWidth + 'px'; show(s, 0, 'none', 200); count(s, 0); });

  // Scènes écrites en CSS (haut de page, étapes, couches, contrôle) : elles attendent d'être visibles
  const plays = new IntersectionObserver(en => en.forEach(e => {
    if (e.isIntersecting) { plays.unobserve(e.target); e.target.classList.add('go'); }
  }), { threshold: .4 });
  $('.play').forEach(e => plays.observe(e));

  const demos = new Map();
  $('.term .scene').forEach(scene => {
    const ask = scene.querySelector('.ask');
    if (ask && !ask.children.length) {
      const words = ask.textContent.split(/(\s+)/);
      ask.textContent = '';
      words.forEach(w => {
        if (!w.trim()) return ask.append(w);
        const s = document.createElement('span'); s.className = 'w'; s.textContent = w; ask.append(s);
      });
    }
    const IN = '.pile > li, .notes > p, .thumbs > *';
    const OUT = 'tr, .h, .msg li, .draft, .fa-top, .fa-grid > div, .fa-tags > li, .fa-desc, .fa-ok';
    const blocks = $('.pile, .notes, .ask, .ba-lab.out, .msg.a, .form-ad', scene);
    if (!blocks.length) return;
    const items = b => b.matches('.ask') ? $('.w', b) : $(b.matches('.pile, .notes') ? IN : OUT, b);
    let io;
    const play = () => {
      io && io.disconnect();
      blocks.forEach(b => [b, ...items(b)].forEach(e => { e.getAnimations().forEach(a => a.cancel()); hide(e); }));
      let free = 0; // moment où le bloc précédent a fini
      io = watch(blocks, b => {
        const now = performance.now(), d = Math.max(0, free - now), it = items(b), isAsk = b.matches('.ask');
        const step = isAsk ? 45 : b.matches('.pile, .notes') ? 130 : 85;
        show(b, d, 'none', 250);
        it.forEach((e, i) => {
          show(e, d + 120 + i * step, isAsk ? 'none' : 'translateY(8px)', isAsk ? 120 : 380);
          if (e.matches('.tot')) count(e.lastElementChild, d + 120 + i * step);
        });
        free = now + d + 200 + it.length * step;
      }, '0px 0px -12% 0px');
    };
    demos.set(scene, play);
    if (!scene.classList.contains('on') || below(blocks[0])) play();
  });

  // Boutons « Rejouer »
  $('.re').forEach(b => b.addEventListener('click', () => {
    const term = b.closest('.term');
    if (term) return demos.get(term.querySelector('.scene.on'))?.();
    const box = b.closest('.play') || b.closest('section').querySelector('.play');
    box.classList.add('go');
    box.getAnimations({ subtree: true }).filter(a => a.animationName).forEach(a => { a.cancel(); a.play(); });
  }));
})();
