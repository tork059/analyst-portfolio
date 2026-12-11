(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = value => String(value).toLocaleLowerCase('ru').replace(/ё/g, 'е');
  let data;
  const dialog = $('#task-dialog');
  function render() {
    const terms = norm($('#task-query').value).split(/\s+/).filter(Boolean);
    const project = $('#task-project').value;
    const tasks = data.tasks.filter(t => (!project || (project === 'other' ? !t.project : t.project === project)) && terms.every(term => norm([t.id,t.title,t.system,t.impact,t.body].join(' ')).includes(term)));
    $('#task-count').textContent = `Показано: ${tasks.length} из ${data.tasks.length}`;
    $('#task-empty').hidden = tasks.length !== 0;
    $('#task-grid').innerHTML = tasks.map(t => `<button type="button" class="task-card" data-task="${esc(t.id)}"><span class="task-card-top"><span>${esc(t.id)}</span><span class="task-completed-label">Выполнено</span></span><strong>${esc(t.title)}</strong><span class="task-card-result">${esc(t.impact)}</span><span class="task-card-project">${esc(data.projects[t.project]?.short || 'Системная аналитика')} · ${esc(t.system || 'Бизнес-процессы')}</span></button>`).join('');
  }
  function openTask(id) {
    const t = data?.tasks.find(t => t.id === id);
    if (!t) return;
    $('#task-dialog-title').textContent = t.title;
    $('#task-dialog-id').textContent = t.id;
    $('#task-dialog-meta').textContent = [data.projects[t.project]?.name,t.system].filter(Boolean).join(' · ');
    $('#task-dialog-body').innerHTML = t.body_html;
    if (!dialog.open) dialog.showModal();
  }
  $('#task-grid').addEventListener('click', event => {
    const card = event.target.closest('[data-task]');
    if (card) { location.hash = card.dataset.task; openTask(card.dataset.task); }
  });
  $('#task-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    if (/^#TASK-\d{3}$/.test(location.hash)) history.replaceState(null,'',location.pathname+location.search);
  });
  window.addEventListener('hashchange', () => {
    if (/^#TASK-\d{3}$/.test(location.hash)) openTask(location.hash.slice(1));
    else if (dialog.open) dialog.close();
  });
  $('#task-query').addEventListener('input', () => data && render());
  $('#task-project').addEventListener('change', () => data && render());
  (async () => {
    try {
      const response = await fetch('data.json',{cache:'no-store'});
      if (!response.ok) throw new Error('Task catalogue unavailable');
      data = await response.json();
      $('#task-total').textContent = String(data.tasks.length);
      $('#task-project').innerHTML += Object.entries(data.projects).map(([id,p])=>`<option value="${esc(id)}">${esc(p.name)}</option>`).join('') + '<option value="other">Другие направления</option>';
      render();
      if (/^#TASK-\d{3}$/.test(location.hash)) openTask(location.hash.slice(1));
    } catch (error) {
      $('#task-count').textContent = 'Не удалось загрузить каталог. Обновите страницу.';
    }
  })();
})();
