import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FadeIn } from '../components/FadeIn';
import { ProjectModal } from '../components/ProjectModal';
import { HoloCard } from '../components/HoloCard';
import { PROJECTS, CATEGORIES, CATEGORY_COLOR } from '../data/projects';
import type { Project, Category } from '../data/projects';

export function ProjectsSection() {
  const { t } = useTranslation();
  const [active, setActive] = useState<Project | null>(null);
  const [filter, setFilter] = useState<Category>('All');

  const filtered =
    filter === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.categories.includes(filter as Exclude<Category, 'All'>));

  const primaryColor = (p: Project) => CATEGORY_COLOR[p.categories[0]];

  const showingText = t('projects.showing', {
    count: filtered.length,
    plural: filtered.length !== 1 ? t('projects.showingPlural') : '',
    inFilter: filter !== 'All' ? t('projects.inFilter', { filter }) : '',
  });

  return (
    <>
      <section id="projects" className="relative py-14 md:py-20 px-6 md:px-10 overflow-hidden">
        <div
          className="orb"
          style={{
            width: '600px',
            height: '600px',
            top: '30%',
            left: '-10%',
            background: 'radial-gradient(circle, rgba(99,102,241,0.07) 0%, transparent 70%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto">
          {/* Heading */}
          <FadeIn delay={0} y={30}>
            <h2
              className="cyan-underline font-black uppercase tracking-tight mb-3"
              style={{ fontSize: 'clamp(2.5rem, 7vw, 6rem)', color: 'var(--text)' }}
            >
              {t('projects.heading')}
            </h2>
            <p
              className="mb-8 font-light"
              style={{ fontSize: 'clamp(0.9rem, 1.6vw, 1.05rem)', color: 'var(--text-muted)' }}
            >
              {t('projects.subtitle', { count: PROJECTS.length, domains: CATEGORIES.length - 1 })}
            </p>
          </FadeIn>

          {/* Filter pills */}
          <FadeIn delay={0.1} y={20}>
            <div className="flex flex-wrap gap-2 mb-7">
              {CATEGORIES.map((cat) => {
                const isActive = filter === cat;
                const color = cat === 'All' ? '#22D3EE' : CATEGORY_COLOR[cat as Exclude<Category, 'All'>];
                const count =
                  cat === 'All'
                    ? PROJECTS.length
                    : PROJECTS.filter((p) => p.categories.includes(cat as Exclude<Category, 'All'>)).length;
                return (
                  <motion.button
                    key={cat}
                    onClick={() => setFilter(cat)}
                    className="px-4 py-2 rounded-full text-xs md:text-sm font-medium uppercase tracking-wider cursor-pointer"
                    style={{
                      background: isActive ? `${color}15` : 'var(--surface)',
                      border: `1px solid ${isActive ? color : 'var(--border)'}`,
                      color: isActive ? color : 'var(--text-muted)',
                      boxShadow: isActive ? `0 0 16px ${color}22` : 'none',
                      transition: 'all 0.2s ease',
                    }}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                  >
                    {cat}
                    <span className="ml-1.5 opacity-55 font-normal">({count})</span>
                  </motion.button>
                );
              })}
            </div>
          </FadeIn>

          {/* Result count */}
          <AnimatePresence mode="wait">
            <motion.p
              key={filter}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="text-xs uppercase tracking-widest font-medium mb-4"
              style={{ color: 'var(--text-muted)', opacity: 0.5 }}
            >
              {showingText}
            </motion.p>
          </AnimatePresence>

          {/* Grid */}
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence mode="popLayout">
              {filtered.map((project) => {
                const color = primaryColor(project);
                return (
                  <motion.div
                    key={project.id}
                    layout
                    initial={{ opacity: 0, scale: 0.93, y: 16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: -8 }}
                    transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <HoloCard
                      className="project-card w-full text-left flex flex-col p-6 md:p-7 cursor-pointer"
                      onClick={() => setActive(project)}
                    >
                      <div className="flex items-start justify-between gap-2 mb-4">
                        <span
                          className="font-black leading-none flex-shrink-0"
                          style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', color: `${color}22`, lineHeight: 1 }}
                        >
                          {project.num}
                        </span>
                        <div className="flex flex-wrap gap-1 justify-end">
                          {project.categories.map((cat) => (
                            <span
                              key={cat}
                              className="text-[9px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded-full"
                              style={{
                                background: `${CATEGORY_COLOR[cat]}12`,
                                border: `1px solid ${CATEGORY_COLOR[cat]}35`,
                                color: CATEGORY_COLOR[cat],
                              }}
                            >
                              {cat}
                            </span>
                          ))}
                        </div>
                      </div>

                      <span
                        className="text-[11px] uppercase tracking-widest font-medium mb-1.5"
                        style={{ color: 'var(--text-muted)', opacity: 0.6 }}
                      >
                        {project.role.split(' · ')[0]}
                      </span>

                      <h3
                        className="font-bold mb-3 leading-snug"
                        style={{ fontSize: 'clamp(1rem, 1.8vw, 1.3rem)', color: 'var(--text)' }}
                      >
                        {project.name}
                      </h3>

                      <p
                        className="font-light text-sm flex-1 mb-4 leading-relaxed"
                        style={{
                          color: 'var(--text-muted)',
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {project.description}
                      </p>

                      <div
                        className="flex items-center justify-between gap-2 border-t pt-4"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <p
                          className="text-[11px] font-medium truncate"
                          style={{ color: 'var(--text-muted)', opacity: 0.45 }}
                        >
                          {project.tech.split(' · ').slice(0, 3).join(' · ')}
                          {project.tech.split(' · ').length > 3
                            ? ` +${project.tech.split(' · ').length - 3}`
                            : ''}
                        </p>
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ border: `1px solid ${color}40`, color }}
                        >
                          <ArrowUpRight size={13} />
                        </div>
                      </div>
                    </HoloCard>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>

          {filtered.length === 0 && (
            <div className="text-center py-20" style={{ color: 'var(--text-muted)' }}>
              {t('projects.empty')}
            </div>
          )}
        </div>
      </section>

      <ProjectModal project={active} onClose={() => setActive(null)} />
    </>
  );
}
