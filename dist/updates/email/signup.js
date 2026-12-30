const get = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const embedded = params.has('embed') && window.parent !== window;
if (embedded) document.body.classList.add('email-alert-embedded');
const form = get('email-signup');
const feedback = get('email-feedback');
const submit = get('email-submit');
const action = params.has('confirm') ? 'confirm' : params.has('unsubscribe') ? 'unsubscribe' : null;
let widget;
let proof = '';

async function api(data) {
  const options = data ? { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(data) } : {};
  const response = await fetch('https://vacancies-api.diopongprimary.co.za/api/email-alerts', options);
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw Error(result.error ?? 'Email alerts are temporarily unavailable.');
  return result;
}

if (action) {
  const token = params.get(action);
  const button = get('email-action');
  const confirming = action === 'confirm';
  get('email-heading').textContent = confirming ? 'Confirm email updates' : 'Stop email updates';
  get('email-description').textContent = confirming ? 'Confirm that you want to receive updates from Diopong Primary School.' : 'You can subscribe again at any time.';
  button.textContent = confirming ? 'Confirm subscription' : 'Unsubscribe';
  button.hidden = false;
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      await api({ action, token });
      history.replaceState(null, '', location.pathname);
      button.hidden = true;
      feedback.textContent = confirming ? 'Subscribed. You’ll receive new school updates by email.' : 'You’ve unsubscribed from school email updates.';
    } catch (error) {
      feedback.textContent = error.message;
      button.disabled = false;
    }
  });
} else {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!proof || submit.disabled) return;
    submit.disabled = true;
    try {
      await api({ action: 'subscribe', email: get('visitor-email').value, proof });
      form.reset();
      form.hidden = true;
      if (embedded) window.parent.postMessage({ type: 'diopong-email-submitted' }, location.origin);
      feedback.textContent = 'Check your inbox for a confirmation link. If you’re already subscribed, no further action is needed.';
    } catch (error) {
      feedback.textContent = error.message;
      proof = '';
      window.turnstile.reset(widget);
    }
  });
  try {
    const { siteKey } = await api();
    if (!siteKey) throw Error('Email subscriptions are not available yet.');
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    await new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = () => reject(Error('Verification could not load. Please try again later.'));
      document.head.append(script);
    });
    form.hidden = false;
    widget = window.turnstile.render('#email-challenge', {
      sitekey: siteKey, action: 'email_alerts',
      callback(token) { proof = token; submit.disabled = false; },
      'expired-callback'() { proof = ''; submit.disabled = true; },
      'error-callback'() { proof = ''; submit.disabled = true; feedback.textContent = 'Verification could not load. Please try again later.'; }
    });
  } catch (error) {
    feedback.textContent = error.message;
  }
}
