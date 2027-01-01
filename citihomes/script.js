const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const header = $('#header'), hero = $('.hero'), nav = $('#nav'), burger = $('.burger');
const navDropdowns = $$('.nav-dropdown');
const processSection = $('#process');
const processSteps = processSection ? $$('.timeline li', processSection) : [];
const processPin = matchMedia('(min-width: 1151px) and (prefers-reduced-motion: no-preference)');

function closeNavDropdowns(except = null) {
  navDropdowns.forEach(dropdown => {
    const open = dropdown === except;
    dropdown.classList.toggle('open', open);
    $('.nav-dropdown-toggle', dropdown).setAttribute('aria-expanded', String(open));
  });
}
function setMenu(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  closeNavDropdowns();
}
if (burger && nav) {
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
}
navDropdowns.forEach(dropdown => {
  $('.nav-dropdown-toggle', dropdown).addEventListener('click', () => {
    closeNavDropdowns(dropdown.classList.contains('open') ? null : dropdown);
  });
});
if (nav) {
  nav.addEventListener('click', e => {
    if (e.target.closest('a, [data-enquire]')) {
      setMenu(false);
    }
  });
}
document.addEventListener('click', e => {
  if (!e.target.closest('.nav-dropdown')) closeNavDropdowns();
  if (header && !header.contains(e.target) && nav && burger) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const openDropdown = navDropdowns.find(dropdown => dropdown.classList.contains('open'));
  if (openDropdown) {
    closeNavDropdowns();
    $('.nav-dropdown-toggle', openDropdown).focus();
  } else if (nav && nav.classList.contains('open')) {
    setMenu(false);
    if (burger) burger.focus();
  }
});

let lastScrollY = window.scrollY;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const ctaVideo = $('.cta-video');
if (ctaVideo && reduceMotion.matches) ctaVideo.pause();
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion.matches) {
  $$('.hero-image-pill').forEach(pill => {
    const image = $('img', pill);
    pill.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      const bounds = pill.getBoundingClientRect();
      const offsetX = event.clientX - bounds.left - bounds.width / 2;
      const offsetY = event.clientY - bounds.top - bounds.height / 2;
      const x = offsetX / (bounds.width / 2);
      const y = offsetY / (bounds.height / 2);
      const moveX = Math.sign(x) * Math.min(Math.abs(x) * 10, (bounds.width / 2 - Math.abs(offsetX)) * 0.4);
      const moveY = Math.sign(y) * Math.min(Math.abs(y) * 5, (bounds.height / 2 - Math.abs(offsetY)) * 0.4);
      image.style.setProperty('--image-x', `${moveX}px`);
      image.style.setProperty('--image-y', `${moveY}px`);
      image.style.setProperty('--image-scale', `${1.14 + Math.max(Math.abs(x), Math.abs(y)) * 0.04}`);
    });
    pill.addEventListener('pointerleave', () => {
      image.style.removeProperty('--image-x');
      image.style.removeProperty('--image-y');
      image.style.removeProperty('--image-scale');
    });
  });
}
function updateHeroParallax() {
  if (!hero || reduceMotion.matches) return;
  const progress = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight));
  hero.style.setProperty('--hero-parallax', `${progress * 64}px`);
  hero.style.setProperty('--hero-zoom', `${1.12 + progress * 0.08}`);
}
function updateProcessProgress() {
  if (!processSection || !processSteps.length) return;
  processSection.classList.toggle('is-pinned', processPin.matches);
  if (!processPin.matches) {
    processSection.style.removeProperty('--process-progress');
    processSteps.forEach(step => {
      step.classList.remove('is-active', 'is-complete');
      step.removeAttribute('aria-current');
    });
    return;
  }

  const scrollDistance = processSection.offsetHeight - innerHeight;
  const progress = scrollDistance > 0
    ? Math.min(1, Math.max(0, -processSection.getBoundingClientRect().top / scrollDistance))
    : 0;
  const activeIndex = Math.min(Math.floor(progress * processSteps.length), processSteps.length - 1);
  processSection.style.setProperty('--process-progress', `${progress * 100}%`);
  processSteps.forEach((step, index) => {
    const active = index === activeIndex;
    step.classList.toggle('is-active', active);
    step.classList.toggle('is-complete', index < activeIndex);
    if (active) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });
}
updateHeroParallax();
updateProcessProgress();
addEventListener('scroll', () => {
  const currentScrollY = window.scrollY;

  if (header) {
    header.classList.toggle('stuck', currentScrollY > 40);
    header.classList.toggle('hidden', currentScrollY > lastScrollY && currentScrollY > 120);
  }
  updateHeroParallax();
  updateProcessProgress();

  if (currentScrollY < lastScrollY || currentScrollY <= 40) {
    if (header) header.classList.remove('hidden');
  }

  lastScrollY = currentScrollY;
}, { passive: true });
addEventListener('resize', updateProcessProgress, { passive: true });
processPin.addEventListener('change', updateProcessProgress);

