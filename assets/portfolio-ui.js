(() => {
  'use strict';
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-navigation');
  const closeMenu = () => {
    if (!menu || !nav) return;
    menu.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  };
  menu?.addEventListener('click', () => {
    const expanded = menu.getAttribute('aria-expanded') === 'true';
    menu.setAttribute('aria-expanded', String(!expanded));
    nav?.classList.toggle('is-open', !expanded);
  });
  nav?.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

  const cases = [...document.querySelectorAll('.portfolio-home .case[data-kind]')];
  const filters = [...document.querySelectorAll('[data-case-filter]')];
  filters.forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.caseFilter;
    filters.forEach(item => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    let visible = 0;
    cases.forEach(card => {
      card.hidden = key !== 'all' && card.dataset.kind !== key;
      if (!card.hidden) visible++;
    });
    const count = document.querySelector('.case-count');
    if (count) count.textContent = `Показано: ${visible}`;
  }));

  const search = document.querySelector('#document-search');
  const docs = [...document.querySelectorAll('.doclist [data-doc-title]')];
  const normalize = value => value.toLocaleLowerCase('ru').replace(/ё/g, 'е').trim();
  search?.addEventListener('input', () => {
    const terms = normalize(search.value).split(/\s+/).filter(Boolean);
    let count = 0;
    docs.forEach(row => {
      row.hidden = !terms.every(term => normalize(row.textContent).includes(term));
      if (!row.hidden) count++;
    });
    document.querySelector('#document-count').textContent = String(count);
    document.querySelector('.document-empty').hidden = count !== 0;
  });
})();
