const notice = document.querySelector('[data-email-alert-prompt]');
if (notice) {
  const preference = 'diopong-email-alert-choice';
  const choices = notice.querySelector('.email-alert-actions');
  const form = notice.querySelector('[data-email-form]');
  const frame = form.querySelector('iframe');
  const title = notice.querySelector('h2');
  const description = notice.querySelector('p');
  const result = document.querySelector('[data-email-result]');
  let choice = 'no';

  function remembered() {
    try { return localStorage.getItem(preference); } catch { return null; }
  }

  notice.addEventListener('close', () => {
    try { localStorage.setItem(preference, choice); } catch { /* Dismiss for this page. */ }
    frame.removeAttribute('src');
  });
  notice.querySelector('[data-email-no]').addEventListener('click', () => notice.close());
  notice.querySelector('[data-email-cancel]').addEventListener('click', () => notice.close());
  notice.querySelector('[data-email-yes]').addEventListener('click', () => {
    title.textContent = 'Subscribe to school email updates';
    description.textContent = 'Enter your email address and we’ll send you a confirmation link.';
    choices.hidden = true;
    form.hidden = false;
    title.focus();
    frame.src = '/updates/email/?embed=1';
  });
  window.addEventListener('message', event => {
    if (!notice.open || form.hidden || event.origin !== location.origin ||
        event.source !== frame.contentWindow || event.data?.type !== 'diopong-email-submitted') return;
    choice = 'yes';
    notice.close();
    result.hidden = false;
    result.textContent = 'Check your inbox for a confirmation link. If you’re already subscribed, no further action is needed.';
  });

  try {
    const response = await fetch('https://vacancies-api.diopongprimary.co.za/api/email-alerts');
    if (response.ok && (await response.json()).siteKey) {
      const link = document.getElementById('email-alert-settings');
      if (link) link.hidden = false;
      if (!remembered()) {
        notice.showModal();
        title.focus();
      }
    }
  } catch {
    // Keep the invitation hidden if signups are unavailable.
  }
}
