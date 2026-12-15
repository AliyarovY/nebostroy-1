(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const head = $('.head');
  const solid = () => head.classList.toggle('is-solid', scrollY > 40);
  addEventListener('scroll', solid, { passive: true });
  solid();

  const hero = $('.hero');
  if (hero) {
    const pics = $$('.hero__pic', hero), txt = $$('.hero__txt>*', hero), num = $('.hero__num b', hero);
    const band = document.createElement('div');
    band.className = 'hero__pic is-on hero__band';
    $('.hero__pics', hero).append(band);
    const first = $('img', hero.querySelector('.hero__pics')), part = matchMedia('(max-width: 500px)').matches ? 'm' : '';
    const shots = [], ready = [];
    const load = (n) => ready[n] || (ready[n] = (() => {
      const p = pics[n], ext = /\.webp/.test(first.currentSrc) ? 'webp' : 'avif', pos = p.style.getPropertyValue('--pos');
      const make = (kind, to) => {
        const img = new Image();
        img.alt = '';
        img.style.objectPosition = pos;
        img.src = `img/hero/${p.dataset.k}-${kind}${part}.${ext}`;
        to.append(img);
        return img;
      };
      if (!$('img', p)) make('d', p);
      shots[n] = make('c', band);
      shots[n].hidden = true;
      return Promise.all([$('img', p), shots[n]].map((i) => i.decode().catch(() => {})));
    })());
    const rest = () => innerWidth * (innerWidth < 820 ? .7 : .83);
    const x = (v) => hero.style.setProperty('--x', v + 'px');
    const cut = (v) => hero.style.setProperty('--cut', v + 'px');
    let cur = -1, run = 0, timer;
    const show = (n) => { txt.forEach((t, i) => t.classList.toggle('is-on', i === n)); num.textContent = '0' + (n + 1); $('.ask .btn', hero).textContent = txt[n].dataset.btn; };
    const only = (n) => { pics.forEach((p, i) => { p.classList.toggle('is-on', i === n); p.classList.remove('is-next'); }); shots.forEach((s, i) => { s.hidden = i !== n; }); };
    const go = async (n) => {
      n = (n + pics.length) % pics.length;
      if (n === cur) return;
      const prev = cur, id = ++run;
      cur = n;
      show(n);
      const got = load(n);
      if (prev < 0) { await got; only(n); x(rest()); return; }
      await got;
      if (id !== run) return;
      if (calm) { only(n); x(rest()); return; }
      pics.forEach((p, i) => { p.classList.toggle('is-on', i === prev); p.classList.toggle('is-next', i === n); });
      shots.forEach((s, i) => { s.hidden = i !== n; });
      const from = -innerWidth * .12, to = rest(), far = innerWidth * 1.7, t0 = performance.now();
      const tick = (t) => {
        if (id !== run) return;
        const q = Math.min(1, (t - t0) / 1050), e = 1 - Math.pow(1 - q, 3);
        const v = from + (to - from) * e;
        x(v);
        const r = Math.max(0, (t - t0 - 620) / 620), w = Math.min(1, r);
        cut(v + (far - v) * w * w);
        if (w < 1 || q < 1) requestAnimationFrame(tick); else only(n);
      };
      x(from); cut(from);
      requestAnimationFrame(tick);
    };
    const begin = () => go(0).then(() => setTimeout(() => load(1), 800));
    x(rest());
    if (first.complete) begin(); else first.addEventListener('load', begin, { once: true });
    let wide = innerWidth;
    addEventListener('resize', () => { if (innerWidth === wide) return; wide = innerWidth; run++; only(cur); x(rest()); });
    $('.hero__next', hero).addEventListener('click', () => { clearInterval(timer); go(cur + 1); });
    if (!calm) {
      timer = setInterval(() => { if (!document.hidden && scrollY < innerHeight * .4 && !hero.contains(document.activeElement)) go(cur + 1); }, 6500);
      hero.addEventListener('focusin', () => clearInterval(timer));
    }
    hero.goTo = go;
  }
  const digits = (v) => v.replace(/\D/g, '');
  const body = (v) => {
    const d = digits(v.replace(/^\s*(\+\s*7|8(?=[\s(\-]|\d{10}))/, ''));
    return (d.length > 10 && /^[78]/.test(d) ? d.slice(1) : d).slice(0, 10);
  };
  const pretty = (d) => '+7 ' + [d.slice(0, 3), d.slice(3, 6)].filter(Boolean).join(' ') + (d.length > 6 ? '-' + d.slice(6, 8) : '') + (d.length > 8 ? '-' + d.slice(8, 10) : '');
  $$('.ask').forEach((form) => {
    const tel = $('input[type=tel]', form), err = $('.ask__err', form), id = 'e' + Math.random().toString(36).slice(2, 8);
    err.id = id;
    tel.setAttribute('aria-describedby', id);
    tel.addEventListener('focus', () => { if (!tel.value) tel.value = '+7 '; });
    tel.addEventListener('blur', () => { if (!body(tel.value)) tel.value = ''; });
    tel.addEventListener('input', () => {
      const end = tel.selectionStart === tel.value.length;
      const d = body(tel.value);
      if (end || d.length > 9) tel.value = pretty(d);
      tel.removeAttribute('aria-invalid');
      err.textContent = '';
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = body(tel.value);
      if (d.length < 10) {
        tel.setAttribute('aria-invalid', 'true');
        err.textContent = d ? 'В номере не хватает цифр' : 'Впишите телефон, чтобы мы перезвонили';
        tel.focus();
        return;
      }
      tel.value = pretty(d);
      let off = $('.ask__off', form);
      if (!off) {
        off = document.createElement('p');
        off.className = 'ask__off';
        off.setAttribute('role', 'status');
        form.append(off);
      }
      off.innerHTML = 'Приём заявок с сайта ещё не подключён. Позвоните: <a href="tel:+79216801070">+7 921 680-10-70</a>';
    });
  });

  $$('a[href="#zayavka"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const box = $('#zayavka');
    box.scrollIntoView({ block: 'start' });
    const tel = $('input[type=tel]', box);
    tel.focus({ preventScroll: true });
    const over = tel.getBoundingClientRect().bottom + 100 - innerHeight;
    if (over > 0) scrollBy(0, over);
  }));

  const built = $('.cover');
  if (built) {
    const li = $$('li', built), ask = $('.built .ask'), out = $('#work');
    let n = 0;
    const draw = () => {
      li.forEach((l, i) => {
        let d = i - n;
        if (d > li.length / 2) d -= li.length;
        if (d < -li.length / 2) d += li.length;
        const a = Math.abs(d), o = [0, 74, 112][Math.min(a, 2)] * Math.sign(d);
        l.style.cssText = `--o:${a > 2 ? 140 * Math.sign(d) : o};--s:${[1, .62, .42][a] || .3};--v:${a > 2 ? 0 : 1};--b:${[1, .6, .4][a] || .3};--z:${5 - Math.min(a, 4)}`;
        $('button', l).tabIndex = a > 2 ? -1 : 0;
      });
      const t = $('button', li[n]).dataset.work;
      out.textContent = t;
      ask.dataset.from = 'Смета по объекту: ' + t;
    };
    const go = (k) => { n = (k + li.length) % li.length; draw(); };
    $$('.cover__go', built).forEach((b) => b.addEventListener('click', () => go(n + +b.dataset.d)));
    li.forEach((l, i) => $('button', l).addEventListener('click', () => go(i)));
    let x0 = null;
    built.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    built.addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) go(n + (e.clientX < x0 ? 1 : -1)); x0 = null; });
    built.style.touchAction = 'pan-y';
    draw();
  }

  const dir = $('.dir');
  if (dir) {
    const btn = $$('ul button', dir), pic = $$('.dir__pic img', dir), info = $$('.dir__info', dir), ask = $('.ask', dir);
    const pick = (n) => {
      btn.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
      pic.forEach((p, i) => p.classList.toggle('is-on', i === n));
      info.forEach((p, i) => { p.hidden = i !== n; });
      $('.btn', ask).textContent = btn[n].dataset.btn;
      ask.dataset.from = btn[n].textContent;
    };
    btn.forEach((b, i) => {
      b.addEventListener('click', () => pick(i));
      $$(`a[href="#${b.id}"]`).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); pick(i); dir.scrollIntoView(); }));
    });
  }

  const P = window.PROJECTS;
  if (P && $('#pj-list')) {
    const list = $('#pj-list'), img = $('#pj-img'), tabs = $('#pj-views'), ask = $('.proj .ask'), flt = $$('.proj__f button');
    let cur = null, view = 0;
    const names = (p) => p.f === 1 ? ['Вид 1', 'Вид 2', 'План'] : ['Вид 1', 'Вид 2', '1 этаж', '2 этаж'];
    const show = () => {
      const t = names(cur);
      const s = 'img/p/' + cur.i[view] + '.webp';
      if (img.getAttribute('src') !== s) { img.srcset = `${s.replace('.webp', '-s.webp')} 800w,${s} 1280w`; img.src = s; }
      img.alt = cur.n + ', ' + t[view];
      tabs.innerHTML = t.map((x, i) => `<button type="button" aria-pressed="${i === view}" data-i="${i}">${x}</button>`).join('');
      $$('button', list).forEach((b) => b.setAttribute('aria-pressed', b.dataset.n === cur.n));
      ask.dataset.from = 'Проект ' + cur.n;
    };
    const fill = (a, b, quiet) => {
      const xs = P.filter((p) => p.a >= a && p.a < b);
      list.innerHTML = xs.map((p) => `<button type="button" data-n="${p.n}"><span>${p.n}</span><small>${p.s}</small><b>${String(p.a).replace('.', ',')} м²</b></button>`).join('');
      list.scrollTop = 0;
      if (!quiet) { cur = xs[0]; view = 0; show(); }
    };
    flt.forEach((b) => b.addEventListener('click', () => { flt.forEach((x) => x.setAttribute('aria-pressed', x === b)); fill(+b.dataset.a, +b.dataset.b); }));
    list.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { cur = P.find((p) => p.n === b.dataset.n); view = 0; show(); } });
    tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { view = +b.dataset.i; show(); $$('button', tabs)[view].focus(); } });
    fill(80, 120, true);
    const best = P.find((p) => p.n === 'Олимп 20');
    if (best) { cur = best; show(); list.scrollTop = $('[aria-pressed=true]', list).offsetTop - list.offsetTop - 120; }
  }

  const rev = $('.rev');
  if (rev) {
    const li = $$('li', rev), dots = $('.rev__dots');
    let n = 0;
    dots.innerHTML = li.map((_, i) => `<button type="button" aria-label="Отзыв ${i + 1}"></button>`).join('');
    const go = (k) => { n = (k + li.length) % li.length; li.forEach((l, i) => { l.hidden = i !== n; }); $$('button', dots).forEach((b, i) => b.setAttribute('aria-pressed', i === n)); };
    $$('button', dots).forEach((b, i) => b.addEventListener('click', () => go(i)));
    $$('.rev__box .cover__go').forEach((b) => b.addEventListener('click', () => go(n + +b.dataset.d)));
    go(0);
  }
})();
