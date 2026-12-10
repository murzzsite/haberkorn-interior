const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/VF3KUT65XM';

const form = document.getElementById('lead');
if (form) form.addEventListener('submit', async (e) => {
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
