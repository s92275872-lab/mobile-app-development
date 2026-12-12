import { useEffect, useMemo, useRef, useState } from "react";
import { FlatList, Keyboard, Modal, Platform, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { topics, type Topic } from "../../data/topics";
import { ThemedView as View, ThemedPressable as Pressable, ThemedKeyboardAvoidingView as KeyboardAvoidingView } from "../settings/native";
import { usePreferences } from "../settings/Preferences";
import { Button, Field, Tap, Txt, u } from "./ui";
import TopicChoices from "./TopicChoices";
import { searchTopics } from "./search";

export default function TopicPicker({ open, selected, counts, resultCount, onSelect, onClear, onClose, onApply }: {
  open: boolean;
  selected: readonly string[];
  counts: ReadonlyMap<string, number>;
  resultCount: number;
  onSelect: (id: string) => void;
  onClear: () => void;
  onClose: () => void;
  onApply?: () => void;
}) {
  const { palette, language } = usePreferences();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const list = useRef<FlatList<Topic[]>>(null);
  useEffect(() => { if (open) { setQuery(""); setFocused(false); } }, [open]);
  useEffect(() => { if (open) list.current?.scrollToOffset({ offset: 0, animated: false }); }, [query, open]);
  const available = useMemo(() => searchTopics(query), [query]);
  const rows = useMemo(() => Array.from({ length: Math.ceil(available.length / 2) }, (_, i) => available.slice(i * 2, i * 2 + 2)), [available]);
  function close() { Keyboard.dismiss(); onClose(); }
  return <Modal visible={open} transparent animationType="fade" presentationStyle="overFullScreen" statusBarTranslucent onRequestClose={close}
    onShow={() => list.current?.scrollToOffset({ offset: 0, animated: false })}>
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 18,
        paddingTop: Math.max(insets.top, 16), paddingBottom: Math.max(insets.bottom, 16) }}>
      <Pressable accessible={false} importantForAccessibility="no" onPress={close}
        style={{ position: "absolute", inset: 0, backgroundColor: "rgba(24,18,34,0.42)" }} />
      <View accessibilityViewIsModal style={{ width: "100%", maxWidth: 520, height: Math.min(height * 0.82, 660), flexShrink: 1,
        backgroundColor: palette.bg, borderRadius: 24, overflow: "hidden", borderWidth: 1, borderColor: palette.border,
        boxShadow: "0 12px 40px rgba(24,18,34,0.20)" }}>
        <View style={{ padding: 20, paddingBottom: 14, gap: 12, borderBottomWidth: 1, borderBottomColor: palette.border }}>
          <View style={u.between}>
            <Txt serif size={26} accessibilityRole="header">All topics</Txt>
            <Tap label="Close topics" onPress={close} style={{ minWidth: 40, minHeight: 40, alignItems: "center", justifyContent: "center", marginRight: -8 }}>
              <Txt size={25} tone={palette.muted}>×</Txt>
            </Tap>
          </View>
          <Txt size={12} line={20} tone={palette.muted}>{onApply
            ? "Select topics, then apply them to your home recommendations."
            : "Select one or more topics, then close this window to read."}</Txt>
          <Field value={query} onChangeText={setQuery} placeholder={focused ? "Find an interest" : ""} accessibilityLabel="Find an interest"
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} autoCapitalize="none" returnKeyType="search"
            style={{ outlineWidth: 0, borderColor: focused ? "#D5D5DC" : palette.border }} />
          <View style={u.between}>
            <Txt size={11} tone={palette.muted} translate={false} accessibilityLiveRegion="polite">{language === "zh" ? `已选 ${selected.length} 个 · 共 ${topics.length} 个主题` : `${selected.length} selected · ${topics.length} topics`}</Txt>
            <Tap onPress={onClear} disabled={!selected.length} style={{ minHeight: 36, paddingHorizontal: 4, justifyContent: "center" }}>
              <Txt size={11} tone={palette.accent}>Clear filters</Txt>
            </Tap>
          </View>
        </View>
        <FlatList<Topic[]> ref={list} data={rows} keyExtractor={row => row[0].id} style={{ flex: 1 }}
          contentContainerStyle={{ padding: 18, paddingBottom: 20 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
          initialNumToRender={6} maxToRenderPerBatch={8}
          ItemSeparatorComponent={() => <View style={{ height: 9 }} />}
          renderItem={({ item }) => <TopicChoices topics={item} selected={selected} counts={counts} onSelect={onSelect} />}
          extraData={selected}
          ListEmptyComponent={<Txt size={13} line={22} tone={palette.muted}>No matching topics. Try another keyword.</Txt>} />
        <View style={{ padding: 18, paddingTop: 14, gap: 10, borderTopWidth: 1, borderTopColor: palette.border }}>
          <Txt size={11} tone={palette.muted} translate={false} accessibilityLiveRegion="polite">{language === "zh" ? `当前筛选匹配 ${resultCount} 篇文章` : `${resultCount} articles match your filters`}</Txt>
          <Button onPress={onApply ? () => { Keyboard.dismiss(); onApply(); } : close}>
            {onApply ? "Apply topics" : "Done"}
          </Button>
        </View>
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}
