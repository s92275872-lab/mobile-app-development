import { Fragment, useState } from "react";
import { Keyboard } from "react-native";
import type { Message } from "../../state/library";
import { Button, Field, Txt, theme, u } from "../discover/ui";
import { ThemedView as View } from "../settings/native";
import ChatMarkdown from "./ChatMarkdown";
import { startsNewTopic, topicHistory } from "./chatTopics";
import { CompanionAvatar } from "./PurpleCompanion";
import { askStudyChat, maxStudyMessageLength, type StudyContext } from "./studyChat";

const activeThreads = new Set<string>();

export default function ContextChat({ threadKey, context, replies, onReply }: {
  threadKey: string;
  context: StudyContext;
  replies: readonly Message[];
  onReply: (messages: Message[]) => void;
}) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function send() {
    const text = draft.trim();
    if (!text || sending) return;
    if (activeThreads.has(threadKey)) {
      setError("An answer is still on its way.");
      return;
    }
    activeThreads.add(threadKey);
    setSending(true);
    setError("");
    Keyboard.dismiss();
    const sentAt = Date.now();
    try {
      const { reply, inScope } = await askStudyChat([
        ...topicHistory(replies, sentAt, maxStudyMessageLength),
        { role: "user", content: text },
      ], context);
      onReply([
        { role: "reader", text, at: sentAt, newTopic: startsNewTopic(replies, sentAt) },
        { role: "companion", text: reply, at: Date.now(), inScope },
      ]);
      setDraft("");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      activeThreads.delete(threadKey);
      setSending(false);
    }
  }

  return (
    <View style={{ gap: 12 }}>
      <Txt size={12} tone={theme.muted}>
        {context.kind === "journal"
          ? "Your message includes this journal entry as context."
          : "Your message includes this card as context."}
      </Txt>
      {context.kind === "card" && (
        <Txt translate={false} medium size={13} tone={theme.deep}>{context.title}</Txt>
      )}
      {context.kind === "journal" && (
        <Txt size={12} tone={theme.muted}>When you send a message, this entry is shared with DeepSeek for the discussion.</Txt>
      )}
      {replies.map((message, index) => (
        <Fragment key={index}>
          {message.newTopic && <Txt size={12} tone={theme.muted}>New topic</Txt>}
          <View style={[u.card, u.pad, { backgroundColor: message.role === "companion" ? theme.chip : "white" }]}>
            <View style={u.row}>
              {message.role === "companion" && <CompanionAvatar />}
              <Txt medium size={11} tone={theme.deep}>
                {message.role === "reader" ? "You" : message.at === undefined ? "Earlier offline reply" : "Beyond AI"}
              </Txt>
            </View>
            {message.role === "companion" ? <ChatMarkdown text={message.text} /> : <Txt translate={false}>{message.text}</Txt>}
          </View>
        </Fragment>
      ))}
      {!!error && <Txt size={12} tone={theme.muted} accessibilityRole="alert">{error}</Txt>}
      <Field
        multiline
        accessibilityLabel={context.kind === "journal" ? "Message about this entry" : "Message about this card"}
        value={draft}
        onChangeText={setDraft}
        maxLength={maxStudyMessageLength}
        editable={!sending}
        placeholder="Write a reply…"
      />
      <Button disabled={sending || !draft.trim()} onPress={send}>
        {sending ? "Thinking…" : "Send reply"}
      </Button>
    </View>
  );
}
