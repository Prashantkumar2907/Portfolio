const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

$('[data-days-line]').textContent = `That makes ${desk.N.toLocaleString('en')} so far.`;

// Show the scene whose stage is most in view
const places = $$('[data-scene]').map((el) => ({ name: el.dataset.scene, stage: $('.stage', el) }));
function pick() {
  const mid = innerHeight * .45;
  let best = null, near = 1e9;
  for (const p of places) {
    const r = p.stage.getBoundingClientRect();
    const d = r.top > mid ? r.top - mid : r.bottom < mid ? mid - r.bottom : 0;
    if (d < near) { near = d; best = p; }
  }
  if (near < innerHeight * .4) desk.show(best.name, best.stage);
  desk.wake();
}
const start = () => { desk.resize(); pick(); };
Promise.race([document.fonts.load("800 100px 'Anek Latin'"), new Promise((r) => setTimeout(r, 1500))]).then(start, start);
addEventListener('scroll', pick, { passive: true });
addEventListener('resize', () => { desk.resize(); pick(); });
addEventListener('pointermove', (e) => desk.move(e.clientX, e.clientY), { passive: true });

$('#mess').onclick = () => desk.mess();

// Send one claim through the pipeline and say what happens to it
const steps = {
  fix: ['A messy claim comes in.', 'Check: something is missing.', 'Fix: corrected without anyone touching it.', 'Submit: on its way to the insurer.'],
  person: ['Another messy claim comes in.', 'Check: this one is not clear cut.', 'A person takes a look and decides.', 'Submit: on its way to the insurer.'],
};
let way = 'person';
$('#claim').onclick = () => {
  way = way === 'fix' ? 'person' : 'fix';
  desk.send(way, (w, leg) => { $('#claim-log').textContent = steps[w][leg] || 'Filed. Send another one.'; });
};

for (const li of $$('[data-job]')) {
  const on = () => desk.point(+li.dataset.job), off = () => desk.point(-1);
  li.addEventListener('pointerenter', on); li.addEventListener('pointerleave', off);
}

const shrink = $('#shrink');
let touched = false;
const setShort = (v) => {
  shrink.setAttribute('aria-pressed', v);
  shrink.textContent = v ? 'Show the full article' : 'Shrink the article';
  desk.shorten(v);
};
shrink.onclick = () => { touched = true; setShort(shrink.getAttribute('aria-pressed') !== 'true'); };
new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return;
  o.disconnect();
  setTimeout(() => { if (!touched) setShort(true); }, 2600);
}, { threshold: .6 }).observe($('#app .stage'));

// Contact form: EmailJS when it is configured, otherwise the visitor's own mail app
const form = $('#note'), log = $('#note-log');
const wrong = {
  name: (v) => (v.trim() ? '' : 'Please add your name.'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please add an email address I can reply to.'),
  message: (v) => (v.trim() ? '' : 'Please write a message.'),
};
const check = (name) => {
  const el = form.elements[name], msg = wrong[name](el.value);
  $(`#e-${name}`).textContent = msg;
  if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  return !msg;
};
for (const name in wrong) form.elements[name].addEventListener('input', () => { if (form.elements[name].hasAttribute('aria-invalid')) check(name); });

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (form.elements._hp.value) return;
  const bad = Object.keys(wrong).filter((n) => !check(n));
  if (bad.length) { form.elements[bad[0]].focus(); return; }
  const button = $('button', form);
  if (!MAIL.service) {
    const f = form.elements;
    location.href = `mailto:mishraprashant2002@gmail.com?subject=${encodeURIComponent(`Note from ${f.name.value}`)}&body=${encodeURIComponent(`${f.message.value}\n\n${f.name.value}\n${f.email.value}`)}`;
    log.textContent = 'Your mail app should open with the note ready to send.';
    return;
  }
  button.disabled = true; log.textContent = 'Sending your note.';
  const data = new FormData(form);
  data.append('service_id', MAIL.service); data.append('template_id', MAIL.template); data.append('user_id', MAIL.key);
  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send-form', { method: 'POST', body: data });
    if (!res.ok) throw new Error(`${res.status}: ${(await res.text()).slice(0, 160)}`);
    form.reset(); desk.fly();
    log.textContent = 'Note sent. I\'ll reply within a day.';
  } catch (err) {
    log.textContent = 'That didn\'t send. Please email me at mishraprashant2002@gmail.com.';
    // Opening the page with ?check shows the owner why.
    if (location.search === '?check') log.textContent += ` (${err.message})`;
  }
  button.disabled = false;
});
