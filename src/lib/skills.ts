export type SkillMatchResult = {
  required: string[];
  matched: string[];
  missing: string[];
  score: number | null;
};

const skillDictionary: Record<string, string[]> = {
  React: ["react", "react.js", "reactjs"],
  "React Native": ["react native"],
  TypeScript: ["typescript"],
  JavaScript: ["javascript"],
  "Node.js": ["node.js", "nodejs", "node js"],
  Express: ["express.js", "expressjs", "express"],
  PostgreSQL: ["postgresql", "postgres"],
  MySQL: ["mysql"],
  MongoDB: ["mongodb", "mongo db"],
  SQL: ["sql"],
  Java: ["java"],
  Python: ["python"],
  "C++": ["c++"],
  "C#": ["c#"],
  Go: ["golang"],
  Rust: ["rust"],
  Kotlin: ["kotlin"],
  Swift: ["swift"],
  Flutter: ["flutter"],
  Dart: ["dart"],
  HTML: ["html", "html5"],
  CSS: ["css", "css3"],
  Tailwind: ["tailwind", "tailwind css"],
  Redux: ["redux"],
  "Next.js": ["next.js", "nextjs"],
  Angular: ["angular"],
  Vue: ["vue", "vue.js", "vuejs"],
  Django: ["django"],
  Flask: ["flask"],
  Spring: ["spring boot", "spring"],
  Firebase: ["firebase"],
  Supabase: ["supabase"],
  Docker: ["docker"],
  Kubernetes: ["kubernetes"],
  AWS: ["aws", "amazon web services"],
  GCP: ["gcp", "google cloud"],
  Azure: ["azure"],
  Git: ["git", "github"],
  Linux: ["linux"],
  "REST APIs": ["rest api", "rest apis", "restful"],
  GraphQL: ["graphql"],
  Testing: ["testing", "unit testing", "jest"],
  DSA: ["data structures", "dsa", "algorithms"],
  OOP: ["object oriented", "oop"],
  DBMS: ["dbms", "database management"],
  "Machine Learning": ["machine learning", "ml models"],
  "Data Analysis": ["data analysis", "pandas"],
  Excel: ["excel"],
  Figma: ["figma"],
  Postman: ["postman"],
  Redis: ["redis"],
  Kafka: ["kafka"],
  Prisma: ["prisma"],
  Convex: ["convex"],
  Expo: ["expo"],
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsAlias(text: string, alias: string) {
  const pattern = new RegExp(
    `(^|[^a-z0-9+#])${escapeRegExp(alias)}([^a-z0-9+#]|$)`,
    "i",
  );
  return pattern.test(text);
}

export function canonicalSkill(skill: string) {
  const lower = skill.trim().toLowerCase();
  for (const [canonical, aliases] of Object.entries(skillDictionary)) {
    if (canonical.toLowerCase() === lower || aliases.includes(lower)) {
      return canonical;
    }
  }
  return skill.trim();
}

export function extractSkills(pageText: string) {
  const text = pageText.toLowerCase();
  const found = Object.entries(skillDictionary)
    .filter(([, aliases]) =>
      aliases.some((alias) => containsAlias(text, alias)),
    )
    .map(([canonical]) => canonical);

  if (found.includes("React Native") && !containsAlias(text.replace(/react native/g, ""), "react")) {
    return found.filter((skill) => skill !== "React");
  }
  return found;
}

export function matchSkills(
  pageText: string,
  profileSkills: string[],
): SkillMatchResult {
  const required = extractSkills(pageText);
  const owned = new Set(profileSkills.map(canonicalSkill));
  const matched = required.filter((skill) => owned.has(skill));
  const missing = required.filter((skill) => !owned.has(skill));

  return {
    required,
    matched,
    missing,
    score: required.length
      ? Math.round((matched.length / required.length) * 100)
      : null,
  };
}
