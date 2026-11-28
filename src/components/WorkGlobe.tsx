import { useEffect, useRef, useState, useCallback } from 'react';
import createGlobe from 'cobe';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useTheme, useMode, THEMES } from '../lib/themes';

function hexToRgb01(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return [r, g, b];
}

export interface CityMarker {
  location: [number, number];
  size: number;
  city: string;
  country: string;
  flag: string;
  company: string;
  role: string;
  period: string;
  detail: string;
}

const MARKERS: CityMarker[] = [
  // ── UAE ──────────────────────────────────────────────────────────────────
  {
    location: [24.4539, 54.3773],
    size: 0.1,
    city: 'Abu Dhabi',
    country: 'UAE',
    flag: '🇦🇪',
    company: 'Home base · ADS Securities',
    role: 'Lead Mobile Engineer · contract through Turing',
    period: 'Feb 2023 – Jun 2024',
    detail: 'My home base. For ADS Securities I built the new Cash Equities product inside the live ADSS trading app, delivering the MVP in under three months with test coverage at 95%.',
  },
  {
    location: [25.2048, 55.2708],
    size: 0.09,
    city: 'Dubai',
    country: 'UAE',
    flag: '🇦🇪',
    company: 'Fuze Holdings',
    role: 'Senior Software Engineer → Tech Lead → Head of Engineering',
    period: 'Jun 2024 – Present',
    detail: 'Proposed and led the build of one white-label React Native platform that replaced four copied codebases. Eight apps are live on it. I lead a team of 10 and report to the CEO.',
  },
  // ── India ─────────────────────────────────────────────────────────────────
  {
    location: [13.0827, 80.2707],
    size: 0.09,
    city: 'Chennai',
    country: 'India',
    flag: '🇮🇳',
    company: 'Vuedata Technologies',
    role: 'Software Engineer → Senior Software Engineer',
    period: '2016 – 2021',
    detail: 'Sole Android developer for the Tentkotta streaming service, lead developer on the Ingredients Online B2B marketplace, led a team of six on a returns app for Relief Factor, and added live video classes to NEOU Fitness.',
  },
  {
    location: [12.9716, 77.5946],
    size: 0.08,
    city: 'Bangalore',
    country: 'India',
    flag: '🇮🇳',
    company: 'Scania Commercial Vehicles',
    role: 'Intern — Fleet Management System',
    period: 'Internship',
    detail: 'Worked on a fleet management system for Scania trucks during my engineering internship.',
  },
  // ── United States ─────────────────────────────────────────────────────────
  {
    location: [37.7749, -122.4194],
    size: 0.09,
    city: 'San Francisco',
    country: 'USA',
    flag: '🇺🇸',
    company: 'Alertive Healthcare → Carbon Health',
    role: 'Software Engineer II (remote)',
    period: '2021 – 2023',
    detail: 'Remote patient monitoring platform. Built the Android app that reads Bluetooth medical devices, much of the serverless AWS backend, and rebuilt billing around each patient\'s own 30-day cycle after the 2021 Medicare rule change.',
  },
  {
    location: [47.6062, -122.3321],
    size: 0.08,
    city: 'Seattle',
    country: 'USA',
    flag: '🇺🇸',
    company: 'TheraCentric · via Ventrk',
    role: 'Freelance Mobile Engineer (remote)',
    period: 'Freelance',
    detail: 'Built the Kotlin workout engine behind the physical therapy app\'s guided exercise sessions, published it as a private Android package and connected it to React Native.',
  },
  {
    location: [33.4484, -112.074],
    size: 0.08,
    city: 'Arizona',
    country: 'USA',
    flag: '🇺🇸',
    company: 'HealAZ',
    role: 'Freelance · Sole Developer (remote)',
    period: 'Freelance',
    detail: 'Took the healthcare app from design files to its first TestFlight release in two months, with medication tracking, Apple Health and Health Connect, and an AWS backend set up in Terraform.',
  },
  // ── Europe ────────────────────────────────────────────────────────────────
  {
    location: [43.2965, 5.3811],
    size: 0.08,
    city: 'Marseille',
    country: 'France',
    flag: '🇫🇷',
    company: 'Corsica Ferries',
    role: 'Lead Mobile Engineer · contract through Proxify',
    period: 'Feb – Jun 2024',
    detail: 'Rewrote the app in TypeScript and wrote native Kotlin and Swift modules for the SALTO Bluetooth SDK, so passengers can unlock their cabin doors from the app. Native work on startup and screen loading cut app load times by 60%.',
  },
  {
    location: [52.52, 13.405],
    size: 0.08,
    city: 'Berlin',
    country: 'Germany',
    flag: '🇩🇪',
    company: 'Grover',
    role: 'Freelance Mobile Engineer (remote)',
    period: 'Freelance',
    detail: "Replaced the web checkout on Grover, Europe's largest tech rental platform, with native Apple Pay and Google Pay.",
  },
  {
    location: [51.5074, -0.1278],
    size: 0.08,
    city: 'London',
    country: 'UK',
    flag: '🇬🇧',
    company: 'BlackBook',
    role: 'Freelance Mobile Engineer',
    period: 'Freelance',
    detail: 'Took over a broken codebase in the middle of a migration, delivered the first working Android build, and added social login, Algolia search and over-the-air updates, with the app live within three months.',
  },
];

