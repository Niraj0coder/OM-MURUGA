// mobile menu
const nav = document.querySelector('nav');
document.querySelector('.menu-btn').addEventListener('click', () => nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

// scroll reveal + counters
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    const c = e.target.querySelector('[data-count]');
    if (c) countUp(c);
    io.unobserve(e.target);
  });
}, { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

const cio = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
}, { threshold: .6 });
document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));

function countUp(el) {
  if (el.dataset.done) return;
  el.dataset.done = 1;
  const end = +el.dataset.count, suffix = el.dataset.suffix || '';
  const t0 = performance.now(), dur = 1600;
  (function step(t) {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = Math.floor(end * (1 - Math.pow(1 - p, 3))) + suffix;
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}

// active nav link
const secs = [...document.querySelectorAll('section[id]')];
addEventListener('scroll', () => {
  const y = scrollY + 120;
  const cur = secs.filter(s => s.offsetTop <= y).pop();
  nav.querySelectorAll('a').forEach(a => a.classList.toggle('active', cur && a.getAttribute('href') === '#' + cur.id));
});

// Paste the Apps Script Web App URL (ends in /exec) here
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby4AfrRjux5xwdt11HG__79FNuodorpRPo4JG5lQDsPsTuRyjDbyGUtnXGQDm0rd7rr0A/exec';

// enquiry form -> Google Sheet + WhatsApp
document.getElementById('enquiry').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  // save to Google Sheet via Apps Script (see /apps-script/Code.gs)
  if (APPS_SCRIPT_URL) {
    fetch(APPS_SCRIPT_URL, { method: 'POST', mode: 'no-cors', keepalive: true, body: new URLSearchParams(f) }).catch(() => {});
  }
  const msg = `Hello Om Muruga Enterprises,%0A%0AName: ${f.get('name')}%0APhone: ${f.get('phone')}%0AMaterial: ${f.get('material')}%0ARequirement: ${f.get('message')}`;
  open('https://wa.me/918248594227?text=' + msg, '_blank');
});
