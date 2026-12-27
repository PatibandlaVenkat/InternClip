export type ExtractedInternship = {
  role: string;
  company: string;
  portal: string;
  location: string;
  stipend: string;
  duration: string;
  deadline: string;
  url: string;
  pageText: string;
};

export const sampleInternship: ExtractedInternship = {
  role: "React Native Developer Intern",
  company: "NovaTech",
  portal: "Sample",
  location: "Remote",
  stipend: "₹25,000/month",
  duration: "6 months",
  deadline: "Closes in 6 days",
  url: "",
  pageText: "",
};

function portalFromUrl(url: string) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (host.includes("linkedin")) return "LinkedIn";
    if (host.includes("internshala")) return "Internshala";
    if (host.includes("unstop")) return "Unstop";
    if (host.includes("wellfound")) return "Wellfound";
    if (host.includes("naukri")) return "Naukri";
    return host;
  } catch {
    return "Web";
  }
}

function clean(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function firstMatch(text: string, patterns: RegExp[]) {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return clean(match[1]);
  }
  return "";
}

export function parsePageText(
  title: string,
  url: string,
  text: string,
): ExtractedInternship {
  const pageText = clean(text).slice(0, 20000);
  const heading = clean(title.split("|")[0].split(" - ")[0]);
  const role =
    firstMatch(pageText, [
      /([A-Z][A-Za-z0-9&/+.-]*(?: [A-Z][A-Za-z0-9&/+.-]*){0,5} Intern(?:ship)?)\b/,
      /([A-Z][A-Za-z0-9&/+.-]*(?: [A-Z][A-Za-z0-9&/+.-]*){0,5} Developer)\b/,
    ]) || heading;
  const company = firstMatch(pageText, [
    /(?:at|@)\s+([A-Z][A-Za-z0-9&.-]*(?: (?!Remote\b|Hybrid\b|India\b)[A-Z][A-Za-z0-9&.-]*){0,3})\b/,
    /Company[:\s]+([A-Z][A-Za-z0-9&.-]*(?: [A-Z][A-Za-z0-9&.-]*){0,3})\b/,
  ]);
  const location =
    firstMatch(pageText, [
      /\b(Remote|Work from home|Hybrid|On-site)\b/i,
      /Location[:\s]+([A-Z][A-Za-z]*(?:, [A-Z][A-Za-z]*)?)\b/,
    ]) || "Not mentioned";
  const stipend =
    firstMatch(pageText, [
      /(₹\s?[\d,]+(?:\s?-\s?₹?\s?[\d,]+)?\s*(?:\/month|per month|a month)?)/i,
      /(Rs\.?\s?[\d,]+(?:\s?-\s?[\d,]+)?\s*(?:\/month|per month)?)/i,
      /(\$[\d,]+(?:\s?-\s?\$?[\d,]+)?\s*(?:\/month|per month)?)/i,
    ]) || "Not mentioned";
  const duration =
    firstMatch(pageText, [
      /(\d+\s*(?:months?|weeks?))\b/i,
      /Duration[:\s]+([A-Za-z0-9 ]{3,20})/i,
    ]) || "Not mentioned";
  const deadline =
    firstMatch(pageText, [
      /(?:Apply by|Deadline|Last date|Closes on)[:\s]+([0-9]{1,2}\s+[A-Za-z]{3,9}(?:\s+[0-9]{4})?)/i,
      /(\d+\s+days?\s+left)/i,
      /(Closes in\s+\d+\s+days?)/i,
    ]) || "Not mentioned";

  return {
    role: role || "Internship",
    company: company || "Company not detected",
    portal: portalFromUrl(url),
    location,
    stipend,
    duration,
    deadline,
    url,
    pageText,
  };
}

export async function extractFromActiveTab(): Promise<ExtractedInternship> {
  if (
    typeof chrome === "undefined" ||
    !chrome.tabs?.query ||
    !chrome.scripting?.executeScript
  ) {
    return sampleInternship;
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url || tab.url.startsWith("chrome://")) {
    return sampleInternship;
  }

  const [result] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => ({
      title: document.title,
      url: location.href,
      text: document.body?.innerText ?? "",
    }),
  });

  const page = result?.result as
    | { title: string; url: string; text: string }
    | undefined;
  if (!page) return sampleInternship;

  return parsePageText(page.title, page.url, page.text);
}
