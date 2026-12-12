import { storyById, courseById } from "../../data/explorations";
import { getArticle } from "../../data/catalog";
import { useCards } from "../../state/cards";
export function sourceTitle(source?: string) {
  if (!source) return "Personal journal";
  if (source.startsWith("course:"))
    return courseById(source.slice(7))?.title ?? "Course note";
  return storyById(source)?.title ?? getArticle(source)?.title ?? "Reading note";
}

export function useSourceTitle() {
  const { cards } = useCards();
  return (source?: string) => cards.find((card) => card.id === source)?.title ?? sourceTitle(source);
}
