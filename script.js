const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/VF3KUT65XM';

const top_ = document.querySelector('.top');
if (top_) {
  const burger = top_.querySelector('.burger');
  const paint = () => top_.classList.toggle('solid', window.scrollY > 40);
  const close = () => { top_.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => burger.setAttribute('aria-expanded', String(top_.classList.toggle('open'))));
  top_.querySelector('.menu').addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  window.addEventListener('scroll', paint, { passive: true });
  paint();
}

const form = document.getElementById('lead');
if (form) {
  // "Обсудить" next to a service puts its name into the message field
  document.querySelectorAll('[data-topic]').forEach((a) => a.addEventListener('click', () => {
    const field = form.elements.message;
    if (!field.value || field.dataset.auto === field.value) {
      field.value = field.dataset.auto = 'Интересует: ' + a.dataset.topic + '. ';
    }
  }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = form.querySelector('.status');
    const button = form.querySelector('button');
    const { name, phone, consent } = form.elements;
    [name, phone].forEach((f) => f.classList.toggle('bad', !f.value.trim()));
    if (!name.value.trim() || !phone.value.trim()) { status.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!consent.checked) { status.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    button.disabled = true;
    status.textContent = 'Отправляем...';
    try {
      const res = await fetch(LEAD_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = 'Спасибо, заявка отправлена.';
    } catch (err) {
      status.innerHTML = 'Заявка не отправилась. Напишите в Telegram <a href="https://t.me/Anna_Haberkorn">@Anna_Haberkorn</a> или на a.haberkorn@yandex.ru.';
    }
    button.disabled = false;
  });
}

// 1, 2, 3 under the title take turns
document.querySelectorAll('.rot').forEach((rot) => {
  const items = rot.querySelectorAll('li');
  const marks = rot.querySelectorAll('.rot-bars i');
  let current = 0;
  let timer;
  const set = (i) => {
    current = i;
    items.forEach((li, n) => li.classList.toggle('on', n === i));
    marks.forEach((b, n) => b.classList.toggle('on', n === i));
  };
  const stop = () => clearInterval(timer);
  const run = () => { stop(); timer = setInterval(() => set((current + 1) % items.length), 4500); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else { set(current); run(); } });
  run();
});

document.querySelectorAll('[data-variant-section]').forEach((section) => {
  const controls = section.querySelector('.variant-controls');
  const buttons = [...controls.querySelectorAll('button')];
  const panels = [...section.querySelectorAll('[data-variant]')];
  let active = 0;
  let start;
  const show = (index) => {
    active = index;
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  };
  buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
  section.addEventListener('touchstart', (event) => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  section.addEventListener('touchend', (event) => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 1.4 * Math.abs(dy)) {
      const next = dx < 0 ? 1 : 0;
      if (next !== active) show(next);
    }
  }, { passive: true });
  const restoreLinkedVariant = () => {
    const target = location.hash.slice(1);
    if (target === 'method-business' || target === 'landscape-business') show(1);
    else if (target === 'method-residence' || target === 'landscape-residence' || !target) show(0);
  };
  controls.hidden = false;
  show(0);
  restoreLinkedVariant();
  window.addEventListener('hashchange', restoreLinkedVariant);
});

const scrollToLinkedVariant = () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.hasAttribute('data-variant')) target.scrollIntoView();
};
window.addEventListener('hashchange', scrollToLinkedVariant);
scrollToLinkedVariant();
const showLinkedCatalog = () => {
  const catalog = document.getElementById('art-catalog');
  if (catalog && location.hash === '#art-catalog') catalog.open = true;
};
window.addEventListener('hashchange', showLinkedCatalog);
showLinkedCatalog();
document.querySelectorAll('a[href="#method-business"], a[href="#method-residence"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.hash !== location.hash) return;
    window.dispatchEvent(new Event('hashchange'));
  });
});

