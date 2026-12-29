const id = new URLSearchParams(location.search).get('id');
const form = document.getElementById('application-form');
const status = document.getElementById('application-status');
const submit = document.getElementById('submit-application');
const job = document.getElementById('job-title');
let widget;
let token = '';
let sending = false;
const reference = crypto.randomUUID();
const endpoint = 'https://vacancies-api.diopongprimary.co.za/api/vacancies/' + encodeURIComponent(id ?? '') + '/applications';

function setToken(value) {
  token = value;
  submit.disabled = sending || !token;
}

function loadTurnstile() {
  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  return new Promise((resolve, reject) => {
    script.onload = resolve;
    script.onerror = () => reject(Error('Verification could not be loaded. Please reload the page and try again.'));
    document.head.append(script);
  });
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (sending || !token || !form.reportValidity()) return;
  if (form.elements.cv.files[0]?.size > 5 * 1024 * 1024) {
    status.textContent = 'Choose a PDF file of 5 MB or smaller.';
    return;
  }
  const payload = new FormData(form);
  payload.set('submission_id', reference);
  payload.set('cf-turnstile-response', token);
  sending = true;
  setToken(token);
  status.textContent = 'Submitting your application…';
  try {
    const response = await fetch(endpoint, { method: 'POST', body: payload });
    const result = await response.json();
    if (!response.ok) throw Error(result.error ?? 'Could not submit your application.');
    form.reset();
    form.hidden = true;
    status.textContent = 'Application received. Your reference is ' + result.id + '.';
    status.setAttribute('tabindex', '-1');
    status.focus();
  } catch (error) {
    status.textContent = error instanceof TypeError ? 'The connection was interrupted. Complete verification and try again.' : error.message;
    window.turnstile.reset(widget);
  } finally {
    sending = false;
    setToken('');
  }
});

try {
  if (!id || !/^[0-9a-f-]{36}$/.test(id)) throw Error('Choose an open vacancy before applying.');
  document.getElementById('back-to-job').href = '/vacancies/?id=' + encodeURIComponent(id);
  const response = await fetch(endpoint);
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw Error(error.error ?? 'This vacancy is unavailable.');
  }
  const vacancy = await response.json();
  job.textContent = vacancy.title + ' | ' + vacancy.reference;
  await loadTurnstile();
  form.hidden = false;
  widget = window.turnstile.render('#application-check', {
    sitekey: vacancy.siteKey, action: 'job_application',
    callback: setToken,
    'expired-callback': () => setToken(''),
    'error-callback': () => { setToken(''); status.textContent = 'Verification is unavailable. Please reload and try again.'; }
  });
  status.textContent = '';
} catch (error) {
  status.textContent = error instanceof TypeError ? 'The form could not be loaded. Please try again later.' : error.message;
}