// COBE matrix A(phi, theta) analysis (column-major GLSL):
// phi  → X-axis rotation → controls centre LATITUDE  (phi_target = lat_rad)
// theta → Y-axis rotation → controls centre LONGITUDE  (theta_target = -π/2 - lng_rad)
//
// Click detection uses A^T = A^{-1}:
//   vx = cos(θ)·nx + sin(θ)·sin(φ)·ny − sin(θ)·cos(φ)·nz
//   vy = cos(φ)·ny + sin(φ)·nz
//   vz = sin(θ)·nx − cos(θ)·sin(φ)·ny + cos(θ)·cos(φ)·nz
//   lat = asin(vy), lng = atan2(−vz, vx)

interface WorkGlobeProps {
  activeIndex: number | null;
  onMarkerClick: (index: number) => void;
  accentRgb: [number, number, number];
  isDark: boolean;
}

function buildMarkers(active: number | null) {
  return MARKERS.map((m, i) => ({
    location: m.location,
    size: i === active ? m.size * 1.5 : m.size * 0.9,
    color: i === active
      ? ([1.0, 0.88, 0.2] as [number, number, number])
      : undefined,
  }));
}

// theta is a small fixed tilt (COBE conventional — never changes during spin).
// phi is the horizontal rotation — drives drag, auto-rotation and navigation.
// Navigation: phi = π − lng_rad  (brings the target longitude to the visible face)
// Click detection uses the exact A^T inverse with live phi + constant THETA.
const THETA = 0.3;        // fixed tilt — keeps globe slightly tilted north
const INIT_PHI = 1.8;     // starts showing Middle East / UAE visible on front face

