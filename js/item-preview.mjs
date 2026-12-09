// Use the same SKU counts for the picture and the purchase controls.
export function createItemPreview(photo, catalogue, example) {
  const box = document.createElement('figure');
  box.className = 'item-preview';
  box.setAttribute('role', 'img');
  let previous;

  function update(items) {
    const entries = Object.entries(items).filter(([, count]) => Number.isSafeInteger(count) && count > 0);
    const key = JSON.stringify(entries);
    if (key === previous) return;
    previous = key;
    const total = entries.reduce((sum, [, count]) => sum + count, 0);
    const compact = total > 12;
    const tiles = [];
    const descriptions = [];
    for (const [sku, count] of entries) {
      const product = catalogue.get(sku);
      descriptions.push(count + ' × ' + [product.name, product.variant].filter(Boolean).join(' · '));
      for (let i = 0; i < (compact ? 1 : count); i++) {
        const tile = document.createElement('span');
        tile.append(photo(product));
        if (compact) {
          const badge = document.createElement('b');
          badge.textContent = '×' + count;
          tile.append(badge);
        }
        tiles.push(tile);
      }
    }
    if (!total) {
      const sample = document.createElement('span');
      sample.append(photo(example));
      const badge = document.createElement('b');
      badge.textContent = '0 selected';
      sample.append(badge);
      tiles.push(sample);
    }
    box.replaceChildren(...tiles);
    const columns = Math.min(tiles.length, Math.ceil(Math.sqrt(tiles.length * 1.4)));
    box.style.setProperty('--preview-columns', columns);
    box.style.setProperty('--preview-rows', Math.ceil(tiles.length / columns));
    box.setAttribute('aria-label', descriptions.join(', ') || example.name + ', none selected');
    box.title = box.getAttribute('aria-label');
  }
  return {box, update};
}
