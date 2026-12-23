export function setupSharing() {
  const feedback = document.querySelector('#feedback')!;
  let messageTimer: ReturnType<typeof setTimeout>;

  function message(text: string, fallbackCards?: HTMLElement[]) {
    clearTimeout(messageTimer);
    feedback.textContent = text;
    if (fallbackCards) {
      const save = document.createElement('button');
      save.type = 'button';
      save.textContent = 'Download PNG';
      save.addEventListener('click', () => downloadImage(fallbackCards));
      feedback.append(' ', save);
    }
    if (text)
      messageTimer = setTimeout(
        () => {
          feedback.textContent = '';
        },
        fallbackCards ? 15000 : 4500,
      );
  }

  // Render the SVGs at a fixed sharing size, independent of the gallery's size test.
  async function renderCards(cards: HTMLElement[]) {
    const columns = cards.length <= 3 ? cards.length : Math.ceil(cards.length / 2);
    const rows = Math.ceil(cards.length / columns);
    const width = 480,
      height = 432,
      gap = 20;
    const canvas = document.createElement('canvas');
    canvas.width = columns * (width + gap) + gap;
    canvas.height = rows * (height + gap) + gap;
    const ctx = canvas.getContext('2d')!;
    const style = getComputedStyle(document.documentElement);
    const colour = (key: string) => style.getPropertyValue('--' + key).trim();
    const reverse =
      document.querySelector<HTMLInputElement>('#dark')!.checked &&
      document.querySelector<HTMLInputElement>('#mono')!.checked;
    const background = colour('page'),
      panel = colour('card'),
      ink = colour('ink');

    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = '600 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    await Promise.all(
      cards.map(async (card, index) => {
        const images = [...card.querySelectorAll('img')].map((img) => {
          const image = new Image();
          image.src = img.src;
          return image;
        });
        await Promise.all(images.map((image) => image.decode()));
        const [symbol, logo] = images;
        const inRow = Math.min(columns, cards.length - Math.floor(index / columns) * columns);
        const x = gap + ((index % columns) + (columns - inRow) / 2) * (width + gap);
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
        const layer = art.getContext('2d')!;
        layer.drawImage(symbol, (width - 228) / 2, 20, 228, 228);
        const scale = Math.min((width - 64) / logo.naturalWidth, 80 / logo.naturalHeight);
        const w = logo.naturalWidth * scale,
          h = logo.naturalHeight * scale;
        layer.drawImage(logo, (width - w) / 2, 302 - h / 2, w, h);
        if (reverse) {
          layer.globalCompositeOperation = 'source-in';
          layer.fillStyle = '#fff';
          layer.fillRect(0, 0, art.width, art.height);
        }
        ctx.drawImage(art, 0, 0);
        ctx.fillStyle = ink;
        ctx.fillText(card.querySelector('h3')!.textContent!, width / 2, 387, width - 48);
        ctx.restore();
      }),
    );

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('PNG export failed'))),
        'image/png',
      );
    });
  }

  async function copyImage(cards: HTMLElement[]) {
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

  async function downloadImage(cards: HTMLElement[]) {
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

  return { copyImage, downloadImage, message };
}
