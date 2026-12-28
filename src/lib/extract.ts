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

type PageSnapshot = {
  title: string;
  url: string;
  text: string;
  heading: string;
  metaTitle: string;
  metaDescription: string;
  jsonLd: string[];
  portalFields: Record<string, string>;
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

function clean(value: unknown) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

function firstMatch(text: string, patterns: RegExp[]) {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return clean(match[1]);
  }
  return "";
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function findJobPosting(value: unknown): Record<string, unknown> | null {
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findJobPosting(item);
      if (found) return found;
    }
    return null;
  }
  const record = asRecord(value);
  const type = record["@type"];
  if (type === "JobPosting") return record;
  if (record["@graph"]) return findJobPosting(record["@graph"]);
  return null;
}

function formatSalary(job: Record<string, unknown>) {
  const salary = asRecord(job.baseSalary);
  const value = asRecord(salary.value);
  const currency = clean(salary.currency) || "INR";
  const min = Number(value.minValue);
  const max = Number(value.maxValue);
  const single = Number(value.value);
  const unit = clean(value.unitText).toLowerCase();
  const period = unit.includes("month")
    ? "/month"
    : unit.includes("year")
      ? "/year"
      : "";
  const symbol = currency === "INR" ? "₹" : currency === "USD" ? "$" : `${currency} `;
  if (min && max && min !== max) {
    return `${symbol}${min.toLocaleString("en-IN")} - ${symbol}${max.toLocaleString("en-IN")}${period}`;
  }
  const amount = single || max || min;
  return amount ? `${symbol}${amount.toLocaleString("en-IN")}${period}` : "";
}

function formatLocation(job: Record<string, unknown>) {
  if (clean(job.jobLocationType).toUpperCase() === "TELECOMMUTE") {
    return "Remote";
  }
  const locations = Array.isArray(job.jobLocation)
    ? job.jobLocation
    : [job.jobLocation];
  const address = asRecord(asRecord(locations[0]).address);
  const parts = [address.addressLocality, address.addressRegion]
    .map(clean)
    .filter(Boolean);
  return parts.join(", ");
}

function parseJsonLd(scripts: string[]) {
  for (const script of scripts) {
    try {
      const job = findJobPosting(JSON.parse(script));
      if (!job) continue;
      const organisation = asRecord(job.hiringOrganization);
      const validThrough = clean(job.validThrough);
      return {
        role: clean(job.title),
        company: clean(organisation.name),
        location: formatLocation(job),
        stipend: formatSalary(job),
        deadline: validThrough
          ? new Date(validThrough).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })
          : "",
        description: clean(job.description).replace(/<[^>]+>/g, " "),
      };
    } catch {
      continue;
    }
  }
  return null;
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

function pick(...values: string[]) {
  return values.map(clean).find(Boolean) ?? "";
}

function mergeSnapshot(snapshot: PageSnapshot): ExtractedInternship {
  const generic = parsePageText(snapshot.title, snapshot.url, snapshot.text);
  const structured = parseJsonLd(snapshot.jsonLd);
  const fields = snapshot.portalFields;
  const titleRole = clean(
    snapshot.metaTitle.split("|")[0].split(" - ")[0].split(" at ")[0],
  );

  return {
    ...generic,
    role: pick(structured?.role ?? "", fields.role, snapshot.heading, titleRole, generic.role),
    company:
      pick(structured?.company ?? "", fields.company) ||
      (generic.company === "Company not detected" ? generic.company : generic.company),
    location: pick(structured?.location ?? "", fields.location) || generic.location,
    stipend: pick(structured?.stipend ?? "", fields.stipend) || generic.stipend,
    duration: pick(fields.duration) || generic.duration,
    deadline: pick(structured?.deadline ?? "", fields.deadline) || generic.deadline,
    pageText: clean(
      `${structured?.description ?? ""} ${snapshot.metaDescription} ${snapshot.text}`,
    ).slice(0, 20000),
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
    func: () => {
      const textOf = (selectors: string[]) => {
        for (const selector of selectors) {
          const element = document.querySelector(selector);
          const value = element?.textContent?.replace(/\s+/g, " ").trim();
          if (value) return value;
        }
        return "";
      };
      const host = location.hostname;
      const portalFields: Record<string, string> = {};

      if (host.includes("linkedin")) {
        portalFields.role = textOf([
          ".job-details-jobs-unified-top-card__job-title",
          ".jobs-unified-top-card__job-title",
          "h1",
        ]);
        portalFields.company = textOf([
          ".job-details-jobs-unified-top-card__company-name",
          ".jobs-unified-top-card__company-name",
        ]);
        portalFields.location = textOf([
          ".job-details-jobs-unified-top-card__primary-description-container",
          ".jobs-unified-top-card__bullet",
        ]);
      } else if (host.includes("internshala")) {
        portalFields.role = textOf([".heading_4_5", ".profile_on_detail_page", "h1"]);
        portalFields.company = textOf([
          ".company_name .link_display_like_text",
          ".company_name",
          ".company_and_premium",
        ]);
        portalFields.location = textOf(["#location_names", ".location_link"]);
        portalFields.stipend = textOf([".stipend", "#stipend"]);
        portalFields.duration = textOf([".item_body", ".duration"]);
        portalFields.deadline = textOf([".apply_by", ".deadline"]);
      } else if (host.includes("unstop")) {
        portalFields.role = textOf(["h1"]);
        portalFields.company = textOf([
          "[class*='company']",
          "[class*='organisation']",
          "[class*='organization']",
        ]);
      }

      return {
        title: document.title,
        url: location.href,
        text: document.body?.innerText ?? "",
        heading: textOf(["h1"]),
        metaTitle:
          document
            .querySelector('meta[property="og:title"]')
            ?.getAttribute("content") ?? "",
        metaDescription:
          document
            .querySelector('meta[name="description"]')
            ?.getAttribute("content") ?? "",
        jsonLd: Array.from(
          document.querySelectorAll('script[type="application/ld+json"]'),
        ).map((script) => script.textContent ?? ""),
        portalFields,
      };
    },
  });

  const snapshot = result?.result as PageSnapshot | undefined;
  if (!snapshot) return sampleInternship;

  return mergeSnapshot(snapshot);
}
