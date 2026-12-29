const feed = 'https://vacancies-api.diopongprimary.co.za/api/alerts';
const labels = { important: 'Important alert', notice: 'Notice', meeting: 'Meeting', vacancy: 'Vacancy' };
const dates = new Intl.DateTimeFormat('en-ZA', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Africa/Johannesburg' });

function add(parent, tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  parent.append(node);
  return node;
}

function alertLink(alert) {
  return alert.category === 'vacancy'
    ? '/vacancies/?id=' + encodeURIComponent(alert.id)
    : '/updates/#' + encodeURIComponent(alert.id);
}

for (const section of document.querySelectorAll('[data-school-alerts]')) {
  const summary = section.dataset.schoolAlerts === 'summary';
  const message = add(section, 'p', 'Loading school updates…', 'alert-feedback');
  message.setAttribute('role', 'status');
  const list = add(section, 'ul', '');
  if (summary) add(section, 'a', 'View all school updates', 'alert-link').href = '/updates/';
  let previous;
  let refreshing = false;

  const refresh = async () => {
    if (refreshing || document.visibilityState === 'hidden') return;
    refreshing = true;
    try {
      const response = await fetch(feed);
      if (!response.ok) throw Error('Feed unavailable');
      const items = await response.json();
      if (!Array.isArray(items)) throw Error('Invalid feed');
      section.hidden = false;
      const shown = summary ? items.slice(0, 4) : items;
      const signature = JSON.stringify(shown);
      if (signature === previous?.signature) {
        if (message.dataset.failed) message.textContent = shown.length ? '' : 'There are no school updates to show yet.';
        delete message.dataset.failed;
        return;
      }
      const fresh = previous ? shown.filter(item => !previous.ids.has(item.id)) : [];
      const fragment = document.createDocumentFragment();
      for (const item of shown) {
        const card = add(fragment, 'li', '');
        card.id = item.id;
        add(card, 'p', labels[item.category], 'alert-tag');
        const title = add(card, 'h3', '');
        if (summary || item.category === 'vacancy') add(title, 'a', item.title, 'alert-link').href = alertLink(item);
        else title.textContent = item.title;
        if (item.event_at) {
          const prefix = item.category === 'vacancy' ? 'Closes ' : 'Meeting on ';
          add(card, 'p', prefix + dates.format(new Date(item.event_at)) + ' SAST');
        }
        if (!summary && item.body) add(card, 'p', item.body, 'alert-body');
      }
      list.replaceChildren(fragment);
      if (!previous && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
      previous = { signature, ids: new Set(items.map(item => item.id)) };
      delete message.dataset.failed;
      message.textContent = fresh.length ? 'New school update: ' + fresh[0].title : shown.length ? '' : 'There are no school updates to show yet.';
    } catch {
      message.dataset.failed = 'true';
      message.textContent = previous ? 'The latest updates could not be refreshed.' : 'School updates are temporarily unavailable.';
    } finally {
      refreshing = false;
    }
  };

  refresh();
  document.addEventListener('visibilitychange', refresh);
  setInterval(refresh, 60000);
}
