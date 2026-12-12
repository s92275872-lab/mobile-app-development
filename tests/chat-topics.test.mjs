import assert from "node:assert/strict";
import test from "node:test";
import { startsNewTopic, topicHistory, topicIdleMs } from "../features/notes/chatTopics.ts";

function turn(text, at, { newTopic = false, inScope = true } = {}) {
  return [
    { role: "reader", text, at, newTopic },
    { role: "companion", text: "reply", at, inScope },
  ];
}

test("a topic expires at 30 minutes, using the most recent reply time", () => {
  const chat = turn("First", 1000);
  chat[1].at = 1250;
  assert.equal(startsNewTopic(chat, 1249 + topicIdleMs), false);
  assert.equal(startsNewTopic(chat, 1250 + topicIdleMs), true);
  assert.deepEqual(topicHistory(chat, 1250 + topicIdleMs, 2000), []);
});

test("history after a split excludes prior topics and turns outside the learning scope", () => {
  const chat = [
    ...turn("Old", 1000),
    ...turn("New", topicIdleMs + 1000, { newTopic: true }),
    ...turn("Unrelated", topicIdleMs + 2000, { inScope: false }),
  ];
  assert.deepEqual(topicHistory(chat, topicIdleMs + 3000, 2000), [
    { role: "user", content: "New" },
    { role: "assistant", content: "reply" },
  ]);
});

test("legacy chat stays visible but is not forwarded as context", () => {
  const legacy = [{ role: "companion", text: "A reply saved before timestamps" }];
  assert.equal(startsNewTopic(legacy, 1000), true);
  assert.deepEqual(topicHistory(legacy, 1000, 2000), []);
  assert.equal(startsNewTopic([], 1000), false);
});

test("only the latest four eligible turns are sent", () => {
  const chat = Array.from({ length: 6 }, (_, index) => turn(`Question ${index}`, index + 1)).flat();
  const history = topicHistory(chat, 1000, 2000);
  assert.equal(history.length, 8);
  assert.equal(history[0].content, "Question 2");
});
