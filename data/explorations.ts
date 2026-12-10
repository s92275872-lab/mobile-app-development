import type { Domain } from "./catalog";
export const quote =
  "We rarely confide in those who are better than us. Rather, we open our hearts to those who resemble us and share our weaknesses.";
export const quoteAuthor = "Albert Camus, The Stranger";
export const portrait = require("../assets/discover/avatar.png");
export type Story = {
  id: string;
  title: string;
  heading: string;
  tag: string;
  domain: Domain;
  minutes: number;
  image: number;
  excerpt: string;
  paragraphs: string[];
  prompt: string;
  course: string;
};
export const stories: Story[] = [
  {
    id: "monet",
    title: "Birth of Impressionism",
    heading: "A moment in Monet’s garden",
    tag: "ART",
    domain: "art",
    minutes: 5,
    image: require("../assets/discover/art.png"),
    excerpt:
      "How Monet captured shifting light during the Industrial Revolution.",
    paragraphs: [
      "At the pond, do you notice the bridge first or its reflection? The arch barely moves, yet the water changes from moment to moment. Follow the edge where one color meets another.",
      "Railways and photography changed how people saw the nineteenth-century city. Working outdoors, painters had minutes to catch the mist. Step back and separate brushstrokes begin to look like water.",
      "Look at one cluster of lilies and name three shades of green. Your names reveal which differences caught your eye.",
    ],
    prompt: "Where did familiar surroundings surprise you with new light?",
    course: "looking",
  },
  {
    id: "existence",
    title: "Existentialism",
    heading: "Becoming through choice",
    tag: "PHILOSOPHY",
    domain: "philosophy",
    minutes: 8,
    image: require("../assets/discover/philosophy.png"),
    excerpt: "Freedom, responsibility and the choices of ordinary life.",
    paragraphs: [
      "A free afternoon offers a book, a friend, or a few hours alone. What makes choosing hard is the wish that someone could tell us which one matters most.",
      "Existentialism begins with the situation we actually inhabit. Our time and circumstances limit our options, yet small decisions still give our lives direction.",
      "Remember a choice whose consequences you accepted. Describe the circumstances before giving the decision a name.",
    ],
    prompt:
      "Which small decision brought you closer to the person you want to be?",
    course: "self",
  },
  {
    id: "coffee",
    title: "A Coffee's Journey",
    heading: "How coffee entered city life",
    tag: "HISTORY",
    domain: "history",
    minutes: 4,
    image: require("../assets/discover/history.png"),
    excerpt: "Follow a familiar drink across ports and public spaces.",
    paragraphs: [
      "Trace a cup backward through roasting, shipping, growing, and picking. A familiar taste depends on a network of people who rarely meet.",
      "Cafés also gave city dwellers a place to linger. Look at the spacing between tables. Who can talk easily, and where can someone read alone?",
    ],
    prompt:
      "Which detail would you put on a museum label for your favorite café?",
    course: "city",
  },
  {
    id: "paris",
    title: "The Lost Generation",
    heading: "Writing in postwar Paris",
    tag: "LITERATURE",
    domain: "history",
    minutes: 6,
    image: require("../assets/discover/literature.png"),
    excerpt: "Writers who found their voice in post-war Paris cafes.",
    paragraphs: [
      "After the First World War, writers moved to Paris to work and live. A conversation in a bookshop or a phrase overheard in a café could become material for a novel.",
      "Calling writers a generation can hide their differences. Notice where a writer lets a small gesture carry the weight of a whole explanation.",
    ],
    prompt: "Which gesture would a friend recognize immediately?",
    course: "city",
  },
  {
    id: "jazz",
    title: "Jazz Origins",
    heading: "Improvising together",
    tag: "MUSIC",
    domain: "art",
    minutes: 7,
    image: require("../assets/discover/music.png"),
    excerpt: "Listen for the conversation between rhythm and improvisation.",
    paragraphs: [
      "Follow the bass line and quietly tap the pulse. Once the pattern feels familiar, a pause in the melody becomes unmistakable.",
      "Improvisation depends on listening. A player can pick up another musician’s phrase or leave room for an answer. Listen again, following a different instrument.",
    ],
    prompt: "Which pause made you anticipate the next note?",
    course: "looking",
  },
  {
    id: "stars",
    title: "Stardust",
    heading: "The history inside everyday matter",
    tag: "SCIENCE",
    domain: "philosophy",
    minutes: 3,
    image: require("../assets/discover/science.png"),
    excerpt: "Tracing the history of the elements around us.",
    paragraphs: [
      "Looking into the night sky also means looking back in time. The light reaching your eye has already made a long journey.",
      "Many elements in familiar objects formed inside stars. Imagine your cup as one temporary shape in that long history. What happens to your sense of the ordinary?",
    ],
    prompt: "Which everyday object makes you curious about its origins?",
    course: "self",
  },
  {
    id: "forest",
    title: "Forest Bathing",
    heading: "Practicing attention in the forest",
    tag: "NATURE",
    domain: "psychology",
    minutes: 3,
    image: require("../assets/discover/forest.png"),
    excerpt: "The Japanese practice of Shinrin-yoku for mental clarity.",
    paragraphs: [
      "Slow your pace. Listen for the faintest distant sound, then feel where your foot meets the path. Following one sense can make a familiar trail feel layered.",
      "Write one precise observation. Perhaps the wind turned the same leaf twice. Let the detail arrive before the explanation.",
    ],
    prompt: "Which sound would you stop to hear again?",
    course: "self",
  },
];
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
  cover: number;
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
