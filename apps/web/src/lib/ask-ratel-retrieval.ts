import knowledge from "./ask-ratel-knowledge.json";

const projectTopic = /\b(?:communit(?:y|ies)|projects?|proposals?|requests?|submissions?)\b/i;
const searchTerms: Record<string, RegExp> = {
  "submit-community-request": /\b(?:submit|send|propose)\b/i,
  "track-community-request": /\b(?:track|status|progress)\b/i,
  "about-ratels-worldwide": /\b(?:who are you|your name|about ratels|what is ratels)\b/i,
};

export function retrieveRatelsKnowledge(question: string) {
  return knowledge.filter(({ id }) =>
    (id === "about-ratels-worldwide" || projectTopic.test(question))
    && searchTerms[id]?.test(question),
  );
}
