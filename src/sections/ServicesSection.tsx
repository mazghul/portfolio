import {
  Smartphone,
  Server,
  Users,
  Layers,
  GitBranch,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { FadeIn } from '../components/FadeIn';

interface Service {
  icon: LucideIcon;
  name: string;
  description: string;
}

const SERVICES: Service[] = [
  {
    icon: Smartphone,
    name: 'Mobile Development',
    description:
      'Production-ready React Native apps for iOS & Android — from architecture to App Store launch, with CI/CD and OTA update pipelines.',
  },
  {
    icon: Server,
    name: 'Full-Stack Engineering',
    description:
      'End-to-end with Node.js, GraphQL, REST APIs, and databases (PostgreSQL, MongoDB, DynamoDB) backed by AWS microservices.',
  },
  {
    icon: Users,
    name: 'Tech Leadership',
    description:
      'Leading engineering teams of 10+ — agile sprints, PRDs, RFCs, best practices, and full product lifecycle ownership.',
  },
  {
    icon: Layers,
    name: 'System Architecture',
    description:
      'Scalable, modular architectures for white-label platforms, SaaS, and multi-tenant apps optimised for performance.',
  },
  {
    icon: GitBranch,
    name: 'CI/CD & DevOps',
    description:
      'Automated deployment pipelines with Expo EAS, Bitrise, Fastlane, and GitHub Actions for fast, zero-downtime releases.',
  },
];

export function ServicesSection() {
  return (
    <section
      id="services"
      className="relative py-14 md:py-20 px-6 md:px-10 overflow-hidden"
    >
      <div
        className="orb"
        style={{
          width: '500px',
          height: '500px',
          top: '0%',
          right: '-5%',
          background: 'radial-gradient(circle, rgba(34,211,238,0.07) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        <FadeIn delay={0} y={30}>
          <h2
            className="cyan-underline font-black uppercase tracking-tight mb-10 md:mb-12"
            style={{ fontSize: 'clamp(2.5rem, 7vw, 6rem)', color: 'var(--text)' }}
          >
            Services
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SERVICES.map((service, i) => {
            const Icon = service.icon;
            return (
              <FadeIn key={service.name} delay={i * 0.1} y={30}>
                <motion.div
                  className="glass rounded-3xl p-6 md:p-8 flex flex-col gap-4 cursor-default h-full"
                  whileHover={{
                    borderColor: 'rgba(34,211,238,0.5)',
                    boxShadow: '0 0 36px rgba(34,211,238,0.12)',
                    y: -4,
                  }}
                  transition={{ duration: 0.22 }}
                >
                  {/* Icon */}
                  <motion.div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: 'rgba(34,211,238,0.08)',
                      border: '1px solid rgba(34,211,238,0.2)',
                    }}
                    whileHover={{ scale: 1.12, background: 'rgba(34,211,238,0.16)' }}
                    transition={{ duration: 0.2 }}
                  >
                    <Icon size={22} style={{ color: 'var(--accent)' }} />
                  </motion.div>

                  {/* Text */}
                  <div>
                    <h3
                      className="font-bold text-lg mb-2"
                      style={{ color: 'var(--text)' }}
                    >
                      {service.name}
                    </h3>
                    <p
                      className="font-light leading-relaxed text-sm"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {service.description}
                    </p>
                  </div>
                </motion.div>
              </FadeIn>
            );
          })}

          {/* Spacer CTA card */}
          <FadeIn delay={0.5} y={30}>
            <a
              href="#contact"
              className="glass rounded-3xl p-6 md:p-8 flex flex-col items-center justify-center gap-4 cursor-pointer group min-h-[180px]"
              style={{
                border: '1px dashed rgba(34,211,238,0.25)',
                background: 'rgba(34,211,238,0.03)',
                textDecoration: 'none',
              }}
            >
              <span
                className="font-bold text-lg text-center leading-snug"
                style={{ color: 'var(--text-muted)' }}
              >
                Have a project in mind?
              </span>
              <span
                className="btn-cyan px-6 py-2 text-sm uppercase tracking-widest font-bold"
              >
                Get in Touch
              </span>
            </a>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