const projectMapElement = $('#projectMap');
const locationCards = $$('.location-card');
if (projectMapElement) {
  if (!window.L) {
    console.error('Leaflet did not load; the project map is unavailable.');
    projectMapElement.classList.add('map-unavailable');
    projectMapElement.textContent = 'The interactive map could not load. Project locations are shown in the cards.';
    locationCards.forEach(card => { card.disabled = true; });
  } else {
    const projectLocations = [
      { name: 'Northbridge', city: 'Perth', state: 'WA', coordinates: [-31.9474, 115.8585] },
      { name: 'Fortitude Valley', city: 'Brisbane', state: 'QLD', coordinates: [-27.457, 153.032] },
      { name: 'Surry Hills', city: 'Sydney', state: 'NSW', coordinates: [-33.886, 151.211] },
      { name: 'Fitzroy', city: 'Melbourne', state: 'VIC', coordinates: [-37.798, 144.9786] }
    ];
    const projectMap = L.map(projectMapElement, {
      scrollWheelZoom: false,
      attributionControl: false
    });
    L.control.attribution({ position: 'topright' }).addTo(projectMap);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
    }).addTo(projectMap);
    projectMap.fitBounds(
      L.latLngBounds(projectLocations.map(location => location.coordinates)),
      { padding: [36, 36], maxZoom: 5 }
    );
    const projectMarkers = [];
    projectLocations.forEach((location, index) => {
      const label = `${location.name}, ${location.city}, ${location.state}`;
      const thumbnail = locationCards[index]?.querySelector('.location-card-thumb img');
      if (!thumbnail) {
        console.error(`Project location ${index + 1} is missing its house thumbnail.`);
        return;
      }
      const icon = L.divIcon({
        className: 'project-map-marker',
        html: `<span class="project-map-marker-inner"><img src="${thumbnail.src}" alt=""></span>`,
        iconSize: [48, 60],
        iconAnchor: [24, 58],
        popupAnchor: [0, -50]
      });
      const marker = L.marker(location.coordinates, {
        title: label,
        alt: `Project location ${index + 1}: ${label}`,
        icon
      });
      marker.addTo(projectMap).bindPopup(`<strong>${location.name}</strong><br>${location.city}, ${location.state}`);
      marker.on('click', () => {
        locationCards.forEach((card, cardIndex) => {
          card.setAttribute('aria-pressed', String(cardIndex === index));
        });
      });
      projectMarkers[index] = marker;
    });
    locationCards.forEach(card => {
      card.addEventListener('click', () => {
        const index = Number(card.dataset.locationIndex);
        const location = projectLocations[index];
        const marker = projectMarkers[index];
        if (!location || !marker) {
          console.error(`No project map location exists for card ${card.dataset.locationIndex}.`);
          return;
        }
        locationCards.forEach((locationCard, cardIndex) => {
          locationCard.setAttribute('aria-pressed', String(cardIndex === index));
        });
        const zoom = Math.max(projectMap.getZoom(), 13);
        if (reduceMotion.matches) projectMap.setView(location.coordinates, zoom);
        else projectMap.flyTo(location.coordinates, zoom, { duration: 0.75 });
        marker.openPopup();
      });
    });
  }
}

// Hero slider
const slides = $$('.slide'), dots = $('.dots');
if (slides.length && dots) {
  let current = 0;
  function show(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, n) => { s.classList.toggle('on', n === current); s.setAttribute('aria-hidden', n !== current); });
    $$('button', dots).forEach((d, n) => d.setAttribute('aria-current', n === current));
  }
  slides.forEach((_, n) => {
    const dot = document.createElement('button');
    dot.setAttribute('aria-label', `Show image ${n + 1}`);
    dot.addEventListener('click', () => show(n));
    dots.append(dot);
  });
  $$('[data-dir]').forEach(b => b.addEventListener('click', () => show(current + Number(b.dataset.dir))));
  show(0);
}

// Project gallery
const viewAll = $('#viewAll'), extras = $$('#gallery figure').slice(4);
if (viewAll) {
  viewAll.addEventListener('click', () => {
    const open = viewAll.getAttribute('aria-expanded') !== 'true';
    extras.forEach(f => f.hidden = !open);
    viewAll.setAttribute('aria-expanded', open);
    viewAll.textContent = open ? 'Show Fewer Projects' : 'View All Projects';
  });
}

