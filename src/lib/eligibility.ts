import type { StudentProfile } from "./profile";

export type EligibilityStatus = "match" | "mismatch" | "unknown";

export type EligibilityCheck = {
  label: string;
  requirement: string;
  yours: string;
  status: EligibilityStatus;
};

export type EligibilityResult = {
  verdict: "eligible" | "not-eligible" | "check";
  headline: string;
  matched: number;
  known: number;
  checks: EligibilityCheck[];
};

function parseBatch(text: string) {
  const range = text.match(
    /\b(20\d{2})\s*(?:-|–|to|and|&|,|\/)\s*(20\d{2})\b[^\n]{0,40}\b(?:batch|graduat|pass)/i,
  );
  if (range) {
    return [Number(range[1]), Number(range[2])];
  }
  const single = text.match(
    /\b(?:batch of|class of|graduating in|passing out in|passout of|batch)\s*(20\d{2})\b/i,
  );
  if (single) return [Number(single[1])];
  const years = text.match(
    /\b(20\d{2})\b[^\n]{0,30}\b(?:batch|graduates?|passouts?)\b/i,
  );
  return years ? [Number(years[1])] : [];
}

function parseCgpa(text: string) {
  const match = text.match(
    /\b(?:cgpa|gpa)\b[^\d]{0,25}(\d(?:\.\d{1,2})?)\s*(?:\+|or above|minimum|and above)?/i,
  );
  if (match) return Number(match[1]);
  const reverse = text.match(
    /\b(?:minimum|at least|min\.?)\s*(\d(?:\.\d{1,2})?)\s*(?:cgpa|gpa)\b/i,
  );
  return reverse ? Number(reverse[1]) : null;
}

const branchAliases: Record<string, string[]> = {
  CSE: ["cse", "computer science", "cs & engineering", "computer engineering"],
  IT: ["information technology", " it "],
  ECE: ["ece", "electronics and communication", "electronics & communication"],
  EEE: ["eee", "electrical and electronics"],
  MECH: ["mechanical"],
  CIVIL: ["civil"],
};

function parseBranches(text: string) {
  const lower = ` ${text.toLowerCase()} `;
  const eligibilityArea = lower.match(
    /(?:eligible|eligibility|branches?|streams?|b\.?tech|b\.?e\.?)[\s\S]{0,220}/,
  );
  const area =
    eligibilityArea?.[0] ??
    (/\b(?:only|branches?|streams?)\b/.test(lower) ? lower : "");
  if (!area) return [];
  if (/\b(?:all branches|any branch|any stream|all streams)\b/.test(area)) {
    return ["ALL"];
  }
  return Object.entries(branchAliases)
    .filter(([, aliases]) => aliases.some((alias) => area.includes(alias)))
    .map(([branch]) => branch);
}

export function checkEligibility(
  pageText: string,
  profile: StudentProfile,
): EligibilityResult {
  const text = pageText.replace(/\s+/g, " ");
  const batches = parseBatch(text);
  const cgpaCutoff = parseCgpa(text);
  const branches = parseBranches(text);

  const batchCheck: EligibilityCheck = {
    label: "Batch",
    requirement: batches.length
      ? batches.length > 1
        ? `${Math.min(...batches)}–${Math.max(...batches)}`
        : String(batches[0])
      : "Not mentioned",
    yours: String(profile.graduationYear),
    status: !batches.length
      ? "unknown"
      : batches.length > 1
        ? profile.graduationYear >= Math.min(...batches) &&
          profile.graduationYear <= Math.max(...batches)
          ? "match"
          : "mismatch"
        : batches.includes(profile.graduationYear)
          ? "match"
          : "mismatch",
  };

  const cgpaCheck: EligibilityCheck = {
    label: "CGPA",
    requirement: cgpaCutoff === null ? "Not mentioned" : `${cgpaCutoff}+`,
    yours: profile.cgpa.toFixed(2),
    status:
      cgpaCutoff === null
        ? "unknown"
        : profile.cgpa >= cgpaCutoff
          ? "match"
          : "mismatch",
  };

  const branchCheck: EligibilityCheck = {
    label: "Branch",
    requirement: branches.length
      ? branches.includes("ALL")
        ? "All branches"
        : branches.join(", ")
      : "Not mentioned",
    yours: profile.branch,
    status: !branches.length
      ? "unknown"
      : branches.includes("ALL") ||
          branches.includes(profile.branch.toUpperCase())
        ? "match"
        : "mismatch",
  };

  const checks = [batchCheck, cgpaCheck, branchCheck];
  const known = checks.filter((check) => check.status !== "unknown").length;
  const matched = checks.filter((check) => check.status === "match").length;
  const hasMismatch = checks.some((check) => check.status === "mismatch");

  return {
    verdict: hasMismatch ? "not-eligible" : known ? "eligible" : "check",
    headline: hasMismatch
      ? "You may not be eligible"
      : known
        ? "You are eligible"
        : "Eligibility not mentioned",
    matched,
    known,
    checks,
  };
}
