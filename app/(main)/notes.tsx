import { useRef, useState } from "react";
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
import { useSourceTitle } from "../../features/notes/companion";
import { askStudyChat, maxStudyMessageLength, type StudyMessage } from "../../features/notes/studyChat";
import ChatMarkdown from "../../features/notes/ChatMarkdown";
import PurpleCompanion, { CompanionAvatar } from "../../features/notes/PurpleCompanion";
export default function Notes() {
  const sourceTitle = useSourceTitle();
  const [tab, setTab] = useState("Journal"),
    [query, setQuery] = useState(""),
    [message, setMessage] = useState("");
  const { library, update } = useLibrary(),
    { top } = useSafeAreaInsets();
  const thread = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");
  const sendingRef = useRef(false);
  const history = useRef<StudyMessage[]>([]);
  const entries = library.thoughts.filter((t) =>
    (t.text + " " + sourceTitle(t.source))
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  async function send() {
    const text = message.trim();
    if (!text || sendingRef.current) return;
    sendingRef.current = true;
    setSending(true);
    setChatError("");
    const messages: StudyMessage[] = [...history.current, { role: "user", content: text }];
    try {
      const { reply, inScope } = await askStudyChat(messages);
      if (inScope) {
        history.current = [
          ...messages,
          { role: "assistant" as const, content: reply.slice(0, maxStudyMessageLength) },
        ].slice(-8);
      }
      update((old) => ({
        ...old,
        chat: [...old.chat, { role: "reader", text }, { role: "companion", text: reply }],
      }));
      setMessage("");
    } catch (error) {
      setChatError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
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
            Ask about what you're learning. Chat messages are sent to DeepSeek.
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
              <Empty>What are you curious about today? Start with any topic you’d like to explore.</Empty>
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
                {m.role === "companion" ? <ChatMarkdown text={m.text} /> : <Txt>{m.text}</Txt>}
                </View>
              </View>
            ))}
          </ScrollView>
          <PurpleCompanion replies={library.chat.filter((m) => m.role === "companion").length} />
          </View>
          {!!chatError && (
            <Txt size={12} tone={theme.muted} accessibilityRole="alert">{chatError}</Txt>
          )}
          <View style={[u.row, { paddingBottom: 10 }]}>
            <View style={{ flex: 1 }}>
              <Field
                placeholder="Message Beyond AI…"
                value={message}
                onChangeText={setMessage}
                onSubmitEditing={send}
                editable={!sending}
                maxLength={maxStudyMessageLength}
                returnKeyType="send"
              />
            </View>
            <Button disabled={sending || !message.trim()} onPress={send}>
              {sending ? "Thinking…" : "Send"}
            </Button>
          </View>
        </>
      )}
    </KeyboardAvoidingView>
  );
}
