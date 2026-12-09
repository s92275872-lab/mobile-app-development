import { useRef, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { View, Switch } from "react-native";
import { useLibrary } from "../state/library";
import { echo, sourceTitle } from "../features/notes/companion";
import {
  back,
  Button,
  Field,
  Page,
  Tag,
  Tap,
  Txt,
  u,
  theme,
} from "../features/discover/ui";
export default function Compose() {
  const { source, question, edit } = useLocalSearchParams<{
      source?: string;
      question?: string;
      edit?: string;
    }>(),
    { library, update } = useLibrary();
  const original = library.thoughts.find((t) => t.id === edit);
  const draftKey = edit ? "edit:" + edit : (source ?? "journal");
  const value = library.draftEntries[draftKey] ?? original?.text ?? "";
  function setValue(text: string) {
    update((old) => ({
      ...old,
      draftEntries: { ...old.draftEntries, [draftKey]: text },
    }));
  }
  const [ask, setAsk] = useState(library.companion),
    lock = useRef(false);
  function save() {
    if (!value.trim() || lock.current) return;
    lock.current = true;
    const at = Date.now(),
      text = value.trim();
    const note = original
      ? { ...original, text }
      : {
          id: "note-" + at,
          at,
          text,
          source,
          replies: ask
            ? [{ role: "companion" as const, text: echo(text, source) }]
            : [],
        };
    update((old) => {
      const drafts = { ...old.draftEntries };
      delete drafts[draftKey];
      return {
        ...old,
        draftEntries: drafts,
        thoughts: original
          ? old.thoughts.map((t) => (t.id === original.id ? note : t))
          : [note, ...old.thoughts],
      };
    });
    if (original) back();
    else if (!ask && !source) router.dismissTo("/notes");
    else router.replace({ pathname: "/thought/[id]", params: { id: note.id } });
  }
  return (
    <Page
      title={original ? "Edit entry" : "New entry"}
      right={
        <Button disabled={!value.trim()} onPress={save}>
          Done
        </Button>
      }
    >
      <Txt size={13} tone={theme.muted}>
        {new Date(original?.at ?? Date.now()).toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        })}
      </Txt>
      {(source || original?.source) && (
        <Tag>{sourceTitle(original?.source ?? source)}</Tag>
      )}
      {question && <Txt>{question}</Txt>}
      <Field
        multiline
        autoFocus
        value={value}
        onChangeText={setValue}
        placeholder="Start writing…"
        style={{
          minHeight: 220,
          fontSize: 17,
          lineHeight: 25,
          textAlignVertical: "top",
        }}
      />
      {!original && (
        <View style={[u.card, u.pad, u.between]}>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt medium>Request an AI reflection</Txt>
            <Txt size={12} tone={theme.muted}>
              Get a simulated reply with this entry.
            </Txt>
          </View>
          <Switch
            accessibilityLabel="Request an AI reflection"
            value={ask}
            onValueChange={setAsk}
            trackColor={{ true: theme.accent }}
          />
        </View>
      )}
    </Page>
  );
}
