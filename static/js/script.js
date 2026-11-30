(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const menuButton = $('.menu-toggle');
  const nav = $('.main-nav');
  const closeMenu = () => { nav?.classList.remove('open'); menuButton?.setAttribute('aria-expanded','false'); document.body.classList.remove('nav-open'); };
  menuButton?.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') !== 'true'; menuButton.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open); document.body.classList.toggle('nav-open', open); });
  $$('.main-nav a').forEach(a => a.addEventListener('click', closeMenu));
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(entries => entries.forEach(e => { if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target);} }), {threshold:.12});
    revealEls.forEach(el => io.observe(el));
  } else revealEls.forEach(el => el.classList.add('is-visible'));
  $('#current-year').textContent = new Date().getFullYear();

  const categoryButtons = $$('.category-option');
  const categoryLabel = $('#selected-category-label');
  const websiteCategory = $('#website-category');
  const websitePackage = $('#website-package');
  let selectedCategory = 'Landing page';
  categoryButtons.forEach(btn => btn.addEventListener('click', () => {
    categoryButtons.forEach(b => b.classList.toggle('active', b === btn));
    selectedCategory = btn.dataset.category;
    categoryLabel.textContent = `Selected: ${selectedCategory}`;
    if (websiteCategory) websiteCategory.value = selectedCategory;
  }));
  const serviceSelect = $('#service-select');
  const websiteFields = $$('.website-fields');
  const toggleWebsiteFields = () => {
    const show = serviceSelect.value === 'Website design and development';
    websiteFields.forEach(el => el.hidden = !show);
    if (show && websiteCategory) websiteCategory.value = selectedCategory;
  };
  serviceSelect?.addEventListener('change', toggleWebsiteFields);
  $$('.package-select').forEach(btn => btn.addEventListener('click', () => {
    if (websiteCategory) websiteCategory.value = selectedCategory;
    if (websitePackage) websitePackage.value = btn.dataset.package;
    serviceSelect.value = 'Website design and development';
    toggleWebsiteFields();
    $('#request').scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto':'smooth'});
    setTimeout(() => $('#service-request-form input[name="name"]')?.focus({preventScroll:true}), 450);
  }));
  $$('[data-prefill-service]').forEach(el => el.addEventListener('click', () => {
    const val = el.dataset.prefillService;
    const match = [...serviceSelect.options].find(o => o.text.toLowerCase() === val.toLowerCase() || o.value.toLowerCase() === val.toLowerCase());
    if (match) serviceSelect.value = match.value;
    else if (/flyer|poster|social/i.test(val)) serviceSelect.value = 'Flyer, poster or social media design';
    else if (/computer diagnosis/i.test(val)) serviceSelect.value = 'Computer diagnosis';
    else if (/windows/i.test(val)) serviceSelect.value = 'Windows installation or reinstallation';
    else if (/software installation/i.test(val)) serviceSelect.value = 'Software installation';
    else if (/hardware/i.test(val)) serviceSelect.value = 'Hardware upgrade or installation';
    else serviceSelect.value = 'Other / not sure';
    toggleWebsiteFields();
  }));
  const dateInput = $('#preferred-date');
  if (dateInput) dateInput.min = new Date().toISOString().slice(0,10);

  const form = $('#service-request-form');
  const message = $('#form-message');
  const submitButton = $('.submit-button', form);
  const showMessage = (text, kind) => { message.textContent = text; message.className = `form-message ${kind}`; };
  const getCookie = name => document.cookie.split('; ').find(row => row.startsWith(name+'='))?.split('=').slice(1).join('=');
  form?.addEventListener('submit', async event => {
    event.preventDefault();
    message.textContent = '';
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    if (!form.elements.consent.checked) { showMessage('Please agree that we may use your details to respond.', 'error'); return; }
    data.consent = true;
    data.website_category = websiteCategory?.value || '';
    data.website_package = websitePackage?.value || '';
    submitButton.disabled = true;
    submitButton.innerHTML = 'Sending request <span>…</span>';
    try {
      await fetch('/api/csrf/', {credentials:'same-origin'});
      const response = await fetch('/api/bookings/', {method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/json','X-CSRFToken':decodeURIComponent(getCookie('csrftoken') || '')}, body:JSON.stringify(data)});
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.detail || result.error || 'The request could not be saved. Please try WhatsApp or phone instead.');
      form.reset(); toggleWebsiteFields();
      showMessage(`Request received. Your reference is ${result.reference || 'pending'}. We will contact you to confirm the details.`, 'success');
    } catch (error) {
      showMessage(error.message.includes('Failed to fetch') ? 'The booking service is not connected yet. Start the Django backend using the README instructions, or contact us on WhatsApp at 084 284 5223.' : error.message, 'error');
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = 'Send service request <span>↗</span>';
    }
  });
})();
