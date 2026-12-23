const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const flag = (el, name, on) => (on ? el.setAttribute(name, 'true') : el.removeAttribute(name));
const hovers = matchMedia('(hover: hover)').matches;

$('[data-days]').textContent = `That makes ${desk.N.toLocaleString('en')} so far.`;

/* Which scene the paper plays, and which section the menu marks */
const hero = $('.hero');
const places = $$('[data-scene]').map((el) => ({ el, stage: $('.stage', el), words: $('.copy, .hero-copy', el) }));
const links = $$('.top nav a');
function pick() {
  const mid = innerHeight * .45;
  let best = null, near = innerHeight * .4;
  for (const p of places) {
    const r = p.stage.getBoundingClientRect();
    const d = Math.max(r.top - mid, mid - r.bottom, 0);
    if (d < near) { near = d; best = p; }
  }
  if (best) desk.show(best.el === hero && meet.open ? 'frame' : best.el.dataset.scene, best.stage, best.words);
  const here = $$('main > section').findLast((s) => s.getBoundingClientRect().top < innerHeight * .5);
  for (const a of links) flag(a, 'aria-current', a.hash === `#${here?.id}`);
  desk.wake();
}

/* My name opens to show who is behind it */
const who = $('#who');
const meet = {
  open: false, timer: 0,
  set(open, wait = 0) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (open === this.open) return;
      this.open = open;
      who.setAttribute('aria-expanded', open);
      hero.classList.toggle('meeting', open);
      desk.burst(); pick();
    }, wait);
  },
};
who.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !meet.open) meet.set(true, 90); }, { passive: true });
who.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') meet.set(false, 180); });
// A mouse has already opened it by hovering, so only a tap or the keyboard toggles
who.addEventListener('click', (e) => { if (e.detail === 0 || e.pointerType !== 'mouse') meet.set(!meet.open); });
who.addEventListener('keydown', (e) => { if (e.key === 'Escape') meet.set(false); });

const start = () => { desk.resize(); pick(); };
Promise.race([document.fonts.load("800 100px 'Anek Latin'"), new Promise((r) => setTimeout(r, 1500))]).then(start, start);
addEventListener('scroll', pick, { passive: true });
addEventListener('resize', start);
addEventListener('pointermove', (e) => desk.move(e.clientX, e.clientY), { passive: true });

/* Headings and lists settle in the first time they are seen */
const seen = new IntersectionObserver((all) => all.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
$$('h2, .facts li, .jobs li, .stairs, .tools dl > div, .letter').forEach((el) => seen.observe(el));

/* One claim at a time through the pipeline */
const steps = {
  fix: ['A messy claim comes in.', 'Check: something is missing.', 'Fix: corrected without anyone touching it.', 'Submit: on its way to the insurer.'],
  person: ['Another messy claim comes in.', 'Check: this one is not clear cut.', 'A person takes a look and decides.', 'Submit: on its way to the insurer.'],
};
let way = 'person';
$('#claim').onclick = () => {
  way = way === 'fix' ? 'person' : 'fix';
  desk.send(way, (w, leg) => { $('#claim-log').textContent = steps[w][leg] || 'Filed. Send another one.'; });
};

/* Point at a platform to find its days, or at a day to find its platform */
const jobs = $$('[data-job]');
for (const li of jobs) {
  li.addEventListener('pointerenter', () => desk.point(+li.dataset.job));
  li.addEventListener('pointerleave', () => desk.point(-1));
}
desk.ondayhover = (job) => jobs.forEach((li) => li.classList.toggle('on', +li.dataset.job === job));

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

/* Press / to go anywhere */
const jump = $('#jump'), query = $('#jump-q'), options = $$('#jump-list li');
let at = 0;
const shown = () => options.filter((o) => !o.hidden);
const mark = (i) => {
  const list = shown();
  at = list.length ? (i + list.length) % list.length : 0;
  options.forEach((o) => o.setAttribute('aria-selected', o === list[at]));
  query.setAttribute('aria-activedescendant', list[at]?.id || '');
  list[at]?.scrollIntoView({ block: 'nearest' });
};
const filter = () => {
  const words = query.value.toLowerCase().split(/\s+/).filter(Boolean);
  options.forEach((o) => { o.hidden = !words.every((w) => o.dataset.find.includes(w)); });
  $('#jump-none').hidden = shown().length > 0;
  mark(0);
};
const openJump = () => { query.value = ''; filter(); jump.showModal(); if (!hovers) query.blur(); };
$('#go').onclick = openJump;
query.oninput = filter;
addEventListener('keydown', (e) => {
  const typing = e.target.closest?.('input, textarea');
  if (!jump.open && ((e.key === '/' && !typing) || (e.key === 'k' && (e.metaKey || e.ctrlKey)))) { e.preventDefault(); openJump(); }
});
jump.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); mark(at + (e.key === 'ArrowDown' ? 1 : -1)); }
  if (e.key === 'Enter') { e.preventDefault(); $('a', shown()[at])?.click(); }
});
jump.addEventListener('click', (e) => { if (e.target === jump || e.target.closest('a')) jump.close(); });

/* The note: EmailJS when it is configured, the visitor's own mail app when it is not or it fails */
const form = $('#note'), log = $('#note-log'), f = form.elements;
const wrong = {
  name: (v) => (v ? '' : 'Please add your name.'),
  message: (v) => (v ? '' : 'Please write a message.'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please add an email address I can reply to.'),
};
const check = (n) => {
  const msg = wrong[n](f[n].value.trim());
  $(`#e-${n}`).textContent = msg;
  flag(f[n], 'aria-invalid', msg);
  return !msg;
};
const grow = () => { f.message.style.height = 'auto'; f.message.style.height = `${f.message.scrollHeight}px`; };
form.addEventListener('input', (e) => { if (e.target.hasAttribute('aria-invalid')) check(e.target.name); if (e.target === f.message) grow(); });

const byHand = (text) => {
  const a = document.createElement('a');
  a.href = `mailto:${DATA.email}?subject=${encodeURIComponent(`Note from ${f.name.value}`)}&body=${encodeURIComponent(f.message.value)}`;
  a.textContent = 'Send it from your own email instead';
  log.replaceChildren(text, a, '.');
  log.scrollIntoView({ block: 'nearest' });
};
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const bad = Object.keys(wrong).filter((n) => !check(n));
  if (bad.length) { f[bad[0]].focus(); return; }
  if (f._hp.value) return;
  if (!DATA.mail.SERVICE_ID) { byHand("I can't send this from here yet. "); return; }
  const button = $('button', form);
  button.disabled = true; log.textContent = 'Sending your note.';
  const data = new FormData();
  Object.entries({
    service_id: DATA.mail.SERVICE_ID, template_id: DATA.mail.TEMPLATE_ID, user_id: DATA.mail.PUBLIC_KEY,
    name: f.name.value.trim(), email: f.email.value.trim(), message: `About: ${f.topic.value}\n\n${f.message.value.trim()}`,
  }).forEach(([k, v]) => data.append(k, v));
  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send-form', { method: 'POST', body: data });
    if (!res.ok) throw new Error(`${res.status}: ${(await res.text()).slice(0, 160)}`);
    form.classList.add('sent');
    desk.fly();
    log.textContent = "Your note is on its way. I'll reply within a day.";
    setTimeout(() => { form.reset(); form.classList.remove('sent'); button.disabled = false; }, 4200);
  } catch (err) {
    byHand("That didn't send, and your note is still here. ");
    // Opening the page with ?check shows the owner why.
    if (location.search === '?check') log.append(` (${err.message})`);
    button.disabled = false;
  }
});