export function WorkGlobe({ activeIndex, onMarkerClick, accentRgb, isDark }: WorkGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phiRef        = useRef(INIT_PHI);
  const targetPhiRef  = useRef<number | null>(null);
  const rafRef        = useRef<number>(0);
  const globeRef      = useRef<ReturnType<typeof createGlobe> | null>(null);
  const markersRef    = useRef(buildMarkers(null));

  // Drag state
  const dragRef       = useRef<{ startX: number; startPhi: number } | null>(null);
  const isDraggingRef = useRef(false);
  const pauseUntilRef = useRef(0);
  const [grabbing, setGrabbing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let width = canvas.offsetWidth || 300;

    globeRef.current = createGlobe(canvas, {
      devicePixelRatio: Math.min(window.devicePixelRatio, 2),
      width:  width * 2,
      height: width * 2,
      phi:   phiRef.current,
      theta: THETA,
      dark: isDark ? 1 : 0,
      diffuse: isDark ? 2.4 : 1.2,
      mapSamples: 20000,
      mapBrightness: isDark ? 10 : 6,
      baseColor:   isDark ? [0.08, 0.13, 0.18] as [number,number,number] : [0.78, 0.84, 0.90] as [number,number,number],
      markerColor: accentRgb,
      glowColor:   accentRgb,
      markers: markersRef.current,
    });

    const animate = () => {
      if (!globeRef.current) return;

      if (!isDraggingRef.current) {
        if (targetPhiRef.current !== null) {
          const diff = targetPhiRef.current - phiRef.current;
          phiRef.current += diff * 0.07;
          if (Math.abs(diff) < 0.001) targetPhiRef.current = null;
        } else if (Date.now() >= pauseUntilRef.current) {
          phiRef.current += 0.003;
        }
      }

      try {
        globeRef.current.update({
          phi:    phiRef.current,
          theta:  THETA,
          width:  width * 2,
          height: width * 2,
          markers: markersRef.current,
        });
      } catch {
        // WebGL context may be lost on tab switch / device sleep — skip frame
      }
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    canvas.style.opacity = '1';

    const onResize = () => { if (canvas) width = canvas.offsetWidth || width; };
    window.addEventListener('resize', onResize);

    // Pause animation when tab is hidden to save GPU
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafRef.current);
      } else {
        rafRef.current = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Pause animation when globe is scrolled out of view
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          rafRef.current = requestAnimationFrame(animate);
        } else {
          cancelAnimationFrame(rafRef.current);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(canvas);

    return () => {
      const g = globeRef.current;
      globeRef.current = null;
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      observer.disconnect();
      g?.destroy();
    };
  }, []);

  // Navigate + highlight when selection changes
  useEffect(() => {
    markersRef.current = buildMarkers(activeIndex);
    if (activeIndex === null) {
      targetPhiRef.current = null;
      return;
    }
    const [, lng] = MARKERS[activeIndex].location;
    // phi = π − lng_rad  →  brings that longitude to the visible front face
    const raw = Math.PI - (lng * Math.PI) / 180;
    const cur = phiRef.current;
    const PI2 = 2 * Math.PI;
    let delta = ((raw - cur) % PI2 + PI2) % PI2;
    if (delta > Math.PI) delta -= PI2;
    targetPhiRef.current  = cur + delta;
    pauseUntilRef.current = 0;
  }, [activeIndex]);

  // ── Drag handlers ──────────────────────────────────────────────────────────
  const onPointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startPhi: phiRef.current };
    isDraggingRef.current = false;
    targetPhiRef.current  = null;
    setGrabbing(true);
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 3) isDraggingRef.current = true;
    if (!isDraggingRef.current) return;
    const w = canvasRef.current?.offsetWidth || 300;
    // phi += dx  →  drag right spins globe so western content moves right (spinning feel)
    phiRef.current = dragRef.current.startPhi + (dx / w) * Math.PI * 1.8;
  }, []);

  const onPointerUp = useCallback(() => {
    const wasDragging = isDraggingRef.current;
    dragRef.current        = null;
    isDraggingRef.current  = false;
    setGrabbing(false);
    if (wasDragging) pauseUntilRef.current = Date.now() + 1500;
  }, []);

  // ── Click → detect nearest city via exact A^T inverse ─────────────────────
  const onCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    const nx = ((e.clientX - rect.left) / rect.width)  * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    const r2 = nx * nx + ny * ny;
    if (r2 > 1) return;

    const nz  = Math.sqrt(1 - r2);
    const phi = phiRef.current;
    const cp = Math.cos(phi), sp = Math.sin(phi);
    const ct = Math.cos(THETA), st = Math.sin(THETA);

    // Globe-space coordinates via A^T (= A^{-1}) applied to screen ray [nx, ny, nz]
    const vx =  ct * nx + st * sp * ny - st * cp * nz;
    const vy =             cp * ny      + sp      * nz;
    const vz =  st * nx - ct * sp * ny + ct * cp * nz;

    // P = [cos(lat)cos(lng), sin(lat), -cos(lat)sin(lng)]
    const lat = Math.asin(Math.max(-1, Math.min(1, vy))) * (180 / Math.PI);
    const lng = Math.atan2(-vz, vx) * (180 / Math.PI);

    let bestIdx = -1;
    let bestDist = 45; // degrees — generous tap radius
    MARKERS.forEach((m, i) => {
      const d = Math.hypot(m.location[0] - lat, m.location[1] - lng);
      if (d < bestDist) { bestDist = d; bestIdx = i; }
    });
    if (bestIdx >= 0) onMarkerClick(bestIdx);
  }, [onMarkerClick]);

  return (
    <div className="relative w-full aspect-square">
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onClick={onCanvasClick}
        className="w-full h-full"
        role="img"
        aria-label="Interactive globe showing work locations — click a marker to see details"
        style={{
          opacity: 0,
          transition: 'opacity 1s ease',
          borderRadius: '50%',
          cursor: grabbing ? 'grabbing' : 'grab',
          touchAction: 'none', // prevent browser scroll on touch
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          boxShadow: '0 0 60px var(--accent-glow), inset 0 0 40px var(--accent-glow)',
        }}
      />
    </div>
  );
}

