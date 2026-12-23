const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const flag = (el, name, on) => (on ? el.setAttribute(name, 'true') : el.removeAttribute(name));
const hovers = matchMedia('(hover: hover)').matches;

$('#timeline').style.setProperty('--rows', desk.ROWS);
$('[data-days]').textContent = `That makes ${desk.N.toLocaleString('en')} so far.`;

/* Which scene the paper plays, and which section the menu marks */
const hero = $('.hero');
const places = $$('[data-scene]').map((el) => ({ el, scene: el.dataset.scene, stage: $('.stage', el), words: $$('.copy, .more, .hero-copy', el) }));
const play = (id, scene) => { places.find((p) => p.el.id === id).scene = scene; pick(); };
const links = $$('.top nav a'), marker = $('.marker');
let marked;
const place = () => { if (marked) { marker.style.transform = `translateX(${marked.offsetLeft}px) rotate(-2deg)`; marker.style.width = `${marked.offsetWidth}px`; } };
function pick() {
  const mid = innerHeight * .45;
  let best = null, near = innerHeight * .4;
  for (const p of places) {
    const r = p.stage.getBoundingClientRect();
    const d = Math.max(r.top - mid, mid - r.bottom, 0);
    if (d < near) { near = d; best = p; }
  }
  if (best) desk.show(best.scene, best.stage, best.words);
  const here = $$('main > section').findLast((s) => s.getBoundingClientRect().top < innerHeight * .5);
  const link = links.find((a) => a.hash === `#${here?.id}`);
  if (link !== marked) { // one slip glides from link to link
    flag(marked || link, 'aria-current', false); marked = link;
    if (link) { flag(link, 'aria-current', true); place(); }
    marker.style.opacity = link ? 1 : 0;
  }
  desk.wake();
}
let paused = false;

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
      if (open) clearInterval(hint);
      play('top', open ? 'frame' : 'name');
    }, wait);
  },
};
who.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !meet.open) { desk.peel(e.clientX, e.clientY); meet.set(true, 90); } }, { passive: true });
who.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') meet.set(false, 180); });
// A mouse has already opened it by hovering, so only a tap or the keyboard toggles
who.addEventListener('click', (e) => {
  if (e.detail && e.pointerType === 'mouse') return;
  if (e.detail) desk.peel(e.clientX, e.clientY); else desk.peel();
  meet.set(!meet.open);
});
// Until someone opens it, a ripple now and then says the name can be touched
const hint = setInterval(() => { if (!document.hidden && scrollY < innerHeight / 2) desk.ripple(); }, 6500);
who.addEventListener('keydown', (e) => { if (e.key === 'Escape') meet.set(false); });

const start = () => { desk.resize(); pick(); place(); };
Promise.race([document.fonts.load("800 100px 'Anek Latin'"), new Promise((r) => setTimeout(r, 1500))]).then(start, start);
addEventListener('scroll', () => { if (tapped) { tapped = false; desk.leave(); } pick(); }, { passive: true });
addEventListener('resize', start);
addEventListener('pointermove', (e) => desk.move(e.clientX, e.clientY), { passive: true });
// A lifted finger is nowhere, so its draught and its date go with it
const lift = (e) => { if (e.pointerType !== 'mouse') desk.leave(); };
addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
document.documentElement.addEventListener('pointerleave', () => { if (!tapped) desk.leave(); });
// A tap on a day keeps its date up until the page scrolls or another place is tapped
let tapped = false;
$('#timeline .stage').addEventListener('click', (e) => { if (e.pointerType !== 'mouse') { tapped = true; desk.tap(e.clientX, e.clientY); } });

