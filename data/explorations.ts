import type { Domain } from "./catalog";
import originalStories from "./original-stories.json";
export const quote =
  "We rarely confide in those who are better than us. Rather, we open our hearts to those who resemble us and share our weaknesses.";
export const quoteAuthor = "Albert Camus, The Stranger";
export const portrait = require("../assets/discover/avatar.png");
export type CardRecord = {
  id: string;
  title: string;
  heading: string;
  tag: string;
  domain: Domain;
  minutes: number;
  tags: string[];
  cover: string;
  imageUrl?: string;
  excerpt: string;
  paragraphs: string[];
  prompt: string;
  course?: string;
  source?: { label: string; url: string };
  exercise?: string;
};
type StoryImage = number | { uri: string };
export type Story = CardRecord & { image: StoryImage; fallbackImage: number };

const covers: Record<string, number> = {
  art: require("../assets/discover/art.png"),
  forest: require("../assets/discover/forest.png"),
  history: require("../assets/discover/history.png"),
  literature: require("../assets/discover/literature.png"),
  music: require("../assets/discover/music.png"),
  philosophy: require("../assets/discover/philosophy.png"),
  science: require("../assets/discover/science.png"),
};

export function storyCover(cover: string, domain: string) {
  return covers[cover] ?? covers[domain] ?? covers.literature;
}

export function withStoryImage(card: CardRecord): Story {
  const fallbackImage = storyCover(card.cover, card.domain);
  const image = card.imageUrl?.startsWith("https://")
    ? { uri: card.imageUrl }
    : fallbackImage;
  return { ...card, image, fallbackImage };
}
export const stories: Story[] = originalStories.map((card) =>
  withStoryImage({ ...card, domain: card.domain as Domain }),
);
export const storyById = (id: string) => stories.find((s) => s.id === id);
export interface Lesson {
  title: string;
  body: string;
  prompt: string;
}
export interface Course {
  id: string;
  title: string;
  domain: Domain;
  about: string;
  cover: StoryImage;
  chapters: { title: string; lessons: Lesson[] }[];
}
export const courses: Course[] = [
  {
    id: "looking",
    title: "Light and Perception",
    domain: "art",
    about:
      "Start in Monet’s garden and bring a painter’s attention to your own surroundings.",
    cover: stories[0].image,
    chapters: [
      {
        title: "Learning to look",
        lessons: [
          {
            title: "Follow a patch of light",
            body: "Find the brightest area of the painting and trace its edge. Cover a neighboring color with your hand and look again. How much of the brightness comes from its surroundings?",
            prompt: "What changed when you covered the neighboring color?",
          },
          {
            title: "Finding depth",
            body: "Compare a nearby leaf with a distant tree. Look at edges, scale, and warmth. Sketch three patches of color to describe the distance between them.",
            prompt: "Which detail creates a sense of distance?",
          },
        ],
      },
      {
        title: "Taking observation outside",
        lessons: [
          {
            title: "One window, two moments",
            body: "Look through the same window in the morning and evening. Each time, write three lines about color, shadow, and direction. Circle the line that brings the moment back most clearly.",
            prompt: "What did the second visit reveal?",
          },
        ],
      },
    ],
  },
  {
    id: "city",
    title: "City, Memory and Literature",
    domain: "history",
    about: "Read the history of city life in the details around a café table.",
    cover: stories[3].image,
    chapters: [
      {
        title: "Reading a place",
        lessons: [
          {
            title: "Label a street corner",
            body: "Choose a familiar corner. Record three details you can verify about its use, materials, or wear. Keep your guesses in a separate line.",
            prompt: "Which detail carries a trace of time?",
          },
        ],
      },
      {
        title: "People in their time",
        lessons: [
          {
            title: "Describe someone in motion",
            body: "Stay in one place for five minutes and note only sounds and actions. Choose two gestures and write a scene that lets the reader infer the mood.",
            prompt: "Which two gestures did you keep?",
          },
        ],
      },
    ],
  },
  {
    id: "self",
    title: "Philosophy and the Inner Life",
    domain: "philosophy",
    about:
      "Begin with one concrete moment and examine the choices and feelings inside it.",
    cover: stories[1].image,
    chapters: [
      {
        title: "Understanding a situation",
        lessons: [
          {
            title: "Give a choice a reason",
            body: "Recall a choice you made today. Write down two possible actions and finish the sentence “What I cared about was…” for each one.",
            prompt: "What did you most want to protect?",
          },
        ],
      },
      {
        title: "Listening inward",
        lessons: [
          {
            title: "Record a quiet moment",
            body: "Sit somewhere for three minutes. Notice one sound and one physical sensation. Write them in the order they appeared, then consider how you want to respond.",
            prompt: "What did you notice first?",
          },
        ],
      },
    ],
  },
];
export const courseById = (id: string) => courses.find((c) => c.id === id);
export const lessonsOf = (c: Course) => c.chapters.flatMap((ch) => ch.lessons);
