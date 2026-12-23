// The page, as small reusable pieces filled from content.mjs.
import { app, claims, degree, form, jobs, roles, shots, site, tools, topics } from './content.mjs';

const each = (list, fn) => list.map(fn).join('\n');
const span = (r) => `${r.from} to ${r.to}`;

const Photo = (extra = '') => `<img${extra} src="/prashant.webp" width="400" height="520" decoding="async" fetchpriority="low" alt="Prashant outdoors in sunglasses and a dark jacket, looking to the side and smiling">`;
const Button = (label, id) => `<button class="btn" id="${id}" type="button">${label}</button>`;
const Link = (label, href, extra = '') => `<a class="btn ghost" href="${href}"${extra}>${label}</a>`;
const Facts = (list) => `<ul class="facts">${each(list, ([k, v]) => `<li><b>${k}:</b> ${v}</li>`)}</ul>`;

// Text beside a stage that the paper fills. On a phone the stage sits between the words and
// the controls, so a button and what it changes are on screen together.
const Split = ({ id, scene, title, lede, body, flip, stage = '' }) => `
<section class="split${flip ? ' flip' : ''}" id="${id}" data-scene="${scene}">
  <div class="copy"><h2>${title}</h2><p class="lede">${lede}</p></div>
  <div class="stage-wrap"><div class="stage">${stage}</div></div>
  <div class="more">${body}</div>
</section>`;

const Head = () => {
  const about = 'Backends and AI agents that do the paperwork. SDE-2 at StackPro, working in Python, FastAPI and React.';
  const full = `${site.name} | ${site.title}`;
  const person = {
    '@context': 'https://schema.org', '@type': 'Person', name: site.name, url: site.url, jobTitle: site.title,
    worksFor: { '@type': 'Organization', name: 'StackPro' },
    address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressRegion: 'Karnataka', addressCountry: 'IN' },
    email: `mailto:${site.email}`, image: `${site.url}/og-image.jpg`,
    knowsAbout: tools.flatMap(([, v]) => v.split(', ')), sameAs: [site.github, site.linkedin],
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Acharya Institute of Technology' },
  };
  const og = { type: 'website', title: full, description: about, image: `${site.url}/og-image.jpg`, 'image:width': 1200, 'image:height': 630, 'image:alt': 'The name Prashant spelled out in small slips of coloured paper', url: site.url, site_name: site.name };
  return `
<title>${full}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${about}">
<meta name="theme-color" content="#0d3b34">
<link rel="icon" href="/favicon.ico?v=2" sizes="32x32">
<link rel="icon" href="/icon.svg?v=2" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon-180.png?v=2">
<link rel="manifest" href="/manifest.json">
<link rel="canonical" href="${site.url}/">
<link rel="preload" href="/fonts/anek-latin.woff2" as="font" type="font/woff2" crossorigin>
${each(Object.entries(og), ([k, v]) => `<meta property="og:${k}" content="${v}">`)}
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(person)}</script>`;
};

const Hero = () => `
<section class="hero" id="top" data-scene="name">
  <div class="stage">
    <button id="who" type="button" aria-expanded="false" aria-controls="me" aria-label="Show my photo and positions"></button>
    <div id="me" class="me">
      ${Photo()}
      <div class="me-copy">
        <p class="me-name">${site.name}</p>
        <ol>${each(roles, (r) => `<li><b>${r.title}</b><span><i class="wide-only">StackPro, </i>${span(r)}</span></li>`)}
          <li class="wide-only"><b>${degree.title}</b><span>${span(degree)}</span></li></ol>
      </div>
    </div>
  </div>
  <div class="hero-copy">
    <h1><span class="hero-name">${site.name}</span> I build the backends and AI agents that do the paperwork.</h1>
    <div class="hero-side">
      <p>I'm a ${site.title} at StackPro in Bengaluru, working in Python, FastAPI and React.</p>
      <p class="slip-note">Each slip is one day since I started, in September 2024. <span data-days></span> <b class="hint">Hover over my name to see who's behind it.</b><b class="hint-touch">Tap my name to see who's behind it.</b></p>
      <div class="row"><a class="btn" href="${site.resume}" download>Download résumé</a>${Link('Get in touch', '#contact')}</div>
    </div>
  </div>
</section>`;

