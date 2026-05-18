/**
 * MazLogo — animated SVG mark for Mazhar "Maz"
 *
 * Design language:
 *   • M + Z letterforms drawn as clean geometric strokes
 *   • PCB-style circuit dots at every structural vertex
 *   • 85% partial arc border (gap at lower-left — like a dial / component marking)
 *   • Tiny dashed connector bridge between M and Z
 *   • On mount: strokes draw themselves in sequence via pathLength
 *   • On hover: accent glow intensifies; dots pulse outward
 */
import { motion } from 'framer-motion';

// Structural vertices — PCB solder-joint markers
const DOTS: [number, number, number][] = [
  // [cx, cy, animDelay]
  [8,  12, 0.50],   // M — top-left peak
  [22, 26, 0.56],   // M — valley
  [36, 12, 0.62],   // M — top-right peak
  [8,  52, 0.68],   // M — bottom-left foot
  [36, 52, 0.74],   // M — bottom-right foot
  [44, 12, 0.80],   // Z — top-left
  [72, 12, 0.86],   // Z — top-right
  [44, 52, 0.92],   // Z — bottom-left
  [72, 52, 0.98],   // Z — bottom-right
];

interface Props {
  /** height in px — width auto-scales from 80:64 aspect ratio */
  size?: number;
  /** show "MAZ" wordmark to the right of the mark */
  withWordmark?: boolean;
  className?: string;
}

export function MazLogo({ size = 36, withWordmark = false, className }: Props) {
  const w = (size * 80) / 64;

  return (
    <motion.div
      className={`flex items-center gap-2.5 select-none ${className ?? ''}`}
      whileHover="hover"
      initial="rest"
    >
      <motion.svg
        viewBox="0 0 80 64"
        width={w}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="MAZ logo mark"
        style={{ overflow: 'visible' }}
      >
        {/* ── Partial arc border (85% of circle, gap at lower-left) ─────────── */}
        {/* Arc: center (40,32) r=30, from top (40,2) clockwise 306° to (16,14) */}
        <motion.path
          d="M 40,2 A 30,30 0 1 1 16,14"
          stroke="var(--accent)"
          strokeWidth="0.75"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.28 }}
          transition={{ duration: 1.6, delay: 0.15, ease: 'easeOut' }}
          variants={{
            rest:  { opacity: 0.28 },
            hover: { opacity: 0.65, transition: { duration: 0.3 } },
          }}
        />

        {/* Arc end-cap dot (at the gap, lower-left) */}
        <motion.circle
          cx="16" cy="14" r="1.4"
          fill="var(--accent)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          transition={{ delay: 1.6 }}
          variants={{
            rest:  { opacity: 0.4 },
            hover: { opacity: 1 },
          }}
        />
        <motion.circle
          cx="40" cy="2" r="1.4"
          fill="var(--accent)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          transition={{ delay: 1.6 }}
          variants={{
            rest:  { opacity: 0.4 },
            hover: { opacity: 1 },
          }}
        />

        {/* ── M letterform ─────────────────────────────────────────────────── */}
        <motion.path
          d="M 8,52 L 8,12 L 22,26 L 36,12 L 36,52"
          stroke="var(--accent)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.7, delay: 0.0, ease: [0.22, 1, 0.36, 1] }}
          variants={{
            rest:  { filter: 'drop-shadow(0 0 0px rgba(0,0,0,0))' },
            hover: { filter: 'drop-shadow(0 0 7px var(--accent))', transition: { duration: 0.3 } },
          }}
        />

        {/* ── Connector bridge ─────────────────────────────────────────────── */}
        <motion.path
          d="M 36,32 L 44,32"
          stroke="var(--accent)"
          strokeWidth="0.9"
          strokeLinecap="round"
          strokeDasharray="1.5 2"
          fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.5 }}
          transition={{ duration: 0.25, delay: 0.72 }}
          variants={{
            rest:  { opacity: 0.5 },
            hover: { opacity: 1, transition: { duration: 0.2 } },
          }}
        />

        {/* ── Z letterform ─────────────────────────────────────────────────── */}
        <motion.path
          d="M 44,12 L 72,12 L 44,52 L 72,52"
          stroke="var(--accent)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 0.46, ease: [0.22, 1, 0.36, 1] }}
          variants={{
            rest:  { filter: 'drop-shadow(0 0 0px rgba(0,0,0,0))' },
            hover: { filter: 'drop-shadow(0 0 7px var(--accent))', transition: { duration: 0.3 } },
          }}
        />

        {/* ── Circuit dots ─────────────────────────────────────────────────── */}
        {DOTS.map(([cx, cy, delay]) => (
          <motion.circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="2.2"
            fill="var(--accent)"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay, duration: 0.3, ease: 'backOut' }}
            variants={{
              rest:  { scale: 1,   opacity: 1,   transition: { duration: 0.3 } },
              hover: { scale: 1.5, opacity: 1,   transition: { duration: 0.25, ease: 'backOut' } },
            }}
          />
        ))}
      </motion.svg>

      {/* ── Wordmark ─────────────────────────────────────────────────────── */}
      {withWordmark && (
        <motion.span
          className="font-black tracking-[0.18em] uppercase"
          style={{
            fontSize: size * 0.67,
            color: 'var(--accent)',
            fontFamily: 'Kanit, sans-serif',
            lineHeight: 1,
          }}
          variants={{
            rest:  { opacity: 1 },
            hover: { opacity: 1 },
          }}
        >
          MAZ
        </motion.span>
      )}
    </motion.div>
  );
}