export function GlobeSection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const { theme } = useTheme();
  const { mode } = useMode();

  const accentRgb = hexToRgb01(THEMES.find(t => t.id === theme)?.color ?? '#22D3EE');
  const isDark = mode === 'dark';

  const handleSelect = useCallback((i: number) => {
    setActiveIndex((prev) => (prev === i ? null : i));
  }, []);

  const activeMarker = activeIndex !== null ? MARKERS[activeIndex] : null;

  return (
    <div>
      <h3
        className="font-black uppercase tracking-tight mb-1"
        style={{ fontSize: 'clamp(1.2rem, 2.2vw, 1.8rem)', color: 'var(--text)' }}
      >
        Global Reach
      </h3>
      <p className="text-xs uppercase tracking-widest font-medium mb-5" style={{ color: 'var(--text-muted)' }}>
        Tap a location · see the work
      </p>

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">

        {/* ── Left: Location list grouped by country ── */}
        <div className="flex-1 w-full flex flex-col gap-4">
          {(() => {
            // Group markers by country preserving order
            const groups: { country: string; flag: string; indices: number[] }[] = [];
            MARKERS.forEach((m, i) => {
              const g = groups.find(g => g.country === m.country);
              if (g) g.indices.push(i);
              else groups.push({ country: m.country, flag: m.flag, indices: [i] });
            });
            return groups.map(({ country, flag, indices }) => (
              <div key={country}>
                {/* Country header */}
                <div className="flex items-center gap-2 mb-1.5 px-1">
                  <span className="text-sm">{flag}</span>
                  <span
                    className="text-[10px] uppercase tracking-widest font-bold"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {country}
                  </span>
                  <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
                </div>
                {/* Cities in this country */}
                <div className="flex flex-col gap-1.5 pl-2">
                  {indices.map(i => {
                    const m = MARKERS[i];
                    const isSelected = activeIndex === i;
                    return (
                      <motion.button
                        key={i}
                        type="button"
                        onClick={() => handleSelect(i)}
                        className="w-full text-left rounded-xl px-3 py-2 cursor-pointer"
                        style={{
                          background: isSelected ? 'var(--accent-glow)' : 'var(--surface)',
                          border: `1px solid ${isSelected ? 'var(--border-bright)' : 'var(--border)'}`,
                          transition: 'all 0.18s ease',
                        }}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.97 }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p
                              className="font-semibold text-sm leading-tight truncate"
                              style={{ color: isSelected ? 'var(--accent)' : 'var(--text)' }}
                            >
                              {m.city}
                            </p>
                            <p className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                              {m.company}
                            </p>
                          </div>
                          <span
                            className="text-[9px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                            style={{
                              background: isSelected ? 'var(--accent-glow-strong)' : 'var(--accent-glow)',
                              border: `1px solid ${isSelected ? 'var(--border-bright)' : 'var(--border)'}`,
                              color: 'var(--accent)',
                            }}
                          >
                            {m.period}
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            ));
          })()}
        </div>

        {/* ── Right: Globe + city label + detail card (sticky — no gap) ── */}
        <div className="w-full lg:w-[300px] xl:w-[340px] flex-shrink-0 lg:sticky lg:top-6">

          {/* City label */}
          <div className="h-9 flex items-center justify-center mb-1">
            <AnimatePresence mode="wait">
              {activeMarker && (
                <motion.div
                  key={activeIndex}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold"
                  style={{
                    background: 'var(--accent-glow)',
                    border: '1px solid var(--border-bright)',
                    color: 'var(--accent)',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  <span>{activeMarker.flag}</span>
                  <span>{activeMarker.city}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Globe canvas — key forces remount on theme/mode change so WebGL colours update */}
          <WorkGlobe
            key={`${theme}-${mode}`}
            activeIndex={activeIndex}
            onMarkerClick={handleSelect}
            accentRgb={accentRgb}
            isDark={isDark}
          />

          {/* Hint */}
          <p className="text-center text-[10px] mt-2 tracking-wider uppercase opacity-40"
             style={{ color: 'var(--text-muted)' }}>
            Drag to rotate · tap to select
          </p>

          {/* Detail card */}
          <AnimatePresence mode="wait">
            {activeMarker && (
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.22 }}
                className="mt-3 rounded-2xl p-4"
                style={{
                  background: 'var(--accent-glow)',
                  border: '1px solid var(--border)',
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">{activeMarker.flag}</span>
                  <div>
                    <p className="font-bold text-sm" style={{ color: 'var(--text)' }}>{activeMarker.city}</p>
                    <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: 'var(--accent)' }}>
                      {activeMarker.period}
                    </p>
                  </div>
                </div>
                <p className="text-[11px] font-semibold mb-1" style={{ color: 'var(--accent)' }}>{activeMarker.company}</p>
                <p className="text-[11px] font-medium mb-2" style={{ color: 'var(--text-muted)' }}>{activeMarker.role}</p>
                <p className="text-[11px] font-light leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {activeMarker.detail}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  className="mt-3 inline-flex items-center gap-1 text-[10px] font-medium opacity-60 hover:opacity-100 transition-opacity"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <X size={10} /> Clear
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
