import { getTopic, topics, type Topic, type TopicId } from "../../data/topics.ts";

export type SearchDocument = {
  id: string;
  format: "article" | "video";
  title: string;
  summary: string;
  topicIds: readonly TopicId[];
  keywords: readonly string[];
};
export function normalizeSearch(value: string) {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
function matches(text: string, query: string) {
  const haystack = normalizeSearch(text);
  const words = haystack.split(/\s+/);
  return normalizeSearch(query).split(/\s+/).filter(Boolean).every(term => /[\u3400-\u9fff]/u.test(term)
    ? haystack.includes(term) : words.some(word => word === term || term.length >= 3 && word.startsWith(term)));
}
export function searchTopics(query: string, available: readonly Topic[] = topics) {
  return available.filter(topic => matches([topic.name, topic.nameZh, topic.shortName, topic.shortNameZh, ...topic.aliases].join(" "), query));
}
export function searchContent<T extends SearchDocument>(content: readonly T[], query: string, selected: readonly string[] = []) {
  return content.filter(item => (!selected.length || item.topicIds.some(id => selected.includes(id))) && matches([
    item.title, item.summary, ...item.keywords,
    ...item.topicIds.flatMap(id => {
      const topic = getTopic(id);
      return topic ? [topic.name, topic.nameZh, topic.shortName, topic.shortNameZh, ...topic.aliases] : [id];
    }),
  ].join(" "), query));
}
