const api = 'https://vacancies-api.diopongprimary.co.za';
const staff = document.getElementById('published-staff');
const gallery = document.getElementById('published-gallery');
const slots = new Map([...document.querySelectorAll('[data-managed-slot]')].map(slot => [slot.dataset.managedSlot, slot]));

function add(container, tag, text) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  container.append(element);
  return element;
}

function renderCard(card, entry) {
  if (entry.has_image) {
    const path = entry.legacy_image || api + '/api/school-images/' + encodeURIComponent(entry.id);
    const link = entry.kind === 'photo' ? add(card, 'a') : null;
    if (link) link.href = path;
    const image = add(link ?? card, 'img');
    image.src = path;
    image.alt = entry.kind === 'photo' ? entry.subtitle : '';
    image.loading = 'lazy';
    image.decoding = 'async';
  }
  const copy = card.tagName === 'FIGURE' ? add(card, 'figcaption') : card;
  add(copy, card.tagName === 'FIGURE' ? 'strong' : 'h3', entry.title);
  if (entry.kind === 'staff' && entry.subtitle) add(copy, 'p', entry.subtitle);
  if (entry.description) {
    if (entry.kind === 'staff') {
      const details = add(copy, 'details');
      details.className = 'staff-details';
      add(details, 'summary', 'Profile details');
      add(details, 'p', entry.description).className = 'managed-content-details';
    } else add(copy, 'p', entry.description).className = 'managed-content-details';
  }
}

function render(container, records) {
  if (!records.length) return;
  const list = container.querySelector('.managed-content-grid');
  for (const entry of records) {
    const card = add(list, 'article');
    card.className = 'managed-content-card';
    renderCard(card, entry);
  }
  container.hidden = false;
}

try {
  const response = await fetch(api + '/api/school-content?include=legacy');
  if (!response.ok) throw Error('Content unavailable');
  const records = await response.json();
  for (const entry of records) {
    const slot = slots.get(entry.id);
    if (!slot) continue;
    renderCard(slot, entry);
    slot.hidden = false;
  }
  const extras = records.filter(entry => !slots.has(entry.id));
  render(staff, extras.filter(entry => entry.kind === 'staff'));
  render(gallery, extras.filter(entry => entry.kind === 'photo'));
} catch {
  document.getElementById('managed-staff-status').hidden = false;
}
