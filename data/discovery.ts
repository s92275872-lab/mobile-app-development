import { articles } from "./catalog";
import { stories, type Story } from "./explorations";
import { getTopic } from "./topics";
import type { SearchDocument } from "../features/discover/search";

export interface DiscoveryArticle extends SearchDocument {
  format: "article";
  minutes: number;
  image?: Story["image"];
}
const related: Record<string, readonly string[]> = {
  monet: ["history"], coffee: ["anthropology", "geography"], paris: ["history"], jazz: ["history"],
  forest: ["psychology"], room: ["architecture", "design"], belong: ["sociology"], fomo: ["sociology"],
  ritual: ["anthropology"], mind: ["psychology", "science"], campus: ["architecture"],
};
export function cardTopicIds(card: Pick<Story, "id" | "domain" | "tag">) {
  const category = card.tag.toLowerCase();
  return [...new Set([card.domain, ...(getTopic(category) ? [category] : []), ...(related[card.id] ?? [])])];
}
const keywords: Record<string, readonly string[]> = {
  monet: ["Monet", "impressionism", "painting", "garden", "莫奈", "印象派", "绘画", "花园"],
  existence: ["existentialism", "freedom", "choice", "存在主义", "自由", "选择"],
  coffee: ["coffee", "cafe", "café", "city", "咖啡", "咖啡馆", "城市"],
  paris: ["Paris", "novel", "writers", "Lost Generation", "巴黎", "小说", "作家", "迷惘的一代"],
  jazz: ["jazz", "improvisation", "rhythm", "爵士", "爵士乐", "即兴", "节奏"],
  stars: ["astronomy", "stardust", "universe", "elements", "天文", "星尘", "宇宙", "元素"],
  forest: ["forest", "shinrin-yoku", "attention", "森林", "森林浴", "正念", "注意力"],
  room: ["dorm", "light", "interior", "宿舍", "光线", "室内", "空间美学"],
  belong: ["belonging", "campus", "friends", "归属感", "校园", "朋友"],
  fomo: ["attention", "social media", "fear of missing out", "注意力", "社交媒体", "错失恐惧", "焦虑"],
  freedom: ["discipline", "freedom", "time", "自律", "自由", "时间"],
  ritual: ["ritual", "memory", "remembrance", "仪式", "记忆", "纪念"],
  mind: ["AI", "artificial intelligence", "consciousness", "人工智能", "意识", "机器"],
  painting: ["painting", "loneliness", "negative space", "绘画", "孤独", "留白"],
  campus: ["campus", "city", "architecture", "校园", "城市", "建筑"],
};
export const discoveryContent = (cards: readonly Story[] = stories): DiscoveryArticle[] => [
  ...cards.map(item => ({ id: item.id, format: "article" as const, title: item.title, summary: `${item.heading}. ${item.excerpt}`,
    topicIds: cardTopicIds(item), keywords: [item.tag, ...item.tags, ...(keywords[item.id] ?? [])], minutes: item.minutes, image: item.image })),
  ...articles.filter(item => !cards.some(story => story.id === item.id)).map(item => ({ id: item.id, format: "article" as const, title: item.title,
    summary: item.body[0], topicIds: [item.domain, ...(related[item.id] ?? [])], keywords: [item.topic, ...item.keywords, ...(keywords[item.id] ?? [])], minutes: item.minutes })),
];
