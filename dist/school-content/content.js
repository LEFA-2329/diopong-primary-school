const api = 'https://vacancies-api.diopongprimary.co.za';
const staff = document.getElementById('published-staff');
const gallery = document.getElementById('published-gallery');

function add(container, tag, text) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  container.append(element);
  return element;
}

function render(container, records) {
  if (!records.length) return;
  const list = container.querySelector('.managed-content-grid');
  for (const entry of records) {
    const card = add(list, 'article');
    card.className = 'managed-content-card';
    if (entry.has_image) {
      const image = add(card, 'img');
      image.src = api + '/api/school-images/' + encodeURIComponent(entry.id);
      image.alt = entry.kind === 'photo' ? entry.subtitle : '';
      image.loading = 'lazy';
      image.decoding = 'async';
    }
    add(card, 'h3', entry.title);
    if (entry.kind === 'staff' && entry.subtitle) add(card, 'p', entry.subtitle);
    if (entry.description) add(card, 'p', entry.description).className = 'managed-content-details';
  }
  container.hidden = false;
}

try {
  const response = await fetch(api + '/api/school-content');
  if (response.ok) {
    const records = await response.json();
    render(staff, records.filter(entry => entry.kind === 'staff'));
    render(gallery, records.filter(entry => entry.kind === 'photo'));
  }
} catch {
  // Existing school content stays available if the publishing API is offline.
}
