const menuButton = document.querySelector('.nav-toggle');
const navigation = document.getElementById(menuButton.getAttribute('aria-controls'));
const header = menuButton.closest('.masthead');
const mobileLayout = matchMedia('(max-width: 800px)');

function isOpen() {
  return menuButton.getAttribute('aria-expanded') === 'true';
}

function setOpen(open) {
  menuButton.setAttribute('aria-expanded', String(open));
}

menuButton.addEventListener('click', () => setOpen(!isOpen()));

navigation.addEventListener('click', event => {
  if (isOpen() && event.target.closest('a')) setOpen(false);
});

header.addEventListener('focusout', event => {
  if (isOpen() && !header.contains(event.relatedTarget)) setOpen(false);
});

document.addEventListener('pointerdown', event => {
  if (isOpen() && !header.contains(event.target)) setOpen(false);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && isOpen()) {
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
