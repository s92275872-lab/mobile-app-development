export type Photo = "library" | "history" | "philosophy" | "art" | "freedom" | "meal" | "building" | "avatar" | "author";

export const domains = [
  {
    id: "philosophy",
    name: "Philosophy & Thought",
    intro: "Meaning, freedom, ethics, and philosophical traditions.",
    photo: "philosophy",
    icon: "book-open",
  },
  {
    id: "history",
    name: "History & Civilization",
    intro: "Ancient worlds, historic lives, cities, and cultural heritage.",
    photo: "history",
    icon: "landmark",
  },
  {
    id: "art",
    name: "Art & Aesthetics",
    intro: "Painting, architecture, photography, and everyday beauty.",
    photo: "art",
    icon: "palette",
  },
  {
    id: "psychology",
    name: "Psychology & Cognition",
    intro: "Memory, attention, emotion, and social behavior.",
    photo: undefined,
    icon: "brain-circuit",
  },
] as const;
export type Domain = (typeof domains)[number]["id"];
export const domainName = (id: Domain) =>
  domains.find((d) => d.id === id)!.name;

export interface Article {
  id: string;
  title: string;
  domain: Domain;
  minutes: number;
  photo?: Photo;
  topic: string;
  keywords: string[];
  body: string[];
  question: string;
  exercise: string;
}
export const articles: Article[] = [
  {
    id: "room",
    title: "Seeing your dorm room differently",
    domain: "art",
    minutes: 15,
    topic: "Spatial aesthetics",
    keywords: ["light", "dorm", "architecture", "room", "mood"],
    body: [
      "Morning light and evening lamplight can make the same desk feel like two different places.",
      "Sketch the room from the doorway and mark the places where you linger.",
    ],
    question: "How would moving a lamp change the way you use this corner?",
    exercise: "Sketch the same spot twice in different light.",
  },
  {
    id: "belong",
    title: "Finding your people on campus",
    domain: "psychology",
    minutes: 8,
    photo: "library",
    topic: "Belonging",
    keywords: ["groups", "friends", "social life", "first year"],
    body: [
      "In a new classroom, a small invitation can make joining a group easier.",
      "Recall a conversation that put you at ease. What opened the door?",
    ],
    question: "Which small gestures helped you feel welcome?",
    exercise: "Record how a conversation changes after working together.",
  },
  {
    id: "fomo",
    title: "Why do we fear missing out?",
    domain: "psychology",
    minutes: 12,
    photo: "meal",
    topic: "Attention",
    keywords: ["scrolling", "anxiety", "social life", "focus", "missing out", "memory"],
    body: [
      "A stream of photos can make every other table seem more inviting than your own.",
      "Separate the wish to connect from the urge to keep checking.",
    ],
    question: "When you put your phone down, what do you fear missing?",
    exercise: "Notice three times you reach for your phone.",
  },
  {
    id: "freedom",
    title: "Balancing discipline and freedom",
    domain: "philosophy",
    minutes: 12,
    photo: "freedom",
    topic: "Freedom",
    keywords: ["discipline", "Freedom", "time", "meaning"],
    body: [
      "A timetable divides the day into blocks. The choices within them still belong to you.",
      "Set aside half an hour and choose how to use it.",
    ],
    question: "Which constraints would you choose for yourself?",
    exercise: "Rewrite one rule in your own words.",
  },
  {
    id: "ritual",
    title: "How cultures remember the dead",
    domain: "history",
    minutes: 10,
    photo: "history",
    topic: "Ritual and memory",
    keywords: ["death", "culture", "remembrance", "history", "ritual"],
    body: [
      "A photograph or a recurring family meal can carry memories across generations.",
      "Compare two rituals by asking who participates and which stories are told.",
    ],
    question: "How does a family pass on a memory others never experienced?",
    exercise: "Choose an object with a history.",
  },
  {
    id: "mind",
    title: "Could a machine become self-aware?",
    domain: "philosophy",
    minutes: 9,
    photo: "philosophy",
    topic: "Philosophy of mind",
    keywords: ["artificial intelligence", "consciousness", "machines", "cognition"],
    body: [
      "Describing pain and feeling it are different claims. How could an observer tell them apart?",
      "Distinguish behavior, explanation, and experience before weighing the evidence.",
    ],
    question: "What evidence would change your mind about machine consciousness?",
    exercise: "Write down one reason for your view.",
  },
  {
    id: "painting",
    title: "Why can a painting feel lonely?",
    domain: "art",
    minutes: 15,
    topic: "Painting and perception",
    keywords: ["loneliness", "painting", "art", "negative space"],
    body: [
      "Look at a street scene and follow the empty spaces before looking at the figures.",
      "Imagine cropping the same image horizontally. How does the mood change?",
    ],
    question: "Which empty space most affects your response?",
    exercise: "Draw two crops of one scene.",
  },
  {
    id: "campus",
    title: "Reading city history on campus",
    domain: "history",
    minutes: 7,
    photo: "building",
    topic: "Campus architecture",
    keywords: ["heritage", "architecture", "campus", "cities", "history"],
    body: [
      "Polished steps at an old entrance record movements that rarely appear in a written history.",
      "Compare an old photograph or plan with the building today.",
    ],
    question: "What traces suggest that the building once served a different purpose?",
    exercise: "Record what you see at a joint between old and new materials.",
  },
];
export const getArticle = (id: string) => articles.find((a) => a.id === id);
export const hotQuestions = [articles[4].title, articles[5].title];
export function searchArticles(q: string, selected: Domain[] = []) {
  const query = q.trim().toLowerCase();
  if (!query) return [];
  return articles.filter(
    (a) =>
      (!selected.length || selected.includes(a.domain)) &&
      (a.title.toLowerCase().includes(query) ||
        [a.topic, domainName(a.domain), ...a.keywords].some(
          (word) => query.includes(word) || word.includes(query),
        )),
  );
}
export function suggestedDomains(q: string): Domain[] {
  const matches = searchArticles(q).map((a) => a.domain);
  return matches.length ? [...new Set(matches)] : ["philosophy", "psychology"];
}
export interface Task {
  id: string;
  articleId: string;
  title: string;
  description: string;
  photo: Photo;
  steps: string[];
  question: string;
}
export const tasks: Task[] = [
  {
    id: "light",
    articleId: "room",
    title: "咖啡厅、自习室、宿舍：光线如何改变你的情绪",
    description: "观察不同学习场景的光照，记录你的专注度变化。",
    photo: "building",
    steps: [
      "在窗边、室内灯下各停留片刻，记录光线的方向和颜色。",
      "选同一段文字，在两个位置分别阅读，记下自己的感受。",
    ],
    question: "哪一种光线让你更愿意停留？为什么？",
  },
  {
    id: "facade",
    articleId: "campus",
    title: "重新认识一栋每天经过的建筑",
    description: "沿着立面寻找过去留下的痕迹。",
    photo: "building",
    steps: [
      "从入口走到墙角，观察材料变化。",
      "画出或拍下一个可能经历过改建的细节。",
    ],
    question: "哪些是证据，哪些还只是猜测？",
  },
  {
    id: "table",
    articleId: "fomo",
    title: "把一餐饭的注意力还给餐桌",
    description: "在一次用餐中留意自己想看手机的瞬间。",
    photo: "meal",
    steps: [
      "坐下时把手机放到一旁。",
      "想拿手机时，先记录此刻的声音、气味或对话。",
    ],
    question: "哪一刻你最能觉察自己的注意力变化？",
  },
];
export const getTask = (id: string) => tasks.find((t) => t.id === id);
export function taskForReads(ids: string[]) {
  for (const id of ids) {
    const task = tasks.find((t) => t.articleId === id);
    if (task) return task;
  }
  return tasks[0];
}

