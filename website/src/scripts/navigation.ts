const menu = document.querySelector<HTMLButtonElement>('.menu')!;
const dark = document.querySelector<HTMLInputElement>('#dark')!;

menu.addEventListener('click', () =>
  menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true')),
);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});

function applyTheme() {
  const theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  dark.checked = theme === 'dark';
  for (const image of document.querySelectorAll<HTMLImageElement>('img[data-themed]')) {
    const src = image.src
      .replace(/-(light|dark)\.svg$/, '-' + theme + '.svg')
      .replace(/concepts\/(light|dark)\//, 'concepts/' + theme + '/');
    if (src !== image.src) image.src = src;
  }
}
dark.addEventListener('change', () => {
  const theme = dark.checked ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('cakephp.brand.theme', theme);
  } catch {
    /* Storage is optional. */
  }
  applyTheme();
});
applyTheme();
window.addEventListener('pageshow', applyTheme);
