(() => {
  const tiho = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = typeof window.gsap !== 'undefined' ? window.gsap : null;
  if (G && window.ScrollTrigger) G.registerPlugin(ScrollTrigger);
  /* Куда пишут заявки: имя аккаунта в мессенджере без @. Поменять здесь, и все кнопки «Написать» пойдут туда.
     Слово «Телеграм» и его значок на сайте не ставим (просьба Елизаветы 26.11), только «Написать». */
  const TG = 'instabudka';
  document.querySelectorAll('[data-napisat]').forEach(a => { a.href = `https://t.me/${TG}`; });

  /* Цены «Оскара» от Елизаветы: когда будут, вписать сюда, и расчёт сразу покажет сумму.
     { baza: цена за bazaChasov часов, bazaChasov: 4, chas: доплата за час сверх, brending: доплата за брендинг } */
  const CENY = null;

  /* ---------- вспышка при открытии: 3, 2, 1, вспышка ---------- */
  const vsp = document.querySelector('[data-vspyshka]');
  const geroyFoto = document.querySelector('.geroy__foto img');
  const geroyTekst = document.querySelectorAll('.geroy__tekst > *');
  let byla = false;
  try { byla = sessionStorage.getItem('oskar-vspyshka') === '1'; } catch (_) {}
  if (G && !tiho && !byla && vsp) {
    try { sessionStorage.setItem('oskar-vspyshka', '1'); } catch (_) {}
    vsp.classList.add('is-on');
    const cifra = vsp.querySelector('[data-otschet]');
    const svet = vsp.querySelector('.vspyshka__svet');
    G.set(geroyTekst, { opacity: 0, y: 24 });
    G.set(geroyFoto, { scale: 1.14, filter: 'brightness(1.8) saturate(.4)' });
    const tl = G.timeline();
    ['3', '2', '1'].forEach((c, i) => {
      tl.call(() => { cifra.textContent = c; })
        .fromTo(cifra, { opacity: 0, scale: .85 }, { opacity: 1, scale: 1, duration: .16, ease: 'power2.out' }, i ? '>' : 0)
        .to(cifra, { opacity: 0, duration: .16, delay: .12 });
    });
    tl.set(vsp, { background: 'transparent' })
      .to(svet, { opacity: 1, duration: .06 })
      .to(svet, { opacity: 0, duration: .7, ease: 'power2.out' })
      .to(geroyFoto, { scale: 1, filter: 'brightness(.92) saturate(.92)', duration: 1.6, ease: 'power3.out' }, '<')
      .to(geroyTekst, { opacity: 1, y: 0, duration: .9, stagger: .08, ease: 'power3.out' }, '<.15')
      .set(vsp, { display: 'none' });
  } else if (G && !tiho && geroyFoto) {
    G.from(geroyFoto, { scale: 1.08, duration: 1.8, ease: 'power3.out' });
    G.from(geroyTekst, { opacity: 0, y: 20, duration: .9, stagger: .07, ease: 'power3.out' });
  }

  /* ---------- общее состояние: дата, часы, оформление ---------- */
  const daty = [...document.querySelectorAll('[data-data]')];
  const raschet = document.querySelector('[data-raschet]');
  const sost = () => {
    const d = new FormData(raschet);
    return { data: daty[0].value || daty[1].value, chasy: d.get('chasy') || '6', vid: d.get('vid') || 'классика' };
  };
  const segodnya = new Date(); segodnya.setMinutes(segodnya.getMinutes() - segodnya.getTimezoneOffset());
  const MES = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const pokazy = [...document.querySelectorAll('[data-pokaz]')];
  const pokazat = v => pokazy.forEach(p => {
    if (v) { const [g, m, d] = v.split('-'); p.textContent = `${+d} ${MES[+m - 1]} ${g}`; p.classList.remove('is-pusto'); }
    else { p.textContent = 'выберите день'; p.classList.add('is-pusto'); }
  });
  pokazat('');
  daty.forEach(inp => {
    inp.min = segodnya.toISOString().slice(0, 10);
    inp.addEventListener('click', () => { try { inp.showPicker && inp.showPicker(); } catch (_) {} });
    inp.addEventListener('change', () => {
      daty.forEach(o => { if (o !== inp) o.value = inp.value; });
      pokazat(inp.value);
      oshibka(false);
      obnovit(true);
    });
  });
  const dd_mm = iso => { const [g, m, d] = iso.split('-'); return { korotko: `${d}.${m}`, polno: `${d}.${m}.${g}` }; };

  function oshibka(on) {
    document.querySelector('[data-oshibka]')?.classList.toggle('is-on', on);
    daty.forEach(i => i.setAttribute('aria-invalid', on ? 'true' : 'false'));
    document.querySelectorAll('.data-bystro__pole, .data-ramka').forEach(r => r.classList.toggle('is-oshibka', on));
  }
  function otkrytKalendar(inp) {
    inp.focus({ preventScroll: true });
    try { inp.showPicker && inp.showPicker(); } catch (_) {}
  }
  function napisat() {
    const s = sost();
    const t = [
      `Здравствуйте! Свободна ли фотобудка «Оскар» ${dd_mm(s.data).polno}?`,
      `Нужна на ${s.chasy} ч., оформление: ${s.vid}.`,
      brend.tekst ? `Надпись на лайтбоксе: ${brend.tekst}.` : '',
      brend.shtora !== 'красный' ? `Штора: ${brend.shtora}.` : '',
      brend.logo ? 'Логотип пришлю файлом.' : '',
      'Пришлите, пожалуйста, расчёт.'
    ].filter(Boolean).join('\n');
    window.open(`https://t.me/${TG}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
  }
  const brend = { tekst: '', shtora: 'красный', logo: false };

  /* ---------- 1. первый экран: дата и кнопка, два касания ---------- */
  document.querySelector('[data-bystro]')?.addEventListener('submit', e => {
    e.preventDefault();
    const inp = e.currentTarget.querySelector('[data-data]');
    if (!inp.value) { oshibka(true); otkrytKalendar(inp); return; }
    napisat();
  });

  /* ---------- 2. расчёт: лента в лотке печатает выбор ---------- */
  const lenta = document.querySelector('[data-lenta]');
  const lotokIn = lenta?.parentElement;
  const z = k => document.querySelector(`[data-z="${k}"]`);
  const itog = document.querySelector('[data-itog]');

  function pechatLentu(korobka, l, bystro, potom) {
    if (!l || !korobka) return;
    const H = korobka.clientHeight, L = l.offsetHeight, S = l.offsetWidth;
    const vniz = Math.max(0, H - L - H * .035);
    if (!G || tiho) { l.style.transform = `translate(${S * .2}px, ${vniz}px) rotate(4deg)`; potom && potom(); return; }
    G.killTweensOf(l);
    G.set(l, { x: 0, y: -L - 4, rotation: 0, transformOrigin: '50% 100%' });
    const tl = G.timeline({ delay: bystro ? .05 : .3, onComplete: potom });
    for (let i = 1; i <= 4; i++) {
      tl.to(l, { y: -L + (L / 4) * i, duration: bystro ? .26 : .55, ease: 'power2.inOut' });
      if (i < 4) tl.to({}, { duration: bystro ? .05 : .18 });
    }
    tl.to(l, { y: vniz, duration: .4, ease: 'power2.in' })
      .to(l, { rotation: 4, x: S * .2, duration: .7, ease: 'back.out(2.2)' }, '-=.04');
  }
  const pechat = bystro => pechatLentu(lotokIn, lenta, bystro);

  const rub = n => n.toLocaleString('ru-RU') + ' ₽';
  function obnovit(novayaData) {
    const s = sost();
    z('data').textContent = s.data ? dd_mm(s.data).korotko : '?';
    z('chasy').textContent = s.chasy;
    z('vid').textContent = s.vid === 'классика' ? 'классика' : 'ваш бренд';
    const admin = document.querySelector('[data-v-admin]');
    const vid = document.querySelector('[data-v-vid]');
    admin.textContent = `Администратор все ${s.chasy} ${+s.chasy < 5 ? 'часа' : 'часов'}`;
    vid.textContent = s.vid === 'классика' ? 'Классика: золото и красный бархат' : 'Лайтбокс, штора, экран и фото в вашем бренде';
    [admin, vid].forEach(li => { li.classList.remove('is-novoe'); void li.offsetWidth; li.classList.add('is-novoe'); });
    if (CENY) {
      const summa = CENY.baza + Math.max(0, s.chasy - CENY.bazaChasov) * CENY.chas + (s.vid === 'классика' ? 0 : CENY.brending);
      itog.innerHTML = `Ориентир по вашему выбору<b>${rub(summa)}</b>`;
    }
    if (novayaData) pechat(true);
  }
  raschet?.addEventListener('change', e => { if (!e.target.matches('[data-data]')) obnovit(false); });

  if (lotokIn && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { pechat(false); io.disconnect(); } }, { threshold: .45 });
    io.observe(lotokIn);
  } else pechat(false);

  document.querySelector('[data-otpravit]')?.addEventListener('click', () => {
    const inp = document.querySelector('#r-data');
    if (!sost().data) { oshibka(true); otkrytKalendar(inp); return; }
    napisat();
  });

  /* ---------- 4. примерка: свой логотип и цвет шторы на будке и ленте (с первого сайта) ---------- */
  const prSek = document.querySelector('#primerka');
  const stage = document.querySelector('[data-pr-stage]');
  if (prSek && stage) {
    const $ = s => prSek.querySelector(s);
    const simg = $('[data-pr-img]'), tekst = $('[data-pr-tekst]');
    const ovCur = $('[data-pr-ov-cur]'), box = $('[data-pr-box]'), sht = $('[data-pr-sht]');
    const curLogo = $('[data-pr-cur-logo]'), strip = $('[data-pr-strip]'), stLogo = $('[data-pr-st-logo]');
    const vvod = $('[data-pr-brand]'), cname = $('[data-pr-cname]'), file = $('[data-pr-file]'), lx = $('[data-pr-x]'), upl = $('[data-pr-up]'), tog = $('[data-pr-toggle]');
    const parse = v => { const p = v.split('|'); return { src: p[0], w: +p[1], h: +p[2], box: p[3].split(',').map(Number), cur: p[4].split(',').map(Number), st: p[5].split(',').map(Number) }; };
    const SET = { wide: parse(stage.dataset.wide), tall: parse(stage.dataset.tall) };
    const uzko = window.matchMedia('(max-width: 1023px)');
    const place = (el, r) => { el.style.left = r[0] + '%'; el.style.top = r[1] + '%'; el.style.width = r[2] + '%'; el.style.height = r[3] + '%'; };
    function layout() {
      const k = uzko.matches ? SET.tall : SET.wide;
      if (simg.getAttribute('src') !== k.src) simg.src = k.src;
      const W = prSek.clientWidth; let w, h, top, left;
      if (uzko.matches) {
        w = W; h = W * k.h / k.w; top = 0; left = 0;
        tekst.style.marginTop = (h * 0.655) + 'px';
      } else {
        tekst.style.marginTop = '';
        // 02.12 Елизавета: «будка стала больше… кнопка и элементы наезжают на саму будку».
        // Будка с лентой стоит в свободном месте справа от колонки с кнопками, не выше 62% блока;
        // края кадра растворяются в фоне (маска в style.css).
        const H = prSek.clientHeight;
        const sr = prSek.getBoundingClientRect();
        const textRight = Math.max(...[...tekst.querySelectorAll('*')].map(el => el.getBoundingClientRect().right), tekst.getBoundingClientRect().right) - sr.left;
        const L0 = .355, R0 = .78, T0 = .12, B0 = .86; // будка и лента в долях кадра
        const gap = Math.max(48, W * .035), mr = Math.max(28, W * .03);
        const svobodno = W - textRight - gap - mr;
        const sc = Math.min(Math.max(W / k.w, H / k.h), svobodno / ((R0 - L0) * k.w), (H * .62) / ((B0 - T0) * k.h));
        w = k.w * sc; h = k.h * sc;
        left = textRight + gap + (svobodno - (R0 - L0) * w) / 2 - L0 * w;
        top = H * .5 - ((T0 + B0) / 2) * h;
      }
      Object.assign(stage.style, { width: w + 'px', height: h + 'px', top: top + 'px', left: left + 'px' });
      place(box, k.box); place(ovCur, k.cur);
      pokazatShtoru();
      Object.assign(curLogo.style, { left: '10%', top: '20%', width: '80%', height: '26%' });
      Object.assign(strip.style, { left: k.st[0] + '%', top: k.st[1] + '%', width: k.st[2] + '%' });
      strip.style.setProperty('--rot', k.st[3] + 'deg');
      box.dataset.bw = k.box[2] / 100 * w; fitBox();
      stLogo.style.fontSize = (k.st[2] / 100 * w * 0.075) + 'px';
      curLogo.style.fontSize = (k.cur[2] / 100 * w * 0.1) + 'px';
    }
    window.addEventListener('resize', layout); uzko.addEventListener('change', layout); simg.addEventListener('load', layout);

    /* цвета штор, которые есть у Инстабудки (Елизавета 26.11). Каждая штора сделана в ChatGPT из этого же кадра,
       лежит в img/shtora/shir-<цвет>.jpg (компьютер) и vys-<цвет>.jpg (телефон); красная это исходный кадр.
       [ключ, название, цвет кружка, светлая ли штора (тогда логотип на ней тёмный)] */
    const SHTORY = [['orig', 'красный', '#9e0a10', 0], ['chernyy', 'чёрный', '#1b1611', 0], ['belyy', 'белый', '#ece0d2', 1], ['bezhevyy', 'бежевый', '#d6a06b', 1],
      ['lilovyy', 'лиловый', '#b48bb0', 1], ['zelenyy', 'зелёный травяной', '#557a12', 0], ['siniy', 'синий', '#14307a', 0]];
    let cvet = SHTORY[0], logoUrl = null, ink = null;
    const sw = $('[data-pr-swatches]');
    const papka = () => (uzko.matches ? 'vys' : 'shir');
    function pokazatShtoru() {
      if (cvet[0] === 'orig') { sht.classList.remove('is-on'); return; }
      const src = `img/shtora/${papka()}-${cvet[0]}.jpg`;
      if (sht.getAttribute('src') === src) { sht.classList.add('is-on'); return; }
      const nov = new Image();
      nov.onload = () => { sht.src = src; sht.classList.add('is-on'); };
      nov.src = src;
    }
    function press(el) { sw.querySelectorAll('.pr-dot').forEach(x => x.setAttribute('aria-pressed', 'false')); el.setAttribute('aria-pressed', 'true'); }
    function setColor(c) {
      cvet = c; cname.textContent = c[1]; brend.shtora = c[1];
      pokazatShtoru(); syncCurtain();
    }
    SHTORY.forEach((c, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pr-dot'; b.title = c[1];
      b.setAttribute('aria-label', 'Штора: ' + c[1]); b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      b.innerHTML = `<i style="--c:${c[2]}"></i>`;
      b.addEventListener('click', () => { press(b); setColor(c); });
      sw.appendChild(b);
    });
    // остальные шторы подгружаем заранее, когда примерка рядом
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { SHTORY.slice(1).forEach(c => { const im = new Image(); im.src = `img/shtora/${papka()}-${c[0]}.jpg`; }); io.disconnect(); } }, { rootMargin: '600px' });
      io.observe(prSek);
    }
    const imya = () => (vvod.value.trim() || 'PHOTOAUTOMAT').toUpperCase();
    function syncCurtain() {
      const on = tog.getAttribute('aria-pressed') === 'true';
      curLogo.classList.toggle('show', on);
      const svetlaya = cvet[3] === 1;
      curLogo.style.color = svetlaya ? '#1b1510' : '#f3eadb';
      curLogo.innerHTML = logoUrl && ink ? `<img src="${svetlaya ? ink.dark : ink.light}" alt="">` : imya();
    }
    function fitBox() { if (logoUrl) return; const t = imya(), bw = +box.dataset.bw || 300; box.style.fontSize = Math.min(bw * 0.072, bw * 0.86 / (t.length * 1.02)) + 'px'; }
    // светлый логотип (белый на тёмном) на светлом лайтбокс и белой ленте печатаем тёмным, иначе его не видно
    const naSvetlom = () => (logoSvetlyy && ink ? ink.dark : logoUrl);
    function render() {
      const t = imya();
      if (logoUrl) { box.innerHTML = `<img class="pr-box-logo" src="${naSvetlom()}" alt="">`; stLogo.innerHTML = `<img src="${naSvetlom()}" alt="">`; }
      else { box.textContent = t; stLogo.textContent = t; fitBox(); }
      syncCurtain();
    }
    // лента выезжает один раз, когда примерку видно; дальше логотип на ней меняется на месте, лента не прыгает
    function eject() { strip.classList.remove('eject'); void strip.offsetWidth; strip.classList.add('eject'); }
    function obnovitLentu() { stLogo.classList.remove('is-novoe'); void stLogo.offsetWidth; stLogo.classList.add('is-novoe'); }
    vvod.addEventListener('input', () => { brend.tekst = vvod.value.trim(); render(); });
    /* загруженный логотип готовим под печать: убираем сплошной фон вокруг (белый квадрат jpg и т. п.),
       обрезаем пустые поля, чтобы логотип занял лайтбокс и ленту, а не стоял маленькой картинкой */
    let logoSvetlyy = false, logoBezFona = false;
    function obrabotatLogo(url, done) {
      const im = new Image();
      im.onload = () => {
        let W = im.naturalWidth || im.width, H = im.naturalHeight || im.height;
        const k = Math.min(1, 1400 / Math.max(W, H)); W = Math.max(1, Math.round(W * k)); H = Math.max(1, Math.round(H * k));
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, W, H);
        let d; try { d = x.getImageData(0, 0, W, H); } catch (e) { done(url, false, false); return; }
        const p = d.data, N = W * H;
        // цвет фона по краям картинки
        const kraj = [];
        for (let i = 0; i < W; i++) kraj.push(i, (H - 1) * W + i);
        for (let i = 0; i < H; i++) kraj.push(i * W, i * W + W - 1);
        let r = 0, g = 0, b = 0, a = 0;
        for (const q of kraj) { r += p[q * 4]; g += p[q * 4 + 1]; b += p[q * 4 + 2]; a += p[q * 4 + 3]; }
        r /= kraj.length; g /= kraj.length; b /= kraj.length; a /= kraj.length;
        const dist = o => (Math.abs(p[o] - r) + Math.abs(p[o + 1] - g) + Math.abs(p[o + 2] - b)) / 3;
        let rovnyh = 0; for (const q of kraj) if (dist(q * 4) < 24) rovnyh++;
        let bezFona = a < 200; // уже прозрачный png
        if (a >= 200 && rovnyh / kraj.length > .85) {
          // цвет фона убираем по всей картинке: и вокруг логотипа, и внутри букв (О, Р, кольца); край мягкий, без каймы
          for (let q = 0; q < N; q++) {
            const dd = dist(q * 4);
            if (dd < 70) p[q * 4 + 3] = Math.round(p[q * 4 + 3] * Math.max(0, (dd - 22) / 48));
          }
          x.putImageData(d, 0, 0); bezFona = true;
        }
        // пустые поля обрезаем
        let x0 = W, y0 = H, x1 = -1, y1 = -1, sum = 0, cnt = 0;
        for (let q = 0; q < N; q++) {
          if (p[q * 4 + 3] > 24) {
            const xx = q % W, yy = (q - xx) / W;
            if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy;
            sum += (.2126 * p[q * 4] + .7152 * p[q * 4 + 1] + .0722 * p[q * 4 + 2]) / 255; cnt++;
          }
        }
        if (x1 < 0) { done(url, false, false); return; }
        const pole = Math.round(Math.max(x1 - x0, y1 - y0) * .02);
        x0 = Math.max(0, x0 - pole); y0 = Math.max(0, y0 - pole); x1 = Math.min(W - 1, x1 + pole); y1 = Math.min(H - 1, y1 + pole);
        const c2 = document.createElement('canvas'); c2.width = x1 - x0 + 1; c2.height = y1 - y0 + 1;
        c2.getContext('2d').drawImage(c, x0, y0, c2.width, c2.height, 0, 0, c2.width, c2.height);
        done(c2.toDataURL('image/png'), bezFona && cnt && sum / cnt > .78, bezFona);
      };
      im.onerror = () => done(url, false, false); im.src = url;
    }
    // логотип на шторе печатается одним цветом, как вышивка
    function makeInk(url, done) {
      const im = new Image();
      im.onload = () => {
        const W = 600, H = Math.max(1, Math.round(W * (im.naturalHeight || im.height) / (im.naturalWidth || im.width || 1)));
        const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(im, 0, 0, W, H);
        let d; try { d = x.getImageData(0, 0, W, H); } catch (e) { done(null); return; }
        const p = d.data; let sum = 0, cnt = 0;
        for (let i = 0; i < p.length; i += 4) { const a = p[i + 3] / 255; if (a > .1) { sum += (.2126 * p[i] + .7152 * p[i + 1] + .0722 * p[i + 2]) / 255; cnt++; } }
        const svetlyyLogo = cnt && sum / cnt > .8;
        const poFormе = logoBezFona; // фон убран: печатаем всю форму логотипа, а не только тёмные места
        const tint = (r, g, b) => {
          const o = x.createImageData(W, H), q = o.data;
          for (let j = 0; j < p.length; j += 4) { const a = p[j + 3] / 255, l = (.2126 * p[j] + .7152 * p[j + 1] + .0722 * p[j + 2]) / 255; let inkA = poFormе ? a : a * (svetlyyLogo ? l : 1 - l); inkA = Math.min(1, inkA * 1.25); q[j] = r; q[j + 1] = g; q[j + 2] = b; q[j + 3] = Math.round(inkA * 255); }
          const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; c2.getContext('2d').putImageData(o, 0, 0); return c2.toDataURL('image/png');
        };
        done({ light: tint(243, 234, 219), dark: tint(27, 21, 16) });
      };
      im.onerror = () => done(null); im.src = url;
    }
    file.addEventListener('change', () => {
      const f = file.files && file.files[0]; if (!f) return;
      const syroy = URL.createObjectURL(f);
      lx.hidden = false; upl.textContent = 'Другой логотип'; brend.logo = true;
      obrabotatLogo(syroy, (url, svetlyy, bezFona) => {
        URL.revokeObjectURL(syroy);
        logoUrl = url; logoSvetlyy = svetlyy; logoBezFona = bezFona; ink = null; render(); obnovitLentu();
        makeInk(logoUrl, r => { ink = r; render(); });
      });
    });
    lx.addEventListener('click', () => { logoUrl = null; ink = null; logoSvetlyy = false; logoBezFona = false; file.value = ''; lx.hidden = true; upl.textContent = 'Загрузить логотип'; brend.logo = false; render(); obnovitLentu(); });
    tog.addEventListener('click', () => { tog.setAttribute('aria-pressed', tog.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); syncCurtain(); });
    layout(); render();
    // лента выезжает, когда примерку видно
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { eject(); io.disconnect(); } }, { threshold: .35 });
      io.observe(prSek);
    }
  }
  document.querySelector('[data-pr-vopros]')?.addEventListener('click', e => {
    e.preventDefault();
    const t = [
      'Здравствуйте! Есть вопрос по фотобудке «Оскар».',
      brend.tekst ? `Надпись на лайтбоксе: ${brend.tekst}.` : '',
      brend.shtora !== 'красный' ? `Штора: ${brend.shtora}.` : '',
      brend.logo ? 'Логотип пришлю файлом.' : ''
    ].filter(Boolean).join('\n');
    window.open(`https://t.me/${TG}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
  });

  /* ---------- 6. где стояла: перетаскивание ленты мышью ---------- */
  const gde = document.querySelector('[data-gde-lenta]');
  if (gde) {
    let vniz = false, sx = 0, sl = 0;
    gde.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; vniz = true; sx = e.clientX; sl = gde.scrollLeft; gde.classList.add('is-tyanut'); });
    window.addEventListener('pointermove', e => { if (vniz) gde.scrollLeft = sl - (e.clientX - sx); });
    window.addEventListener('pointerup', () => { if (vniz) { vniz = false; gde.classList.remove('is-tyanut'); } });
  }

  /* ---------- ролики играют, только когда видны ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; if (!tiho) v.play().catch(() => {}); }
      else v.pause();
    }), { threshold: .25 });
    document.querySelectorAll('video[data-vidno]').forEach(v => io.observe(v));
  }

  /* ---------- дорожка логотипов ---------- */
  const dor = document.querySelector('[data-dorozhka]');
  if (dor && !tiho) [...dor.children].forEach(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); dor.appendChild(k); });

  /* ---------- появление при прокрутке ---------- */
  if ('IntersectionObserver' in window && !tiho) {
    const els = document.querySelectorAll('.razdel h2, .otl__kartochka, .gost__kadr, .priglashenie, .cifry li');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
    els.forEach(el => { el.classList.add('zhdet'); io.observe(el); });
  }

  /* ---------- закреплённая кнопка на телефоне ---------- */
  const nizbar = document.querySelector('[data-nizbar]');
  if (nizbar && 'IntersectionObserver' in window) {
    let geroyViden = true, raschetViden = false, kameraVidna = false, brendViden = false;
    const o = () => nizbar.classList.toggle('is-on', !geroyViden && !raschetViden && !kameraVidna && !brendViden);
    new IntersectionObserver(([e]) => { brendViden = e.isIntersecting; o(); }, { threshold: .05 }).observe(document.querySelector('#primerka'));
    new IntersectionObserver(([e]) => { kameraVidna = e.isIntersecting; o(); }, { threshold: .15 }).observe(document.querySelector('.probuy__budka'));
    new IntersectionObserver(([e]) => { geroyViden = e.isIntersecting; o(); }).observe(document.querySelector('[data-bystro]'));
    new IntersectionObserver(([e]) => { raschetViden = e.isIntersecting; o(); }, { threshold: .2 }).observe(document.querySelector('.raschet__setka'));
  }
  document.querySelector('[data-nizbar-data]')?.addEventListener('click', e => {
    e.preventDefault();
    const inp = document.querySelector('#r-data');
    document.querySelector('#raschet').scrollIntoView({ behavior: tiho ? 'auto' : 'smooth' });
    if (!inp.value) otkrytKalendar(inp);
  });

  /* ---------- вау: золотая пыль в луче прожектора над будкой ---------- */
  const foto = document.querySelector('.geroy__foto');
  if (foto && !tiho) {
    const cv = document.createElement('canvas'); cv.className = 'pyl'; cv.setAttribute('aria-hidden', 'true'); foto.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), chast = [], idet = true;
    const razmer = () => { W = foto.clientWidth; H = foto.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const nova = (y) => ({ x: W * (.38 + Math.random() * .3), y: y ?? Math.random() * H * .8, r: .5 + Math.random() * 1.8, vx: (Math.random() - .5) * .12, vy: .05 + Math.random() * .22, a: .2 + Math.random() * .6, f: Math.random() * 6.28 });
    razmer(); chast = Array.from({ length: W < 500 ? 46 : 80 }, () => nova());
    window.addEventListener('resize', razmer);
    const kadrPyli = (t) => {
      if (!idet) return;
      ctx.clearRect(0, 0, W, H);
      for (const p of chast) {
        p.x += p.vx + Math.sin(t / 2400 + p.f) * .08; p.y += p.vy;
        if (p.y > H * .85) Object.assign(p, nova(-4));
        // ярче в конусе луча
        const vLuche = 1 - Math.min(1, Math.abs(p.x - W * .53) / (W * .22 + p.y * .25));
        const al = p.a * (.25 + vLuche * .75) * (.6 + .4 * Math.sin(t / 700 + p.f));
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = `rgba(255, 222, 170, ${al})`; ctx.shadowColor = 'rgba(255, 200, 140, .9)'; ctx.shadowBlur = 6; ctx.fill();
      }
      requestAnimationFrame(kadrPyli);
    };
    requestAnimationFrame(kadrPyli);
    new IntersectionObserver(([e]) => { const b = idet; idet = e.isIntersecting; if (idet && !b) requestAnimationFrame(kadrPyli); }).observe(foto);
  }


  /* ---------- вау: лента с камеры посетителя ---------- */
  const startK = document.querySelector('[data-kamera-start]');
  const ekran = document.querySelector('[data-ekran]');
  const video = document.querySelector('[data-kamera-video]');
  const otschet = document.querySelector('[data-ekran-otschet]');
  const vsp2 = document.querySelector('[data-ekran-vspyshka]');
  const tochki = [...document.querySelectorAll('[data-ekran-kadry] i')];
  const lentaK = document.querySelector('[data-lenta-kamera]');
  const gotovo = document.querySelector('[data-kamera-gotovo]');
  const oshK = document.querySelector('[data-kamera-oshibka]');
  const razdelK = document.querySelector('#probuy');
  const zhdat = ms => new Promise(r => setTimeout(r, ms));
  let idetSyomka = false;

  function chb(c) { // чёрно-белое с контрастом, как печать будки
    const g = c.getContext('2d'); const d = g.getImageData(0, 0, c.width, c.height); const p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      let y = .299 * p[i] + .587 * p[i + 1] + .114 * p[i + 2];
      y = Math.max(0, Math.min(255, (y - 128) * 1.18 + 132));
      p[i] = p[i + 1] = p[i + 2] = y;
    }
    g.putImageData(d, 0, 0);
  }
  /* звук затвора из библиотеки Светы; звук разрешается нажатием «Сделать ленту» */
  let zvuk = null, zvukBuf = null;
  function gotovitZvuk() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      if (!zvuk) zvuk = new AC();
      if (zvuk.state === 'suspended') zvuk.resume();
      if (!zvukBuf) fetch('media/zatvor.mp3').then(r => r.arrayBuffer()).then(b => zvuk.decodeAudioData(b)).then(buf => { zvukBuf = buf; }).catch(() => {});
    } catch (_) {}
  }
  function shchelk() {
    try { if (!zvuk || !zvukBuf) return; const s = zvuk.createBufferSource(); s.buffer = zvukBuf; s.connect(zvuk.destination); s.start(); } catch (_) {}
  }
  /* камера: сначала с пожеланиями к размеру, если не вышло, любая камера; на Windows веб-камера включается не сразу */
  async function vklyuchitKameru() {
    const varianty = [{ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } }, audio: false }, { video: true, audio: false }];
    let osh = null;
    for (const v of varianty) {
      try { return await navigator.mediaDevices.getUserMedia(v); }
      catch (e) { osh = e; if (e && e.name === 'NotAllowedError' && !/system/i.test(e.message || '')) break; }
    }
    throw osh;
  }
  function tekstOshibki(e) {
    const n = e && e.name, m = (e && e.message) || '';
    if (n === 'NotAllowedError' && /system/i.test(m)) return 'Доступ к камере закрыт в настройках компьютера. На Windows: Параметры, Конфиденциальность, Камера, включите доступ для приложений и для классических приложений. Потом нажмите ещё раз.';
    if (n === 'NotAllowedError' || n === 'SecurityError') return 'Браузер не дал доступ к камере. Нажмите на значок камеры в адресной строке, разрешите доступ и нажмите ещё раз.';
    if (n === 'NotReadableError' || n === 'TrackStartError' || n === 'AbortError') return 'Камеру сейчас занимает другая программа: Zoom, Teams, Skype или вкладка с видеозвонком. Закройте её и нажмите ещё раз.';
    if (n === 'NotFoundError' || n === 'OverconstrainedError' || n === 'DevicesNotFoundError') return 'Камера не найдена. Подключите камеру и нажмите ещё раз.';
    return 'Камера не включилась. Нажмите ещё раз или откройте страницу в Chrome.';
  }
  async function zhdatKartinku() {
    if (!(video.readyState >= 2 && video.videoWidth)) {
      await new Promise(r => { const t = setTimeout(r, 5000); video.addEventListener('loadeddata', () => { clearTimeout(t); r(); }, { once: true }); });
    }
    // веб-камера ноутбука первые доли секунды отдаёт чёрные кадры: ждём, пока появится картинка
    const c = document.createElement('canvas'); c.width = 32; c.height = 24; const g = c.getContext('2d', { willReadFrequently: true });
    for (let i = 0; i < 30; i++) {
      if (video.videoWidth) {
        try { g.drawImage(video, 0, 0, 32, 24); const p = g.getImageData(0, 0, 32, 24).data; let s = 0; for (let j = 0; j < p.length; j += 4) s += p[j] + p[j + 1] + p[j + 2]; if (s / (p.length / 4) / 3 > 10) return true; } catch (_) {}
      }
      await zhdat(150);
    }
    return !!video.videoWidth;
  }
  function snyat() {
    const w = 520, h = 390, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); const vw = video.videoWidth || w, vh = video.videoHeight || h;
    const k = Math.max(w / vw, h / vh), sw = w / k, sh = h / k;
    g.translate(w, 0); g.scale(-1, 1);
    g.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, w, h);
    chb(c); return c;
  }
  async function sobrat(kadry) {
    try { await document.fonts.load('300 64px "Cormorant SC"'); await document.fonts.load('48px "Good Vibes"'); } catch (_) {}
    const c = document.createElement('canvas'); const P = 40, w = 600, fh = 390, gap = 18, niz = 170;
    c.width = w; c.height = P + 4 * fh + 3 * gap + niz; const g = c.getContext('2d');
    g.fillStyle = '#f8f0e4'; g.fillRect(0, 0, c.width, c.height);
    kadry.forEach((k, i) => g.drawImage(k, P, P + i * (fh + gap), w - 2 * P, fh));
    const y0 = P + 4 * fh + 3 * gap;
    g.fillStyle = '#2a1013'; g.textAlign = 'center';
    g.font = '300 58px "Cormorant SC", Georgia, serif'; g.fillText('ОСКАР', w / 2, y0 + 78);
    const d = new Date(); g.font = '40px "Good Vibes", cursive'; g.fillStyle = '#8e6a35';
    g.fillText(`Инстабудка · ${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`, w / 2, y0 + 134);
    return c.toDataURL('image/jpeg', .9);
  }
  async function syomka() {
    if (idetSyomka) return; idetSyomka = true;
    gotovitZvuk();
    oshK.hidden = true; gotovo.hidden = true; tochki.forEach(t => t.classList.remove('is-on'));
    // лента-пример уходит из лотка, пока снимаем свою
    if (G) G.set(lentaK, { x: 0, y: -lentaK.offsetHeight - 4, rotation: 0 }); else lentaK.style.transform = 'translateY(-110%)';
    lentaK.alt = 'Ваша лента из четырёх кадров';
    razdelK.classList.remove('est-lenta');
    ekran.scrollIntoView({ behavior: tiho ? 'auto' : 'smooth', block: 'center' });
    let potok;
    try {
      potok = await vklyuchitKameru();
    } catch (e) {
      oshK.textContent = tekstOshibki(e);
      oshK.hidden = false; idetSyomka = false; return;
    }
    video.srcObject = potok; await video.play().catch(() => {});
    const est = await zhdatKartinku();
    if (!est) {
      potok.getTracks().forEach(t => t.stop());
      oshK.textContent = 'Камера включилась, но не передаёт картинку. Закройте Zoom, Teams, Skype и другие программы с камерой и нажмите ещё раз.';
      oshK.hidden = false; idetSyomka = false; return;
    }
    ekran.classList.add('is-kamera');
    await zhdat(500);
    const kadry = [];
    for (let i = 0; i < 4; i++) {
      for (const c of ['3', '2', '1']) { otschet.textContent = c; await zhdat(1000); }
      otschet.textContent = '';
      kadry.push(snyat());
      shchelk();
      vsp2.style.transition = 'none'; vsp2.style.opacity = '1';
      await zhdat(60); vsp2.style.transition = 'opacity .5s'; vsp2.style.opacity = '0';
      tochki[i].classList.add('is-on');
      await zhdat(500);
    }
    potok.getTracks().forEach(t => t.stop());
    ekran.classList.remove('is-kamera');
    const url = await sobrat(kadry);
    razdelK.classList.add('est-lenta');
    lentaK.onload = () => {
      lentaK.closest('.lotok').scrollIntoView({ behavior: tiho ? 'auto' : 'smooth', block: 'center' });
      gotovo.hidden = false;
      pechatLentu(lentaK.parentElement, lentaK, false);
    };
    lentaK.src = url;
    document.querySelector('[data-skachat]').href = url;
    idetSyomka = false;
  }
  // пока посетитель не снял свою, в лотке печатается лента-пример, чтобы было видно, что получится
  if (lentaK && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || razdelK.classList.contains('est-lenta')) return;
      io.disconnect();
      const pusk = () => pechatLentu(lentaK.parentElement, lentaK, false);
      lentaK.complete && lentaK.naturalWidth ? pusk() : lentaK.addEventListener('load', pusk, { once: true });
    }, { threshold: .4 });
    io.observe(lentaK.closest('.lotok'));
  }
  if (startK) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      startK.disabled = true; oshK.textContent = 'В этом браузере камера недоступна. Откройте страницу в Safari или Chrome.'; oshK.hidden = false;
    }
    startK.addEventListener('click', syomka);
    document.querySelector('[data-kamera-zanovo]')?.addEventListener('click', syomka);
  }
})();
