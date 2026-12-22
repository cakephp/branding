(() => {
  const projects = document.querySelectorAll('#cake-shop section');
  const count = document.querySelector('#count');
  const clear = document.querySelector('#clear');
  const copy = document.querySelector('#copy');
  const download = document.querySelector('#download');
  const feedback = document.querySelector('#feedback');
  const selected = () => document.querySelectorAll('.caption button[aria-pressed="true"]');
  const pickedCards = () => [...selected()].map(button => button.closest('article'));
  let messageTimer;

  function message(text, fallbackCards) {
    clearTimeout(messageTimer);
    feedback.textContent = text;
    if (fallbackCards) {
      const save = document.createElement('button');
      save.type = 'button';
      save.textContent = 'Download PNG';
      save.addEventListener('click', () => downloadImage(fallbackCards));
      feedback.append(' ', save);
    }
    if (text) messageTimer = setTimeout(() => { feedback.textContent = ''; }, fallbackCards ? 15000 : 4500);
  }

  function updateCount() {
    const total = selected().length;
    count.textContent = total + ' of ' + projects.length + ' picked';
    clear.disabled = copy.disabled = download.disabled = !total;
    message('');
  }

  function setPick(button, picked) {
    button.setAttribute('aria-pressed', String(picked));
    button.textContent = picked ? 'Picked' : 'Pick';
  }

  for (const project of projects) {
    const name = project.querySelector('h2').textContent;
    for (const card of project.querySelectorAll('article')) {
      const title = card.querySelector('h3');
      const caption = document.createElement('div');
      caption.className = 'caption';
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', 'Pick ' + name + ' · ' + title.textContent);
      setPick(button, false);
      button.addEventListener('click', () => {
        const previous = project.querySelector('[aria-pressed="true"]');
        if (previous) setPick(previous, false);
        if (previous !== button) setPick(button, true);
        updateCount();
      });
      const copyCard = document.createElement('button');
      copyCard.type = 'button';
      copyCard.className = 'copy-card';
      copyCard.title = 'Copy this design as an image';
      copyCard.setAttribute('aria-label', 'Copy ' + name + ' · ' + title.textContent + ' as an image');
      copyCard.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <rect x="8" y="8" width="13" height="13" rx="2"/>
        <path d="M15 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1"/>
      </svg>`;
      copyCard.addEventListener('click', () => copyImage([card]));
      caption.append(title, copyCard, button);
      card.append(caption);
    }
  }

  clear.addEventListener('click', () => {
    selected().forEach(button => setPick(button, false));
    updateCount();
  });

  // Render the SVGs at a fixed sharing size, independent of the gallery's size test.
  async function renderCards(cards) {
    const columns = cards.length <= 3 ? cards.length : Math.ceil(cards.length / 2);
    const rows = Math.ceil(cards.length / columns);
    const width = 480, height = 432, gap = 20;
    const canvas = document.createElement('canvas');
    canvas.width = columns * (width + gap) + gap;
    canvas.height = rows * (height + gap) + gap;
    const ctx = canvas.getContext('2d');
    const style = getComputedStyle(document.documentElement);
    const colour = key => style.getPropertyValue('--' + key).trim();
    const reverse = document.querySelector('#dark').checked && document.querySelector('#mono').checked;
    const background = colour('page'), panel = colour('card'), ink = colour('ink');

    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = '600 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    await Promise.all(cards.map(async (card, index) => {
      const images = [...card.querySelectorAll('img')].map(img => {
        const image = new Image();
        image.src = img.src;
        return image;
      });
      await Promise.all(images.map(image => image.decode()));
      const [symbol, logo] = images;
      const inRow = Math.min(columns, cards.length - Math.floor(index / columns) * columns);
      const x = gap + (index % columns + (columns - inRow) / 2) * (width + gap);
      const y = gap + Math.floor(index / columns) * (height + gap);
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = panel;
      ctx.beginPath();
      ctx.roundRect(0, 0, width, height, 20);
      ctx.fill();

      // Recolour the transparent artwork before compositing onto the dark card.
      const art = document.createElement('canvas');
      art.width = width;
      art.height = 356;
      const layer = art.getContext('2d');
      layer.drawImage(symbol, (width - 228) / 2, 20, 228, 228);
      const scale = Math.min((width - 64) / logo.naturalWidth, 80 / logo.naturalHeight);
      const w = logo.naturalWidth * scale, h = logo.naturalHeight * scale;
      layer.drawImage(logo, (width - w) / 2, 302 - h / 2, w, h);
      if (reverse) {
        layer.globalCompositeOperation = 'source-in';
        layer.fillStyle = '#fff';
        layer.fillRect(0, 0, art.width, art.height);
      }
      ctx.drawImage(art, 0, 0);
      ctx.fillStyle = ink;
      ctx.fillText(card.querySelector('h3').textContent, width / 2, 387, width - 48);
      ctx.restore();
    }));

    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG export failed')), 'image/png');
    });
  }

  async function copyImage(cards) {
    if (!navigator.clipboard?.write || !window.ClipboardItem) {
      message('Copy unavailable. You can download the image instead.', cards);
      return;
    }
    try {
      // Start the clipboard write during the click, even while the PNG is rendering.
      const item = new ClipboardItem({ 'image/png': renderCards(cards) });
      await navigator.clipboard.write([item]);
      message('Image copied. Paste it into your chat.');
    } catch {
      message('Couldn’t copy the image.', cards);
    }
  }

  async function downloadImage(cards) {
    try {
      const url = URL.createObjectURL(await renderCards(cards));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'cakephp-picks.png';
      link.click();
      message('');
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch {
      message('Couldn’t create the PNG. Reload the gallery and try again.');
    }
  }

  copy.addEventListener('click', () => copyImage(pickedCards()));
  download.addEventListener('click', () => downloadImage(pickedCards()));
})();
