export function createVarietyPhoto(greens, { name, meal, register }) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'variety-photo';
  button.dataset.photo = 'greens';

  const frame = document.createElement('span');
  frame.className = 'variety-photo-frame';
  const dish = document.createElement('img');
  dish.className = 'variety-photo-dish';
  dish.alt = '';
  dish.width = greens.width;
  dish.height = greens.height;
  dish.decoding = 'async';
  const action = document.createElement('span');
  action.className = 'variety-photo-action';

  greens.replaceWith(button);
  frame.append(greens, dish);
  button.append(frame, action);

  let showMeal = false, request = 0;
  function update() {
    button.dataset.photo = showMeal ? 'serving' : 'greens';
    action.textContent = showMeal ? 'See greens' : 'Serving idea';
    button.setAttribute('aria-label', (showMeal ? 'See greens for ' : 'See a serving idea for ') + name);
  }

  async function setServing(wanted) {
    const current = ++request;
    if (!wanted) {
      showMeal = false;
      button.removeAttribute('aria-busy');
      update();
      return;
    }

    if(showMeal)return;
    button.setAttribute('aria-busy', 'true');
    action.textContent = 'Loading…';
    try {
      if (!dish.getAttribute('src')) dish.src = meal;
      await dish.decode();
      if (current === request) showMeal = true;
    } catch {
      if (current === request) dish.removeAttribute('src');
    } finally {
      if (current === request) {
        button.removeAttribute('aria-busy');
        update();
      }
    }
  }
  button.addEventListener('click',()=>setServing(!(showMeal || button.hasAttribute('aria-busy'))));
  register?.(setServing);

  update();
  return button;
}
