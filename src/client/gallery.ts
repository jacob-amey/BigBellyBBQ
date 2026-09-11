const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-gallery]'));
const dialog = document.querySelector<HTMLDialogElement>('#gallery-lightbox');
const photo = document.querySelector<HTMLImageElement>('#lightbox-image');
const caption = document.querySelector<HTMLElement>('#lightbox-caption');
const position = document.querySelector<HTMLElement>('#lightbox-position');
const status = document.querySelector<HTMLElement>('#image-status');
if (dialog && photo && caption && position && status) {
  let index = 0;
  let trigger: HTMLAnchorElement | undefined;
  const render = () => {
    const link = links[index];
    if (!link) return;
    status.textContent = 'Loading photo…';
    photo.alt = link.querySelector('img')?.alt || '';
    photo.src = link.href;
    caption.textContent = link.dataset.caption || '';
    position.textContent = `${index + 1} / ${links.length}`;
  };
  const step = (direction: number) => {
    index = (index + direction + links.length) % links.length;
    render();
  };
  photo.addEventListener('load', () => {
    status.textContent = '';
  });
  photo.addEventListener('error', () => {
    status.textContent = 'This photo could not load. Try the next photo or close and try again.';
  });
  links.forEach((link, i) =>
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      index = i;
      trigger = link;
      render();
      dialog.showModal();
      document.body.classList.add('lightbox-open');
    }),
  );
  dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-prev]')?.addEventListener('click', () => step(-1));
  dialog.querySelector('[data-next]')?.addEventListener('click', () => step(1));
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('lightbox-open');
    trigger?.focus();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dialog.close();
    }
  });
}
export {};
