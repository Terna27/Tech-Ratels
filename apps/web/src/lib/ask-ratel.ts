import { findRatelsTopic, type RatelsAnswer } from "./ask-ratel-topics";
import type { EventInstance } from "./types";

export const askRatelCopy = {
  greeting: "Hello. Ask me about Ratels membership, upcoming cleanups, community projects, or other site services.",
  acknowledgement: "You're welcome.",
  askArea: "Which area would you like to check? Try “Are there any upcoming cleanups in Gboko?”",
  noMatch: (area: string) => `I couldn't find an upcoming cleanup in ${area}.`,
  event: (area: string, title: string, start: string) =>
    `The next cleanup in ${area} is ${title}. It starts ${start} WAT.`,
  venue: (address: string) => ` Venue: ${address}.`,
  unavailable: "I couldn't check cleanup events right now. Please try again.",
  checking: "Checking cleanup events…",
  placeholder: "Ask about Ratels",
  unclear: "I can help with Ratels membership, cleanups, projects, careers, and other site services. Could you tell me what you’re looking for?",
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

const acknowledgements = ["ok", "okay", "thanks", "thank you"];

export function routeRatelsQuestion(
  question: string,
  awaitingCleanupArea: boolean,
): { kind: "cleanup" } | { kind: "reply"; answer: RatelsAnswer } {
  const normalized = words(question);
  const copy = askRatelCopy;
  if (acknowledgements.includes(normalized)) {
    return { kind: "reply", answer: { text: copy.acknowledgement } };
  }
  if (/^(?:hello|hi|hey|good morning|good afternoon|good evening)$/.test(normalized)) {
    return { kind: "reply", answer: { text: copy.greeting } };
  }

  const topic = findRatelsTopic(normalized);
  if (topic) return { kind: "reply", answer: topic };
  if (/\b(?:clean ?ups?|sanitation events?)\b/.test(normalized)
    || (awaitingCleanupArea && /^[\p{L}]+(?:[ -][\p{L}]+){0,4}$/u.test(normalized))) {
    return { kind: "cleanup" };
  }

  return { kind: "reply", answer: { text: copy.unclear } };
}

export function answerCleanupQuestion(
  question: string,
  events: EventInstance[],
  now = Date.now(),
  areaOnly = false,
) {
  const copy = askRatelCopy;
  const normalized = words(question);
  if (acknowledgements.includes(normalized)) {
    return copy.acknowledgement;
  }

  const cleanups = events.filter(
    (event) => event.status === "published" && event.programme_type === "cleanup",
  );
  const standaloneArea = areaOnly || /^\p{L}+(?:-\p{L}+)*$/u.test(question.trim())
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
