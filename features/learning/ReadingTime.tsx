import { useEffect } from "react";
import { AppState } from "react-native";
import { usePathname } from "expo-router";
import { useLibrary } from "../../state/library";
import { recordDailyRead } from "./history";
export default function ReadingTime() {
  const path = usePathname(),
    { update } = useLibrary();
  useEffect(() => {
    if (!/^\/(article|lesson)\//.test(path)) return;
    let since: number | null =
      AppState.currentState === "background" ||
      AppState.currentState === "inactive"
        ? null
        : Date.now();
    function checkpoint() {
      if (since === null) return;
      const seconds = Math.floor((Date.now() - since) / 1000);
      if (seconds > 0) {
        since += seconds * 1000;
        update((old) => ({
          ...old,
          readingSeconds: old.readingSeconds + seconds,
          ...(path.startsWith("/article/")
            ? { reads: recordDailyRead(old.reads, decodeURIComponent(path.split("/")[2]), Date.now()) }
            : { courseReads: recordDailyRead(old.courseReads, decodeURIComponent(path.split("/")[2]), Date.now()) }),
        }));
      }
    }
    const timer = setInterval(checkpoint, 15000);
    const subscription = AppState.addEventListener("change", (state) => {
      checkpoint();
      since = state === "active" ? Date.now() : null;
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
      checkpoint();
    };
  }, [path, update]);
  return null;
}
