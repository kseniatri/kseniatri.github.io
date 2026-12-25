const list = document.getElementById('app-list');

for (const app of portfolioApps) {
  const card = document.createElement('article');
  card.className = 'app-card';

  const pageLink = document.createElement('a');
  pageLink.href = app.page;
  pageLink.className = 'page-link';

  const preview = document.createElement('div');
  preview.className = 'app-preview';
  preview.style.backgroundColor = app.color;
  if (app.previewZoom) {
    preview.style.setProperty('--preview-zoom', app.previewZoom);
  }
  const image = document.createElement('img');
  image.src = app.preview;
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  preview.append(image);

  const title = document.createElement('h3');
  title.textContent = app.name;
  pageLink.append(preview, title);

  const description = document.createElement('p');
  description.textContent = app.description;
  card.append(pageLink, description);

  if (app.store) {
    const storeLink = document.createElement('a');
    storeLink.className = 'store-link';
    storeLink.href = app.store;
    storeLink.target = '_blank';
    storeLink.rel = 'noopener noreferrer';
    storeLink.textContent = 'App Store ↗';
    storeLink.setAttribute('aria-label', app.name + ' on the App Store (opens in a new tab)');
    card.append(storeLink);
  }

  list.append(card);
}
