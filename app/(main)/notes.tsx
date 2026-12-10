import { useState } from "react";
import { router } from "expo-router";
import { View, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Button,
  Choices,
  Empty,
  Field,
  Tap,
  Txt,
  u,
  theme,
} from "../../features/discover/ui";
import { useLibrary } from "../../state/library";
import { sourceTitle, echo } from "../../features/notes/companion";
import { useRef } from "react";
import PurpleCompanion, { CompanionAvatar } from "../../features/notes/PurpleCompanion";
export default function Notes() {
  const [tab, setTab] = useState("Journal"),
    [query, setQuery] = useState(""),
    [message, setMessage] = useState("");
  const { library, update } = useLibrary(),
    { top } = useSafeAreaInsets();
  const thread = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const entries = library.thoughts.filter((t) =>
    (t.text + " " + sourceTitle(t.source))
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  function send() {
    const text = message.trim();
    if (!text) return;
    update((old) => ({
      ...old,
      chat: [
        ...old.chat,
        { role: "reader", text },
        { role: "companion", text: echo(text, undefined, old.chat.length / 2) },
      ],
    }));
    setMessage("");
  }
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[
        u.screen,
        { paddingTop: Math.max(16, top) + 12, paddingHorizontal: 16, gap: 14 },
      ]}
    >
      <View style={u.between}>
        <Txt serif accessibilityRole="header" size={30}>
          Notes
        </Txt>
        {tab === "Journal" && (
          <Button onPress={() => router.push("/compose")}>＋ New entry</Button>
        )}
      </View>
      <Choices items={["Journal", "AI Chat"]} active={tab} onChange={setTab} />
      {tab === "Journal" ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ gap: 12, paddingBottom: 20 }}
        >
          {!!library.thoughts.length && (
            <Field
              placeholder="Search entries"
              value={query}
              onChangeText={setQuery}
            />
          )}
          {!entries.length && (
            <Empty>
              {query
                ? "No matching entries."
                : "Your journal starts here. Tap New entry to write about your day."}
            </Empty>
          )}
          {entries.map((t) => (
            <Tap
              key={t.id}
              style={[u.card, u.pad]}
              onPress={() =>
                router.push({ pathname: "/thought/[id]", params: { id: t.id } })
              }
            >
              <Txt medium size={12} tone={theme.accent}>
                {new Date(t.at).toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </Txt>
              <Txt serif size={20} numberOfLines={4}>
                {t.text}
              </Txt>
              {t.source && (
                <Txt size={12} tone={theme.muted}>
                  {sourceTitle(t.source)}
                </Txt>
              )}
            </Tap>
          ))}
        </ScrollView>
      ) : (
        <>
          <Txt size={12} tone={theme.muted}>
            Offline preview · Simulated AI replies
          </Txt>
          <View style={{ flex: 1, minHeight: 0 }}>
          <ScrollView
            ref={thread}
            style={{ flex: 1 }}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() =>
              thread.current?.scrollToEnd({ animated: false })
            }
            contentContainerStyle={{ gap: 16, paddingBottom: 166 }}
          >
            {!library.chat.length && (
              <Empty>What would you like to explore today?</Empty>
            )}
            {library.chat.map((m, i) => (
              <View
                key={i}
                style={[
                  {
                    alignSelf: m.role === "reader" ? "flex-end" : "flex-start",
                    maxWidth: m.role === "reader" ? "88%" : "100%",
                    flexDirection: "row",
                    alignItems: "flex-start",
                    gap: 8,
                  },
                ]}
              >
                {m.role === "companion" && <CompanionAvatar />}
                <View style={[u.card, u.pad, { flexShrink: 1, backgroundColor: m.role === "reader" ? theme.chip : "white" }]}>
                <Txt medium size={11} tone={theme.deep}>
                  {m.role === "reader" ? "You" : "Beyond AI"}
                </Txt>
                <Txt>{m.text}</Txt>
                </View>
              </View>
            ))}
          </ScrollView>
          <PurpleCompanion replies={library.chat.filter((m) => m.role === "companion").length} />
          </View>
          <View style={[u.row, { paddingBottom: 10 }]}>
            <View style={{ flex: 1 }}>
              <Field
                placeholder="Message Beyond AI…"
                value={message}
                onChangeText={setMessage}
                onSubmitEditing={send}
                returnKeyType="send"
              />
            </View>
            <Button disabled={!message.trim()} onPress={send}>
              Send
            </Button>
          </View>
        </>
      )}
    </KeyboardAvoidingView>
  );
}
