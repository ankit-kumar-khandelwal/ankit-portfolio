const menuButton = document.querySelector('.nav-toggle');
const navigation = document.getElementById(menuButton.getAttribute('aria-controls'));
const header = menuButton.closest('.masthead');
const mobileLayout = matchMedia('(max-width: 880px)');
const engineering = navigation.querySelector('.nav-engineering');
const engineeringToggle = engineering.querySelector('summary');

function isOpen() {
  return menuButton.getAttribute('aria-expanded') === 'true';
}

function setOpen(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  if (!open) engineering.open = false;
}

menuButton.addEventListener('click', () => setOpen(!isOpen()));

engineeringToggle.addEventListener('keydown', event => {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  engineering.open = true;
  const links = engineering.querySelectorAll('a');
  links[event.key === 'ArrowDown' ? 0 : links.length - 1].focus();
});

navigation.addEventListener('click', event => {
  if (!event.target.closest('a') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  setOpen(false);
});

header.addEventListener('focusout', event => {
  if (isOpen() && !header.contains(event.relatedTarget)) setOpen(false);
  if (engineering.open && !engineering.contains(event.relatedTarget)) engineering.open = false;
});

document.addEventListener('pointerdown', event => {
  if (isOpen() && !header.contains(event.target)) setOpen(false);
  if (engineering.open && !engineering.contains(event.target)) engineering.open = false;
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (engineering.open) {
    event.preventDefault();
    engineering.open = false;
    engineeringToggle.focus();
  } else if (isOpen()) {
    event.preventDefault();
    setOpen(false);
    menuButton.focus();
  }
});

mobileLayout.addEventListener('change', event => {
  if (event.matches && navigation.contains(document.activeElement)) menuButton.focus();
  setOpen(false);
});

menuButton.hidden = false;
