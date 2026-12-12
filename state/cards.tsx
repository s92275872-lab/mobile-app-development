import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from "react";
import { Platform } from "react-native";
import { domains, type Domain } from "../data/catalog";
import { cardTopicIds } from "../data/discovery";
import { stories, withStoryImage, type CardRecord, type Story } from "../data/explorations";

const cacheKey = "beyond.cards.v1";
const CardsContext = createContext<{
  cards: Story[];
  refreshing: boolean;
  refresh: () => Promise<void>;
}>({ cards: stories, refreshing: false, refresh: async () => {} });

function cardsUrl() {
  const configured = process.env.EXPO_PUBLIC_CARDS_URL?.trim();
  if (configured) return configured;
  if (!__DEV__) return undefined;
  const host = Platform.OS === "web"
    ? globalThis.location?.hostname
    : Constants.expoConfig?.hostUri?.split(":")[0];
  return host ? `http://${host}:8787/api/cards` : undefined;
}

function isCard(value: unknown): value is CardRecord {
  if (!value || typeof value !== "object") return false;
  const card = value as Partial<CardRecord>;
  const strings = [card.id, card.title, card.heading, card.tag, card.cover, card.excerpt, card.prompt];
  return strings.every((field) => typeof field === "string") &&
    domains.some(({ id }) => id === card.domain) &&
    typeof card.minutes === "number" &&
    Array.isArray(card.tags) && card.tags.every((tag) => typeof tag === "string") &&
    Array.isArray(card.paragraphs) && card.paragraphs.every((paragraph) => typeof paragraph === "string") &&
    (card.imageUrl === undefined || typeof card.imageUrl === "string") &&
    (card.source === undefined || (typeof card.source?.label === "string" &&
      typeof card.source?.url === "string" && /^https:\/\//i.test(card.source.url)));
}

export function useCards() {
  return useContext(CardsContext);
}

export function CardsProvider({ children }: PropsWithChildren) {
  const [cards, setCards] = useState(stories);
  const [refreshing, setRefreshing] = useState(false);
  const refreshingRef = useRef(false);
  const fetchedRef = useRef(false);
  const refresh = useCallback(async () => {
    const url = cardsUrl();
    if (!url || refreshingRef.current) return;
    refreshingRef.current = true;
    setRefreshing(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) return;
      const data = await response.json();
      if (!Array.isArray(data?.cards) || !data.cards.every(isCard)) return;
      fetchedRef.current = true;
      setCards(data.cards.map(withStoryImage));
      await AsyncStorage.setItem(cacheKey, JSON.stringify(data.cards));
    } catch {
      // Keep the last good copy (or the original bundled cards).
    } finally {
      clearTimeout(timeout);
      refreshingRef.current = false;
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(cacheKey).then((cached) => {
      if (!active || !cached || fetchedRef.current) return;
      const saved: unknown = JSON.parse(cached);
      if (Array.isArray(saved) && saved.every(isCard)) setCards(saved.map(withStoryImage));
    }).catch(() => {});
    void refresh();
    return () => { active = false; };
  }, [refresh]);

  return (
    <CardsContext.Provider value={{ cards, refreshing, refresh }}>
      {children}
    </CardsContext.Provider>
  );
}

export function recommendCards(
  cards: Story[], interests: Domain[], readIds: ReadonlySet<string>, limit: number,
) {
  const buckets = new Map<Domain, Story[]>();
  const matching = new Map(cards.map((card) => [
    card.id, cardTopicIds(card).find((topic) => interests.includes(topic)),
  ]));
  const priority = (card: Story) =>
    Number(Boolean(matching.get(card.id))) * 2 + Number(!readIds.has(card.id));
  const ranked = [...cards].sort((a, b) => priority(b) - priority(a));
  const featured = ranked[0];
  if (!featured) return [];
  const selected = [featured];
  // Prioritize matching topics, alternating among them when possible.
  for (const card of ranked.slice(1)) {
    const topic = matching.get(card.id);
    if (interests.length && !topic) continue;
    const key = topic ?? card.domain;
    const bucket = buckets.get(key) ?? [];
    bucket.push(card);
    buckets.set(key, bucket);
  }
  const discovery = interests.length ? ranked.find((card) => !matching.get(card.id)) : undefined;
  const matchedLimit = discovery ? limit - 1 : limit;
  while (selected.length < matchedLimit && [...buckets.values()].some((items) => items.length)) {
    for (const bucket of buckets.values()) {
      const next = bucket.shift();
      if (next && selected.length < matchedLimit) selected.push(next);
    }
  }
  if (discovery && !selected.includes(discovery)) selected.push(discovery);
  return [...new Set([...selected, ...ranked])].slice(0, limit);
}
