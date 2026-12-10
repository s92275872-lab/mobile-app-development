import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { View, Share, Keyboard } from "react-native";
import { echo, sourceTitle } from "../../features/notes/companion";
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
import { storyById, courseById } from "../../data/explorations";
import { getArticle } from "../../data/catalog";
import { openStory } from "../../features/discover/StoryCard";
import { courseLink } from "../../features/learning/CourseCard";
import { CompanionAvatar } from "../../features/notes/PurpleCompanion";
export default function ThoughtPage() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    { library, update } = useLibrary(),
    [text, setText] = useState(""),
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
        <Txt size={17} line={27}>
          {t.text}
        </Txt>
        <Txt size={12} tone={theme.muted}>
          {new Date(t.at).toLocaleString("en-US")}
        </Txt>
        {t.source &&
          (storyById(t.source) ||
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
      <Txt size={21} serif>
        AI reflection
      </Txt>
      <Txt size={12} tone={theme.muted}>
        Offline preview · Saved on this device
      </Txt>
      {t.replies?.length ? (
        <>
          {t.replies.map((r, i) => (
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
                {r.role === "companion" ? "AI reflection" : "You"}
              </Txt>
              </View>
              <Txt>{r.text}</Txt>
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
            value={text}
            onChangeText={setText}
            placeholder="Write a reply…"
          />
          <Button disabled={!text.trim()} onPress={send}>
            Send reply
          </Button>
        </>
      ) : (
        <Button
          secondary
          onPress={() =>
            modify((n) => ({
              ...n,
              replies: [{ role: "companion", text: echo(n.text, n.source) }],
            }))
          }
        >
          Request a reflection
        </Button>
      )}
    </Page>
  );
}
