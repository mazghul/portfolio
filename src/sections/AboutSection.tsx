import { useState, useEffect } from 'react';
import { MapPin, Mail, Phone, GraduationCap, Award, ExternalLink, GitCommitHorizontal, Flame, Calendar, BookOpen } from 'lucide-react';
import { useTranslation, Trans } from 'react-i18next';
import { FadeIn } from '../components/FadeIn';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { GlobeSection } from '../components/WorkGlobe';
import { getTechYears } from '../data/techYears';

const LINKEDIN_URL = 'https://www.linkedin.com/in/mazghul/';
const GITHUB_URL   = 'https://github.com/mazghul';
const GH_USERNAME  = 'mazghul';

interface GHProfile {
  created_at: string;
  public_repos: number;
}

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionsResp {
  contributions: ContributionDay[];
  total: Record<string, number>;
}

// ── Heatmap helpers ──────────────────────────────────────────────────────────

function levelBg(level: number): string {
  const o = [0.06, 0.25, 0.45, 0.70, 1.00];
  return `rgba(var(--accent-rgb), ${o[level] ?? 0.06})`;
}

function groupByWeek(days: ContributionDay[]): ContributionDay[][] {
  if (!days.length) return [];
  const weeks: ContributionDay[][] = [];
  let week: ContributionDay[] = [];
  // pad so first day aligns with its real day-of-week (0=Sun)
  const startDow = new Date(days[0].date + 'T00:00:00').getDay();
  for (let i = 0; i < startDow; i++) week.push({ date: '', count: 0, level: 0 });
  for (const d of days) {
    week.push(d);
    if (week.length === 7) { weeks.push(week); week = []; }
  }
  if (week.length) {
    while (week.length < 7) week.push({ date: '', count: 0, level: 0 });
    weeks.push(week);
  }
  return weeks;
}

function calcStreaks(days: ContributionDay[]) {
  let longest = 0, run = 0;
  for (const d of days) { if (d.count > 0) { run++; longest = Math.max(longest, run); } else run = 0; }
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) { if (days[i].count > 0) current++; else break; }
  return { longest, current };
}