const Sheet = () => `<div class="sheet" aria-hidden="true"><p>Claim form <span>made up</span></p>
  <dl>${each(form, ([k, v, fixed, say]) => `<div${fixed ? ` class="off" data-say="${say}"` : ''}><dt>${k}</dt><dd>${v}</dd>${fixed ? `<dd class="fixed">${fixed}</dd>` : ''}</div>`)}</dl>
  <svg class="pen" viewBox="0 0 48 48"><path class="nib" d="M2 46 6 33 15 42Z"/><path class="barrel" d="M6 33 35 4q3-3 6 0l3 3q3 3 0 6L15 42Z"/><path class="cap" d="M29 10 35 4q3-3 6 0l3 3q3 3 0 6l-6 6Z"/></svg></div>`;

const Work = () => Split({
  id: 'work', scene: 'pile', stage: Sheet(), title: 'We checked every field by hand. Now AI does it.',
  lede: 'People used to go through every claim form field by field. I designed a team of AI agents that checks them now, corrects what it can and passes the unclear ones to a person.',
  body: `<div class="try"><div class="row" role="group" aria-label="How a claim form gets checked"><button class="btn" id="by-hand" type="button" aria-pressed="true">By hand</button><button class="btn" id="by-ai" type="button" aria-pressed="false">With AI</button></div>
    <p id="claim-log" role="status"></p></div>${Facts(claims)}`,
});

const Timeline = () => Split({
  id: 'timeline', scene: 'years', flip: true, title: 'Five platforms, one slip a day.',
  lede: 'Each row is a month and each colour is a kind of work. <span class="hint">Point at any slip to see which day it was.</span><span class="hint-touch">Tap any slip to see which day it was.</span>',
  body: `<ol class="jobs">${each(jobs, (j, k) => `<li data-job="${k}" class="${j.ink}"><h3>${j.name}</h3><p class="when">${j.when}</p><p>${j.text}</p></li>`)}</ol>`,
});

const App = () => Split({
  id: 'app', scene: 'brief', title: 'A long article, in three points.',
  lede: 'Bharat Briefs is my own news app. It reads articles from many sources and turns each one into a three-point summary, in English, Hindi, Kannada, Tamil and Telugu.',
  body: `<div class="row"><button class="btn" id="shrink" type="button" aria-pressed="false">Shrink the article</button>${Link('Get it on Google Play', site.app)}</div>
    <ul class="shots">${each(shots, ([f, t, alt]) => `<li><img src="/app-${f}.webp" width="460" height="600" loading="lazy" decoding="async" alt="${alt}"><span>${t}</span></li>`)}</ul>
    ${Facts(app)}<p class="also"><b>Also mine: AllExamsPYQ.</b> Past exam papers with bookmarks and analytics for each topic. React Native, Django REST, PostgreSQL, Docker and AWS.</p>`,
});

const About = () => `
<section class="about" id="about">
  <div class="about-in">
    <div>
      <h2>From intern to <span class="nb">SDE-2</span> in 21 months.</h2>
      <p>I joined StackPro as an intern in my last year of college and have worked on five platforms since. Lately that means AI agents, and the backends that keep them fed.</p>
      <div class="print">${Photo(' loading="lazy"')}<p class="degree"><b>${degree.title}</b><br>${span(degree)}, ${degree.note}</p></div>
    </div>
    <ol class="stairs">${each([...roles].reverse(), (r) => `<li><b>${r.short}</b><span>${span(r)}</span></li>`)}<li class="hop" aria-hidden="true"></li></ol>
    <div class="tools"><h3>What I work with</h3>
      <dl>${each(tools, ([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl></div>
  </div>
</section>`;

