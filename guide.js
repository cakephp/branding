(() => {
  const views = document.querySelectorAll('.view');
  const nav = document.querySelector('.masthead nav');
  const menu = document.querySelector('.menu');
  const shop = document.querySelector('#cake-shop');
  const dark = document.querySelector('#dark');
  const mono = document.querySelector('#mono');
  const size = document.querySelector('#size');
  const projects = document.querySelectorAll('#cake-shop section');
  const artwork = [...shop.querySelectorAll('article a')].map(link => ({
    link,
    file: link.getAttribute('href').slice('concepts/dark/'.length)
  }));

  // Use the gallery as the source for both the icon strip and the palette.
  for (const project of projects) {
    const name = project.querySelector('h2').textContent;
    const flavour = project.querySelector('.flavour');
    const link = document.createElement('a');
    link.href = '#' + project.id;
    const image = project.querySelector('article img').cloneNode();
    image.alt = '';
    image.loading = 'lazy';
    link.append(image, name);
    document.querySelector('.projects-preview').append(link);

    const row = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = name;
    row.append(title, flavour.textContent);
    for (const [label, property] of [['Light', '--day'], ['Dark', '--night']]) {
      const colour = flavour.style.getPropertyValue(property).trim();
      const sample = document.createElement('code');
      sample.style.setProperty('--swatch', colour);
      sample.textContent = label + ' ' + colour;
      row.append(sample);
    }
    document.querySelector('.flavours').append(row);
  }

  function updateArtwork() {
    const theme = dark.checked ? 'dark' : 'light';
    const folder = mono.checked ? '' : theme + '/';
    for (const logo of document.querySelectorAll('#brand, .footer-brand img')) {
      logo.src = 'logos/cakephp-logo-' + theme + '.svg';
    }
    for (const img of document.querySelectorAll('.projects-preview img')) {
      img.src = img.src.replace(/concepts\/(light|dark)\//, 'concepts/' + theme + '/');
    }
    document.documentElement.style.setProperty('--size', size.value);
    for (const {link, file} of artwork) {
      const path = 'concepts/' + folder + file;
      if (link.getAttribute('href') === path) continue;
      link.href = path;
      link.querySelector('img').src = path;
    }
  }

  // Keep old project links and the current picks when switching views.
  function showView() {
    const target = document.getElementById(location.hash.slice(1));
    const view = target?.closest('.view') ||
      (target?.closest('.shop-links') ? shop : document.querySelector('#overview'));
    for (const panel of views) panel.hidden = panel !== view;
    for (const group of document.querySelectorAll('footer nav')) {
      group.hidden = group.classList.contains('shop-links') !== (view === shop);
    }
    document.querySelector('.footer-brand').hash = view.id;
    for (const item of nav.children) {
      if (item.hash === '#' + view.id) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
    const heading = view.querySelector('h1');
    document.title = view.id === 'overview' ? 'CakePHP Brand Guide' : heading.textContent + ' · CakePHP Brand Guide';
    if (target && target !== view && (view.contains(target) || target.closest('.shop-links'))) {
      target.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }

  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
  });
  document.querySelector('.masthead').addEventListener('click', event => {
    if (event.target.closest('a')) menu.setAttribute('aria-expanded', 'false');
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      menu.setAttribute('aria-expanded', 'false');
      menu.focus();
    }
  });
  dark.addEventListener('change', updateArtwork);
  document.querySelector('.tools').addEventListener('change', updateArtwork);
  window.addEventListener('pageshow', updateArtwork);
  window.addEventListener('hashchange', showView);
  updateArtwork();
  showView();
})();
