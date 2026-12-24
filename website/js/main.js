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

// Apps Script Web App (see /apps-script/Code.gs): saves to the Google Sheet and emails the enquiry
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzz7tJEDzrgR0H-jt2npayAZSgv_kankdUdaw0ABzbbg2H7G2xLejTobQhaU39daeFf7A/exec';

const MSG = {
  en: { sending: 'Sending…', ok: '✓ Thank you! Your enquiry has been sent. We will contact you soon.', fail: 'Could not send. Please call us or try again.' },
  ta: { sending: 'அனுப்பப்படுகிறது…', ok: '✓ நன்றி! உங்கள் விசாரணை அனுப்பப்பட்டது. விரைவில் தொடர்பு கொள்கிறோம்.', fail: 'அனுப்ப முடியவில்லை. தயவுசெய்து அழைக்கவும் அல்லது மீண்டும் முயற்சிக்கவும்.' }
};

document.getElementById('enquiry').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target, btn = form.querySelector('button[type=submit]'), st = document.getElementById('enq-status');
  const m = MSG[document.documentElement.lang === 'ta' ? 'ta' : 'en'];
  btn.disabled = true; st.style.color = ''; st.textContent = m.sending;
  try {
    await fetch(APPS_SCRIPT_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(new FormData(form)) });
    st.style.color = '#6fcf6f'; st.textContent = m.ok; form.reset();
  } catch (err) {
    st.style.color = '#ff6b6b'; st.textContent = m.fail;
  }
  btn.disabled = false;
});

// customers: duplicate the cards so the strip scrolls forever without a gap
(function () {
  const t = document.querySelector('.cust');
  if (!t) return;
  [...t.children].forEach(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); t.appendChild(k); });
})();
