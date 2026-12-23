import { setupSharing } from './sharing';

const count = document.querySelector('#count')!;
const clear = document.querySelector<HTMLButtonElement>('#clear')!;
const copy = document.querySelector<HTMLButtonElement>('#copy')!;
const download = document.querySelector<HTMLButtonElement>('#download')!;
const mono = document.querySelector<HTMLInputElement>('#mono')!;
const dark = document.querySelector<HTMLInputElement>('#dark')!;
const size = document.querySelector<HTMLSelectElement>('#size')!;
const projects = document.querySelectorAll<HTMLElement>('#cake-shop section');
const selected = () =>
  Array.from(document.querySelectorAll<HTMLButtonElement>('.caption [aria-pressed=true]'));
const { copyImage, downloadImage, message } = setupSharing();
const key = 'cakephp.brand.gallery';

function updateArtwork() {
  const folder = mono.checked ? '' : dark.checked ? 'dark/' : 'light/';
  document.documentElement.style.setProperty('--size', size.value);
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-file]')) {
    const path = import.meta.env.BASE_URL + 'concepts/' + folder + link.dataset.file;
    if (link.getAttribute('href') === path) continue;
    link.href = path;
    link.querySelector('img')!.src = path;
  }
}

function updateCount() {
  const picks = selected();
  count.textContent = `${picks.length} of ${projects.length} picked`;
  clear.disabled = copy.disabled = download.disabled = !picks.length;
  message('');
  try {
    const choices = picks.map((button) => [
      button.closest('section')!.id,
      button.closest('article')!.dataset.variant,
    ]);
    sessionStorage.setItem(
      key,
      JSON.stringify({ mono: mono.checked, size: size.value, picks: Object.fromEntries(choices) }),
    );
  } catch {
    /* The page still works with storage disabled. */
  }
}

function setPick(button: HTMLButtonElement, picked: boolean) {
  button.setAttribute('aria-pressed', String(picked));
  button.textContent = picked ? 'Picked' : 'Pick';
}

function restore() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null');
    if (saved) {
      if ([...size.options].some((o) => o.value === saved.size)) size.value = saved.size;
      mono.checked = saved.mono === true;
      for (const project of projects)
        for (const card of project.querySelectorAll('article'))
          setPick(
            card.querySelector<HTMLButtonElement>('[aria-pressed]')!,
            card.dataset.variant === saved.picks?.[project.id],
          );
    }
  } catch {
    /* Ignore unavailable or malformed session data. */
  }
  updateArtwork();
  updateCount();
}

for (const project of projects) {
  for (const card of project.querySelectorAll('article')) {
    const button = card.querySelector<HTMLButtonElement>('[aria-pressed]')!;
    button.addEventListener('click', () => {
      const previous = project.querySelector<HTMLButtonElement>('[aria-pressed=true]');
      if (previous) setPick(previous, false);
      if (previous !== button) setPick(button, true);
      updateCount();
    });
    card.querySelector('.copy-card')!.addEventListener('click', () => copyImage([card]));
  }
}
clear.addEventListener('click', () => {
  selected().forEach((button) => setPick(button, false));
  updateCount();
});
const pickedCards = () => selected().map((button) => button.closest('article')!);
copy.addEventListener('click', () => copyImage(pickedCards()));
download.addEventListener('click', () => downloadImage(pickedCards()));
for (const control of [size, mono, dark])
  control.addEventListener('change', () => {
    updateArtwork();
    updateCount();
  });
restore();
window.addEventListener('pageshow', restore);
