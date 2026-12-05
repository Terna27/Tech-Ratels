import type { EventInstance } from "./types";

export type AskRatelLanguage = "english" | "pidgin";

export const askRatelCopy = {
  english: {
    greeting: "Hello. Ask me about upcoming cleanups in your area.",
    acknowledgement: "You're welcome.",
    askArea: "Which area would you like to check? Try “Are there any upcoming cleanups in Gboko?”",
    noMatch: (area: string) => `I couldn't find an upcoming cleanup in ${area}.`,
    event: (area: string, title: string, start: string) =>
      `The next cleanup in ${area} is ${title}. It starts ${start} WAT.`,
    venue: (address: string) => ` Venue: ${address}.`,
    unavailable: "I couldn't check cleanup events right now. Please try again.",
    checking: "Checking cleanup events…",
    placeholder: "Ask about a cleanup",
  },
  pidgin: {
    greeting: "How far? Ask me about upcoming cleanups for your area.",
    acknowledgement: "No wahala!",
    askArea: "Abeg, which area you wan check? Try “Any cleanup dey for Gboko?”",
    noMatch: (area: string) => `I no see any upcoming cleanup for ${area}.`,
    event: (area: string, title: string, start: string) =>
      `Yes, cleanup dey for ${area}. ${title} go start ${start} WAT.`,
    venue: (address: string) => ` Venue na ${address}.`,
    unavailable: "I no fit check cleanup events right now. Abeg, try again.",
    checking: "I dey check for cleanup…",
    placeholder: "Ask about cleanup",
  },
};

const formatStart = new Intl.DateTimeFormat("en-NG", {
  dateStyle: "long",
  timeStyle: "short",
  hour12: true,
  timeZone: "Africa/Lagos",
});

function words(text: string) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function answerCleanupQuestion(
  question: string,
  events: EventInstance[],
  now = Date.now(),
  language: AskRatelLanguage = "pidgin",
) {
  const copy = askRatelCopy[language];
  const normalized = words(question);
  if (["ok", "okay", "thanks", "thank you", "oya na", "oya nau"].includes(normalized)) {
    return copy.acknowledgement;
  }

  const cleanups = events.filter(
    (event) => event.status === "published" && event.programme_type === "cleanup",
  );
  const standaloneArea = /^\p{L}+(?:-\p{L}+)*$/u.test(question.trim())
    ? question.trim()
    : undefined;
  const names = cleanups.flatMap((event) => event.lga_name?.trim() || []);
  const area = names
    .sort((a, b) => b.length - a.length)
    .find((name) => ` ${normalized} `.includes(` ${words(name)} `))
    ?? question.match(/\b(?:for|in)\s+([\p{L}][\p{L} '\-]{0,59})[?.!]*$/iu)?.[1].trim()
    ?? standaloneArea;

  if (!area) return copy.askArea;

  const next = cleanups
    .filter((event) => event.lga_name && words(event.lga_name) === words(area)
      && Date.parse(event.start_time) >= now)
    .sort((a, b) => Date.parse(a.start_time) - Date.parse(b.start_time))[0];

  if (!next) return copy.noMatch(area);

  const venue = next.address?.trim() || next.landmark?.trim();
  const start = formatStart.format(new Date(next.start_time));
  return copy.event(next.lga_name || area, next.title, start) + (venue ? copy.venue(venue) : "");
}
