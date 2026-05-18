/**
 * Approximate years of hands-on experience per technology (as of 2026).
 * Used for hover tooltips on skill tags in the About section.
 */
export const TECH_YEARS: Record<string, number> = {
  // Mobile
  'React Native': 9,
  'Expo':         6,
  'EAS':          5,
  'iOS':          9,
  'Android':      10,
  'Kotlin':       9,
  'Swift':        6,

  // Backend
  'Node.js':      9,
  'GraphQL':      5,
  'REST APIs':    9,
  'PostgreSQL':   4,
  'MongoDB':      5,
  'DynamoDB':     3,
  'Python':       8,
  'PHP':          5,

  // Cloud
  'AWS Lambda':        5,
  'AWS Microservices': 5,
  'CloudWatch':        4,
  'Cognito':           5,
  'Firebase':          9,
  'Cloudflare':        2,

  // AI / LLM
  'Groq':               2,
  'OpenAI API':         2,
  'AWS Bedrock':        2,
  'LLM Integration':    2,
  'RAG':                1,
  'Prompt Engineering': 2,
  'Cloudflare AI':      1,

  // Tools
  'TypeScript':      6,
  'Jest':            6,
  'Detox':           5,
  'CI/CD':           8,
  'GitHub Actions':  5,
  'Jira':            8,
  'Agile/Scrum':     9,
  'HIPAA':           3,
};

export function getTechYears(tech: string): number | undefined {
  return TECH_YEARS[tech];
}
