// Animations et outils des pages Altit IA. Sans animation (réglage de l'appareil), tout reste lisible et fixe.
(() => {
  const mo = document.documentElement.classList.contains('mo');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = v => Math.max(0, Math.min(1, v));

  // Ouverture : un agent après l'autre ; la barre sous le visage donne le rythme.
  const faces = $('.faces'), hero = $('.hero');
  if (faces) {
    const B = $$('button', faces), P = $$('.pics img'), S = $$('.scene'), pp = $('.pp');
    const hold = h => { hero.classList.toggle('hold', h); pp.setAttribute('aria-label', h ? pp.dataset.b : pp.dataset.a); };
    const show = n => {
      B.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
      P.forEach((p, i) => { p.loading = 'eager'; p.classList.toggle('on', i === n); });
      S.forEach((s, i) => s.classList.toggle('on', i === n));
    };
    if (mo) faces.classList.add('run');
    B.forEach((b, i) => {
      b.addEventListener('click', () => { hold(false); faces.classList.remove('run'); show(i); });
      $('i', b).addEventListener('animationend', () => show((i + 1) % B.length));
    });
    pp.addEventListener('click', () => { const h = !hero.classList.contains('hold'); hold(h); if (!h) faces.classList.add('run'); });
    let auto = false;
    new IntersectionObserver(([x]) => {
      if (!x.isIntersecting && !hero.classList.contains('hold')) { auto = true; hero.classList.add('hold'); }
      else if (x.isIntersecting && auto) { auto = false; hero.classList.remove('hold'); }
    }).observe(hero);
  }

  // Tout ce qui suit le défilement, en une seule lecture par image.
  const day = $('.day'), can = $('.can'), words = can ? $$('span', can) : [], line = $('.start ol');
  if (day && mo) {
    day.classList.add('live');
    const L = $$('.caps li', day), W = $$('.win-b [data-s]', day), clock = $('.clock bdi', day);
    const T = L.map(l => { const [h, m] = $('time', l).textContent.split(':'); return h * 60 + +m; });
    day.tick = () => {
      const r = day.getBoundingClientRect(), p = clamp((68 - r.top) / (r.height - innerHeight + 68)) * L.length;
      const n = Math.min(L.length - 1, Math.floor(p)), f = clamp((p - n - .55) / .45);
      L.forEach((l, i) => { l.classList.toggle('now', i === n); l.classList.toggle('past', i < n); });
      W.forEach(w => w.classList.toggle('in', +w.dataset.s <= n));
      const t = Math.round(T[n] + (n < L.length - 1 ? f * (T[n + 1] - T[n]) : 0));
      const s = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
      if (clock.textContent !== s) clock.textContent = s;
    };
  }
  const tick = () => {
    const h = innerHeight;
    day && day.tick && day.tick();
    if (can && mo) { const r = can.getBoundingClientRect(), p = clamp((h * .85 - r.top) / (r.height + h * .3)); words.forEach((w, i) => w.classList.toggle('lit', i < p * words.length)); }
    if (line && mo) {
      const r = line.getBoundingClientRect(), tall = r.height > r.width, p = tall ? clamp((h * .7 - r.top) / r.height) : clamp((h * .9 - r.top) / (h * .5));
      line.style.setProperty('--p', p); [...line.children].forEach((l, i, a) => l.classList.toggle('off', p < i / a.length + .01));
    }
  };
  let q = false;
  const ask = () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; tick(); }); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); tick();

  // Galerie des agents
  const strips = $$('.strips li');
  const open = li => strips.forEach(x => { x.classList.toggle('on', x === li); $('button', x).setAttribute('aria-expanded', x === li); });
  strips.forEach(li => {
    $('button', li).addEventListener('click', () => open(li));
    if (matchMedia('(hover:hover) and (min-width:901px)').matches) li.addEventListener('mouseenter', () => open(li));
  });

  // Accord : le visiteur valide ou fait reformuler
  const L = $('.letter');
  if (L) {
    const b = $('.letter-b', L), s = $('.letter-s', L), D = L.dataset, btn = n => $(`[data-do=${n}]`, L);
    const text = t => { b.textContent = t; b.classList.remove('swap'); void b.offsetWidth; b.classList.add('swap'); };
    let second = false;
    L.addEventListener('click', ev => {
      const a = ev.target.closest('[data-do]'); if (!a) return;
      const done = a.dataset.do === 'yes';
      if (a.dataset.do === 'no') { second = !second; text(second ? D.b : D.a); s.textContent = D.redo; }
      if (done) s.textContent = D.done;
      if (a.dataset.do === 'again') { second = false; text(D.a); s.textContent = D.wait; }
      D.state = done ? 'done' : 'wait';
      btn('yes').hidden = btn('no').hidden = done; btn('again').hidden = !done;
      if (done) btn('again').focus({ preventScroll: true }); else if (a.dataset.do === 'again') btn('yes').focus({ preventScroll: true });
    });
  }

  // Calculateur : mêmes prix que agents.altit-ia.co.il/offres
  const C = $('.calc');
  if (C) {
    const t = JSON.parse(C.dataset.t), fmt = v => String(v).replace(/\B(?=(\d{3})+$)/g, t.sep), put = (s, ...a) => s.replace(/\{(\d)\}/g, (_, i) => a[i]);
    const nb = $('.n', C), faces8 = $$('.crew img', C), [less, more] = $$('.count button', C);
    let n = 2, shown = 690, raf;
    const draw = first => {
      const solo = n === 1, month = solo ? 490 : 690 + (n - 2) * 200, setup = solo ? 900 : 1500;
      const count = solo ? t.one : put(t.many, n), offer = t.offer[solo ? 0 : 1];
      $('.count strong', C).textContent = count;
      $('.setup', C).textContent = put(t.setup, offer, fmt(setup) + ' ₪');
      $('.bill .btn', C).href = 'https://wa.me/972507311441?text=' + encodeURIComponent(put(t.msg, offer, count));
      faces8.forEach((f, i) => f.classList.toggle('in', i < n));
      less.disabled = n === 1; more.disabled = n === 8;
      cancelAnimationFrame(raf);
      if (first || !mo) { shown = month; nb.textContent = fmt(month); return; }
      const from = shown, t0 = performance.now();
      const step = now => { const k = clamp((now - t0) / 450), v = 1 - (1 - k) ** 3; shown = Math.round(from + (month - from) * v); nb.textContent = fmt(shown); if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    [less, more].forEach(b => b.addEventListener('click', () => { n = Math.max(1, Math.min(8, n + +b.dataset.d)); draw(); }));
    faces8.forEach(f => f.loading = 'eager');
    draw(true);
  }

  // Pages métier : les pièces sont lues, puis la réponse s'écrit
  const A = $('.answer');
  if (A && mo) {
    const docs = $('.docs');
    const play = () => { [A, docs].forEach(x => { x.classList.remove('go'); void x.offsetWidth; x.classList.add('go'); }); A.classList.remove('wait'); };
    A.classList.add('wait');
    new IntersectionObserver((x, o) => { if (x[0].isIntersecting) { play(); o.disconnect(); } }, { threshold: .2 }).observe(A);
    $('.replay').addEventListener('click', play);
  }

  // Apparition douce des blocs, une seule fois
  if (mo) {
    const io = new IntersectionObserver(X => X.forEach(x => { if (x.isIntersecting) { x.target.classList.add('seen'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8%' });
    $$('.h2p,.strips,.ok-in>*,.start h2,.calc>*,.tbl,.usage,.data-in>*,.moi-in>*,.faq-in>*,.contact-in>*,.two>*,.dont,.mates li').forEach(x => { x.classList.add('rv'); io.observe(x); });
  }

  // Demande de rappel
  const f = $('#rappel');
  if (f) {
    const t = JSON.parse(f.dataset.t), m = $('.form-msg', f), b = $('button', f), other = $('.m-autre', f);
    const say = (s, c = '') => { m.textContent = s; m.className = 'form-msg ' + c; };
    f.Metier.addEventListener('change', () => { other.hidden = f.Metier.selectedIndex !== f.Metier.options.length - 1; });
    f.addEventListener('submit', async ev => {
      ev.preventDefault();
      const miss = [f.Prenom, f.Telephone].find(i => !i.value.trim());
      if (miss) { say(t.need, 'err'); miss.focus(); return; }
      b.disabled = true; say(t.wait);
      try {
        const j = await (await fetch('https://api.web3forms.com/submit', { method: 'POST', body: new FormData(f) })).json();
        if (!j.success) throw 0;
        f.reset(); other.hidden = true; document.dispatchEvent(new Event('rappel-envoye')); say(t.ok, 'ok');
      } catch (_) { say(t.ko, 'err'); }
      b.disabled = false;
    });
  }
})();
