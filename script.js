const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const header = $('#header'), hero = $('.hero'), nav = $('#nav'), burger = $('.burger'), dropdowns = $$('.drop');

function setMenu(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  closeDropdowns();
}
function closeDropdowns(except = null) {
  dropdowns.forEach(drop => {
    const open = drop === except;
    drop.classList.toggle('open', open);
    $('.nav-toggle', drop).setAttribute('aria-expanded', String(open));
  });
}
burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
dropdowns.forEach(drop => {
  $('.nav-toggle', drop).addEventListener('click', () => {
    closeDropdowns(drop.classList.contains('open') ? null : drop);
  });
});
nav.addEventListener('click', e => {
  if (e.target.closest('a, [data-enquire]')) {
    setMenu(false);
  }
});
document.addEventListener('click', e => {
  if (!e.target.closest('.drop')) closeDropdowns();
  if (!header.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const openDropdown = dropdowns.find(drop => drop.classList.contains('open'));
  if (openDropdown) {
    closeDropdowns();
    $('.nav-toggle', openDropdown).focus();
  } else if (nav.classList.contains('open')) {
    setMenu(false);
    burger.focus();
  }
});

let lastScrollY = window.scrollY;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
function updateHeroParallax() {
  if (!hero || reduceMotion.matches) return;
  const progress = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight));
  hero.style.setProperty('--hero-parallax', `${progress * 42}px`);
}
updateHeroParallax();
addEventListener('scroll', () => {
  const currentScrollY = window.scrollY;

  header.classList.toggle('stuck', currentScrollY > 40);
  header.classList.toggle('hidden', currentScrollY > lastScrollY && currentScrollY > 120);
  updateHeroParallax();

  if (currentScrollY < lastScrollY || currentScrollY <= 40) {
    header.classList.remove('hidden');
  }

  lastScrollY = currentScrollY;
}, { passive: true });

// Hero slider
const slides = $$('.slide'), dots = $('.dots');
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

// Project gallery
const viewAll = $('#viewAll'), extras = $$('#gallery figure').slice(4);
viewAll.addEventListener('click', () => {
  const open = viewAll.getAttribute('aria-expanded') !== 'true';
  extras.forEach(f => f.hidden = !open);
  viewAll.setAttribute('aria-expanded', open);
  viewAll.textContent = open ? 'Show Fewer Projects' : 'View All Projects';
});

// Enquiry modal (the native dialog also closes with Escape)
const modal = $('#modal'), form = $('#form'), status = $('#status');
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

// Broken image fallback; the logo falls back to text
$$('img').forEach(img => {
  const fail = () => img.hasAttribute('data-logo') ? img.replaceWith('Citi Homes Vic') : img.classList.add('broken');
  if (img.complete && !img.naturalWidth && img.loading !== 'lazy') fail();
  else img.addEventListener('error', fail);
});

$('#year').textContent = new Date().getFullYear();

// Scroll reveal
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js');
  const observer = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); observer.unobserve(en.target); }
  }), { threshold: 0.08 });
  $$('.reveal').forEach(el => observer.observe(el));
}
