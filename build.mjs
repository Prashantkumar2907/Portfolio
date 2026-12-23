// Builds the site into /build with no dependencies.
//   node build.mjs           the site, with CSS and JS inlined into index.html
//   node build.mjs --single  also one self-contained preview file, build/preview.html
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { jobs, site } from './src/content.mjs';
import { lost, page } from './src/page.mjs';

try { process.loadEnvFile('.env.local'); } catch { /* optional, for local builds */ }
const mail = Object.fromEntries(['SERVICE_ID', 'TEMPLATE_ID', 'PUBLIC_KEY'].map((k) => [k, process.env[`REACT_APP_EMAILJS_${k}`] || '']));
if (!mail.SERVICE_ID) console.warn('EmailJS settings not found: the contact form will offer an email instead.');

const read = (f) => readFile(new URL(f, import.meta.url), 'utf8');
const css = await read('src/style.css');
const data = { mail, email: site.email, jobs: jobs.map(({ label, ink, start }) => ({ label, ink, start })) };
const js = `document.documentElement.classList.add('js');const DATA=${JSON.stringify(data)};\n${await read('src/desk.js')}\n${await read('src/main.js')}`;

// Only this exact script and stylesheet may run, and the page may only talk to EmailJS.
const hash = (s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`;
const csp = [`default-src 'none'`, `script-src ${hash(js)}`, `style-src ${hash(css)}`, `img-src 'self'`, `font-src 'self'`,
  `manifest-src 'self'`, `connect-src 'self' https://api.emailjs.com`, `base-uri 'none'`, `form-action 'none'`].join('; ');

await rm('build', { recursive: true, force: true });
await mkdir('build');
await cp('public', 'build', { recursive: true });
await writeFile('build/index.html', page({ css, js, csp }));
await writeFile('build/404.html', lost({ css, csp }));

if (process.argv.includes('--single')) {
  const uri = async (f, type) => `data:${type};base64,${(await readFile(f)).toString('base64')}`;
  const shots = {};
  for (const n of ['brief', 'languages', 'discussions']) shots[`/app-${n}.webp`] = await uri(`public/app-${n}.webp`, 'image/webp');
  await writeFile('build/preview.html', page({ css, js })
    .replace(/<link rel="(?!stylesheet)[^>]*>\s*/g, '')
    .replaceAll('/fonts/anek-latin.woff2', await uri('public/fonts/anek-latin.woff2', 'font/woff2'))
    .replace(/\/app-\w+\.webp/g, (f) => shots[f])
    .replaceAll('/prashant.webp', await uri('public/prashant.webp', 'image/webp'))
    .replaceAll(`href="${site.resume}"`, `href="${site.url}${site.resume}"`).replaceAll(' download>', '>'));
}
console.log('Built.');
