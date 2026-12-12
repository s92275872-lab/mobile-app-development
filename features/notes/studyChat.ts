import Constants from "expo-constants";
import { Platform } from "react-native";

export const maxStudyMessageLength = 2000;
export const maxStudyContextLength = 16_000;

export type StudyContext =
  | { kind: "card"; id: string; title: string; body: string }
  | { kind: "journal"; entry: string; sourceId?: string };

export type StudyMessage = {
  role: "user" | "assistant";
  content: string;
};

function getApiUrl() {
  const configuredUrl = process.env.EXPO_PUBLIC_STUDY_CHAT_URL?.trim();
  if (configuredUrl) return configuredUrl;
  if (!__DEV__) return undefined;
  const hostname = Platform.OS === "web"
    ? globalThis.location?.hostname
    : Constants.expoConfig?.hostUri?.split(":")[0];
  return hostname ? `http://${hostname}:8787/api/study-chat` : undefined;
}

export async function askStudyChat(messages: StudyMessage[], context?: StudyContext) {
  const url = getApiUrl();
  if (!url) throw new Error("Beyond AI is not configured for this app.");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);
  try {
    let response: Response;
    try {
      response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages, context }),
        signal: controller.signal,
      });
    } catch {
      throw new Error("Couldn't reach Beyond AI. Check the connection and try again.");
    }
    const result = await response.json().catch(() => null);
    if (!response.ok || typeof result?.reply !== "string" || typeof result?.inScope !== "boolean") {
      throw new Error(typeof result?.error === "string"
        ? result.error
        : "Beyond AI is temporarily unavailable. Please try again.");
    }
    return { reply: result.reply as string, inScope: result.inScope as boolean };
  } finally {
    clearTimeout(timeout);
  }
}
