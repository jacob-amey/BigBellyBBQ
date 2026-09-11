const toggle = document.querySelector<HTMLButtonElement>('#nav-toggle');
const nav = document.querySelector<HTMLElement>('#site-nav');
if (toggle && nav) {
  toggle.hidden = false;
  document.documentElement.classList.add('js');
  const close = () => {
    toggle.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  };
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      close();
      toggle.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (e.target instanceof Node && !nav.contains(e.target) && !toggle.contains(e.target)) close();
  });
  nav.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('a')) close();
  });
  matchMedia('(min-width: 1000px)').addEventListener('change', close);
}
export {};
