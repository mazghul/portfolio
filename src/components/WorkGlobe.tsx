import { useEffect, useRef, useState, useCallback } from 'react';
import createGlobe from 'cobe';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export interface CityMarker {
  location: [number, number];
  size: number;
  city: string;
  flag: string;
  company: string;
  role: string;
  period: string;
  detail: string;
}

const MARKERS: CityMarker[] = [
  {
    location: [24.4539, 54.3773],
    size: 0.1,
    city: 'Abu Dhabi, UAE',
    flag: '🇦🇪',
    company: 'Home Base',
    role: 'Technical Lead',
    period: 'Current',
    detail: 'Based here since 2024. Leading mobile engineering at Fuze Holdings and consulting with regional clients across the UAE.',
  },
  {
    location: [25.2048, 55.2708],
    size: 0.09,
    city: 'Dubai, UAE',
    flag: '🇦🇪',
    company: 'Fuze Holdings · ADS Securities',
    role: 'Tech Lead · Freelance Mobile Engineer',
    period: '2023 – Present',
    detail: 'Led a 10+ engineer mobile team at Fuze Holdings building white-label super apps. Also delivered a Cash Equities MVP from scratch for ADS Securities in under 3 months.',
  },
  {
    location: [13.0827, 80.2707],
    size: 0.09,
    city: 'Chennai, India',
    flag: '🇮🇳',
    company: 'Vuedata Technologies',
    role: 'Senior Software Engineer',
    period: '2016 – 2021',
    detail: '5 years building Neou Fitness (React Native + Agora), Tentkotta OTT (Android/ExoPlayer), and several social & e-commerce apps from scratch.',
  },
  {
    location: [37.7749, -122.4194],
    size: 0.09,
    city: 'San Francisco, USA',
    flag: '🇺🇸',
    company: 'Carbon Health',
    role: 'Lead Software Engineer (Remote)',
    period: 'May 2021 – Feb 2023',
    detail: 'Enhanced Carbon Health RPM patient & provider apps. Integrated IoT devices, implemented CCM billing codes that increased revenue by 20%, and built APIs on AWS Lambda + DynamoDB.',
  },
  {
    location: [47.6062, -122.3321],
    size: 0.08,
    city: 'Seattle, USA',
    flag: '🇺🇸',
    company: 'Magnolia Point',
    role: 'Freelance Mobile Engineer (Remote)',
    period: '2022',
    detail: 'Built a mobile platform for Magnolia Point — a real estate & community app — using React Native and Node.js backend services.',
  },
  {
    location: [33.4484, -112.074],
    size: 0.08,
    city: 'Phoenix, Arizona, USA',
    flag: '🇺🇸',
    company: 'Healthcare Platform',
    role: 'Mobile Developer (Remote)',
    period: '2022',
    detail: 'Developed a healthcare mobile application for an Arizona-based health platform, integrating patient management features and HIPAA-compliant data flows.',
  },
  {
    location: [43.2965, 5.3811],
    size: 0.08,
    city: 'Marseille, France',
    flag: '🇫🇷',
    company: 'Corsica Ferries',
    role: 'Freelance Mobile Engineer (Remote via Proxify)',
    period: 'Feb 2024 – Jun 2024',
    detail: 'Unblocked the team by migrating the entire app from JS to TypeScript and building a native Kotlin/Swift bridge for the SALTO Bluetooth SDK — enabling keyless cabin access on ships. 60% performance improvement.',
  },
  {
    location: [52.52, 13.405],
    size: 0.08,
    city: 'Berlin, Germany',
    flag: '🇩🇪',
    company: 'Grover',
    role: 'Mobile Developer (Remote)',
    period: '2023',
    detail: 'Contributed to Grover — Europe\'s leading tech rental platform — building e-commerce mobile features in React Native covering product browsing, subscription management, and checkout flows.',
  },
];

interface WorkGlobeProps {
  activeIndex: number | null;
}

