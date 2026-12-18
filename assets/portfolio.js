(() => {
  const catalog = document.querySelector('#catalog');
  const input = catalog.querySelector('#product-search');
  const controls = catalog.querySelector('.filters');
  const reset = catalog.querySelector('#clear-search');
  const status = catalog.querySelector('#results-count');
  const groups = [...catalog.querySelectorAll('.brand-block')];
  const normalize = text => text.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const products = groups.flatMap(group => {
    const brand = group.querySelector('.brand-title').textContent;
    return [...group.querySelectorAll('figure')].map(card => {
      const caption = card.querySelector('figcaption');
      const name = caption.firstChild.textContent;
      const kind = caption.querySelector('small').textContent;
      const text = normalize([brand, name, kind, card.dataset.category].join(' '));
      return {card, text};
    });
  });

  function refresh() {
    const active = controls.querySelector('[aria-pressed="true"]').value;
    const query = normalize(input.value);
    const terms = query.split(' ');
    let count = 0;
    for (const {card, text} of products) {
      const match = active === 'All' || active === card.dataset.category;
      card.hidden = !match || !terms.every(term => text.includes(term));
      if (!card.hidden) count++;
    }
    for (const group of groups) group.hidden = !group.querySelector('figure:not([hidden])');
    status.textContent = count ? count + ' of ' + products.length + ' products' :
      'No products found. Try a different name or category.';
    reset.hidden = !input.value && active === 'All';
    catalog.classList.toggle('searching', !!query);
  }

  // The shared category buttons update aria-pressed before the click bubbles here.
  controls.addEventListener('click', refresh);
  input.addEventListener('input', refresh);
  reset.addEventListener('click', () => {
    input.value = '';
    controls.querySelector('[value="All"]').click();
    input.focus();
  });
  // Clear search before the shared brand links restore their target sections.
  document.querySelectorAll('nav.jumps a').forEach(link => {
    if (groups.some(group => link.hash === '#' + group.id) || link.hash === '#catalog') {
      link.addEventListener('click', () => {
        input.value = '';
        if (link.hash === '#catalog') controls.querySelector('[value="All"]').click();
        else refresh();
      }, true);
    }
  });
  catalog.querySelector('.search-tools').hidden = false;
  refresh();
  window.addEventListener('pageshow', refresh);
})();
