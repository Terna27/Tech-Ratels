import type { AskRatelLanguage } from "./ask-ratel";

export type RatelsAnswer = {
  text: string;
  link?: { href: string; label: string };
};

const topics = [
  {
    pattern: /\b(?:submit|propose|request|suggest)\b.*\b(?:project|intervention|community request)\b|\bcommunity request\b/,
    href: "/projects/submit",
    label: "Submit a community request",
    english: "Use the community request form to submit a project or intervention for your community.",
    pidgin: "Use the community request form to tell Ratels about the project wey your community need.",
  },
  {
    pattern: /\b(?:register|sign up|join|volunteer|participate|take part)\b.*\b(?:clean ?up|event|activity)\b|\b(?:clean ?up|event|activity)\b.*\b(?:registration|sign up)\b/,
    href: "/activities",
    label: "Browse cleanup events",
    english: "Open Cleanups & Civic Events, select a published cleanup, and use the registration option on its event page.",
    pidgin: "Open Cleanups & Civic Events, choose the cleanup, then use the registration option for the event page.",
  },
  {
    pattern: /\b(?:job|jobs|career|careers|vacancies|vacancy|employment|volunteer opportunities)\b/,
    href: "/careers",
    label: "Browse careers and volunteer opportunities",
    english: "The Careers page lists job and volunteer opportunities. Open a listing to see its requirements and application details.",
    pidgin: "You fit see jobs and volunteer opportunities for the Careers page. Open any listing to see wetin dem need and how to apply.",
  },
  {
    pattern: /\b(?:how (?:can i |do i |to )?(?:join|register|volunteer)|membership|become a (?:member|volunteer)|sign up|join ratels)\b|^(?:join|register|volunteer)$/,
    href: "/register",
    label: "Join Ratels Worldwide",
    english: "To join Ratels Worldwide as a volunteer member, complete the registration form and follow the verification prompts.",
    pidgin: "To join Ratels Worldwide as volunteer member, fill the registration form and follow the steps to verify your account.",
  },
  {
    pattern: /\b(?:report (?:an? )?incident|incident reporting|complaint|safeguarding)\b/,
    href: "/report-incident",
    label: "Open the confidential reporting form",
    english: "Use the confidential incident reporting form to submit your concern.",
    pidgin: "Use the confidential incident form to report wetin happen.",
  },
  {
    pattern: /\b(?:foundation|donat(?:e|ion|ions)|ortse)\b/,
    href: "/foundation",
    label: "Visit the Ortse Foundation page",
    english: "The Ortse Foundation page explains its community work and displays the current official notice about donations.",
    pidgin: "The Ortse Foundation page explain the work wey dem dey do for communities. You fit see their official donation notice there too.",
  },
  {
    pattern: /\b(?:project|projects|interventions)\b/,
    href: "/projects",
    label: "Browse community projects",
    english: "Visit Community Projects to browse grassroots initiatives and view their progress.",
    pidgin: "Go Community Projects to see wetin Ratels dey do for communities and how the projects dey go.",
  },
  {
    pattern: /\b(?:marketplace|shop|shopping|buy|sell|store|seller)\b/,
    href: "/marketplace",
    label: "Visit the marketplace",
    english: "You can browse products in the Ratels Marketplace. The seller portal is linked from the same page.",
    pidgin: "You fit browse products for Ratels Marketplace. If you wan sell, follow the seller portal link for that page.",
  },
  {
    pattern: /\b(?:reports|transparency|statistics|accountability)\b/,
    href: "/reports",
    label: "View public reports",
    english: "Public Reports covers cleanups, participation, finance, foundation activities, and community projects.",
    pidgin: "For Public Reports, you fit check reports on cleanup, participation, money, Foundation work and community projects.",
  },
  {
    pattern: /\b(?:leaders|leadership|coordinators|coordinator directory)\b/,
    href: "/leadership",
    label: "Open the leadership directory",
    english: "Visit the Leadership Directory for information about Ratels leadership and coordinators.",
    pidgin: "Check Leadership Directory for information about Ratels leaders and coordinators.",
  },
  {
    pattern: /\b(?:gallery|photos|pictures|videos)\b/,
    href: "/gallery",
    label: "Browse the gallery",
    english: "The Media Gallery contains approved photos and videos from Ratels activities.",
    pidgin: "You fit see approved photos and videos from Ratels activities for the Media Gallery.",
  },
  {
    pattern: /\b(?:about|what is|who are|who be|wetin be|tell me about)\b.*\bratels\b|^ratels(?: worldwide)?$/,
    href: "/about",
    label: "Learn about Ratels Worldwide",
    english: "Ratels Worldwide is a civic action movement, and this platform helps members and coordinators organise community cleanups and other initiatives.",
    pidgin: "Ratels Worldwide na movement wey dey support community action. This website help members and coordinators organise cleanups and other community work.",
  },
];

export function findRatelsTopic(question: string, language: AskRatelLanguage): RatelsAnswer | undefined {
  const topic = topics.find(({ pattern }) => pattern.test(question));
  if (topic) return { text: topic[language], link: { href: topic.href, label: topic.label } };
}
