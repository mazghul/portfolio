import { Suspense, lazy } from 'react';
import { Navbar } from './components/Navbar';
import { CursorGlow } from './components/CursorGlow';
import { IntroScreen } from './components/IntroScreen';
import { HeroSection } from './sections/HeroSection';
import { TechTicker } from './sections/TechTicker';
import { CookieNotice } from './components/CookieNotice';

const AboutSection = lazy(() =>
  import('./sections/AboutSection').then((m) => ({ default: m.AboutSection }))
);
const ExperienceSection = lazy(() =>
  import('./sections/ExperienceSection').then((m) => ({ default: m.ExperienceSection }))
);
const ServicesSection = lazy(() =>
  import('./sections/ServicesSection').then((m) => ({ default: m.ServicesSection }))
);
const ProjectsSection = lazy(() =>
  import('./sections/ProjectsSection').then((m) => ({ default: m.ProjectsSection }))
);
const TestimonialsTicker = lazy(() =>
  import('./sections/TestimonialsTicker').then((m) => ({ default: m.TestimonialsTicker }))
);
const ContactSection = lazy(() =>
  import('./sections/ContactSection').then((m) => ({ default: m.ContactSection }))
);
const AskMaz = lazy(() =>
  import('./components/AskMaz').then((m) => ({ default: m.AskMaz }))
);

export default function App() {
  return (
    <div style={{ backgroundColor: 'var(--bg)', overflowX: 'hidden' }}>
      <IntroScreen />
      <CursorGlow />
      <Navbar />
      <HeroSection />
      <TechTicker />
      <Suspense fallback={null}>
        <AboutSection />
        <ExperienceSection />
        <ServicesSection />
        <ProjectsSection />
        <TestimonialsTicker />
        <ContactSection />
        <AskMaz />
      </Suspense>
      <CookieNotice />
    </div>
  );
}