// Enquiry modal (the native dialog also closes with Escape)
const modal = $('#modal'), form = $('#form'), status = $('#status');
if (modal && form) {
  $$('[data-enquire]').forEach(b => b.addEventListener('click', () => { status.textContent = ''; modal.showModal(); }));
  $('.close').addEventListener('click', () => modal.close());

  function check(field) {
    const value = field.value.trim();
    let error = '';
    if (!value) error = field.name === 'type' ? 'Select a project type.' : `Enter your ${field.name === 'name' ? 'full name' : field.name}.`;
    else if (field.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Enter an email like name@example.com.';
    else if (field.name === 'phone' && (!/^\+?[\d\s()-]+$/.test(value) || value.replace(/\D/g, '').length < 8)) error = 'Enter a phone number with at least 8 digits.';
    field.setAttribute('aria-invalid', Boolean(error));
    field.parentElement.querySelector('small').textContent = error;
    return !error;
  }
  const fields = $$('input, select, textarea', form);
  fields.forEach(f => f.addEventListener('input', () => { status.textContent = ''; if (f.getAttribute('aria-invalid') === 'true') check(f); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const invalid = fields.filter(f => !check(f));
    if (invalid.length) return invalid[0].focus();
    status.textContent = 'Your details passed the checks. This is a demonstration, so nothing was sent. To enquire, call 03 9749 4950 or email admin@citihomesvic.com.au.';
  });
}

const quickEnquiryForm = $('#quickEnquiryForm');
const quickEnquiryStatus = $('#quickEnquiryStatus');
if (quickEnquiryForm && quickEnquiryStatus) {
  quickEnquiryForm.addEventListener('submit', event => {
    event.preventDefault();
    quickEnquiryStatus.textContent = 'Demo only: no enquiry was sent or stored. Please call 03 9749 4950 to enquire.';
  });
  quickEnquiryForm.addEventListener('input', () => {
    quickEnquiryStatus.textContent = '';
  });
}

const quickEnquiryCompanyField = $('#quickEnquiryCompanyField');
const quickEnquiryAudienceOptions = $$('input[name="audience"]');
const quickEnquiryFields = $('.quick-enquiry-fields');
if (quickEnquiryCompanyField && quickEnquiryAudienceOptions.length && quickEnquiryFields) {
  const companyInput = $('input', quickEnquiryCompanyField);
  quickEnquiryAudienceOptions.forEach(option => {
    option.addEventListener('change', () => {
      const salesAgentSelected = quickEnquiryAudienceOptions.some(
        audience => audience.checked && audience.value === 'sales-agent'
      );
      quickEnquiryCompanyField.hidden = !salesAgentSelected;
      quickEnquiryFields.classList.toggle('has-company', salesAgentSelected);
      companyInput.disabled = !salesAgentSelected;
      if (!salesAgentSelected) companyInput.value = '';
      if (quickEnquiryStatus) quickEnquiryStatus.textContent = '';
    });
  });
}

// Broken image fallback; the logo falls back to text
$$('img').forEach(img => {
  const fail = () => img.hasAttribute('data-logo') ? img.replaceWith('Citi Homes Vic') : img.classList.add('broken');
  if (img.complete && !img.naturalWidth && img.loading !== 'lazy') fail();
  else img.addEventListener('error', fail);
});

const year = $('#year');
if (year) year.textContent = new Date().getFullYear();

const whatsappCallout = $('#whatsappCallout');
if (whatsappCallout) {
  function scheduleWhatsappCallout() {
    if (window.scrollY <= 80) return;
    removeEventListener('scroll', scheduleWhatsappCallout);
    setTimeout(() => {
      whatsappCallout.hidden = false;
      requestAnimationFrame(() => {
        whatsappCallout.classList.add('is-visible');
        setTimeout(() => {
          whatsappCallout.classList.remove('is-visible');
          setTimeout(() => { whatsappCallout.hidden = true; }, 250);
        }, 5000);
      });
    }, 3000);
  }

  addEventListener('scroll', scheduleWhatsappCallout, { passive: true });
}

// Scroll reveal
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js');
  const observer = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); observer.unobserve(en.target); }
  }), { threshold: 0.08 });
  $$('.reveal').forEach(el => observer.observe(el));

  const aboutStats = $('.about-stats');
  const counters = $$('[data-counter]', aboutStats || document);
  if (aboutStats && counters.length) {
    const counterObserver = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      counterObserver.disconnect();

      const duration = 1600;
      const startTime = performance.now();
      counters.forEach(counter => {
        counter.textContent = `${counter.dataset.counterPrefix || ''}0${counter.dataset.counterSuffix || ''}`;
      });

      function updateCounters(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        counters.forEach(counter => {
          const value = Math.round(Number(counter.dataset.counter) * easedProgress);
          counter.textContent = `${counter.dataset.counterPrefix || ''}${value}${counter.dataset.counterSuffix || ''}`;
        });
        if (progress < 1) requestAnimationFrame(updateCounters);
      }

      requestAnimationFrame(updateCounters);
    }, { threshold: 0.35 });
    counterObserver.observe(aboutStats);
  }
}
