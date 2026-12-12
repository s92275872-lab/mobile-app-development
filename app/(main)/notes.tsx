import { usePreferences } from "../../features/settings/Preferences";
import { surfaceColor } from "../../features/settings/palette";
import { ThemedView as View, ThemedKeyboardAvoidingView as KeyboardAvoidingView, ThemedPressable as Pressable, ThemedGradient as LinearGradient } from "../../features/settings/native";
import { useCallback, useState, useRef } from "react";
import { router, useFocusEffect } from "expo-router";

import Svg, { Path } from "react-native-svg";
import { ScrollView, Keyboard, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Button,
  Empty,
  Field,
  Tap,
  Txt,
  u,
  theme,
} from "../../features/discover/ui";
import { useLibrary } from "../../state/library";
import { UserAvatar } from "../../features/settings/Avatar";
import { useSourceTitle } from "../../features/notes/companion";
import { askStudyChat, maxStudyMessageLength, type StudyMessage } from "../../features/notes/studyChat";
import ChatMarkdown from "../../features/notes/ChatMarkdown";
import { useKeyboardUI } from "../../features/navigation/KeyboardUI";
import PurpleCompanion, { CompanionAvatar } from "../../features/notes/PurpleCompanion";
export default function Notes() {
  const { dark } = usePreferences();
  const [tab, setTab] = useState("Journal"),
    [query, setQuery] = useState(""),
    [message, setMessage] = useState(""),
    [searchFocused, setSearchFocused] = useState(false),
    [messageFocused, setMessageFocused] = useState(false);
  const { library, update } = useLibrary(),
    { top } = useSafeAreaInsets();
  const sourceTitle = useSourceTitle();
  const thread = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");
  const sendingRef = useRef(false);
  const history = useRef<StudyMessage[]>([]);
  const { keyboardOpen, setInputFocused } = useKeyboardUI();
  useFocusEffect(useCallback(() => () => setInputFocused(false), [setInputFocused]));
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
      </View>
      <View accessibilityRole="tablist" accessibilityLabel="Notes sections"
        style={{ flexDirection: "row", borderBottomWidth: 1, borderColor: "#E2D8ED" }}>
        {["Journal", "AI Chat"].map((item) => <Pressable key={item} accessibilityRole="tab"
          accessibilityLabel={item} accessibilityState={{ selected: tab === item }}
          onPress={() => { Keyboard.dismiss(); setInputFocused(false); setTab(item); }}
          style={{ flex: 1, alignItems: "center", justifyContent: "center", minHeight: 48,
            borderBottomWidth: 2, borderColor: tab === item ? "#9573BC" : "transparent" }}>
          <Txt size={13} medium tone={tab === item ? theme.accent : theme.muted}>{item}</Txt>
        </Pressable>)}
      </View>
      {tab === "Journal" ? (
        <View style={{ flex: 1, minHeight: 0, gap: 14 }}>
        <View style={[u.row, { gap: 10, alignItems: "center" }]}>
          <View style={[u.row, { flex: 1, minWidth: 0, height: 44, gap: 7, paddingLeft: 11,
            borderRadius: 13, backgroundColor: "rgba(255,255,255,.75)", borderWidth: 1,
            borderColor: searchFocused ? "#DADAE0" : "rgba(255,255,255,.95)" }]}>
            <Svg width={17} height={17} viewBox="0 0 20 20" aria-hidden>
              <Path d="M14 14L18 18M15 8.5a6.5 6.5 0 1 1-13 0a6.5 6.5 0 0 1 13 0Z"
                fill="none" stroke="#9A8CA8" strokeWidth={1.5} strokeLinecap="round" />
            </Svg>
            <Field accessibilityLabel="Search entries" placeholder="Search entries" value={query} onChangeText={setQuery}
              onFocus={() => { setSearchFocused(true); setInputFocused(true); }}
              onPressIn={() => setInputFocused(true)}
              onBlur={() => { setSearchFocused(false); setInputFocused(false); }}
              underlineColorAndroid="transparent" selectionColor={theme.accent}
              style={{ flex: 1, minWidth: 0, height: 42, fontSize: 13, paddingLeft: 0, paddingRight: 8,
                paddingVertical: 0, backgroundColor: "transparent", borderWidth: 0,
                ...(Platform.OS === "web" ? { outlineWidth: 0, outlineStyle: "solid" as const } : {}) }} />
          </View>
        <Tap label="New entry" onPress={() => router.push("/compose")}
          style={{ flexShrink: 0, borderRadius: 13, borderWidth: 1, borderColor: "rgba(255,255,255,.95)", overflow: "hidden",
            boxShadow: "0 3px 10px rgba(105,75,139,.08)" }}>
          <LinearGradient colors={["#F6F1FB", "#E7DBF2"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={[u.row, { height: 42, paddingHorizontal: 10, gap: 6 }]}>
              <View style={{ width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center",
                backgroundColor: "rgba(255,255,255,.8)" }}>
                <Txt size={19} line={24} tone="#8260AA">＋</Txt>
              </View>
              <Txt medium size={13} tone="#65458F">New entry</Txt>
          </LinearGradient>
        </Tap>
        </View>
        <ScrollView
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ gap: 12, paddingBottom: 32 }}
        >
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
                {new Date(t.at).toLocaleDateString((library.uiLanguage === "zh" ? "zh-CN" : "en-US"), {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </Txt>
              <Txt translate={false} serif size={20} numberOfLines={4}>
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
        </View>
      ) : (
        <>
          <View style={[u.between, { gap: 12 }]}>
            <Txt size={12} tone={theme.muted} style={{ flex: 1 }}>
              Ask about what you’re learning. Chat messages are sent to DeepSeek.
            </Txt>
            {!keyboardOpen && <PurpleCompanion compact replies={library.chat.filter((m) => m.role === "companion").length} />}
          </View>
          <View style={{ flex: 1, minHeight: 0 }}>
          <ScrollView
            ref={thread}
            style={{ flex: 1 }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            onLayout={() => { if (keyboardOpen) thread.current?.scrollToEnd({ animated: false }); }}
            onContentSizeChange={() =>
              thread.current?.scrollToEnd({ animated: false })
            }
            contentContainerStyle={{ gap: 20, paddingHorizontal: 2, paddingBottom: 20 }}
          >
            {!library.chat.length && (
              <Empty>What are you curious about today? Start with any topic you’d like to explore.</Empty>
            )}
            {library.chat.map((m, i) => (
              <View
                key={i}
                style={[
                  {
                    width: "100%",
                    flexDirection: m.role === "reader" ? "row-reverse" : "row",
                    alignItems: "flex-start",
                    gap: 10,
                  },
                ]}
              >
                {m.role === "companion" ? <CompanionAvatar size={36} roundedSquare />
                  : <UserAvatar size={36} radius={7} />}
                  <View accessible={m.role === "reader"} accessibilityLabel={m.role === "reader" ? `You: ${m.text}` : undefined}
                    style={{ maxWidth: "75%", flexShrink: 1, minWidth: 0, paddingHorizontal: 12, paddingVertical: 6,
                    borderRadius: 6, borderWidth: 0.5,
                    borderColor: m.role === "reader" ? "#DACBED" : "#EEE8F3",
                    backgroundColor: m.role === "reader" ? "#E6D9F4" : "#FFFFFF" }}>
                    <Svg width={6} height={12} viewBox="0 0 6 12" aria-hidden
                      style={{ position: "absolute", top: 11,
                        ...(m.role === "reader" ? { right: -5 } : { left: -5 }) }}>
                      <Path d={m.role === "reader" ? "M0 0L6 6L0 12Z" : "M6 0L0 6L6 12Z"}
                        fill={surfaceColor(m.role === "reader" ? "#E6D9F4" : "#FFFFFF", dark)} />
                    </Svg>
                    {m.role === "companion" ? <ChatMarkdown text={m.text} /> : <Txt translate={false} size={15} line={23}>{m.text}</Txt>}
                  </View>
              </View>
            ))}
          </ScrollView>
          </View>
          {!!chatError && <Txt size={12} tone={theme.muted} accessibilityRole="alert">{chatError}</Txt>}
          <View style={[u.row, { paddingBottom: 10 }]}>
            <View style={{ flex: 1 }}>
              <Field
                accessibilityLabel="Message Beyond AI"
                placeholder={messageFocused ? "Message Beyond AI…" : ""}
                onFocus={() => { setMessageFocused(true); setInputFocused(true); }}
                onPressIn={() => setInputFocused(true)}
                onBlur={() => { setMessageFocused(false); setInputFocused(false); }}
                underlineColorAndroid="transparent"
                selectionColor={theme.accent}
                style={{ borderColor: messageFocused ? "#DADAE0" : "#EEEAF3",
                  boxShadow: messageFocused ? "0 0 0 3px rgba(236,236,241,0.85)" : "none",
                  ...(Platform.OS === "web" ? { outlineWidth: 0, outlineStyle: "solid" as const } : {}) }}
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
