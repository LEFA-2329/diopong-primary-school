const button = document.getElementById('school-alert-toggle');
const status = document.getElementById('school-alert-status');
const endpoint = 'https://vacancies-api.diopongprimary.co.za/api/push';
let registration;
let publicKey;
let activeSubscription;

async function request(data) {
  const response = await fetch(endpoint, data ? {
    method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(data)
  } : {});
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  return result;
}

function update(subscribed) {
  button.textContent = subscribed ? 'Turn off browser alerts' : 'Enable browser alerts';
  button.setAttribute('aria-pressed', String(subscribed));
}

button.addEventListener('click', async () => {
  button.disabled = true;
  let created;
  try {
    const existing = activeSubscription;
    if (existing) {
      await existing.unsubscribe();
      activeSubscription = null;
      await request({ action: 'off', endpoint: existing.endpoint });
      update(false);
      status.textContent = 'Browser alerts are off.';
    } else {
      if (Notification.permission !== 'granted') {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') throw Error('Browser notifications were not enabled.');
      }
      created = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey });
      await request({ action: 'on', ...created.toJSON() });
      activeSubscription = created;
      update(true);
      status.textContent = 'You’ll receive new Diopong updates on this browser.';
    }
  } catch (error) {
    if (created) await created.unsubscribe().catch(() => {});
    activeSubscription = await registration.pushManager.getSubscription().catch(() => null);
    update(Boolean(activeSubscription));
    status.textContent = error.message || 'Could not change your alert settings.';
  } finally {
    button.disabled = false;
  }
});

if ('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window) {
  try {
    ({ publicKey } = await request());
    if (publicKey) {
      await navigator.serviceWorker.register('/updates/push-worker.js');
      registration = await navigator.serviceWorker.ready;
      activeSubscription = await registration.pushManager.getSubscription();
      update(Boolean(activeSubscription));
      button.hidden = false;
    }
  } catch {
    // The notice feed is still available when notifications cannot be configured.
  }
}
