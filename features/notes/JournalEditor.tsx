import { ThemedView as View } from "../settings/native";
import { useEffect, useRef, useState } from "react";
import { router } from "expo-router";
import { Platform } from "react-native";
import { useLibrary } from "../../state/library";
import { useSourceTitle } from "./companion";
import {
  back,
  Button,
  Field,
  Page,
  Tag,
  Txt,
  theme,
} from "../discover/ui";
export default function JournalEditor({ source, question, edit, embedded = false }: {
  source?: string;
  question?: string;
  edit?: string;
  embedded?: boolean;
}) {
  const { library, update } = useLibrary();
  const sourceTitle = useSourceTitle();
  const [focused, setFocused] = useState(false);
  const original = library.thoughts.find((t) => t.id === edit);
  const draftKey = edit ? "edit:" + edit : (source ?? "journal");
  const value = library.draftEntries[draftKey] ?? original?.text ?? "";
  function setValue(text: string) {
    update((old) => ({
      ...old,
      draftEntries: { ...old.draftEntries, [draftKey]: text },
    }));
  }
  const lock = useRef(false);
  useEffect(() => {
    if (!value.trim()) lock.current = false;
  }, [value]);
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
          replies: [],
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
    else if (embedded) router.push({ pathname: "/thought/[id]", params: { id: note.id } });
    else router.replace({ pathname: "/thought/[id]", params: { id: note.id } });
  }
  const fields = <>
      <Txt size={13} tone={theme.muted}>
        {new Date(original?.at ?? Date.now()).toLocaleDateString((library.uiLanguage === "zh" ? "zh-CN" : "en-US"), {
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
        accessibilityLabel="Journal entry"
        underlineColorAndroid="transparent"
        selectionColor={theme.accent}
        value={value}
        onChangeText={setValue}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={focused ? "Start writing…" : ""}
        style={{
          minHeight: 220,
          fontSize: 17,
          lineHeight: 25,
          textAlignVertical: "top",
          borderColor: focused ? "#DADAE0" : "#EEEAF3",
          boxShadow: focused ? "0 0 0 3px rgba(236,236,241,0.85)" : "none",
          ...(Platform.OS === "web" ? { outlineWidth: 0, outlineStyle: "solid" as const } : {}),
        }}
      />
    </>;
  return embedded ? (
    <View style={{ paddingHorizontal: 24, paddingTop: 28, gap: 20 }}>
      <Txt serif size={30} accessibilityRole="header">Your journal</Txt>
      {fields}
      <View style={{ alignSelf: "flex-end" }}>
        <Button disabled={!value.trim()} onPress={save}>Save entry</Button>
      </View>
    </View>
  ) : (
    <Page title={original ? "Edit entry" : "New entry"}
      right={<Button disabled={!value.trim()} onPress={save}>Done</Button>}>
      {fields}
    </Page>
  );
}