/* Headings and lists settle in the first time they are seen */
const seen = new IntersectionObserver((all) => all.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
$$('h2, .facts li, .jobs li, .stairs, .tools dl > div, .letter').forEach((el) => seen.observe(el));

/* The same claim form, checked by hand and then by AI */
const sheet = $('.sheet'), rows = $$('.sheet dl > div'), said = $('#claim-log'), byHand = $('#by-hand'), byAi = $('#by-ai');
const legs = {
  fix: ['AI checks every field on the form.', 'It finds something wrong.', 'It corrects what it can.', 'The claim goes out.'],
  person: ['AI checks every field on the form.', "It isn't sure about this one.", 'A person takes a look.', 'The claim goes out.'],
};
const pen = $('.pen'), blank = $('.fixed', rows.at(-1)), asks = blank.textContent;
let way = 'fix', clock = 0, told = false;
const later = (fn, ms) => { clock = setTimeout(fn, ms); };
const story = (ai) => {
  told = true;
  clearTimeout(clock);
  byHand.setAttribute('aria-pressed', !ai); byAi.setAttribute('aria-pressed', ai);
  sheet.getAnimations({ subtree: true }).forEach((a) => { if (a.playState === 'paused') a.cancel(); });
  sheet.className = 'sheet';
  blank.textContent = ai ? asks : 'Missing';
  rows.forEach((r) => r.classList.remove('now', 'ok', 'bad', 'mend'));
};
// The pen's tip goes to a spot on a row, in the sheet's own measure
const point = (row, x, ms, y = .78) => {
  pen.style.transitionDuration = `${ms}ms, .25s`;
  pen.style.transform = `translate(${x}px, ${row.offsetTop + row.offsetHeight * y}px)`;
};
const mend = (row) => { row.classList.remove('bad'); row.classList.add('mend'); };
function hand(then, again) {
  story(false);
  sheet.classList.add('hand'); if (again) sheet.classList.add('fresh');
  play('work', 'pile');
  said.setAttribute('aria-live', again ? 'off' : 'polite'); // it repeats, but is only read out once
  said.textContent = again ? 'The next form gets the same slow read.' : 'By hand, someone reads one field, then the next, then the next.';
  // Read along the value, stop at anything wrong, then tick it off
  const next = (k) => {
    const row = rows[k];
    if (!row) {
      later(then || (() => { sheet.classList.add('done'); later(() => hand(null, true), 700); }), 1100);
      return;
    }
    const value = $('dd', row), from = value.offsetLeft, len = value.offsetWidth, read = len ? 240 + len * 2.6 : 500;
    const tick = () => { point(row, row.offsetWidth - 14, 200, .62); later(() => { row.classList.replace('now', 'ok'); later(() => next(k + 1), 190); }, 170); };
    point(row, from, 240);
    later(() => {
      row.style.setProperty('--read', `${read}ms`); row.classList.add('now');
      point(row, from + (len || 70), read);
      later(() => {
        if (!row.classList.contains('off')) { tick(); return; }
        row.classList.add('bad'); said.textContent = row.dataset.say;
        if (len) point(row, from + len * .55, 200); // back to the letter that is wrong
        later(() => { mend(row); later(tick, 380); }, 900);
      }, read);
    }, 240);
  };
  point(rows[0], rows[0].offsetWidth * .7, 0, -.4);
  later(() => next(0), again ? 650 : 500);
}
function ai() {
  const again = places.find((p) => p.el.id === 'work').scene === 'claims';
  story(true);
  said.setAttribute('aria-live', 'polite');
  // The form on show has a blank only a person can fill, so it goes that way; later claims take turns
  way = again && way === 'person' ? 'fix' : 'person';
  const send = () => {
    // it shrinks into the tray as one more small paper
    sheet.style.setProperty('--up', `${-.34 * sheet.parentElement.offsetHeight}px`);
    sheet.classList.add('gone'); play('work', 'claims');
    later(() => desk.send(way, (w, leg) => { said.textContent = legs[w][leg] || 'These are made-up claims. Press With AI to send another.'; }), again ? 0 : 650);
  };
  if (again) { send(); return; }
  said.textContent = 'With AI, every field is checked in one go.';
  // a beat, so the form is seen as it came in
  const wrong = rows.filter((r) => r.classList.contains('off'));
  const fix = (k) => {
    if (!wrong[k]) { later(send, 1600); return; }
    const ask = wrong[k] === rows.at(-1);
    if (ask || !k) said.textContent = ask ? 'Nobody signed it, so a person gets asked.' : 'It corrects the two it can.';
    mend(wrong[k]); wrong[k].classList.add('ok');
    later(() => fix(k + 1), wrong[k + 1] === rows.at(-1) ? 1100 : 550);
  };
  // As the line passes a field it is right (a tick) or wrong (red)
  const check = (k) => {
    if (!rows[k]) { said.textContent = 'Two fields are wrong and one is blank.'; later(() => fix(0), 1300); return; }
    rows[k].classList.add(wrong.includes(rows[k]) ? 'bad' : 'ok');
    later(() => check(k + 1), 190);
  };
  later(() => { sheet.classList.add('scan'); later(() => check(0), 330); }, 700);
}
byHand.onclick = () => hand();
byAi.onclick = ai;
// Tell it once, the first time it is in view
new IntersectionObserver(([e], o) => { if (e.isIntersecting && !paused) { o.disconnect(); if (!told) hand(ai); } }, { threshold: .5 }).observe(sheet);

/* One button stops everything that moves by itself, and starts it again */
$('#pause').onclick = (e) => {
  paused = !paused;
  e.currentTarget.setAttribute('aria-pressed', paused);
  desk.pause(paused);
  if (paused) { clearTimeout(clock); sheet.getAnimations({ subtree: true }).forEach((a) => a.pause()); }
  else if (told && !sheet.classList.contains('gone')) { if (byAi.getAttribute('aria-pressed') === 'true') ai(); else hand(); }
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

const instead = (text) => {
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
  if (!DATA.mail.SERVICE_ID) { instead("I can't send this from here yet. "); return; }
  const button = $('button', form);
  button.disabled = true; log.textContent = 'Sending your note.';
  const data = new FormData();
  Object.entries({
    service_id: DATA.mail.SERVICE_ID, template_id: DATA.mail.TEMPLATE_ID, user_id: DATA.mail.PUBLIC_KEY,
    name: f.name.value.trim(), email: f.email.value.trim(), topic: f.topic.value, message: f.message.value.trim(),
    time: new Date().toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true }),
  }).forEach(([k, v]) => data.append(k, v));
  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send-form', { method: 'POST', body: data });
    if (!res.ok) throw new Error(`${res.status}: ${(await res.text()).slice(0, 160)}`);
    form.classList.add('sent');
    desk.fly();
    log.textContent = "Your note is on its way. I'll reply within a day.";
    setTimeout(() => { form.reset(); form.classList.remove('sent'); button.disabled = false; }, 4200);
  } catch (err) {
    instead("That didn't send, and your note is still here. ");
    // Opening the page with ?check shows the owner why.
    if (location.search === '?check') log.append(` (${err.message})`);
    button.disabled = false;
  }
});
