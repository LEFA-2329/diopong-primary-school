const api = 'https://vacancies-api.diopongprimary.co.za/api/vacancies';
const container = document.getElementById('vacancies');
const feedback = document.getElementById('feedback');
const id = new URLSearchParams(location.search).get('id');
const date = new Intl.DateTimeFormat('en-ZA', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Africa/Johannesburg' });

function append(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}

function link(parent, text, url, protocols) {
  const target = new URL(url, location.href);
  if (protocols.includes(target.protocol)) append(parent, 'a', text).href = target.href;
}

try {
  const response = await fetch(id ? api + '/' + encodeURIComponent(id) : api);
  if (!response.ok) throw Error(response.status === 404 ? 'This vacancy is unavailable.' : 'Vacancies could not be loaded. Please try again later.');
  const data = await response.json();
  feedback.textContent = '';
  if (id) {
    document.title = data.title + ' | Diopong Primary School';
    document.getElementById('heading').textContent = data.title;
    append(container, 'p', 'Reference: ' + data.reference + ' · Closing: ' + date.format(new Date(data.closing_at)) + ' SAST');
    append(container, 'h3', 'Duties and description');
    append(container, 'p', data.description).className = 'copy';
    append(container, 'h3', 'Requirements');
    append(container, 'p', data.requirements).className = 'copy';
    if (data.advert_url) link(append(container, 'p', ''), 'Download advert', data.advert_url, ['https:']);
    if (data.status === 'closed') append(container, 'p', 'Applications closed.');
    else if (data.application_mode === 'form') link(append(container, 'p', ''), 'Apply', './apply/?id=' + encodeURIComponent(id), ['https:', 'http:']);
    else if (data.apply_to) link(append(container, 'p', ''), 'Apply', data.apply_to, ['https:', 'mailto:']);
    link(container, 'Back to open vacancies', './', ['https:', 'http:']);
  } else if (!data.length) {
    feedback.textContent = 'There are no open vacancies at the moment.';
  } else {
    const list = append(container, 'ul', '');
    for (const job of data) {
      const entry = append(list, 'li', '');
      append(entry, 'h3', job.title);
      append(entry, 'p', 'Closes ' + date.format(new Date(job.closing_at)) + ' SAST');
      link(entry, 'View vacancy: ' + job.title, '?id=' + encodeURIComponent(job.id), ['https:', 'http:']);
    }
  }
} catch (error) {
  feedback.textContent = error instanceof TypeError ? 'Vacancies could not be loaded. Please try again later.' : error.message;
}
