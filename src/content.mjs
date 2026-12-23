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
// No product, client or company names here beyond the employer.
export const jobs = [
  { label: 'Workflows', name: 'Enterprise workflow tools', ink: 'white', start: '2024-09-01', when: 'Sep 2024 to Jan 2025', text: 'Drag and connect screens in React Flow with custom steps, plus shared components and dashboards.' },
  { label: 'Reporting', name: 'Incident reporting platform', ink: 'pink', start: '2025-02-01', when: 'Feb to May 2025', text: 'A step by step report by chat, with places on a map and files checked as they upload.' },
  { label: 'Surveys', name: 'Survey and analytics platform', ink: 'sky', start: '2025-05-16', when: 'May to Aug 2025', text: 'Built full stack in React and Django, with role-based sign-in, interactive dashboards and reports made in the background.' },
  { label: 'ML pipelines', name: 'ML pipeline builder', ink: 'lilac', start: '2025-08-16', when: 'Aug 2025 to Jan 2026', text: 'Led development of a platform that turns machine learning pipelines into apps people can use.' },
  { label: 'AI agents', name: 'AI agent orchestration', ink: 'canary', start: '2026-02-01', when: 'Feb 2026 to now', text: 'A team of AI agents that checks forms, from the database to the screen, in Python, FastAPI, BigQuery and React. It is <a href="#work">the story above</a>.' },
];

export const claims = [
  ['Agent orchestration', 'I designed how the agents share the work: one checks, one corrects, one sends, and unclear forms go to a person.'],
  ['Backends that recover', 'I built most of an async Python service that syncs data from several systems and picks its own work back up when something fails.'],
  ['Follow-up', "I helped build software that follows up on forms already sent, and says so when it isn't sure."],
  ['Care in production', 'I fixed a critical issue the same day, recovered every failed job and tightened security.'],
  ['Monitoring', 'I built the monitoring app on my own. It shows job health, usage and what the AI costs.'],
];

// A made-up claim form. The name is misspelt, the ID has a letter where a number belongs, and the last is blank.
// Fourth: what the line under the buttons says when someone finds it by hand.
export const form = [
  ['Claim number', 'CL-2004'], ['Patient', 'A. Smaple', 'A. Sample', 'The name is misspelt, so it gets written again.'], ['Member ID', 'ABC 12E 456', 'ABC 123 456', 'There is a letter where a number belongs. That gets corrected too.'],
  ['Visit date', '4 March 2026'], ['Reason', 'Check-up'], ['Signed on', '', 'Ask a person', 'Nobody signed it, so it has to wait.'],
];

export const app = [
  ['Summaries', 'a language model pipeline turns long articles into short multilingual digests.'],
  ['Feeds', 'stories come sorted by category, with discussions and a trending list driven by what readers engage with.'],
  ['Built with', 'React Native, FastAPI, MongoDB and LLM APIs.'],
];

// Real screens from the Play Store listing
export const shots = [
  ['brief', 'One story, three points', 'A finance story in Bharat Briefs, cut down to three numbered points'],
  ['languages', 'Five languages', 'The language choice in Bharat Briefs, with the same headline in English, Hindi and Tamil'],
  ['discussions', 'Readers join in', 'A ranked list of trending discussions in Bharat Briefs'],
];

export const tools = [
  ['Languages', 'Python, JavaScript, TypeScript, Java, SQL'],
  ['Backend and data', 'FastAPI, Django REST Framework, Node.js, Celery, WebSockets, PostgreSQL, MongoDB, BigQuery'],
  ['Frontend', 'React, React Native, React Flow, Tailwind CSS, Material UI'],
  ['AI and cloud', 'LLM orchestration, multi-agent systems, Google Cloud, AWS, Docker, CI/CD'],
];

export const topics = ['a role', 'a project', 'something else'];
