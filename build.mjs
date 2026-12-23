// Builds the site into /build with no dependencies.
//   node build.mjs           the site, with CSS and JS inlined into index.html
//   node build.mjs --single  one self-contained preview file, build/preview.html
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

try { process.loadEnvFile('.env.local'); } catch { /* optional, for local builds */ }

const SITE = 'https://prashantk29.vercel.app';
const env = process.env;
const mail = {
  service: env.REACT_APP_EMAILJS_SERVICE_ID || '',
  template: env.REACT_APP_EMAILJS_TEMPLATE_ID || '',
  key: env.REACT_APP_EMAILJS_PUBLIC_KEY || '',
};
if (!mail.service) console.warn('EmailJS settings not found: the contact form will open an email instead.');

const read = (f) => readFile(new URL(f, import.meta.url), 'utf8');
const [html, css, desk, main] = await Promise.all(
  ['src/index.html', 'src/style.css', 'src/desk.js', 'src/main.js'].map(read),
);

const page = html
  .replace('/*css*/', () => css)
  .replace('/*js*/', () => `const MAIL=${JSON.stringify(mail)};\n${desk}\n${main}`);

await rm('build', { recursive: true, force: true });
await mkdir('build');
await cp('public', 'build', { recursive: true });
await writeFile('build/index.html', page);

if (process.argv.includes('--single')) {
  const b64 = async (f) => (await readFile(f)).toString('base64');
  const font = await b64('public/fonts/anek-latin.woff2');
  const photo = await b64('public/prashant.jpg');
  await writeFile('build/preview.html', page
    .replace(/<link[^>]+rel="(icon|manifest|preload|apple-touch-icon|canonical)"[^>]*>\s*/g, '')
    .replaceAll('/fonts/anek-latin.woff2', `data:font/woff2;base64,${font}`)
    .replaceAll('src="/prashant.jpg"', `src="data:image/jpeg;base64,${photo}"`)
    .replaceAll('href="/Prashant_Resume.pdf"', `href="${SITE}/Prashant_Resume.pdf"`));
}
console.log('Built.');
