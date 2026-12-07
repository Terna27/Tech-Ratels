export type RatelsAnswer = {
  text: string;
  link?: { href: string; label: string };
};

const topics = [
  {
    pattern: /\b(?:submit|propose|request|suggest)\b.*\b(?:project|intervention|community request)\b|\bcommunity request\b/,
    href: "/projects/submit",
    label: "Submit a community request",
    text: "Use the community request form to submit a project or intervention for your community.",
  },
  {
    pattern: /\b(?:register|sign up|join|volunteer|participate|take part)\b.*\b(?:clean ?up|event|activity)\b|\b(?:clean ?up|event|activity)\b.*\b(?:registration|sign up)\b/,
    href: "/activities",
    label: "Browse cleanup events",
    text: "Open Cleanups & Civic Events, select a published cleanup, and use the registration option on its event page.",
  },
  {
    pattern: /\b(?:job|jobs|career|careers|vacancies|vacancy|employment|volunteer opportunities)\b/,
    href: "/careers",
    label: "Browse careers and volunteer opportunities",
    text: "The Careers page lists job and volunteer opportunities. Open a listing to see its requirements and application details.",
  },
  {
    pattern: /\b(?:how (?:can i |do i |to )?(?:join|register|volunteer)|membership|become a (?:member|volunteer)|sign up|join ratels)\b|^(?:join|register|volunteer)$/,
    href: "/register",
    label: "Join Ratels Worldwide",
    text: "To join Ratels Worldwide as a volunteer member, complete the registration form and follow the verification prompts.",
  },
  {
    pattern: /\b(?:report (?:an? )?incident|incident reporting|complaint|safeguarding)\b/,
    href: "/report-incident",
    label: "Open the confidential reporting form",
    text: "Use the confidential incident reporting form to submit your concern.",
  },
  {
    pattern: /\b(?:foundation|donat(?:e|ion|ions)|ortse)\b/,
    href: "/foundation",
    label: "Visit the Ortse Foundation page",
    text: "The Ortse Foundation page explains its community work and displays the current official notice about donations.",
  },
  {
    pattern: /\b(?:project|projects|interventions)\b/,
    href: "/projects",
    label: "Browse community projects",
    text: "Visit Community Projects to browse grassroots initiatives and view their progress.",
  },
  {
    pattern: /\b(?:marketplace|shop|shopping|buy|sell|store|seller)\b/,
    href: "/marketplace",
    label: "Visit the marketplace",
    text: "You can browse products in the Ratels Marketplace. The seller portal is linked from the same page.",
  },
  {
    pattern: /\b(?:reports|transparency|statistics|accountability)\b/,
    href: "/reports",
    label: "View public reports",
    text: "Public Reports covers cleanups, participation, finance, foundation activities, and community projects.",
  },
  {
    pattern: /\b(?:leaders|leadership|coordinators|coordinator directory)\b/,
    href: "/leadership",
    label: "Open the leadership directory",
    text: "Visit the Leadership Directory for information about Ratels leadership and coordinators.",
  },
  {
    pattern: /\b(?:gallery|photos|pictures|videos)\b/,
    href: "/gallery",
    label: "Browse the gallery",
    text: "The Media Gallery contains approved photos and videos from Ratels activities.",
  },
  {
    pattern: /\b(?:about|what is|who are|tell me about)\b.*\bratels\b|^ratels(?: worldwide)?$/,
    href: "/about",
    label: "Learn about Ratels Worldwide",
    text: "Ratels Worldwide is a civic action movement, and this platform helps members and coordinators organise community cleanups and other initiatives.",
  },
];

export function findRatelsTopic(question: string): RatelsAnswer | undefined {
  const topic = topics.find(({ pattern }) => pattern.test(question));
  if (topic) return { text: topic.text, link: { href: topic.href, label: topic.label } };
}
