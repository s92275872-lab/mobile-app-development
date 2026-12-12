import { ThemedView as View } from "../../features/settings/native";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Share, Keyboard } from "react-native";
import { echo, useSourceTitle } from "../../features/notes/companion";
import { useLibrary, type Thought } from "../../state/library";
import {
  Button,
  Empty,
  Field,
  Page,
  Tag,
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
  const sourceTitle = useSourceTitle();
  const { cards } = useCards();
  const { id } = useLocalSearchParams<{ id: string }>(),
    { library, update } = useLibrary(),
    [text, setText] = useState(""),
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
  function openChat() {
    if (!t!.replies?.length) modify((n) => ({
      ...n,
      replies: n.replies?.length ? n.replies : [{ role: "companion", text: echo(n.text, n.source) }],
    }));
    setChatOpen(true);
  }
  function send() {
    const ask = text.trim();
    if (!ask) return;
    modify((n) => ({
      ...n,
      replies: [
        ...(n.replies ?? []),
        { role: "reader", text: ask },
        {
          role: "companion",
          text: echo(
            ask,
            n.source,
            Math.floor((n.replies?.length ?? 0) / 2) + 1,
          ),
        },
      ],
    }));
    setText("");
    Keyboard.dismiss();
  }
  return (
    <Page title="Journal entry">
      <View style={[u.card, u.pad]}>
        <Tag>{sourceTitle(t.source)}</Tag>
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
        <Tap onPress={openChat} label="Chat about this entry"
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
          <Txt size={12} tone={theme.muted}>Offline preview · Simulated AI replies</Txt>
          {(t.replies ?? []).map((r, i) => (
            <View
              key={i}
              style={[
                u.card,
                u.pad,
                {
                  backgroundColor:
                    r.role === "companion" ? theme.chip : "white",
                },
              ]}
            >
              <View style={u.row}>
              {r.role === "companion" && <CompanionAvatar />}
              <Txt medium size={11} tone={theme.deep}>
                {r.role === "companion" ? "Beyond AI" : "You"}
              </Txt>
              </View>
              <Txt translate={false}>{r.text}</Txt>
            </View>
          ))}
          <Tap
            selected={!!t.warmed}
            onPress={() => modify((n) => ({ ...n, warmed: !n.warmed }))}
          >
            <Txt tone={theme.accent}>
              {t.warmed ? "♥ Helpful" : "♡ Helpful"}
            </Txt>
          </Tap>
          <Field
            multiline
            accessibilityLabel="Message about this entry"
            value={text}
            onChangeText={setText}
            placeholder="Write a reply…"
          />
          <Button disabled={!text.trim()} onPress={send}>
            Send reply
          </Button>
        </>
      )}
    </Page>
  );
}
