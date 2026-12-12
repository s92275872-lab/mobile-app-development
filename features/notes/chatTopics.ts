import type { Message } from "../../state/library";
import type { StudyMessage } from "./studyChat";

export const topicIdleMs = 30 * 60 * 1000;

export function startsNewTopic(chat: readonly Message[], now: number) {
  const lastAt = chat.at(-1)?.at;
  return chat.length > 0 && (
    lastAt === undefined || !Number.isFinite(lastAt) ||
    now < lastAt || now - lastAt >= topicIdleMs
  );
}

export function topicHistory(chat: readonly Message[], now: number, maxLength: number): StudyMessage[] {
  if (startsNewTopic(chat, now)) return [];
  const history: StudyMessage[] = [];
  for (let index = chat.length - 1; index >= 1 && history.length < 8; index -= 2) {
    const reply = chat[index];
    const question = chat[index - 1];
    if (reply.role !== "companion" || question.role !== "reader" || question.at === undefined) break;
    if (reply.inScope) {
      history.unshift(
        { role: "user", content: question.text.slice(0, maxLength) },
        { role: "assistant", content: reply.text.slice(0, maxLength) },
      );
    }
    if (question.newTopic) break;
  }
  return history;
}
