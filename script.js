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

const tabs = document.querySelectorAll('.tabs button');
const shelves = document.querySelectorAll('.shelf');
const show = (group) => {
  tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.group === group)));
  shelves.forEach((s) => { s.hidden = s.dataset.group !== group; s.scrollLeft = 0; });
};
if (tabs.length) {
  tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.group)));
  show(tabs[0].dataset.group);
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

// carousel of ways to work together: cards scroll, the photograph follows
document.querySelectorAll('.cx').forEach((cx) => {
  const track = cx.querySelector('.cx-track');
  const cards = [...track.children];
  const photos = cx.querySelectorAll('.cx-photos img');
  const marks = [cx.querySelectorAll('.cx-tabs button'), cx.querySelectorAll('.cx-bars button')];
  const [prev, next] = cx.querySelectorAll('.arrow');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let lock = 0;
  const set = (i) => {
    current = i;
    photos.forEach((p, n) => p.classList.toggle('on', n === i));
    marks.forEach((list) => list.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))));
    prev.disabled = i === 0;
    next.disabled = i === cards.length - 1;
  };
  const at = (i) => cards[i].offsetLeft - cards[0].offsetLeft;
  const go = (i) => {
    const n = Math.max(0, Math.min(cards.length - 1, i));
    lock = Date.now() + 800;
    set(n);
    track.scrollTo({ left: at(n), behavior: calm.matches ? 'auto' : 'smooth' });
  };
  marks.forEach((list) => list.forEach((b, n) => b.addEventListener('click', () => go(n))));
  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
  track.addEventListener('scroll', () => {
    if (Date.now() < lock) return;
    let best = 0;
    cards.forEach((c, n) => { if (Math.abs(at(n) - track.scrollLeft) < Math.abs(at(best) - track.scrollLeft)) best = n; });
    if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) best = cards.length - 1;
    if (best !== current) set(best);
  }, { passive: true });
  ['pointerdown', 'wheel'].forEach((e) => track.addEventListener(e, () => { lock = 0; }, { passive: true }));
  window.addEventListener('resize', () => track.scrollTo({ left: at(current) }));
  set(0);
});