// slides: swipe, arrows or bars; the photograph follows
document.querySelectorAll('.cx').forEach((cx) => {
  const track = cx.querySelector('.cx-track');
  const cards = [...track.children];
  const photos = cx.querySelectorAll('.cx-photos img');
  const marks = [cx.querySelectorAll('.cx-bars button')];
  const [prev, next] = cx.querySelectorAll('.arrow');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let lock = 0;
  const set = (i) => {
    current = i;
    photos.forEach((p, n) => p.classList.toggle('on', n === i));
    cards.forEach((c, n) => c.classList.toggle('off', n !== i));
    marks.forEach((list) => list.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))));
    if (prev) prev.disabled = i === 0;
    if (next) next.disabled = i === cards.length - 1;
  };
  const at = (i) => cards[i].offsetLeft - cards[0].offsetLeft;
  const go = (i) => {
    const n = Math.max(0, Math.min(cards.length - 1, i));
    lock = Date.now() + 900;
    set(n);
    track.scrollTo({ left: at(n), behavior: calm.matches ? 'auto' : 'smooth' });
  };
  marks.forEach((list) => list.forEach((b, n) => b.addEventListener('click', () => go(n))));
  prev?.addEventListener('click', () => go(current - 1));
  next?.addEventListener('click', () => go(current + 1));
  track.addEventListener('keydown', (event) => {
    if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    go(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  track.addEventListener('scroll', () => {
    if (Date.now() < lock) return;
    let best = 0;
    cards.forEach((c, n) => { if (Math.abs(at(n) - track.scrollLeft) < Math.abs(at(best) - track.scrollLeft)) best = n; });
    if (best !== current) set(best);
  }, { passive: true });
  ['pointerdown', 'wheel', 'touchstart'].forEach((e) => track.addEventListener(e, () => { lock = 0; }, { passive: true }));
  window.addEventListener('resize', () => track.scrollTo({ left: at(current) }));
  set(0);
});

/* artifacts: single swipeable row with arrows, and a full-size viewer */
(() => {
  const rows = document.querySelectorAll('.art .grid, .mosaic.six');
  if (!rows.length) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const all = [];
  const lb = document.createElement('div');
  lb.className = 'lb'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = '<button type="button" class="x" aria-label="Закрыть">&times;</button><button type="button" class="p" aria-label="Предыдущее фото">&larr;</button><img alt=""><button type="button" class="n" aria-label="Следующее фото">&rarr;</button>';
  document.body.appendChild(lb);
  const big = lb.querySelector('img');
  let list = [], idx = 0;
  const show = (i) => { idx = (i + list.length) % list.length; big.src = list[idx].src; big.alt = list[idx].alt; };
  let pf = null;
  const close = () => { lb.hidden = true; if (!pf || pf.hidden) document.body.style.overflow = ''; };
  lb.querySelector('.x').addEventListener('click', close);
  lb.querySelector('.p').addEventListener('click', (e) => { e.stopPropagation(); show(idx - 1); });
  lb.querySelector('.n').addEventListener('click', (e) => { e.stopPropagation(); show(idx + 1); });
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  let sx = null, sy = 0;
  lb.addEventListener('touchstart', (e) => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
  }, { passive: true });
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) { if (e.key === 'Escape' && pf && !pf.hidden) closeFolio(); return; }
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
  // a section of the portfolio: every photograph of one category
  const FOLIO = {"mebel":["Мебель",[["img/pin/mebel-2.jpg","Арт-мебель",736,736],["img/pin/mebel-6.jpg","Арт-мебель",1156,1445],["img/pin/mebel-3.jpg","Арт-мебель",736,1104],["img/pin/mebel-4.jpg","Арт-мебель",474,711],["img/pin/mebel-1.jpg","Арт-мебель",497,674],["img/pin/mebel-5.jpg","Арт-мебель",1024,1280]]],"light":["Свет",[["img/pin/light-1.jpg","Авторский светильник",901,1617],["img/pin/light-2.jpg","Авторский светильник",714,1280],["img/pin/light-3.jpg","Авторский светильник",700,1050],["img/pin/light-4.jpg","Авторский светильник",1080,1120],["img/pin/light-5.jpg","Авторский светильник",709,1087],["img/pin/light-6.jpg","Авторский светильник",683,1024]]],"objects":["Арт-объекты",[["img/pin/furn-5.jpg","Скульптура из полированной стали",736,1104],["img/pin/furn-3.jpg","Кованая решётка из ветвей",1200,1487],["img/pin/furn-9.jpg","Стеклянная панель с растениями",736,977],["img/pin/furn-4.jpg","Стол из цельного камня",816,1456],["img/pin/furn-1.jpg","Резная колонна",768,1365],["img/pin/furn-2.jpg","Рельефная стена",736,736]]],"rospis":["Роспись / картины / барельефы",[["img/pin/paint-1.jpg","Панно с журавлями",1094,1896],["img/pin/paint-2c.jpg","Барельеф на своде",644,969],["img/pin/paint-3.jpg","Роспись с тропическими листьями",908,1966],["img/pin/paint-4.jpg","Картина с всадниками",1200,1198]]],"detali":["Фурнитура",[["img/handle-1.jpg","Дверная ручка",736,736],["img/pin/furn-7.jpg","Ручка с фигуркой",736,920],["img/pin/furn-8.jpg","Латунные ручки",720,1280],["img/pin/furn-10.jpg","Латунные ножки комода",1080,1287],["img/handle-2.jpg","Авторская ручка",735,1291]]],"fence":["Ограждения",[["img/pin/fence-1.jpg","Кованое ограждение",731,1024],["img/pin/fence-3.jpg","Латунные поручни",1200,1800],["img/pin/fence-2.jpg","Поручни ручной работы",533,800],["img/pin/furn-6.jpg","Резной поручень",810,1440]]]};
  let opener = null;
  const closeFolio = () => { pf.hidden = true; document.body.style.overflow = ''; if (opener) opener.focus({ preventScroll: true }); };
  const openFolio = (key, from) => {
    const [title, photos] = FOLIO[key];
    if (!pf) {
      pf = document.createElement('div');
      pf.className = 'pf'; pf.hidden = true; pf.setAttribute('role', 'dialog'); pf.setAttribute('aria-modal', 'true');
      pf.innerHTML = '<div class="pf-head"><h2></h2><button type="button" class="arrow" aria-label="Закрыть">&times;</button></div><div class="pf-grid"></div>';
      document.body.insertBefore(pf, lb);
      pf.querySelector('button').addEventListener('click', closeFolio);
    }
    opener = from;
    pf.setAttribute('aria-label', title);
    pf.querySelector('h2').textContent = title;
    const grid = pf.querySelector('.pf-grid');
    grid.textContent = '';
    const imgs = photos.map(([src, alt, w, h], n) => {
      const b = document.createElement('button');
      b.type = 'button';
      const im = new Image(w, h);
      im.src = src; im.alt = alt; im.decoding = 'async';
      b.appendChild(im);
      b.addEventListener('click', () => { list = imgs; show(n); lb.hidden = false; lb.querySelector('.x').focus(); });
      grid.appendChild(b);
      return im;
    });
    pf.hidden = false; pf.scrollTop = 0; document.body.style.overflow = 'hidden';
    pf.querySelector('.pf-head button').focus();
  };
  rows.forEach((row) => {
    const wrap = document.createElement('div');
    wrap.className = 'rail';
    row.parentNode.insertBefore(wrap, row);
    wrap.appendChild(row);
    const nav = document.createElement('div');
    nav.className = 'rail-nav';
    nav.innerHTML = '<button type="button" class="arrow" aria-label="Назад">&larr;</button><button type="button" class="arrow" aria-label="Вперёд">&rarr;</button>';
    wrap.appendChild(nav);
    const [b, f] = nav.querySelectorAll('button');
    const step = () => Math.max(160, row.clientWidth * 0.8);
    const sync = () => {
      b.disabled = row.scrollLeft < 4;
      f.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4;
      nav.hidden = row.scrollWidth <= row.clientWidth + 4;
    };
    b.addEventListener('click', () => row.scrollBy({ left: -step(), behavior: calm.matches ? 'auto' : 'smooth' }));
    f.addEventListener('click', () => row.scrollBy({ left: step(), behavior: calm.matches ? 'auto' : 'smooth' }));
    row.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    row.querySelectorAll('img').forEach((im) => im.addEventListener('load', sync));
    const imgs = [...row.querySelectorAll('img')];
    imgs.forEach((im, n) => {
      const fig = im.closest('figure');
      fig.tabIndex = 0; fig.setAttribute('role', 'button'); fig.setAttribute('aria-label', 'Открыть фото: ' + im.alt);
      const cat = fig.dataset.cat;
      if (cat) fig.setAttribute('aria-label', 'Открыть раздел: ' + FOLIO[cat][0]);
      const open = () => { if (cat) { openFolio(cat, fig); return; } list = imgs; show(n); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.x').focus(); };
      fig.addEventListener('click', open);
      fig.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    sync();
  });
})();

// cookie notice, shown until it is closed once
(() => {
  try { if (localStorage.getItem('cookie-ok')) return; } catch (e) { return; }
  const box = document.createElement('div');
  box.className = 'cookie-note';
  box.innerHTML = '<p>Сайт хранит в браузере только то, что нужно для его работы. <a href="privacy.html#cookie">Подробнее</a></p><button type="button">Понятно</button>';
  box.querySelector('button').addEventListener('click', () => { try { localStorage.setItem('cookie-ok', '1'); } catch (e) {} box.remove(); });
  document.body.appendChild(box);
})();
