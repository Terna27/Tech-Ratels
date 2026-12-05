import type { EventInstance } from "./types";

const formatStart = new Intl.DateTimeFormat("en-NG", {
  dateStyle: "long",
  timeStyle: "short",
  hour12: true,
  timeZone: "Africa/Lagos",
});


function words(text: string) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function answerCleanupQuestion(question: string, events: EventInstance[], now = Date.now()) {
  const cleanups = events.filter(
    (event) => event.status === "published" && event.programme_type === "cleanup",
  );
  const normalized = words(question);
  if (["ok", "okay", "thanks", "thank you", "oya na", "oya nau"].includes(normalized)) {
  return "No wahala!";
}



const standaloneArea = /^\p{L}+(?:-\p{L}+)*$/u.test(question.trim())
  ? question.trim()
  : undefined;

  const names = cleanups.flatMap((event) => event.lga_name?.trim() || []);


  const area = names
   
    .sort((a, b) => b.length - a.length)
    .find((name) => ` ${normalized} `.includes(` ${words(name)} `))
    ?? question.match(/\b(?:for|in)\s+([\p{L}][\p{L} '\-]{0,59})[?.!]*$/iu)?.[1].trim() ?? standaloneArea;

  if (!area) return "Abeg, which area you wan check? Try “Any cleanup dey for Gboko?”";



  const next = cleanups
    .filter((event) => event.lga_name && words(event.lga_name) === words(area)
      && Date.parse(event.start_time) >= now)
    .sort((a, b) => Date.parse(a.start_time) - Date.parse(b.start_time))[0];

  if (!next) return `I no see any upcoming cleanup for ${area}.`;



  const venue = next.address?.trim() || next.landmark?.trim();
  return `Yes, cleanup dey for ${next.lga_name}. for ${next.title} and e go start ${formatStart.format(new Date(next.start_time))} WAT.`
    + (venue ? ` Venue na ${venue}.` : "");
}
