/**
 * ZAM knowledge: about Maz as a person (not on the resume).
 *
 * Most of this was restored from ZAM's older in-browser prompt, which Maz
 * wrote himself. Entries with `needsConfirmation: true` are waiting for him
 * to check (listed in README.md). ZAM still uses them; `timeSensitive`
 * entries are given with a "last I noted" hedge and a pointer to email.
 *
 * Anything that contradicts the resume loses: no "20% revenue", "20+ apps",
 * "~70% launch cost", "grew the team from scratch", "6 apps" or similar.
 *
 * Fields: id, keywords (lowercase, whole-word match), text (about Maz in the
 * third person), needsConfirmation, timeSensitive.
 */

export const ABOUT = [
  {
    id: 'background',
    keywords: ['from', 'grew up', 'grow up', 'background', 'origin', 'hometown', 'born', 'jeddah', 'saudi', 'india', 'tamil', 'tirunelveli', 'family', 'childhood', 'raised', 'nationality', 'aramco'],
    text: 'Family roots in Tirunelveli, Tamil Nadu, India, but he grew up in Jeddah, Saudi Arabia, where his dad worked at Saudi Aramco. Middle Eastern culture feels like home. Now based in Abu Dhabi, UAE.',
    needsConfirmation: true,
  },
  {
    id: 'languages',
    keywords: ['language', 'languages', 'speak', 'speaks', 'arabic', 'tamil', 'english', 'hindi', 'fluent', 'mother tongue', 'native language', 'bilingual'],
    text: 'Speaks Tamil (native), English (fluent, works in it every day) and Arabic (grew up with it in Saudi Arabia). Exact Arabic level not written down.',
    needsConfirmation: true,
  },
  {
    id: 'age',
    keywords: ['age', 'old', 'how old', 'born in', 'birthday'],
    text: 'Early 30s. Graduated in 2016.',
    needsConfirmation: true,
  },
  {
    id: 'availability',
    keywords: ['available', 'availability', 'notice', 'notice period', 'start', 'join', 'when can', 'how soon', 'immediately', 'open to work', 'looking', 'job search'],
    text: 'Open to new roles, with a short notice period of about 1 to 2 weeks.',
    needsConfirmation: true,
    timeSensitive: true,
  },
  {
    id: 'roles',
    keywords: ['role', 'roles', 'position', 'looking for', 'open to', 'cto', 'head of', 'principal', 'staff', 'tech lead', 'manager', 'senior', 'ideal job', 'next job', 'opportunity', 'opportunities', 'full-time', 'contract', 'freelance', 'part-time'],
    text: 'Interested in Head of Engineering, Head of Mobile, Tech Lead or Principal Engineer roles, or senior hands-on mobile/full-stack roles where he can shape architecture and grow the team. CTO at the right early-stage company is also on the table. Open to full-time, contract or hybrid.',
    needsConfirmation: true,
    timeSensitive: true,
  },
  {
    id: 'location',
    keywords: ['location', 'relocate', 'relocation', 'move', 'remote', 'hybrid', 'onsite', 'on-site', 'office', 'visa', 'timezone', 'time zone', 'time zones', 'dubai', 'abu dhabi', 'uae', 'europe', 'usa', 'where do you live', 'based'],
    text: 'Based in Abu Dhabi, UAE. Very comfortable working remotely across time zones: Carbon Health (USA), Corsica Ferries (France) and ADSS were remote. Willingness to relocate is not written down.',
    needsConfirmation: true,
  },
  {
    id: 'salary',
    keywords: ['salary', 'pay', 'compensation', 'rate', 'rates', 'hourly', 'expected', 'expectation', 'ctc', 'package', 'money'],
    text: 'Salary and rates are discussed directly: mazghul@gmail.com. ZAM never gives numbers.',
  },
  {
    id: 'work-style',
    keywords: ['style', 'work style', 'working style', 'leadership style', 'prefer', 'preference', 'favourite', 'favorite', 'meetings', 'async', 'culture', 'values', 'strength', 'strengths', 'weakness', 'motivates', 'enjoy', 'typescript', 'opinion'],
    text: 'TypeScript is non-negotiable for him and React Native feels like home; AWS is his reliable workhorse. Prefers async work and clear written docs, and dislikes meetings that could have been an email. Loves hard problems where a team is stuck and he can unblock them. Leads by staying close to the code. Uses AI daily as a force multiplier, but every change is still owned by an engineer.',
    needsConfirmation: true,
  },
  {
    id: 'interests',
    keywords: ['hobby', 'hobbies', 'free time', 'interests', 'food', 'eat', 'cuisine', 'travel', 'travelled', 'traveled', 'countries', 'trip', 'mountains', 'gym', 'fitness', 'workout', 'exercise', 'sport', 'weekend', 'fun'],
    text: 'Loves Arabic food (grew up on it). Has travelled to India, UAE, Saudi Arabia, Oman, Egypt, Bali, Malaysia and Singapore; mountains and mountain drives are his favourite. Recently started going to the gym, for health rather than bulk.',
    needsConfirmation: true,
  },
  {
    id: 'education-detail',
    keywords: ['degree', 'education', 'university', 'college', 'study', 'studied', 'engineering degree', 'instrumentation', 'electronics', 'communication', 'bits', 'pilani', 'iot', 'national engineering college'],
    text: 'Bachelor of Engineering in electronics from National Engineering College (Anna University), 2012 to 2016 (exact branch not confirmed). PG Program in IoT from BITS Pilani WILP (2018 to 2019), covering embedded systems, ARM Cortex, Raspberry Pi, Arduino and cloud. Started in IoT and instrumentation before building apps pulled him into software.',
    needsConfirmation: true,
  },
  {
    id: 'internships',
    keywords: ['intern', 'internship', 'internships', 'scania', 'first job', 'early career', 'luberef', 'aramco'],
    text: 'Did an internship at Scania in 2015 (confirmed; not on the resume). His older notes say he built an Android app there for the after-sales team to log work hours, and that he did an instrumentation internship at Saudi Aramco Luberef in Jeddah in 2015.',
    needsConfirmation: true,
  },
  {
    id: 'certifications',
    keywords: ['certificate', 'certificates', 'certification', 'certifications', 'certified', 'hipaa', 'cambridge', 'security awareness'],
    text: 'HIPAA certificate (Accountable HQ, 2023), Security Awareness certificate (Accountable HQ, 2023) and the Cambridge Business English Certificate.',
    needsConfirmation: true,
  },
  {
    id: 'recommendations',
    keywords: ['recommendation', 'recommendations', 'reference', 'references', 'endorsement', 'testimonial', 'colleagues say', 'manager say', 'khaleel', 'cassio'],
    text: 'On LinkedIn, Khaleel M. (his manager at Fuze) wrote: "He\'s the kind of person you want in the room when things get complex: calm under pressure, sharp with data, always thinking about long-term impact." Cassio Pereira (colleague at Carde.io) wrote that his leadership "was integral to our success". Formal references: ask Maz.',
    needsConfirmation: true,
  },
  {
    id: 'early-projects',
    keywords: ['telematics', 'telematic', 'arduino', 'scraping', 'scraper', 'selenium', 'intesy', 'early projects', 'college project'],
    text: 'Early personal projects from his older notes: a vehicle telematics system as his final-year project in 2016 (Android, Arduino, Firebase; he remembers little of the detail), a Python and Selenium news scraper run as a Flask API on a schedule (2018 to 2019), and the website for Intesy, his college symposium (2016).',
    needsConfirmation: true,
  },
  {
    id: 'private',
    keywords: ['married', 'wife', 'girlfriend', 'relationship', 'religion', 'religious', 'politics', 'political', 'kids', 'children'],
    text: 'Personal topics like relationships, religion and politics stay offline. Decline lightly and move on.',
  },
];
