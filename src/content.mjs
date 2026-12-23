// Everything the site says. Edit here; the layout lives in page.mjs.
export const site = {
  url: 'https://prashantk29.vercel.app',
  name: 'Prashant Kumar',
  title: 'Software Development Engineer II',
  email: 'mishraprashant2002@gmail.com',
  phone: '+91 7004970006',
  linkedin: 'https://www.linkedin.com/in/prashant-kumar-ab124122a',
  github: 'https://github.com/Prashantkumar2907',
  app: 'https://play.google.com/store/apps/details?id=com.prashant.tldrbharat',
  resume: '/Prashant_Resume.pdf',
};

export const roles = [
  { title: 'Software Development Engineer II', from: 'Jun 2026', to: 'now', short: 'SDE-2' },
  { title: 'Software Development Engineer I', from: 'Jun 2025', to: 'May 2026', short: 'SDE-1' },
  { title: 'Software Development Engineer Intern', from: 'Sep 2024', to: 'May 2025', short: 'Intern' },
];
export const degree = { title: 'B.E. Computer Science, Acharya Institute of Technology', note: 'CGPA 8.4', from: 'Dec 2021', to: 'Jun 2025' };

// Oldest first. `start` is the first day drawn in this colour; shared months are split in half.
export const jobs = [
  { client: 'CyborgIntell', name: 'CyborgIntell, workflow builders', ink: 'white', start: '2024-09-01', when: 'Sep 2024 to Jan 2025', text: 'Extended React Flow builders with custom nodes, and built components and dashboards for four enterprise modules.' },
  { client: 'CaseX', name: 'CaseX, crime reporting', ink: 'pink', start: '2025-02-01', when: 'Feb to May 2025', text: 'Built a guided reporting flow with chat-based intake, incidents on a map and validated evidence upload.' },
  { client: 'SaiShiko', name: 'SaiShiko, surveys and analytics', ink: 'sky', start: '2025-05-16', when: 'May to Aug 2025', text: 'Built it full stack on React and Django, with role-based sign-in, interactive dashboards and reports generated in the background by Celery workers.' },
  { client: 'CyborgIntell', name: 'CyborgIntell, pipeline configurator', ink: 'white', start: '2025-08-16', when: 'Aug 2025 to Jan 2026', text: 'Led development of a platform that turns machine learning pipelines into deployable apps. Built the multi-step workflow screens and secure messaging between micro-frontends.' },
  { client: 'DentalX', name: 'DentalX, claims automation', ink: 'canary', start: '2026-02-01', when: 'Feb 2026 to now', text: 'The AI claims platform above, from the database to the screen.' },
];

export const claims = [
  ['Agents', 'I designed the multi-agent system that validates claims, corrects them, submits them and routes the unclear ones to manual review.'],
  ['Sync', 'I built most of an async FastAPI service that pulls claims from several practice management systems into BigQuery, and picks its own jobs back up when one fails.'],
  ['Status checks', 'I automated asking insurers where a claim stands, across payment documents, payer websites and clearinghouses.'],
  ['When it broke', 'I resolved a critical production issue the same day and recovered every failed job.'],
  ['Security', 'I strengthened the backend with tested access checks, vaulted credentials and per-customer keys.'],
  ['Monitoring', 'I built the internal app that tracks sync health, usage and AI cost, on my own.'],
  ['Migration', "I contributed to the move from Laravel to FastAPI that kept the old API's responses identical."],
];

export const app = [
  ['Summaries', 'a language model pipeline turns long articles into short multilingual digests.'],
  ['Feeds', 'stories come sorted by category, with discussions and a trending list driven by what readers engage with.'],
  ['Built with', 'React Native, FastAPI, MongoDB and LLM APIs.'],
];

export const tools = [
  ['Languages', 'Python, JavaScript, TypeScript, Java, SQL'],
  ['Backend and data', 'FastAPI, Django REST Framework, Node.js, Celery, WebSockets, PostgreSQL, MongoDB, BigQuery'],
  ['Frontend', 'React, React Native, React Flow, Tailwind CSS, Material UI'],
  ['AI and cloud', 'LLM orchestration, multi-agent systems, Google Cloud, AWS, Docker, CI/CD'],
];

export const topics = ['a role', 'a project', 'something else'];
