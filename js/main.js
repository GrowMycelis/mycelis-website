const menuButton = document.querySelector("[data-menu-button]");
const menu = document.querySelector("[data-menu]");
if(menu)for(const a of menu.querySelectorAll('a')){
  if(a.pathname===location.pathname&&!a.hash)a.setAttribute('aria-current','page');
}

function closeMenu() {
  if (!menuButton || !menu) return;
  menuButton.setAttribute("aria-expanded", "false");
  menu.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

if (menuButton && menu) {
  menuButton.addEventListener("click", () => {
    const willOpen = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(willOpen));
    menu.classList.toggle("is-open", willOpen);
    document.body.classList.toggle("menu-open", willOpen);
  });

  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("is-open")) {
      closeMenu();
      menuButton.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 820) closeMenu();
  });
}

// Keep the async provider form's initial button aligned with the site's CTA.
// Submission, validation and confirmation remain entirely with EmailOctopus.
const waitlistEmbed = document.querySelector(".waitlist-embed");
if (waitlistEmbed) {
  // The provider mounts the optional picker separately from the submit input.
  function labelInterest() {
    const interest = waitlistEmbed.querySelector('[role="combobox"]');
    if (!interest) return;
    const name = 'Signup interest (optional)';
    if (interest.getAttribute('aria-label') !== name) interest.setAttribute('aria-label', name);
    const toggle = interest.querySelector('button, [role="button"]');
    const action = interest.getAttribute('aria-expanded') === 'true' ? 'Hide signup choices' : 'Show signup choices';
    if (toggle && toggle.getAttribute('aria-label') !== action) toggle.setAttribute('aria-label', action);
  }
  const pickerObserver = new MutationObserver(labelInterest);
  pickerObserver.observe(waitlistEmbed, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['aria-expanded', 'aria-label']
  });
  labelInterest();
  const setWaitlistLabel = () => {
    // The page supplies its own introduction above the provider form.
    for (const block of waitlistEmbed.querySelectorAll('.text-block.fr-inner')) {
      if (block.textContent.includes('Be first to hear about launch dates')) block.remove();
    }
    const submit = waitlistEmbed.querySelector('input[type="submit"], button[type="submit"]');
    if (!submit) return;
    labelObserver.disconnect();
    const label = document.querySelector("#launch-form") ? "Subscribe to updates" : "Join the Waitlist";
    if (submit.tagName === "INPUT") submit.value = label;
    else submit.textContent = label;
  };
  const labelObserver = new MutationObserver(setWaitlistLabel);
  labelObserver.observe(waitlistEmbed, { childList: true, subtree: true });
  setWaitlistLabel();
}

const finePointerMotion = window.matchMedia(
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
);

document.querySelectorAll("[data-product-panel]").forEach((panel) => {
  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;

  panel.addEventListener("pointermove", (event) => {
    if (!finePointerMotion.matches) return;
    const bounds = panel.getBoundingClientRect();
    pointerX = event.clientX - bounds.left;
    pointerY = event.clientY - bounds.top;
    if (frame) return;

    frame = window.requestAnimationFrame(() => {
      panel.style.setProperty("--spot-x", `${pointerX}px`);
      panel.style.setProperty("--spot-y", `${pointerY}px`);
      panel.style.setProperty("--image-x", `${(pointerX / bounds.width - 0.5) * 8}px`);
      panel.style.setProperty("--image-y", `${(pointerY / bounds.height - 0.5) * 8}px`);
      frame = 0;
    });
  });

  panel.addEventListener("pointerleave", () => {
    window.cancelAnimationFrame(frame);
    frame = 0;
    panel.style.removeProperty("--spot-x");
    panel.style.removeProperty("--spot-y");
    panel.style.removeProperty("--image-x");
    panel.style.removeProperty("--image-y");
  });
});

// Keep the header useful on browsing pages without loading the product catalogue there.
const cartLink=document.querySelector('.header-cart');
if(cartLink){
 const badge=document.createElement('span');badge.className='cart-count';badge.setAttribute('aria-hidden','true');cartLink.append(badge);
 function syncCartCount(){let count=0;try{const saved=JSON.parse(localStorage.getItem('mycelis-store-cart-v1')||'{}');count=Object.values(saved.items||{}).filter(n=>Number.isInteger(n)&&n>0).length+(Array.isArray(saved.gardens)?saved.gardens.length:0);}catch{}
 badge.hidden=count===0;badge.textContent=count>99?'99+':String(count);cartLink.setAttribute('aria-label',count?'Cart, '+count+' saved '+(count===1?'selection':'selections'):'Cart');}
 syncCartCount();window.addEventListener('mycelis:cart-changed',syncCartCount);window.addEventListener('pageshow',syncCartCount);window.addEventListener('storage',syncCartCount);
 document.addEventListener('click',event=>{
   const link=event.target.closest('a');
   if(link?.hash!=='#cart'||location.hash==='#cart')return;
   try{
     const from=new URL(location.href);
     if(from.pathname.endsWith('/'))from.pathname+='index.html';
     sessionStorage.setItem('mycelis-return',from.href);
   }catch{}
 });
}
