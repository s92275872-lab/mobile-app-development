import { ThemedView as View } from "../../features/settings/native";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Share, Keyboard } from "react-native";
import ContextChat from "../../features/notes/ContextChat";
import NoteSource from "../../features/notes/NoteSource";
import { maxStudyContextLength } from "../../features/notes/studyChat";
import { useLibrary, type Thought } from "../../state/library";
import {
  Button,
  Empty,
  Page,
  Tap,
  Txt,
  u,
  theme,
} from "../../features/discover/ui";
import { courseById } from "../../data/explorations";
import { useCards } from "../../state/cards";
import { getArticle } from "../../data/catalog";
import { openStory } from "../../features/discover/StoryCard";
import { courseLink } from "../../features/learning/CourseCard";
import { CompanionAvatar } from "../../features/notes/PurpleCompanion";
export default function ThoughtPage() {
  const { cards } = useCards();
  const { id } = useLocalSearchParams<{ id: string }>(),
    { library, update } = useLibrary(),
    [chatOpen, setChatOpen] = useState(false),
    [removing, setRemoving] = useState(false),
    [shareError, setShareError] = useState("");
  const t = library.thoughts.find((n) => n.id === id);
  if (!t)
    return (
      <Page title="Entry">
        <Empty>This entry has been removed.</Empty>
      </Page>
    );
  const modify = (fn: (old: Thought) => Thought) =>
    update((old) => ({
      ...old,
      thoughts: old.thoughts.map((n) => (n.id === id ? fn(n) : n)),
    }));
  return (
    <Page title="Journal entry">
      <View style={[u.card, u.pad]}>
        {t.source ? <NoteSource source={t.source} /> : <Txt size={12} tone={theme.muted}>Personal journal</Txt>}
        <Txt translate={false} size={17} line={27}>
          {t.text}
        </Txt>
        <Txt size={12} tone={theme.muted}>
          {new Date(t.at).toLocaleString((library.uiLanguage === "zh" ? "zh-CN" : "en-US"))}
        </Txt>
        {t.source &&
          (cards.some((card) => card.id === t.source) ||
            getArticle(t.source) ||
            courseById(t.source.slice(7))) && (
            <Tap
              onPress={() =>
                t.source!.startsWith("course:")
                  ? courseLink(t.source!.slice(7))
                  : openStory(t.source!)
              }
            >
              <Txt tone={theme.accent}>Return to source ›</Txt>
            </Tap>
          )}
        <View style={u.row}>
          <Tap
            onPress={() =>
              router.push({ pathname: "/compose", params: { edit: id } })
            }
          >
            <Txt tone={theme.accent}>Edit</Txt>
          </Tap>
          <Tap
            onPress={() =>
              void Share.share({ message: t.text }).catch(() =>
                setShareError("Sharing is unavailable on this device."),
              )
            }
          >
            <Txt tone={theme.accent}>Share</Txt>
          </Tap>
          <Tap onPress={() => setRemoving(!removing)}>
            <Txt tone={theme.muted}>Delete</Txt>
          </Tap>
        </View>
        {!!shareError && <Txt>{shareError}</Txt>}
      </View>
      {removing && (
        <View style={[u.card, u.pad]}>
          <Txt>Delete this entry and its replies?</Txt>
          <Button secondary onPress={() => setRemoving(false)}>
            Keep entry
          </Button>
          <Button
            onPress={() => {
              update((old) => ({
                ...old,
                thoughts: old.thoughts.filter((n) => n.id !== id),
              }));
              router.replace("/notes");
            }}
          >
            Delete entry
          </Button>
        </View>
      )}
      {!chatOpen ? (
        <Tap onPress={() => setChatOpen(true)} label="Chat about this entry"
          style={[u.row, { marginTop: 12, padding: 20, gap: 14,
            borderRadius: 18, backgroundColor: theme.chip }]}>
          <CompanionAvatar />
          <View style={{ flex: 1, gap: 7 }}>
            <Txt medium tone={theme.deep}>{t.replies?.length ? "Continue AI chat" : "Chat about this entry"}</Txt>
            <Txt size={12} line={19} tone={theme.muted}>Explore a thought from your journal, whenever you like.</Txt>
          </View>
          <Txt size={20} tone={theme.accent}>↗</Txt>
        </Tap>
      ) : (
        <>
          <View style={[u.between, { marginTop: 12 }]}>
            <Txt size={23} serif>Chat about this entry</Txt>
            <Tap label="Close AI chat" onPress={() => { Keyboard.dismiss(); setChatOpen(false); }}
              style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: 8 }}>
              <Txt size={12} tone={theme.accent}>Close</Txt>
            </Tap>
          </View>
          <ContextChat
            key={id}
            threadKey={`journal:${id}`}
            context={{
              kind: "journal",
              entry: t.text.slice(0, maxStudyContextLength),
              sourceId: t.source?.startsWith("course:") ? undefined : t.source,
            }}
            replies={t.replies ?? []}
            onReply={(messages) => modify((old) => ({ ...old, replies: [...(old.replies ?? []), ...messages] }))}
          />
          <Tap
            selected={!!t.warmed}
            onPress={() => modify((n) => ({ ...n, warmed: !n.warmed }))}
          >
            <Txt tone={theme.accent}>
              {t.warmed ? "♥ Helpful" : "♡ Helpful"}
            </Txt>
          </Tap>
        </>
      )}
    </Page>
  );
}
