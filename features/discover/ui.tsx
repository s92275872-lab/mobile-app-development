import type { PropsWithChildren, ReactNode } from "react";
import { router } from "expo-router";
import { Image as FigmaImage } from "expo-image";
import {
  View,
  Text,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  type TextProps,
  type StyleProp,
  type ViewStyle,
  type TextInputProps,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PullRefreshScrollView, { type PullRefreshOptions } from "./PullRefreshScrollView";
export const theme = {
  bg: "#F4F1FA",
  ink: "#342C43",
  muted: "#70677A",
  accent: "#7556B5",
  chip: "#EAE3F5",
  deep: "#513B7D",
  card: "rgba(255,255,255,.47)",
};
export const u = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.bg,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  between: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  card: {
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,.72)",
    backgroundColor: theme.card,
    overflow: "hidden",
  },
  stack: { gap: 12 },
  pad: { padding: 16, gap: 10 },
});
export function Txt({
  children,
  size = 14,
  serif = false,
  medium = false,
  tone = theme.ink,
  line,
  style,
  ...rest
}: TextProps & {
  size?: number;
  serif?: boolean;
  medium?: boolean;
  tone?: string;
  line?: number;
}) {
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: serif
            ? medium
              ? "NewsreaderMedium"
              : "Newsreader"
            : medium
              ? "InterMedium"
              : "Inter",
          fontSize: size,
          lineHeight: line ?? Math.ceil(size * 1.32),
          color: tone,
          includeFontPadding: false,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Tap({
  children,
  onPress,
  label,
  style,
  selected,
  disabled = false,
}: PropsWithChildren<{
  onPress: () => void;
  label?: string;
  style?: StyleProp<ViewStyle>;
  selected?: boolean;
  disabled?: boolean;
}>) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        style,
        { opacity: disabled ? 0.45 : pressed ? 0.78 : 1 },
      ]}
    >
      {children}
    </Pressable>
  );
}
export function Button({
  children,
  onPress,
  disabled = false,
  secondary = false,
}: PropsWithChildren<{
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
}>) {
  return (
    <Tap
      onPress={onPress}
      disabled={disabled}
      style={{
        paddingHorizontal: 16,
        paddingVertical: 11,
        borderRadius: 22,
        alignItems: "center",
        backgroundColor: secondary ? theme.chip : theme.accent,
      }}
    >
      <Txt medium tone={secondary ? theme.deep : "white"}>
        {children}
      </Txt>
    </Tap>
  );
}
export function Tag({
  children,
  large = false,
}: PropsWithChildren<{ large?: boolean }>) {
  return (
    <View
      style={{
        alignSelf: "flex-start",
        paddingHorizontal: large ? 10 : 7,
        paddingVertical: 3,
        backgroundColor: theme.chip,
        borderRadius: 14,
      }}
    >
      <Txt medium size={large ? 11 : 9} tone={theme.deep}>
        {children}
      </Txt>
    </View>
  );
}
export function Field(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={theme.muted}
      {...props}
      style={[
        {
          paddingHorizontal: 15,
          paddingVertical: 12,
          borderRadius: 15,
          backgroundColor: "white",
          color: theme.ink,
          fontFamily: "Inter",
          fontSize: 15,
          borderWidth: 1,
          borderColor: theme.chip,
        },
        props.style,
      ]}
    />
  );
}
export function back() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}
export function Picture({
  asset,
  w,
  h,
  tint,
}: {
  asset: number;
  w: number;
  h: number;
  tint?: string;
}) {
  return (
    <FigmaImage
      source={asset}
      contentFit="fill"
      tintColor={tint}
      style={{ width: w, height: h }}
    />
  );
}
export function Page({
  children,
  title,
  subtitle,
  tab = false,
  right,
  stableScrollbar = false,
  pullToRefresh,
  scrollEnabled = true,
  overlay,
  bottomSpace = 32,
}: PropsWithChildren<{
  title: string;
  subtitle?: string;
  tab?: boolean;
  right?: ReactNode;
  stableScrollbar?: boolean;
  pullToRefresh?: PullRefreshOptions;
  scrollEnabled?: boolean;
  overlay?: ReactNode;
  bottomSpace?: number;
}>) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View
      style={[
        u.screen,
        { paddingTop: Math.max(top, 16), paddingBottom: tab ? 0 : bottom },
      ]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <PullRefreshScrollView
          scrollEnabled={scrollEnabled}
          pullToRefresh={pullToRefresh}
          style={Platform.OS === "web" && stableScrollbar
            ? ({ scrollbarGutter: "stable" } as ViewStyle & { scrollbarGutter: string })
            : undefined}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            padding: 16, paddingBottom: bottomSpace, gap: 16,
            backgroundColor: pullToRefresh ? theme.bg : undefined,
            flexGrow: pullToRefresh ? 1 : undefined,
          }}
        >
          <View style={u.between}>
            <View style={{ flex: 1, gap: 6 }}>
              {!tab && (
                <Tap
                  onPress={back}
                  label="Back"
                  style={{ alignSelf: "flex-start", paddingVertical: 6 }}
                >
                  <Txt tone={theme.accent}>‹ Back</Txt>
                </Tap>
              )}
              <Txt accessibilityRole="header" size={30} serif>
                {title}
              </Txt>
              {subtitle && <Txt tone={theme.muted}>{subtitle}</Txt>}
            </View>
            {right}
          </View>
          {children}
        </PullRefreshScrollView>
      </KeyboardAvoidingView>
      {overlay}
    </View>
  );
}
export function Choices({
  items,
  active,
  onChange,
}: {
  items: string[];
  active: string | string[];
  onChange: (name: string) => void;
}) {
  return (
    <View style={[u.row, { flexWrap: "wrap" }]}>
      {items.map((v) => (
        <Tap
          key={v}
          selected={Array.isArray(active) ? active.includes(v) : v === active}
          onPress={() => onChange(v)}
          style={{
            borderRadius: 20,
            backgroundColor: (Array.isArray(active) ? active.includes(v) : v === active)
              ? theme.accent : "white",
            paddingVertical: 8,
            paddingHorizontal: 13,
          }}
        >
          <Txt size={13} tone={(Array.isArray(active) ? active.includes(v) : v === active) ? "white" : theme.deep}>
            {v}
          </Txt>
        </Tap>
      ))}
    </View>
  );
}
export function Empty({ children }: PropsWithChildren) {
  return (
    <View style={[u.card, u.pad]}>
      <Txt tone={theme.muted}>{children}</Txt>
    </View>
  );
}
