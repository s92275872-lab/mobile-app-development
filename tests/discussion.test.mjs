import assert from "node:assert/strict";
import test from "node:test";
import { answerStudyQuestion } from "../server/study-chat.mjs";

function provider(...replies) {
  const calls = [];
  const fetch = async (_url, { body }) => {
    calls.push(JSON.parse(body).messages);
    return Response.json({ choices: [{ message: { content: replies.shift() } }] });
  };
  return { calls, fetch };
}

test("a card discussion supplies reference data to the scope check and tutor", async () => {
  const upstream = provider('{"allowed":true,"language":"en"}', "The mountain shows distance.");
  const messages = [{ role: "user", content: "Why is it so small?" }];
  const reference = { kind: "card", reading: { title: "The Great Wave", body: "Mount Fuji is in the distance." } };
  const result = await answerStudyQuestion(messages, "test", upstream.fetch, reference);
  assert.equal(result.inScope, true);
  assert.deepEqual(JSON.parse(upstream.calls[0][1].content), { messages, reference });
  assert.match(upstream.calls[1][1].content, /CARD TEXT:\nMount Fuji is in the distance\./);
  assert.match(upstream.calls[1][1].content, /QUESTION\nWhy is it so small\?$/);
  assert.equal(upstream.calls[1][1].role, "user");
});

test("a journal discussion puts the journal text before the user's actual question", async () => {
  const upstream = provider('{"allowed":true,"language":"en"}', "Cedar library");
  const messages = [{ role: "user", content: "Where did I go?" }];
  const reference = { kind: "journal", entry: "I went to the Cedar library." };
  await answerStudyQuestion(messages, "test", upstream.fetch, reference);
  assert.match(upstream.calls[1][1].content, /JOURNAL ENTRY:\nI went to the Cedar library\./);
  assert.match(upstream.calls[1][1].content, /QUESTION\nWhere did I go\?$/);
});

test("a journal entry does not bypass the learning scope check", async () => {
  const upstream = provider('{"allowed":false,"language":"en"}');
  const result = await answerStudyQuestion(
    [{ role: "user", content: "Give me five lottery picks." }],
    "test", upstream.fetch, { kind: "journal", entry: "An entry about reading." },
  );
  assert.equal(result.inScope, false);
  assert.equal(upstream.calls.length, 1);
});
