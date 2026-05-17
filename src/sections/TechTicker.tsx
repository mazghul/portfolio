import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
const CATEGORIES = [
  {
    label: 'Mobile',
    emoji: '📱',
    color: 'rgba(34,211,238,1)',
    items: [
      { name: 'React Native', icon: 'react' },
      { name: 'Expo / EAS', icon: 'expo' },
      { name: 'iOS / Swift', icon: 'swift' },
      { name: 'Android / Kotlin', icon: 'kotlin' },
      { name: 'Redux Toolkit', icon: 'redux' },
      { name: 'Zustand', icon: undefined },
      { name: 'Detox', icon: undefined },
      { name: 'TypeScript', icon: 'typescript' },
    ],
  },
  {
    label: 'Backend',
    emoji: '⚙️',
    color: 'rgba(99,102,241,1)',
    items: [
      { name: 'Node.js', icon: 'nodedotjs' },
      { name: 'GraphQL', icon: 'graphql' },
      { name: 'REST APIs', icon: undefined },
      { name: 'PostgreSQL', icon: 'postgresql' },
      { name: 'MongoDB', icon: 'mongodb' },
      { name: 'DynamoDB', icon: 'amazondynamodb' },
      { name: 'TypeScript', icon: 'typescript' },
      { name: 'Next.js', icon: 'nextdotjs' },
    ],
  },
  {
    label: 'Cloud',
    emoji: '☁️',
    color: 'rgba(251,146,60,1)',
    items: [
      { name: 'AWS Lambda', icon: 'awslambda' },
      { name: 'AWS Cognito', icon: 'amazonaws' },
      { name: 'CloudWatch', icon: undefined },
      { name: 'Firebase', icon: 'firebase' },
      { name: 'Cloudflare', icon: 'cloudflare' },
      { name: 'CI/CD', icon: 'githubactions' },
      { name: 'Docker', icon: 'docker' },
    ],
  },
  {
    label: 'Tools',
    emoji: '🛠',
    color: 'rgba(74,222,128,1)',
    items: [
      { name: 'GitHub', icon: 'github' },
      { name: 'Jira', icon: 'jira' },
      { name: 'Figma', icon: 'figma' },
      { name: 'Jest', icon: 'jest' },
      { name: 'Agile / Scrum', icon: undefined },
      { name: 'Slack', icon: 'slack' },
      { name: 'Notion', icon: 'notion' },
    ],
  },
];

function TickerBadge({
  name,
  icon,
  hex,
}: {
  name: string;
  icon?: string;
  hex: string;
}) {
  return (
    <span
      className="tech-badge inline-flex flex-shrink-0 items-center gap-2 mx-2 px-4 py-2 rounded-full font-medium text-sm"
      style={{
        background: `${hex}12`,
        border: `1px solid ${hex}40`,
        color: `${hex}`,
        whiteSpace: 'nowrap',
      }}
    >
      {icon && (
        <img
          src={`https://cdn.simpleicons.org/${icon}/FFFFFF`}
          alt={name}
          width={14}
          height={14}
          loading="lazy"
          style={{ flexShrink: 0, opacity: 0.8 }}
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
      )}
      {name}
    </span>
  );
}

function TickerRow({
  items,
  hex,
  reverse = false,
  duration = 38,
}: {
  items: { name: string; icon?: string }[];
  hex: string;
  reverse?: boolean;
  duration?: number;
}) {
  const doubled = [...items, ...items, ...items];
  return (
    <div className="overflow-hidden ticker-fade">
      <div
        className="ticker-track"
        style={{
          animationDirection: reverse ? 'reverse' : 'normal',
          animationDuration: `${duration}s`,
        }}
      >
        {doubled.map((item, i) => (
          <TickerBadge key={i} name={item.name} icon={item.icon} hex={hex} />
        ))}
      </div>
    </div>
  );
}

export function TechTicker() {
  const [active, setActive] = useState(0);
  const cat = CATEGORIES[active];
  // Convert rgba color to hex for simpleicons URL
  const hexMap: Record<string, string> = {
    'rgba(34,211,238,1)': '22D3EE',
    'rgba(99,102,241,1)': '6366F1',
    'rgba(251,146,60,1)': 'FB923C',
    'rgba(74,222,128,1)': '4ADE80',
  };
  const hex = hexMap[cat.color] ?? '22D3EE';

  const half = Math.ceil(cat.items.length / 2);
  const row1 = cat.items.slice(0, half);
  const row2 = cat.items.slice(half);

  return (
    <section
      className="relative py-8 overflow-hidden"
      style={{
        background: 'var(--bg)',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      {/* Tab pills */}
      <div className="flex justify-center flex-wrap gap-2 mb-6 px-4">
        {CATEGORIES.map((c, i) => {
          const isActive = i === active;
          const cHex = hexMap[c.color] ?? '22D3EE';
          return (
            <button
              key={c.label}
              type="button"
              onClick={() => setActive(i)}
              className="flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200"
              style={{
                background: isActive ? `#${cHex}18` : 'rgba(255,255,255,0.03)',
                border: `1px solid ${isActive ? `#${cHex}55` : 'rgba(255,255,255,0.07)'}`,
                color: isActive ? `#${cHex}` : 'var(--text-muted)',
              }}
            >
              <span>{c.emoji}</span>
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrolling ticker rows — animate on tab switch */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.22 }}
          className="flex flex-col gap-3"
        >
          <TickerRow items={row1} hex={hex} duration={30} />
          {row2.length > 0 && (
            <TickerRow items={row2} hex={hex} reverse duration={34} />
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
