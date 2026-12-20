// Logos come from Simple Icons (simpleicons.org), in each brand's own color.
// The logo is found from the name: "Spring Boot" -> "springboot".
// Names that don't match go here (null = no logo, the pill shows text only).
const LOGO_NAMES: Record<string, string | null> = {
  java: 'openjdk',
  jwt: 'jsonwebtokens',
  springdatajpa: 'spring',
  springai: 'spring',
  springactuator: 'spring',
  maven: 'apachemaven',
  javascriptes6: 'javascript',
  html: 'html5',
  dockercompose: 'docker',
  gitgithub: 'git',
  swaggeropenapi: 'swagger',
  gemini: 'googlegemini',
  mcp: 'modelcontextprotocol',
  unittestingjunitmockito: 'junit5',
  mapstruct: null,
  restapis: null,
  websocket: null,
  rag: null,
  chatmemory: null,
  prompting: null,
  sql: null,
  cicd: null,
  micrometer: null,
  vscode: null,
  agilescrum: null,
  cleancode: null,
};

// Logos whose brand color is black or very dark: shown light grey in dark mode so they stay visible.
// If a new logo is hard to see in dark mode, add its name here.
const DARK_LOGOS = ['openjdk', 'jsonwebtokens', 'intellijidea', 'modelcontextprotocol', 'github', 'thymeleaf'];

export function logoUrl(name: string): string | null {
  const key = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const logo = key in LOGO_NAMES ? LOGO_NAMES[key] : key;
  if (!logo) return null;
  return `https://cdn.simpleicons.org/${logo}${DARK_LOGOS.includes(logo) ? '/_/ece8e1' : ''}`;
}
