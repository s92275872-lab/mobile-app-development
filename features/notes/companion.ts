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
export function echo(text: string, source?: string, turn = 0) {
  if (/light|colour|color|monet|shadow/i.test(text))
    return "Try looking at the same scene later today. Which edge, shadow, or color would you look for first?";
  if (/friend|lonely|alone/i.test(text))
    return "Think of a time you felt at ease with someone. What did they do that made that moment different?";
  if (/memory|past|remember/i.test(text))
    return "Which detail brings that memory into focus? Try describing it through one sound or smell.";
  const subject = text.trim().split(/\s+/).slice(0, 12).join(" ");
  if (source)
    return `Reading ${sourceTitle(source)} brought “${subject}” to mind. Which part of the reading sparked that connection?`;
  return [
    `You mentioned “${subject}”. What is one example from your own experience?`,
    `What would someone looking at “${subject}” from another perspective notice?`,
    `If you revisited “${subject}” tomorrow, what would you want to explore next?`,
  ][turn % 3];
}