export function WorkGlobe({ activeIndex }: WorkGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phiRef = useRef(0.8);
  const targetPhiRef = useRef<number | null>(null);
  const rafRef = useRef<number>(0);
  const globeRef = useRef<ReturnType<typeof createGlobe> | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let width = canvas.offsetWidth;

    const globe = createGlobe(canvas, {
      devicePixelRatio: 2,
      width: width * 2,
      height: width * 2,
      phi: phiRef.current,
      theta: 0.2,
      dark: 1,
      diffuse: 2.4,
      mapSamples: 20000,
      mapBrightness: 10,
      baseColor: [0.08, 0.13, 0.18],
      markerColor: [0.13, 0.85, 0.95],
      glowColor: [0.13, 0.85, 0.95],
      markers: MARKERS.map((m) => ({ location: m.location, size: m.size })),
    });

    globeRef.current = globe;

    const animate = () => {
      if (targetPhiRef.current !== null) {
        const diff = targetPhiRef.current - phiRef.current;
        phiRef.current += diff * 0.04;
        if (Math.abs(diff) < 0.001) targetPhiRef.current = null;
      } else {
        phiRef.current += 0.004;
      }
      globe.update({ phi: phiRef.current, width: width * 2, height: width * 2 });
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    canvas.style.opacity = '1';

    const onResize = () => {
      if (canvas) width = canvas.offsetWidth;
    };
    window.addEventListener('resize', onResize);
    return () => {
      globe.destroy();
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const marker = MARKERS[activeIndex];
    // Convert longitude to globe phi angle
    const [, lng] = marker.location;
    const targetPhi = -lng * (Math.PI / 180) + Math.PI;
    targetPhiRef.current = targetPhi;
  }, [activeIndex]);

  return (
    <div className="relative w-full aspect-square">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ opacity: 0, transition: 'opacity 1s ease', borderRadius: '50%' }}
      />
      {/* Glow ring */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          boxShadow: '0 0 60px rgba(34,211,238,0.08), inset 0 0 40px rgba(34,211,238,0.04)',
        }}
      />
    </div>
  );
}

export function GlobeSection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);

  const handleSelect = useCallback((i: number) => {
    setActiveIndex(i);
    setExpanded((prev) => (prev === i ? null : i));
  }, []);

  return (
    <div>
      <h3
        className="font-black uppercase tracking-tight mb-2"
        style={{ fontSize: 'clamp(1.2rem, 2.2vw, 1.8rem)', color: 'var(--text)' }}
      >
        Global Reach
      </h3>
      <p className="text-xs uppercase tracking-widest font-medium mb-6" style={{ color: 'var(--text-muted)' }}>
        Click a location to explore
      </p>

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-10 items-start">
        {/* Legend */}
        <div className="flex-1 flex flex-col gap-2 w-full">
          {MARKERS.map((m, i) => {
            const isSelected = expanded === i;
            return (
              <motion.button
                key={i}
                onClick={() => handleSelect(i)}
                className="w-full text-left rounded-2xl px-4 py-3 cursor-pointer"
                style={{
                  background: isSelected ? 'rgba(34,211,238,0.08)' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${isSelected ? 'rgba(34,211,238,0.4)' : 'rgba(34,211,238,0.08)'}`,
                  transition: 'all 0.2s ease',
                }}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-base flex-shrink-0">{m.flag}</span>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate" style={{ color: isSelected ? 'var(--accent)' : 'var(--text)' }}>
                        {m.city}
                      </p>
                      <p className="text-[11px] font-medium truncate" style={{ color: 'var(--text-muted)' }}>
                        {m.company}
                      </p>
                    </div>
                  </div>
                  <span
                    className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                    style={{
                      background: 'rgba(34,211,238,0.07)',
                      border: '1px solid rgba(34,211,238,0.18)',
                      color: 'var(--accent)',
                    }}
                  >
                    {m.period}
                  </span>
                </div>

                <AnimatePresence>
                  {isSelected && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div className="mt-2.5 pt-2.5" style={{ borderTop: '1px solid rgba(34,211,238,0.12)' }}>
                        <p className="text-[11px] uppercase tracking-widest font-semibold mb-1" style={{ color: 'var(--accent)' }}>
                          {m.role}
                        </p>
                        <p className="text-xs font-light leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                          {m.detail}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>

        {/* Globe */}
        <div className="w-full lg:w-[300px] xl:w-[360px] flex-shrink-0">
          <WorkGlobe activeIndex={activeIndex} />
          {expanded !== null && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 text-center"
            >
              <button
                onClick={() => { setExpanded(null); setActiveIndex(null); }}
                className="inline-flex items-center gap-1.5 text-xs font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                <X size={11} />
                Clear selection
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
