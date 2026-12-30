const notice = document.querySelector('[data-email-alert-prompt]');
if (notice) {
  const preference = 'diopong-email-alert-choice';
  const yes = notice.querySelector('a');
  const no = notice.querySelector('button');
  function remember(choice) {
    try { localStorage.setItem(preference, choice); } catch { /* Dismiss for this page only. */ }
  }
  no.addEventListener('click', () => { remember('no'); notice.hidden = true; });
  yes.addEventListener('click', () => remember('yes'));
  try {
    const response = await fetch('https://vacancies-api.diopongprimary.co.za/api/email-alerts');
    if (response.ok && (await response.json()).siteKey) {
      const link = document.getElementById('email-alert-settings');
      if (link) link.hidden = false;
      if (!localStorage.getItem(preference)) notice.hidden = false;
    }
  } catch {
    // Skip the prompt while subscriptions are unavailable.
  }
}
