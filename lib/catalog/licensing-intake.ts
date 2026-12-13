export const licensingUses = [
  ["Film & television", "Scene, trailer, documentary or episodic use"],
  ["Fashion & advertising", "Campaign films, ads and branded content"],
  ["Games & interactive", "In-game use, trailers and installations"],
  ["Sports & events", "Promos, edited highlights or event films"],
  ["Creator productions", "Original video, podcast or digital series"],
] as const;
export const licensingInbox = "contact@sumgrecords.com";

export function licensingInquiry(use: string) {
  const purpose = licensingUses.find(([title]) => title === use)?.[0] ?? "Music project";
  const subject = "SUMG licensing inquiry: " + purpose;
  const body = [
    "Hello SUMG Records,", "",
    "I’d like to ask about music for the following project.", "",
    "Project name and company:", "Type of use: " + purpose, "Track and exact version (or describe the sound):",
    "How the music would be used:", "Media, territories and license term:", "Release date and clearance deadline:",
    "Budget range:", "Best contact:", "", "Thank you.",
  ].join("\r\n");
  return "mailto:" + licensingInbox + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}