const Blank = (name, label, attrs, tag = 'input') => `<span class="blank"><${tag} id="n-${name}" name="${name}" placeholder="${label}" aria-label="${label}" required aria-describedby="e-${name}" ${attrs}>${tag === 'textarea' ? '</textarea>' : ''}<span class="err" id="e-${name}"></span></span>`;
const Contact = () => Split({
  id: 'contact', scene: 'plane', title: 'Send me a note.',
  lede: 'Fill in the blanks. I read everything and reply within a day.',
  body: `<form id="note" novalidate>
    <label hidden>Leave this empty <input type="text" name="_hp" tabindex="-1" autocomplete="off"></label>
    <div class="letter">
      <p>Hi Prashant, I'm ${Blank('name', 'your name', 'autocomplete="name" maxlength="80"')}</p>
      <fieldset><legend>and I'm writing about</legend>${each(topics, (t, k) => `<label class="slip"><input type="radio" name="topic" value="${t}"${k ? '' : ' checked'}><span>${t}</span></label>`)}</fieldset>
      ${Blank('message', 'Your message', 'rows="4" maxlength="3000"', 'textarea')}
      <p>You can reply to me at ${Blank('email', 'your email', 'type="email" autocomplete="email" maxlength="120"')}</p>
      <button class="btn" type="submit">Fold and send</button>
    </div>
    <div id="note-log" role="status"></div>
  </form>`,
});

// Press / to jump anywhere. On a phone the same list is the menu.
const goto = [
  ['How AI took over the checking', '#work', 'work projects ai agents claims'], ['Timeline of what I built', '#timeline', 'experience projects surveys workflow'],
  ['Bharat Briefs, my app', '#app', 'projects news android'], ['About me and my skills', '#about', 'stack tools education'], ['Send me a note', '#contact', 'email hire message'],
  ['Download my résumé', site.resume, 'cv resume pdf'], ['LinkedIn', site.linkedin, 'profile'], ['GitHub', site.github, 'code'],
];
const Jump = () => `
<dialog id="jump" aria-label="Go to">
  <input id="jump-q" type="text" role="combobox" aria-expanded="true" aria-controls="jump-list" aria-label="Where to?" placeholder="Where to?" autocomplete="off" spellcheck="false">
  <ul id="jump-list" role="listbox" aria-label="Places">${each(goto, ([t, h, k], i) => `<li role="option" id="go-${i}" aria-selected="false" data-find="${`${t} ${k}`.toLowerCase()}"><a href="${h}" tabindex="-1">${t}</a></li>`)}</ul>
  <p id="jump-none" hidden>Nothing by that name here.</p>
</dialog>`;

const Footer = () => `
<footer>
  <ul>${each([[site.email, `mailto:${site.email}`], [site.phone, `tel:${site.phone.replace(' ', '')}`], ['LinkedIn', site.linkedin], ['GitHub', site.github], ['Résumé', site.resume]], ([t, h]) => `<li><a href="${h}">${t}</a></li>`)}</ul>
  <p>${site.name}, Bengaluru, India</p>
</footer>`;

export const page = ({ css, js, csp }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
${csp ? `<meta http-equiv="Content-Security-Policy" content="${csp}">` : ''}${Head()}
<style>${css}</style>
</head>
<body>
<a class="skip" href="#work">Skip to content</a>
<canvas id="desk" aria-hidden="true"></canvas>
<header class="top"><a class="mark" href="#top">${site.name}</a>
<nav aria-label="Primary">${each(['Work', 'Timeline', 'App', 'About', 'Contact'], (t) => `<a href="#${t.toLowerCase()}">${t}</a>`)}<span class="marker"></span></nav><button id="pause" type="button" aria-pressed="false" aria-label="Pause the moving paper" title="Pause the moving paper"></button><button id="go" type="button" aria-haspopup="dialog"><span class="hint-touch">Menu</span><span class="hint">Go to <kbd>/</kbd></span></button></header>
<main>${Hero()}${Work()}${Timeline()}${App()}${About()}${Contact()}</main>
${Footer()}${Jump()}
<script>${js}</script>
</body>
</html>
`;

// Any address that does not exist
export const lost = ({ css, csp }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<title>Page not found | ${site.name}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0d3b34">
<link rel="icon" href="/icon.svg?v=2" type="image/svg+xml">
<style>${css}</style>
</head>
<body>
<main class="lost">
  <h1>This slip isn't in the pile.</h1>
  <p class="lede">There is no page at this address. Everything I've made is on the front page.</p>
  <div class="row"><a class="btn" href="/">See my work</a>${Link('Get in touch', '/#contact')}</div>
</main>
</body>
</html>
`;
