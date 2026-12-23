(() => {
  'use strict';
  const storageKey = 'diopong-optional-content-v1';
  const isChoice = value => value === 'accepted' || value === 'declined';

  function savedChoice() {
    try {
      const value = localStorage.getItem(storageKey);
      return isChoice(value) ? value : null;
    } catch {
      return null;
    }
  }

  let choice = savedChoice();
  let returnFocus;
  const settings = document.createElement('button');
  settings.className = 'cookie-settings-link';
  settings.type = 'button';
  settings.textContent = 'Cookie settings';
  settings.setAttribute('aria-controls', 'cookie-preferences');
  (document.querySelector('footer') || document.body).append(settings);

  const panel = document.createElement('section');
  panel.className = 'cookie-preferences';
  panel.id = 'cookie-preferences';
  panel.setAttribute('aria-labelledby', 'cookie-preferences-title');
  panel.innerHTML = `
    <h2 id="cookie-preferences-title" tabindex="-1">Cookie preferences</h2>
    <p>Choose whether to allow optional content, such as the embedded map. We save your choice in this browser.</p>
    <div class="cookie-preferences-actions">
      <button type="button" data-cookie-choice="accepted">Accept optional</button>
      <button type="button" data-cookie-choice="declined">Decline optional</button>
      <button type="button" data-cookie-close hidden>Close</button>
    </div>
    <a href="/privacy/">Privacy information</a>`;
  document.body.append(panel);

  const close = panel.querySelector('[data-cookie-close]');
  const template = document.querySelector('#cookie-map-template');
  const map = document.querySelector('[data-cookie-map]');
  const placeholder = document.querySelector('[data-cookie-map-placeholder]');

  function applyChoice() {
    if (!template || !map || !placeholder) return;
    if (choice === 'accepted') {
      if (!map.firstChild) map.append(template.content.cloneNode(true));
      placeholder.hidden = true;
    } else {
      map.replaceChildren();
      placeholder.hidden = false;
    }
  }

  function showPanel(open, focus = false) {
    panel.hidden = !open;
    close.hidden = !choice;
    settings.setAttribute('aria-expanded', String(open));
    if (open && focus) panel.querySelector('h2').focus();
  }

  function openSettings(event) {
    returnFocus = event.currentTarget;
    showPanel(true, true);
  }

  settings.addEventListener('click', openSettings);
  for (const button of document.querySelectorAll('[data-open-cookie-settings]')) {
    button.hidden = false;
    button.addEventListener('click', openSettings);
  }

  function dismiss() {
    const restore = panel.contains(document.activeElement);
    showPanel(false);
    if (restore) {
      const target = returnFocus && !returnFocus.closest('[hidden]') ? returnFocus : settings;
      target.focus();
    }
    returnFocus = null;
  }

  close.addEventListener('click', dismiss);
  for (const button of panel.querySelectorAll('[data-cookie-choice]')) {
    button.addEventListener('click', () => {
      choice = button.dataset.cookieChoice;
      try {
        localStorage.setItem(storageKey, choice);
      } catch {
        // The selection still applies to this page when storage is unavailable.
      }
      applyChoice();
      dismiss();
    });
  }

  window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return;
    choice = savedChoice();
    applyChoice();
    showPanel(!choice);
  });

  applyChoice();
  showPanel(!choice);
})();
