import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { articles } from "../data/catalog.ts";
import originals from "../data/original-stories.json" with { type: "json" };
import newCards from "./new-cards.json" with { type: "json" };

const legacy = articles.map((article) => ({
  id: article.id,
  title: article.title,
  heading: article.topic,
  tag: article.domain.toUpperCase(),
  domain: article.domain,
  tags: article.keywords,
  cover: article.photo === "library" ? "literature" : article.photo ?? article.domain,
  minutes: article.minutes,
  excerpt: article.body[0],
  paragraphs: article.body,
  prompt: article.question,
  exercise: article.exercise,
}));

export function openCardLibrary() {
  const configuredPath = process.env.CARDS_DB_PATH;
  const path = configuredPath
    ? configuredPath === ":memory:" ? configuredPath : resolve(configuredPath)
    : fileURLToPath(new URL("./storage/cards.sqlite", import.meta.url));
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const database = new DatabaseSync(path);
  database.exec(`
    CREATE TABLE IF NOT EXISTS cards (
      id TEXT PRIMARY KEY,
      content TEXT NOT NULL,
      published INTEGER NOT NULL CHECK (published IN (0, 1)),
      position INTEGER NOT NULL
    )
  `);
  const insert = database.prepare(
    "INSERT OR IGNORE INTO cards (id, content, published, position) VALUES (?, ?, ?, ?)",
  );
  const update = database.prepare(`
    INSERT INTO cards (id, content, published, position) VALUES (?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET content = excluded.content,
      published = excluded.published, position = excluded.position
  `);
  const select = database.prepare("SELECT content FROM cards WHERE published = 1 ORDER BY position, id");
  const selectById = database.prepare("SELECT content FROM cards WHERE id = ? AND published = 1");

  function importCards(cards, replace = false) {
    const statement = replace ? update : insert;
    database.exec("BEGIN IMMEDIATE");
    try {
      cards.forEach((card, index) => {
        const { published = true, ...content } = card;
        statement.run(card.id, JSON.stringify(content), Number(published), index);
      });
      database.exec("COMMIT");
    } catch (error) {
      database.exec("ROLLBACK");
      throw error;
    }
  }

  const seed = [...newCards, ...originals, ...legacy];
  importCards(seed);
  const previousTopics = { paris: "history", jazz: "art", stars: "philosophy", forest: "psychology" };
  const migrateTopic = database.prepare(
    "UPDATE cards SET content = json_set(content, '$.domain', ?) WHERE id = ? AND json_extract(content, '$.domain') = ?",
  );
  for (const card of originals) {
    if (previousTopics[card.id]) migrateTopic.run(card.domain, card.id, previousTopics[card.id]);
  }
  return {
    list: () => select.all().map((row) => JSON.parse(row.content)),
    find(id) {
      const row = selectById.get(id);
      return row && JSON.parse(row.content);
    },
    importSeed: () => importCards(seed, true),
    close: () => database.close(),
  };
}
