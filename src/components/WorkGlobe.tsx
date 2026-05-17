import { useEffect, useRef, useState, useCallback } from 'react';
import createGlobe from 'cobe';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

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
    company: 'Home Base',
    role: 'Technical Lead',
    period: 'Current',
    detail: 'Based here since 2024. Leading mobile engineering at Fuze Holdings and consulting with regional fintech and media clients across the Emirates.',
  },
  {
    location: [25.2048, 55.2708],
    size: 0.09,
    city: 'Dubai',
    country: 'UAE',
    flag: '🇦🇪',
    company: 'Fuze Holdings · ADS Securities',
    role: 'Tech Lead · Freelance Mobile',
    period: '2023 – Present',
    detail: 'Led a 10+ engineer mobile team at Fuze Holdings shipping 6 white-label super apps simultaneously. Delivered a Cash Equities trading MVP for ADS Securities in under 3 months.',
  },
  // ── India ─────────────────────────────────────────────────────────────────
  {
    location: [13.0827, 80.2707],
    size: 0.09,
    city: 'Chennai',
    country: 'India',
    flag: '🇮🇳',
    company: 'Vuedata Technologies',
    role: 'Senior Software Engineer',
    period: '2016 – 2021',
    detail: '5 years building Neou Fitness (React Native + Agora live video), Tentkotta OTT (Android / ExoPlayer), and several social & e-commerce apps from scratch.',
  },
  {
    location: [12.9716, 77.5946],
    size: 0.08,
    city: 'Bangalore',
    country: 'India',
    flag: '🇮🇳',
    company: 'Scania Commercial Vehicles',
    role: 'Intern — Fleet Management System',
    period: '2015',
    detail: 'Built a fleet telematics dashboard for Scania trucks during my engineering internship — my first taste of real-world software shipping.',
  },
  // ── United States ─────────────────────────────────────────────────────────
  {
    location: [37.7749, -122.4194],
    size: 0.09,
    city: 'San Francisco',
    country: 'USA',
    flag: '🇺🇸',
    company: 'Carbon Health',
    role: 'Lead Software Engineer (Remote)',
    period: '2021 – 2023',
    detail: 'Enhanced Carbon Health RPM apps for patients and providers. Integrated IoT medical devices, implemented CCM billing codes that boosted revenue 20%, and built serverless APIs on AWS Lambda + DynamoDB.',
  },
  {
    location: [47.6062, -122.3321],
    size: 0.08,
    city: 'Seattle',
    country: 'USA',
    flag: '🇺🇸',
    company: 'Magnolia Point',
    role: 'Freelance Mobile Engineer (Remote)',
    period: '2022',
    detail: 'Built a React Native community & real estate platform for Magnolia Point, backed by Node.js microservices.',
  },
  {
    location: [33.4484, -112.074],
    size: 0.08,
    city: 'Arizona',
    country: 'USA',
    flag: '🇺🇸',
    company: 'Healthcare Platform',
    role: 'Mobile Developer (Remote)',
    period: '2022',
    detail: 'Developed a HIPAA-compliant healthcare mobile app with patient management, appointment scheduling, and secure data flows.',
  },
  // ── Europe ────────────────────────────────────────────────────────────────
  {
    location: [43.2965, 5.3811],
    size: 0.08,
    city: 'Marseille',
    country: 'France',
    flag: '🇫🇷',
    company: 'Corsica Ferries',
    role: 'Freelance Mobile (Remote via Proxify)',
    period: 'Feb – Jun 2024',
    detail: 'Migrated entire app JS → TypeScript and built a native Kotlin/Swift bridge for the SALTO Bluetooth SDK — enabling keyless cabin access on ships. 60% performance improvement.',
  },
  {
    location: [52.52, 13.405],
    size: 0.08,
    city: 'Berlin',
    country: 'Germany',
    flag: '🇩🇪',
    company: 'Grover',
    role: 'Mobile Developer (Remote)',
    period: '2023',
    detail: "Contributed to Grover — Europe's leading tech-rental platform — building e-commerce features: product browsing, subscription management, and checkout flows in React Native.",
  },
  {
    location: [51.5074, -0.1278],
    size: 0.08,
    city: 'London',
    country: 'UK',
    flag: '🇬🇧',
    company: 'BlackBook',
    role: 'Freelance Mobile Engineer',
    period: '2021',
    detail: 'Built a private social-networking app for BlackBook — exclusive invite-only social media with end-to-end encrypted messaging and curated event feeds.',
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

export function WorkGlobe({ activeIndex, onMarkerClick }: WorkGlobeProps) {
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
      devicePixelRatio: 2,
      width:  width * 2,
      height: width * 2,
      phi:   phiRef.current,
      theta: THETA,
      dark: 1,
      diffuse: 2.4,
      mapSamples: 20000,
      mapBrightness: 10,
      baseColor:   [0.08, 0.13, 0.18],
      markerColor: [0.13, 0.85, 0.95],
      glowColor:   [0.13, 0.85, 0.95],
      markers: markersRef.current,
    });

    const animate = () => {
      if (!globeRef.current) return;

      if (!isDraggingRef.current) {
        if (targetPhiRef.current !== null) {
          // Fly-to: damp toward target
          const diff = targetPhiRef.current - phiRef.current;
          phiRef.current += diff * 0.07;
          if (Math.abs(diff) < 0.001) targetPhiRef.current = null;
        } else if (Date.now() >= pauseUntilRef.current) {
          // Idle auto-rotate (phi increase = horizontal spin)
          phiRef.current += 0.003;
        }
      }

      globeRef.current.update({
        phi:    phiRef.current,
        theta:  THETA,
        width:  width * 2,
        height: width * 2,
        markers: markersRef.current,
      });
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    canvas.style.opacity = '1';

    const onResize = () => { if (canvas) width = canvas.offsetWidth || width; };
    window.addEventListener('resize', onResize);

    return () => {
      const g = globeRef.current;
      globeRef.current = null;
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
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
        style={{
          opacity: 0,
          transition: 'opacity 1s ease',
          borderRadius: '50%',
          cursor: grabbing ? 'grabbing' : 'grab',
          touchAction: 'none', // prevent browser scroll on touch
        }}
      />
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          boxShadow: '0 0 60px rgba(34,211,238,0.12), inset 0 0 40px rgba(34,211,238,0.06)',
        }}
      />
    </div>
  );
}

export function GlobeSection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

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
                  <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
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
                          background: isSelected ? 'rgba(34,211,238,0.09)' : 'rgba(255,255,255,0.02)',
                          border: `1px solid ${isSelected ? 'rgba(34,211,238,0.45)' : 'rgba(255,255,255,0.05)'}`,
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
                              background: isSelected ? 'rgba(34,211,238,0.15)' : 'rgba(34,211,238,0.05)',
                              border: `1px solid ${isSelected ? 'rgba(34,211,238,0.4)' : 'rgba(34,211,238,0.1)'}`,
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
                    background: 'rgba(34,211,238,0.1)',
                    border: '1px solid rgba(34,211,238,0.35)',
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

          {/* Globe canvas */}
          <WorkGlobe activeIndex={activeIndex} onMarkerClick={handleSelect} />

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
                  background: 'rgba(34,211,238,0.05)',
                  border: '1px solid rgba(34,211,238,0.2)',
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
