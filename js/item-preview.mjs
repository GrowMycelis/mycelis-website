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
    const count = tiles.length;
    const maxColumns = count === 4 ? 2 : count < 10 ? 3 : 4;
    const rows = Math.ceil(count / maxColumns);
    const columns = Math.ceil(count / rows);
    let offset = 0;
    for (let row = 0; row < rows; row++) {
      const length = Math.floor(count / rows) + Number(row < count % rows);
      for (let col = 0; col < length; col++) {
        const tile = tiles[offset++];
        tile.style.gridRow = row + 1;
        tile.style.gridColumn = (1 + columns - length + 2 * col) + ' / span 2';
      }
    }
    box.style.setProperty('--preview-columns', columns * 2);
    box.style.setProperty('--preview-rows', rows);
    box.replaceChildren(...tiles);
    box.setAttribute('aria-label', descriptions.join(', ') || example.name + ', none selected');
    box.title = box.getAttribute('aria-label');
  }
  return {box, update};
}
