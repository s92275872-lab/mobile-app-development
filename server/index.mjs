import { createServer } from "node:http";
import { answerStudyQuestion } from "./study-chat.mjs";
import { openCardLibrary } from "./cards.mjs";

const cards = openCardLibrary();
const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
const port = Number(process.env.STUDY_CHAT_PORT ?? 8787);
const host = process.env.STUDY_CHAT_HOST ?? "127.0.0.1";
const bodyLimit = 64 * 1024;
const requestLimit = 30;
let requestCount = 0;
let activeRequests = 0;
setInterval(() => { requestCount = 0; }, 60_000).unref();

function respond(response, status, data) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(data));
}

async function readMessages(request) {
  let bytes = 0;
  const chunks = [];
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > bodyLimit) {
      request.resume();
      throw new Error("Body too large");
    }
    chunks.push(chunk);
  }
  const { messages } = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 9 ||
      messages.length % 2 === 0) throw new Error("Invalid conversation");
  return messages.map((message, index) => {
    const role = index % 2 === 0 ? "user" : "assistant";
    if (message?.role !== role || typeof message.content !== "string" ||
        !message.content.trim() || message.content.length > 2000) {
      throw new Error("Invalid message");
    }
    return { role, content: message.content.trim() };
  });
}

const server = createServer({ requestTimeout: 30_000 }, async (request, response) => {
  const path = request.url?.split("?")[0];
  if (path !== "/api/study-chat" && path !== "/api/cards") {
    return respond(response, 404, { error: "Not found." });
  }

  // Same machine/LAN host for the Expo web preview. Native Expo has no Origin.
  const origin = request.headers.origin;
  if (origin) {
    const originHost = URL.canParse(origin) ? new URL(origin).hostname : null;
    const requestURL = `http://${request.headers.host}`;
    if (!originHost || !URL.canParse(requestURL) || originHost !== new URL(requestURL).hostname) {
      return respond(response, 403, { error: "Origin not allowed." });
    }
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Vary", "Origin");
    response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (request.method === "OPTIONS") {
    response.writeHead(204).end();
    return;
  }
  if (path === "/api/cards") {
    if (request.method !== "GET") {
      response.setHeader("Allow", "GET, OPTIONS");
      return respond(response, 405, { error: "Use GET." });
    }
    return respond(response, 200, { cards: cards.list() });
  }
  if (request.method !== "POST") return respond(response, 405, { error: "Use POST." });
  if (request.headers["content-type"]?.split(";")[0] !== "application/json") {
    return respond(response, 415, { error: "Send a JSON request." });
  }

  let messages;
  try {
    messages = await readMessages(request);
  } catch {
    return respond(response, 400, { error: "The conversation is invalid or too long." });
  }
  if (!apiKey) return respond(response, 503, { error: "Beyond AI hasn't been configured yet." });
  if (requestCount >= requestLimit || activeRequests >= 3) {
    return respond(response, 429, { error: "Beyond AI is busy. Please try again shortly." });
  }

  requestCount++;
  activeRequests++;
  try {
    respond(response, 200, await answerStudyQuestion(messages, apiKey));
  } catch (error) {
    // Upstream response bodies and credentials never reach the app or logs.
    if (error?.name === "TimeoutError") {
      return respond(response, 504, { error: "Beyond AI took too long. Please try again." });
    }
    console.error("Study chat failed:", error?.message?.match(/^DeepSeek HTTP \d+$/)?.[0] ?? "Invalid response or network error");
    respond(response, 502, { error: "Beyond AI is temporarily unavailable. Please try again." });
  } finally {
    activeRequests--;
  }
});

server.listen(port, host, () => {
  console.log(`Beyond study chat listening at http://${host}:${port}`);
  if (!apiKey) console.log("Set DEEPSEEK_API_KEY to enable DeepSeek replies.");
});
