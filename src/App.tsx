import { Navbar } from './components/Navbar';
import { CursorGlow } from './components/CursorGlow';
import { AskMaz } from './components/AskMaz';
import { HeroSection } from './sections/HeroSection';
import { TechTicker } from './sections/TechTicker';
import { AboutSection } from './sections/AboutSection';
import { ExperienceSection } from './sections/ExperienceSection';
import { ServicesSection } from './sections/ServicesSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { ContactSection } from './sections/ContactSection';

export default function App() {
  return (
    <div style={{ backgroundColor: 'var(--bg)', overflowX: 'hidden' }}>
      <CursorGlow />
      <Navbar />
      <HeroSection />
      <TechTicker />
      <AboutSection />
      <ExperienceSection />
      <ServicesSection />
      <ProjectsSection />
      <ContactSection />
      <AskMaz />
    </div>
  );
}
