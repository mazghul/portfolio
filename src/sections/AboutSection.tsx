import { MapPin, Mail, Phone } from 'lucide-react';
import { FadeIn } from '../components/FadeIn';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { GlobeSection } from '../components/WorkGlobe';

const STATS = [
  { to: 10, suffix: '+', label: 'Years Experience' },
  { to: 20, suffix: '+', label: 'Apps Shipped' },
  { to: 10, suffix: '+', label: 'Engineers Led' },
  { to: 4, suffix: '', label: 'Industries' },
];

const SKILLS = {
  Mobile: ['React Native', 'Expo', 'iOS', 'Android', 'Kotlin', 'EAS'],
  Backend: ['Node.js', 'GraphQL', 'REST APIs', 'PostgreSQL', 'MongoDB', 'DynamoDB'],
  Cloud: ['AWS Lambda', 'AWS Microservices', 'CloudWatch', 'Cognito', 'Firebase'],
  Tools: ['TypeScript', 'Jest', 'Detox', 'CI/CD', 'GitHub', 'Jira', 'Agile/Scrum'],
};

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative py-14 md:py-20 px-6 md:px-10 overflow-hidden"
    >
      {/* Orb */}
      <div
        className="orb"
        style={{
          width: '500px',
          height: '500px',
          top: '20%',
          right: '-10%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Heading */}
        <FadeIn delay={0} y={30}>
          <h2
            className="cyan-underline font-black uppercase tracking-tight mb-10 md:mb-12"
            style={{ fontSize: 'clamp(2.5rem, 7vw, 6rem)', color: 'var(--text)' }}
          >
            About Me
          </h2>
        </FadeIn>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Bio card — spans 2 cols, 2 rows */}
          <FadeIn delay={0.1} y={30} className="md:col-span-2 md:row-span-2">
            <div className="glass rounded-3xl p-6 md:p-8 h-full flex flex-col justify-between min-h-[280px]">
              <div>
                <p
                  className="font-light leading-relaxed mb-6"
                  style={{ fontSize: 'clamp(1rem, 1.6vw, 1.15rem)', color: 'var(--text-muted)' }}
                >
                  Results-driven Technical Lead with{' '}
                  <span style={{ color: 'var(--text)', fontWeight: 600 }}>10+ years</span> of
                  experience in mobile and full-stack development. Proven expertise in leading
                  engineering teams, system architecture, and technical strategy across{' '}
                  <span style={{ color: 'var(--text)', fontWeight: 600 }}>
                    Healthcare, E-Commerce, Media, and SaaS
                  </span>{' '}
                  applications.
                </p>
                <p
                  className="font-light leading-relaxed"
                  style={{ fontSize: 'clamp(1rem, 1.6vw, 1.15rem)', color: 'var(--text-muted)' }}
                >
                  I specialise in building scalable, production-ready applications — from
                  architecture decisions to App Store launches — while driving best engineering
                  practices across teams.
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <div className="flex items-center gap-3">
                  <MapPin size={16} style={{ color: 'var(--accent)' }} />
                  <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                    Abu Dhabi, UAE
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
                  <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                    +971 54 57 22994
                  </span>
                </div>
              </div>
            </div>
          </FadeIn>

          {/* Stat cards */}
          {STATS.map((stat, i) => (
            <FadeIn key={stat.label} delay={0.15 + i * 0.08} y={30}>
              <div className="glass rounded-3xl p-6 flex flex-col justify-center items-center text-center min-h-[140px]">
                <span
                  className="font-black leading-none"
                  style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', color: 'var(--accent)' }}
                >
                  <AnimatedCounter to={stat.to} suffix={stat.suffix} duration={1.6} />
                </span>
                <span
                  className="mt-2 text-xs uppercase tracking-widest font-medium"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {stat.label}
                </span>
              </div>
            </FadeIn>
          ))}
        </div>

        {/* Skills section */}
        <FadeIn delay={0.4} y={30}>
          <div className="glass rounded-3xl p-6 md:p-8 mt-5">
            <h3
              className="font-bold uppercase tracking-widest text-sm mb-5"
              style={{ color: 'var(--accent)' }}
            >
              Skills &amp; Technologies
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Object.entries(SKILLS).map(([category, skills]) => (
                <div key={category}>
                  <p
                    className="text-xs uppercase tracking-widest font-semibold mb-3"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {category}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 rounded-full text-xs font-medium"
                        style={{
                          background: 'rgba(34,211,238,0.07)',
                          border: '1px solid rgba(34,211,238,0.18)',
                          color: 'var(--text)',
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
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
