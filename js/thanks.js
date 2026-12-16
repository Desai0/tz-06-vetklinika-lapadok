(() => {
  const el = document.getElementById('thanks-request-id');
  if (!el) return;
  try {
    const saved = sessionStorage.getItem('lapadok_last_request_id');
    el.textContent = saved || 'Номер появится сразу после отправки формы на странице «Запись и контакты»';
  } catch {
    el.textContent = 'Заявка оформлена';
  }
})();
