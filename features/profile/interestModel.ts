import { topics } from "../../data/topics.ts";
export const interestTopics = topics.map(topic => ({ id: topic.id, label: topic.shortName }));
export type InterestTopic = string;
export type InterestContent = { id: string; kind: "article" | "course"; title: string; topic: InterestTopic; relatedTopics?: readonly string[] };
const cloudSlots = [
  { x: 90, y: 45 }, { x: 270, y: 47 }, { x: 80, y: 132 }, { x: 280, y: 132 },
  { x: 80, y: 225 }, { x: 280, y: 224 }, { x: 100, y: 302 }, { x: 260, y: 302 },
];

type Reference = { id: string };
type Signals = {
  interests: readonly string[];
  reads: readonly Reference[];
  courseReads: readonly Reference[];
  progress: Record<string, unknown>;
  bookmarks: readonly Reference[];
};
export function contentTopic(tag: string | undefined, domain: string): InterestTopic | null {
  const tagged = interestTopics.find(topic => topic.id === tag?.toLowerCase());
  return tagged?.id ?? interestTopics.find(topic => topic.id === domain)?.id ?? null;
}

export function buildInterestMap(signals: Signals, catalog: readonly InterestContent[]) {
  const read = new Set(signals.reads.map(entry => entry.id));
  const courses = new Set([...signals.courseReads.map(entry => entry.id), ...Object.keys(signals.progress)]);
  const saved = new Set(signals.bookmarks.map(entry => entry.id));
  const chosen = new Set(signals.interests);
  const unique = new Map(catalog.map(content => [`${content.kind}:${content.id}`, content]));
  const topics = interestTopics.map(topic => {
    const connections = [...unique.values()].filter(content => content.topic === topic.id || content.relatedTopics?.includes(topic.id)).map(content => ({
      ...content,
      read: content.kind === "article" ? read.has(content.id) : courses.has(content.id),
      saved: saved.has(content.kind === "course" ? `course:${content.id}` : content.id),
    })).filter(content => content.read || content.saved)
      .sort((a, b) => Number(b.saved) - Number(a.saved) || a.title.localeCompare(b.title));
    const articles = connections.filter(content => content.kind === "article" && content.read).length;
    const studied = connections.filter(content => content.kind === "course" && content.read).length;
    const favorites = connections.filter(content => content.saved).length;
    const selected = chosen.has(topic.id);
    // Explicit choices carry more weight than opening an article. Count each
    // piece of content once so revisits and duplicate history don't inflate it.
    const score = Number(selected) * 4 + articles + studied * 2 + favorites * 3;
    return { ...topic, selected, articles, courses: studied, favorites, score, connections };
  });
  const ranked = [...topics].sort((a, b) => b.score - a.score);
  return { topics, ranked, hasData: topics.some(topic => topic.score > 0), maxScore: Math.max(0, ...topics.map(topic => topic.score)) };
}

// Keep the cloud readable on a phone. Every topic remains reachable through
// the direction selector; selecting a hidden topic replaces only the last slot.
export function cloudTopics(map: ReturnType<typeof buildInterestMap>, selected: string | null) {
  const shown = map.ranked.slice(0, cloudSlots.length);
  const active = map.topics.find(topic => topic.id === selected);
  if (active && !shown.some(topic => topic.id === active.id)) shown[shown.length - 1] = active;
  return shown.map((topic, i) => ({ ...topic, ...cloudSlots[i] }));
}
