const storageKey = 'portfolio-social-links-closed';
const dock = document.createElement('aside');
dock.className = 'social-dock';
dock.setAttribute('aria-label', 'Contact and profile shortcuts');
dock.innerHTML = `
  <div class="social-dock-bar" id="portfolio-social-links">
    <a class="social-dock-contact" href="mailto:ankitkhandelwal0003@gmail.com?subject=Backend%20engineering%20opportunity">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="5" width="18" height="14" rx="2"/>
        <path d="m3 7 9 6 9-6"/>
      </svg>
      <span>Contact me</span>
    </a>
    <nav aria-label="Profile and project links">
      <a class="social-dock-linkedin" href="https://in.linkedin.com/in/ankit-khandelwal-3068a9194" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <rect x="2.5" y="2.5" width="19" height="19" rx="3"/>
          <path d="M7.5 10.5V17M7.5 7h.01M12 17v-6.5m0 2.5a2.25 2.25 0 0 1 4.5 0v4"/>
        </svg>
        <span>LinkedIn</span>
      </a>
      <a href="https://github.com/ankit-kumar-khandelwal" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
        </svg>
        <span>GitHub</span>
      </a>
      <a class="social-dock-tracernest" href="https://tracernest.info/" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none">
          <path d="M4 12c0 6.5 16 6.5 16 0M4 8h4.5l3.5 4.5L15.5 8H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="12" cy="5.5" r="2" fill="currentColor"/>
        </svg>
        <span>TracerNest</span>
      </a>
    </nav>
    <button class="social-dock-close" type="button" aria-label="Hide contact and profile shortcuts" aria-controls="portfolio-social-links">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m7 7 10 10M17 7 7 17"/></svg>
    </button>
  </div>
  <button class="social-dock-open" type="button" aria-controls="portfolio-social-links" hidden>
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="m10 13 4-4m-5 7-2 2a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m2-2 2-2a3 3 0 0 1 4 4l-4 4a3 3 0 0 1-4 0"/>
    </svg>
    <span>Show links</span>
  </button>
`;

const bar = dock.querySelector('.social-dock-bar');
const firstLink = bar.querySelector('a');
const closeButton = dock.querySelector('.social-dock-close');
const openButton = dock.querySelector('.social-dock-open');

function setClosed(closed) {
  bar.hidden = closed;
  openButton.hidden = !closed;
}

function changeState(closed) {
  setClosed(closed);
  (closed ? openButton : firstLink).focus();
  try {
    localStorage.setItem(storageKey, closed ? 'true' : 'false');
  } catch {
    // The controls still work when browser storage is unavailable.
  }
}

try {
  setClosed(localStorage.getItem(storageKey) === 'true');
} catch {
  setClosed(false);
}

closeButton.addEventListener('click', () => changeState(true));
openButton.addEventListener('click', () => changeState(false));
document.body.append(dock);
