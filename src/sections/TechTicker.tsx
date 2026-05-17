const TECHS: { name: string; icon?: string }[] = [
  { name: 'React Native', icon: 'react' },
  { name: 'TypeScript', icon: 'typescript' },
  { name: 'Node.js', icon: 'nodedotjs' },
  { name: 'GraphQL', icon: 'graphql' },
  { name: 'AWS', icon: 'amazonaws' },
  { name: 'Expo', icon: 'expo' },
  { name: 'PostgreSQL', icon: 'postgresql' },
  { name: 'MongoDB', icon: 'mongodb' },
  { name: 'Redux Toolkit', icon: 'redux' },
  { name: 'Jest', icon: 'jest' },
  { name: 'CI/CD', icon: 'githubactions' },
  { name: 'Kotlin', icon: 'kotlin' },
  { name: 'Swift', icon: 'swift' },
  { name: 'Next.js', icon: 'nextdotjs' },
  { name: 'DynamoDB', icon: 'amazondynamodb' },
  { name: 'Firebase', icon: 'firebase' },
  { name: 'Detox', icon: undefined },
  { name: 'EAS', icon: 'expo' },
  { name: 'Agile / Scrum', icon: 'jira' },
  { name: 'GitHub', icon: 'github' },
];

function Badge({ tech, accent }: { tech: (typeof TECHS)[0]; accent: boolean }) {
  return (
    <span
      className="inline-flex flex-shrink-0 items-center gap-2 mx-2 px-4 py-2 rounded-full font-medium text-sm uppercase tracking-wider"
      style={{
        background: accent ? 'rgba(34,211,238,0.08)' : 'var(--surface)',
        border: `1px solid ${accent ? 'rgba(34,211,238,0.35)' : 'var(--border)'}`,
        color: accent ? 'var(--accent)' : 'var(--text-muted)',
        whiteSpace: 'nowrap',
      }}
    >
      {tech.icon && (
        <img
          src={`https://cdn.simpleicons.org/${tech.icon}/${accent ? '22D3EE' : '4B6070'}`}
          alt={tech.name}
          width={16}
          height={16}
          loading="lazy"
          style={{ flexShrink: 0, display: 'inline-block' }}
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
      )}
      {tech.name}
    </span>
  );
}

function TickerRow({ items, reverse = false }: { items: typeof TECHS; reverse?: boolean }) {
  const doubled = [...items, ...items];
  return (
    <div className="overflow-hidden ticker-fade">
      <div
        className="ticker-track"
        style={{
          animationDirection: reverse ? 'reverse' : 'normal',
          animationDuration: reverse ? '42s' : '36s',
        }}
      >
        {doubled.map((tech, i) => (
          <Badge key={i} tech={tech} accent={i % 5 === 0} />
        ))}
      </div>
    </div>
  );
}

export function TechTicker() {
  const row1 = TECHS.slice(0, 10);
  const row2 = TECHS.slice(10);

  return (
    <section
      className="relative py-8 overflow-hidden flex flex-col gap-3"
      style={{
        background: 'var(--bg)',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <TickerRow items={row1} />
      <TickerRow items={row2} reverse />
    </section>
  );
}
