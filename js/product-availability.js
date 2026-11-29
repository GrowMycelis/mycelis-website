// Owner-controlled public status labels. They never authorize a checkout.
(() => {
  const states = Object.freeze({
    'virelis-starter-kit': 'coming-soon',
    'virelis-base': 'in-development',
    'virelis-pro': 'in-development',
    'mycelis-base': 'in-development',
    'mycelis-pro': 'in-development'
  });
  const labels = Object.freeze({
    'coming-soon': 'Coming soon',
    'in-development': 'In progress',
    'interest-open': 'Register interest',
    'sold-out': 'Sold out'
  });
  for (const el of document.querySelectorAll('[data-product-status]')) {
    const sku = el.dataset.productStatus;
    if (Object.hasOwn(states, sku) && Object.hasOwn(labels, states[sku])) {
      el.textContent = labels[states[sku]];
    }
  }
})();