const MONTH_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function GitHubStats() {
  const [profile,       setProfile]       = useState<GHProfile | null>(null);
  const [contributions, setContributions] = useState<ContributionDay[]>([]);
  const [yearTotal,     setYearTotal]     = useState(0);
  const [totalCommits,  setTotalCommits]  = useState(0);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState(false);

  useEffect(() => {
    const year = new Date().getFullYear();
    Promise.all([
      fetch(`https://api.github.com/users/${GH_USERNAME}`)
        .then((r) => { if (!r.ok) throw new Error(); return r.json() as Promise<GHProfile>; }),
      fetch(`https://github-contributions-api.jogruber.de/v4/${GH_USERNAME}?y=last`)
        .then((r) => { if (!r.ok) throw new Error(); return r.json() as Promise<ContributionsResp>; }),
      fetch(`https://github-contributions-api.jogruber.de/v4/${GH_USERNAME}?y=all`)
        .then((r) => { if (!r.ok) throw new Error(); return r.json() as Promise<ContributionsResp>; }),
    ])
      .then(([prof, last12, allYears]) => {
        setProfile(prof);
        setContributions(last12.contributions);
        setYearTotal(allYears.total[String(year)] ?? 0);
        setTotalCommits(Object.values(allYears.total).reduce((a, b) => a + b, 0));
        setLoading(false);
      })
      .catch(() => { setError(true); setLoading(false); });
  }, []);

  const weeks   = groupByWeek(contributions);
  const streaks = contributions.length ? calcStreaks(contributions) : { longest: 0, current: 0 };
  const joinedYear = profile?.created_at ? new Date(profile.created_at).getFullYear() : null;

  // Build month label positions (week index where a new month first appears)
  const monthLabels: { label: string; col: number }[] = [];
  let lastMonth = -1;
  weeks.forEach((week, col) => {
    const first = week.find((d) => d.date);
    if (!first) return;
    const m = new Date(first.date + 'T00:00:00').getMonth();
    if (m !== lastMonth) { monthLabels.push({ label: MONTH_SHORT[m], col }); lastMonth = m; }
  });

  return (
    <div className="glass rounded-3xl p-6 md:p-8 mt-5">
      {/* Header */}
      <div className="flex items-center gap-2 mb-5">
        <GitHubIcon size={16} />
        <h3 className="font-bold uppercase tracking-widest text-sm" style={{ color: 'var(--accent)' }}>
          GitHub Activity
        </h3>
        <a
          href={GITHUB_URL} target="_blank" rel="noopener noreferrer"
          className="ml-auto flex items-center gap-1.5 text-xs font-medium transition-colors duration-200"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--accent)')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-muted)')}
        >
          @{GH_USERNAME} <ExternalLink size={11} />
        </a>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="flex flex-col gap-3 animate-pulse">
          <div className="flex gap-3">
            {[1,2,3,4].map((n) => (
              <div key={n} className="flex-1 rounded-2xl h-16" style={{ background: 'rgba(255,255,255,0.04)' }} />
            ))}
          </div>
          <div className="rounded-xl h-28" style={{ background: 'rgba(255,255,255,0.04)' }} />
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="rounded-2xl p-5 flex items-center gap-4"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
          <GitHubIcon size={28} />
          <div>
            <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
              Couldn't load activity — view it directly on GitHub.
            </p>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold"
              style={{ background: 'var(--accent-glow)', border: '1px solid var(--border-bright)', color: 'var(--accent)' }}>
              Open GitHub ↗
            </a>
          </div>
        </div>
      )}

      {/* Data loaded */}
      {!loading && !error && (
        <div className="flex flex-col gap-5">

          {/* Stat pills */}
          <div className="flex flex-wrap gap-3">
            {joinedYear && (
              <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl flex-1 min-w-[120px]"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                <Calendar size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <div>
                  <p className="font-black text-lg leading-none" style={{ color: 'var(--text)' }}>{joinedYear}</p>
                  <p className="text-[10px] uppercase tracking-widest mt-0.5" style={{ color: 'var(--text-muted)' }}>Joined GitHub</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl flex-1 min-w-[120px]"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
              <GitCommitHorizontal size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <div>
                <p className="font-black text-lg leading-none" style={{ color: 'var(--text)' }}>{yearTotal.toLocaleString()}</p>
                <p className="text-[10px] uppercase tracking-widest mt-0.5" style={{ color: 'var(--text-muted)' }}>Commits this year</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl flex-1 min-w-[120px]"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
              <GitCommitHorizontal size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <div>
                <p className="font-black text-lg leading-none" style={{ color: 'var(--text)' }}>{totalCommits.toLocaleString()}</p>
                <p className="text-[10px] uppercase tracking-widest mt-0.5" style={{ color: 'var(--text-muted)' }}>Total commits</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl flex-1 min-w-[120px]"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
              <Flame size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <div>
                <p className="font-black text-lg leading-none" style={{ color: 'var(--text)' }}>{streaks.longest}</p>
                <p className="text-[10px] uppercase tracking-widest mt-0.5" style={{ color: 'var(--text-muted)' }}>Longest streak</p>
              </div>
            </div>
            {profile && (
              <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl flex-1 min-w-[120px]"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                <BookOpen size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <div>
                  <p className="font-black text-lg leading-none" style={{ color: 'var(--text)' }}>{profile.public_repos}</p>
                  <p className="text-[10px] uppercase tracking-widest mt-0.5" style={{ color: 'var(--text-muted)' }}>Repositories</p>
                </div>
              </div>
            )}
          </div>

          {/* Contribution heatmap */}
          {weeks.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-widest font-semibold mb-3"
                style={{ color: 'var(--text-muted)', opacity: 0.5 }}>
                Past 12 months · contribution activity
              </p>

              <div style={{ overflowX: 'auto', overflowY: 'hidden' }}>
                <div style={{ display: 'inline-block', minWidth: 'max-content' }}>
                  {/* Month labels */}
                  <div style={{ display: 'flex', marginBottom: 4, paddingLeft: 28 }}>
                    {weeks.map((_, col) => {
                      const lbl = monthLabels.find((m) => m.col === col);
                      return (
                        <div key={col} style={{ width: 13, marginRight: 3, flexShrink: 0 }}>
                          {lbl && (
                            <span style={{ fontSize: 9, color: 'var(--text-muted)', opacity: 0.6, whiteSpace: 'nowrap' }}>
                              {lbl.label}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Grid: day labels + cells */}
                  <div style={{ display: 'flex', gap: 4, alignItems: 'flex-start' }}>
                    {/* Day labels */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginRight: 4 }}>
                      {['', 'Mon', '', 'Wed', '', 'Fri', ''].map((label, i) => (
                        <div key={i} style={{ height: 13, display: 'flex', alignItems: 'center' }}>
                          <span style={{ fontSize: 9, color: 'var(--text-muted)', opacity: 0.5, width: 20, textAlign: 'right' }}>
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Weeks */}
                    {weeks.map((week, wi) => (
                      <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        {week.map((day, di) => (
                          <div
                            key={di}
                            title={day.date ? `${day.date}: ${day.count} contribution${day.count !== 1 ? 's' : ''}` : ''}
                            style={{
                              width: 13,
                              height: 13,
                              borderRadius: 3,
                              background: day.date ? levelBg(day.level) : 'transparent',
                              flexShrink: 0,
                            }}
                          />
                        ))}
                      </div>
                    ))}
                  </div>

                  {/* Legend */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 8, paddingLeft: 28 }}>
                    <span style={{ fontSize: 9, color: 'var(--text-muted)', opacity: 0.5 }}>Less</span>
                    {[0,1,2,3,4].map((l) => (
                      <div key={l} style={{ width: 11, height: 11, borderRadius: 2, background: levelBg(l) }} />
                    ))}
                    <span style={{ fontSize: 9, color: 'var(--text-muted)', opacity: 0.5 }}>More</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function LinkedInIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/>
      <circle cx="4" cy="4" r="2"/>
    </svg>
  );
}

function GitHubIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z"/>
    </svg>
  );
}

const STAT_KEYS = [
  { to: 10, suffix: '+', key: 'about.stats.years' },
  { to: 20, suffix: '+', key: 'about.stats.apps' },
  { to: 10, suffix: '+', key: 'about.stats.engineers' },
  { to: 6,  suffix: '',  key: 'about.stats.industries' },
];

const SKILLS = {
  Mobile:     ['React Native', 'Expo', 'EAS', 'iOS', 'Android', 'Kotlin', 'Swift'],
  Backend:    ['Node.js', 'GraphQL', 'REST APIs', 'PostgreSQL', 'MongoDB', 'DynamoDB', 'Python', 'PHP'],
  Cloud:      ['AWS Lambda', 'AWS Microservices', 'CloudWatch', 'Cognito', 'Firebase', 'Cloudflare'],
  'AI / LLM': ['Groq', 'OpenAI API', 'AWS Bedrock', 'LLM Integration', 'RAG', 'Prompt Engineering', 'Cloudflare AI'],
  Tools:      ['TypeScript', 'Jest', 'Detox', 'CI/CD', 'GitHub Actions', 'Jira', 'Agile/Scrum', 'HIPAA'],
};

const EDUCATION = [
  {
    degree: 'Post Graduation — Internet of Things',
    institution: 'Birla Institute of Technology and Science (BITS Pilani)',
    period: '2018 – 2019',
    detail: 'UGC-approved advanced programme for working professionals. IoT systems, Cloud Computing, Embedded Systems, and a 6-week capstone under BITS Pilani faculty.',
  },
  {
    degree: 'B.E. — Electronics & Communication Engineering',
    institution: 'Anna University, India',
    period: '2012 – 2016',
    detail: 'Bachelor of Engineering in Electronics & Communication. Final-year project: Automotive Telematic System — remote vehicle monitoring via Android + Arduino + Firebase.',
  },
];

const CERTIFICATIONS = [
  { name: 'HIPAA Certificate', issuer: 'Accountable HQ', year: '2023' },
  { name: 'Security Awareness Certificate', issuer: 'Accountable HQ', year: '2023' },
  { name: 'Business English Certificate', issuer: 'Cambridge University Press', year: '' },
];

function SkillTag({ skill }: { skill: string }) {
  const [hovered, setHovered] = useState(false);
  const years = getTechYears(skill);

  return (
    <div className="relative inline-block">
      <span
        className="px-3 py-1 rounded-full text-xs font-medium cursor-default select-none transition-all duration-150"
        style={{
          background: hovered && years ? 'var(--accent-glow-strong, rgba(34,211,238,0.18))' : 'var(--accent-glow)',
          border: `1px solid ${hovered && years ? 'var(--accent)' : 'var(--border)'}`,
          color: hovered && years ? 'var(--accent)' : 'var(--text)',
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {skill}
      </span>
      {hovered && years && (
        <div
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 rounded-lg text-[10px] font-semibold whitespace-nowrap pointer-events-none z-20"
          style={{ background: 'var(--accent)', color: '#000', boxShadow: '0 4px 12px rgba(0,0,0,0.4)' }}
        >
          {years}+ yrs
          <div
            className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0"
            style={{
              borderLeft: '4px solid transparent',
              borderRight: '4px solid transparent',
              borderTop: '4px solid var(--accent)',
            }}
          />
        </div>
      )}
    </div>
  );
}

export function AboutSection() {
  const { t } = useTranslation();
  const [spotlight, setSpotlight] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <section
      id="about"
      className="spotlight-section relative py-14 md:py-20 px-6 md:px-10 overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Spotlight overlay */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          opacity: isHovered ? 1 : 0,
          background: `radial-gradient(700px circle at ${spotlight.x}px ${spotlight.y}px, rgba(var(--accent-rgb), 0.04) 0%, transparent 60%)`,
          zIndex: 0,
        }}
      />

      {/* Orb */}
      <div
        className="orb"
        style={{
          width: '500px', height: '500px',
          top: '20%', right: '-10%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        <FadeIn delay={0} y={30} variant="wipe">
          <h2
            className="section-heading cyan-underline font-black uppercase tracking-tight mb-10 md:mb-12"
            style={{ fontSize: 'clamp(2.5rem, 7vw, 6rem)' }}
          >
            {t('about.heading')}
          </h2>
        </FadeIn>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Bio card — with photo */}
          <FadeIn delay={0.1} y={30} className="md:col-span-2 md:row-span-2">
            <div className="glass rounded-3xl p-6 md:p-8 h-full flex flex-col justify-between min-h-[280px]">
              <div>
                <div className="flex items-center gap-4 mb-6">
                  <img
                    src="/maz-pic.png"
                    alt="Mazhar Syed Asan"
                    className="w-16 h-16 rounded-full object-cover flex-shrink-0"
                    style={{ border: '2px solid var(--border-bright)' }}
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                  />
                  <div>
                    <p className="font-bold text-base" style={{ color: 'var(--text)' }}>Mazhar Syed Asan</p>
                    <p className="text-xs uppercase tracking-widest font-medium" style={{ color: 'var(--accent)' }}>
                      Head of Engineering
                    </p>
                  </div>
                </div>
                <p
                  className="font-light leading-relaxed mb-6"
                  style={{ fontSize: 'clamp(1rem, 1.6vw, 1.15rem)', color: 'var(--text-muted)' }}
                >
                  <Trans
                    i18nKey="about.bio1"
                    components={{ highlight: <span style={{ color: 'var(--text)', fontWeight: 600 }} /> }}
                  />
                </p>
                <p
                  className="font-light leading-relaxed"
                  style={{ fontSize: 'clamp(1rem, 1.6vw, 1.15rem)', color: 'var(--text-muted)' }}
                >
                  {t('about.bio2')}
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <div className="flex items-center gap-3">
                  <MapPin size={16} style={{ color: 'var(--accent)' }} />
                  <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                    {t('about.location')}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail size={16} style={{ color: 'var(--accent)' }} />
                  <a
                    href="mailto:mazghul@gmail.com"
                    className="text-sm font-medium transition-colors duration-200"
                    style={{ color: 'var(--text-muted)' }}
                    onMouseEnter={(e) => ((e.target as HTMLAnchorElement).style.color = 'var(--accent)')}
                    onMouseLeave={(e) => ((e.target as HTMLAnchorElement).style.color = 'var(--text-muted)')}
                  >
                    mazghul@gmail.com
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Phone size={16} style={{ color: 'var(--accent)' }} />
                  <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>+971 54 57 22994</span>
                </div>
                <div className="flex items-center gap-4 mt-1">
                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm font-medium transition-colors duration-200"
                    style={{ color: 'var(--text-muted)' }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--accent)')}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-muted)')}
                  >
                    <LinkedInIcon size={16} />
                    linkedin.com/in/mazghul
                  </a>
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm font-medium transition-colors duration-200"
                    style={{ color: 'var(--text-muted)' }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--accent)')}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-muted)')}
                  >
                    <GitHubIcon size={16} />
                    github.com/mazghul
                  </a>
                </div>
              </div>
            </div>
          </FadeIn>

          {/* Stat cards */}
          {STAT_KEYS.map((stat, i) => (
            <FadeIn key={stat.key} delay={0.15 + i * 0.08} y={30}>
              <div className="glass rounded-3xl p-6 flex flex-col justify-center items-center text-center min-h-[140px]">
                <span
                  className="font-black leading-none"
                  style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', color: 'var(--accent)' }}
                >
                  <AnimatedCounter to={stat.to} suffix={stat.suffix} duration={1.6} />
                </span>
                <span className="mt-2 text-xs uppercase tracking-widest font-medium" style={{ color: 'var(--text-muted)' }}>
                  {t(stat.key)}
                </span>
              </div>
            </FadeIn>
          ))}
        </div>

        {/* Skills — with year hover */}
        <FadeIn delay={0.4} y={30}>
          <div className="glass rounded-3xl p-6 md:p-8 mt-5">
            <h3 className="font-bold uppercase tracking-widest text-sm mb-1" style={{ color: 'var(--accent)' }}>
              {t('about.skills')}
            </h3>
            <p className="text-[10px] uppercase tracking-widest mb-5" style={{ color: 'var(--text-muted)', opacity: 0.5 }}>
              Hover a skill to see years of experience
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
              {Object.entries(SKILLS).map(([category, skills]) => (
                <div key={category}>
                  <p className="text-xs uppercase tracking-widest font-semibold mb-3" style={{ color: 'var(--text-muted)' }}>
                    {category}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => <SkillTag key={skill} skill={skill} />)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        {/* GitHub Stats */}
        <FadeIn delay={0.42} y={30}>
          <GitHubStats />
        </FadeIn>

        {/* Education & Certifications */}
        <FadeIn delay={0.45} y={30}>
          <div className="glass rounded-3xl p-6 md:p-8 mt-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <div className="flex items-center gap-2 mb-5">
                  <GraduationCap size={16} style={{ color: 'var(--accent)' }} />
                  <h3 className="font-bold uppercase tracking-widest text-sm" style={{ color: 'var(--accent)' }}>Education</h3>
                </div>
                <div className="flex flex-col gap-5">
                  {EDUCATION.map((edu) => (
                    <div key={edu.degree}>
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{edu.degree}</p>
                        <span
                          className="text-[10px] uppercase tracking-widest font-medium flex-shrink-0 px-2 py-0.5 rounded-full"
                          style={{ background: 'var(--accent-glow)', border: '1px solid var(--border)', color: 'var(--accent)' }}
                        >
                          {edu.period}
                        </span>
                      </div>
                      <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--accent)', opacity: 0.8 }}>
                        {edu.institution}
                      </p>
                      <p className="text-xs font-light mt-1 leading-relaxed" style={{ color: 'var(--text-muted)', opacity: 0.7 }}>
                        {edu.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-5">
                  <Award size={16} style={{ color: 'var(--accent)' }} />
                  <h3 className="font-bold uppercase tracking-widest text-sm" style={{ color: 'var(--accent)' }}>Certifications</h3>
                </div>
                <div className="flex flex-col gap-3">
                  {CERTIFICATIONS.map((cert) => (
                    <div
                      key={cert.name}
                      className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl"
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}
                    >
                      <div>
                        <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{cert.name}</p>
                        <p className="text-xs font-light mt-0.5" style={{ color: 'var(--text-muted)' }}>{cert.issuer}</p>
                      </div>
                      {cert.year && (
                        <span className="text-xs font-semibold flex-shrink-0" style={{ color: 'var(--accent)' }}>
                          {cert.year}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Globe */}
        <FadeIn delay={0.5} y={30}>
          <div className="glass rounded-3xl p-6 md:p-8 mt-5">
            <GlobeSection />
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
