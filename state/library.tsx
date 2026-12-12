import Storage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type PropsWithChildren,
  type SetStateAction,
} from "react";

import type { Domain, Photo } from "../data/catalog";
import type { ReadingMark } from "../features/reading/marks";
import type { Appearance, InterfaceLanguage } from "../features/settings/palette";

type Entry = { id: string; at: number };
export type Discovery = Entry & {
  taskId: string;
  observation: string;
  question: string;
  photo?: Photo;
};
export type Message = {
  role: "reader" | "companion";
  text: string;
  at?: number;
  newTopic?: boolean;
  inScope?: boolean;
};
export type Thought = Entry & {
  text: string;
  source?: string;
  replies?: Message[];
  warmed?: boolean;
};
export type Progress = { current: number; completed: number[]; at: number };
export interface Library {
  uiLanguage: InterfaceLanguage;
  appearance: Appearance;
  annotations: Record<string, ReadingMark[]>;
  draftEntries: Record<string, string>;
  chat: Message[];
  cardChats: Record<string, Message[]>;
  progress: Record<string, Progress>;
  readingSeconds: number;
  displayName: string;
  avatarUri: string | null;
  companion: boolean;
  readingScale: number;
  interests: Domain[];
  reads: Entry[];
  courseReads: Entry[];
  bookmarks: Entry[];
  topics: Domain[];
  discoveries: Discovery[];
  thoughts: Thought[];
}
const empty: Library = {
  uiLanguage: "en",
  appearance: "light",
  annotations: {},
  readingSeconds: 0,
  progress: {},
  displayName: "Explorer",
  avatarUri: null,
  companion: false,
  chat: [],
  cardChats: {},
  draftEntries: {},
  readingScale: 1,
  interests: [],
  reads: [],
  courseReads: [],
  bookmarks: [],
  topics: [],
  discoveries: [],
  thoughts: [],
};
const key = "beyond.library.v1";
const Context = createContext<{
  library: Library;
  storageFailed: boolean;
  update: Dispatch<SetStateAction<Library>>;
} | null>(null);
export function LibraryProvider({ children }: PropsWithChildren) {
  const [library, update] = useState(empty);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const writes = useRef(Promise.resolve());
  useEffect(() => {
    let active = true;
    Storage.getItem(key)
      .then((raw) => {
        if (!active || !raw) return;
        const data = JSON.parse(raw);
        if (
          data &&
          [
            "interests",
            "reads",
            "bookmarks",
            "topics",
            "discoveries",
            "thoughts",
          ].every((field) => Array.isArray(data[field]))
        )
          update({ ...empty, ...data });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    writes.current = writes.current
      .then(() => Storage.setItem(key, JSON.stringify(library)))
      .then(
        () => setFailed(false),
        () => setFailed(true),
      );
  }, [library, ready]);
  if (!ready) return null;
  return (
    <Context.Provider value={{ library, update, storageFailed: failed }}>
      {children}
    </Context.Provider>
  );
}
export function useLibrary() {
  const context = useContext(Context);
  if (!context) throw new Error("Missing LibraryProvider");
  return context;
}
export function toggle<T>(items: T[], item: T) {
  return items.includes(item)
    ? items.filter((i) => i !== item)
    : [...items, item];
}
export function toggleBookmark(library: Library, id: string): Library {
  const exists = library.bookmarks.some((b) => b.id === id);
  return {
    ...library,
    bookmarks: exists
      ? library.bookmarks.filter((b) => b.id !== id)
      : [{ id, at: Date.now() }, ...library.bookmarks],
  };
}
