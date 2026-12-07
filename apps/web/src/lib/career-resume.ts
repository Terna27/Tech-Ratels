import type { CareersCandidateProfile, CareersJob } from "./types";

type ResumeFields = Pick<CareersCandidateProfile, "experience" | "education" | "certifications"> & { skills: string[] };
type Section = keyof ResumeFields;

const headings: Record<string, Section> = {
  skills: "skills", "technical skills": "skills", "core skills": "skills",
  experience: "experience", "work experience": "experience", "professional experience": "experience",
  education: "education", qualifications: "education",
  certifications: "certifications", certificates: "certifications",
};

export function extractResumeFields(text: string): ResumeFields {
  const result: ResumeFields = { skills: [], experience: [], education: [], certifications: [] };
  let section: Section | undefined;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim().replace(/^[•●▪]\s*/, "");
    if (!line) continue;
    const [heading, ...rest] = line.split(":");
    const namedSection = headings[heading.trim().toLowerCase()];
    let content = line;
    if (namedSection) {
      section = namedSection;
      content = rest.join(":").trim();
      if (!content) continue;
    } else if (/^(?:contact(?: information)?|summary|profile|projects|references|languages|interests|awards|professional summary)(?:\s*:|$)/i.test(line)) {
      section = undefined;
      continue;
    }

    // Only map role and institution fields where the document provides a clear separator.
    const [first, second] = content.split(/\s+(?:[|–—-]|at)\s+|\s*\|\s*/i).map((item) => item.trim());
    if (section === "skills") {
      result.skills.push(...content.split(/[,;•|]/).map((skill) => skill.trim()).filter(Boolean));
    } else if (section === "experience" && first && second) {
      result.experience.push({ title: first, company: second });
    } else if (section === "education" && first && second) {
      result.education.push({ degree: first, institution: second });
    } else if (section === "certifications" && first) {
      result.certifications.push({ name: first, issuing_org: second || "" });
    }
  }
  result.skills = [...new Set(result.skills)].slice(0, 100);
  result.experience = result.experience.slice(0, 25);
  result.education = result.education.slice(0, 25);
  result.certifications = result.certifications.slice(0, 25);
  return result;
}

export async function readResumeText(file: File): Promise<string> {
  if (file.size > 5 * 1024 * 1024) throw new Error("Choose a résumé smaller than 5 MB.");
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension === "docx") {
    const { extractRawText } = await import("mammoth/mammoth.browser");
    return (await extractRawText({ arrayBuffer: await file.arrayBuffer() })).value;
  }
  if (extension !== "pdf") throw new Error("Choose a PDF or DOCX résumé.");

  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
  try {
    const document = await task.promise;
    if (document.numPages > 15) throw new Error("Choose a résumé with no more than 15 pages.");
    const pages: string[] = [];
    for (let number = 1; number <= document.numPages; number++) {
      const page = await document.getPage(number);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => "str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "").join(""));
    }
    return pages.join("\n");
  } finally {
    await task.destroy();
  }
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[^\p{L}\p{N}+#.]+/gu, " ").trim();
}

export function recommendCareersJobs(profile: CareersCandidateProfile, jobs: CareersJob[], now = Date.now()) {
  const parseArray = (value: unknown): unknown[] => {
    try {
      const parsed: unknown = typeof value === "string" ? JSON.parse(value) : value;
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };
  const strings = (value: unknown) => parseArray(value)
    .filter((item): item is string => typeof item === "string");
  const skills = new Set(strings(profile.skills).map(normalize));
  const roles = parseArray(profile.experience).flatMap((entry) => {
    if (entry && typeof entry === "object" && "title" in entry && typeof entry.title === "string") {
      const title = normalize(entry.title);
      return title ? [title] : [];
    }
    return [];
  });
  const categories = new Set(strings(profile.preferred_categories));
  return jobs.flatMap((job) => {
    if (job.status !== "published" || (job.deadline_at && !(Date.parse(job.deadline_at) > now))) return [];
    const workplace = profile.preferred_workplace_type;
    if (workplace && workplace !== "any" && workplace !== job.workplace_type) return [];
    if (profile.preferred_state_id && job.state_id && job.workplace_type !== "remote"
      && profile.preferred_state_id !== job.state_id) return [];

    const required = [...new Map(strings(job.skills_required)
      .filter((skill) => normalize(skill))
      .map((skill) => [normalize(skill), skill])).values()];
    const matched = required.filter((skill) => skills.has(normalize(skill)));
    const missing = required.filter((skill) => !skills.has(normalize(skill)));
    const title = normalize(job.title);
    const role = roles.find((previous) => title && (
      ` ${title} `.includes(` ${previous} `) || ` ${previous} `.includes(` ${title} `)
    ));
    if (!matched.length && !role) return [];

    const score = (required.length ? 70 * matched.length / required.length : 0)
      + (role ? 25 : 0) + (categories.has(job.category) ? 5 : 0);
    return [{ job, matched, missing, role, score }];
  }).sort((a, b) => b.score - a.score || a.job.title.localeCompare(b.job.title)).slice(0, 5);
}
