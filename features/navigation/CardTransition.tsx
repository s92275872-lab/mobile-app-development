import { usePreferences } from "../settings/Preferences";
import { themedStyle } from "../settings/native";
import { ThemedView as View } from "../settings/native";
import { createContext, useContext, useEffect, useRef, useState, type ComponentRef, type PropsWithChildren, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Easing, StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { usePathname } from "expo-router";

type Rect = { x: number; y: number; width: number; height: number };
type Card = { path: string; rect: Rect; content: ReactNode; style?: StyleProp<ViewStyle>; at: number };
type Transition = {
  open: (card: Omit<Card, "at">, navigate: () => void) => void;
  take: (path: string) => Card | null;
  finish: (card: Card) => void;
};
const Context = createContext<Transition>({ open: (_, navigate) => navigate(), take: () => null, finish: () => {} });

export function CardTransitionProvider({ children }: PropsWithChildren) {
  const pending = useRef<Card | null>(null);
  const lockedUntil = useRef(0);
  const reduced = useRef(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => { reduced.current = value; });
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", (value) => { reduced.current = value; });
    return () => subscription.remove();
  }, []);
  const [api] = useState<Transition>(() => ({
    open(card, navigate) {
      if (Date.now() < lockedUntil.current) return;
      lockedUntil.current = Date.now() + 450;
      pending.current = !reduced.current && card.rect.width > 0 && card.rect.height > 0
        ? { ...card, at: Date.now() } : null;
      try { navigate(); } catch (error) { pending.current = null; lockedUntil.current = 0; throw error; }
    },
    take(path) {
      const card = pending.current;
      if (!card || card.path !== path || Date.now() - card.at > 10000) return null;
      return card;
    },
    finish(card) { if (pending.current === card) pending.current = null; },
  }));
  return <Context.Provider value={api}>{children}</Context.Provider>;
}

export function useCardTransition() { return useContext(Context); }

export function CardReveal({ children }: PropsWithChildren) {
  const path = usePathname();
  const { palette, dark } = usePreferences();
  const transition = useCardTransition();
  const [card] = useState(() => transition.take(path));
  const root = useRef<ComponentRef<typeof View>>(null);
  const [frame, setFrame] = useState<Rect | null>(null);
  const progress = useRef(new Animated.Value(card ? 0 : 1)).current;
  const [finished, setFinished] = useState(!card);
  useEffect(() => {
    if (!card || !frame) return;
    transition.finish(card);
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1, duration: 360, easing: Easing.bezier(0.22, 0.75, 0.25, 1), useNativeDriver: false,
    });
    animation.start(({ finished: completed }) => { if (completed) setFinished(true); });
    return () => animation.stop();
  }, [card, !!frame, progress]);
  if (!card) return <>{children}</>;
  const interpolate = (from: number, to: number) => progress.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
  return <View ref={root} collapsable={false}
    onLayout={() => { const bounds = root.current?.getBoundingClientRect(); if (bounds?.width && bounds.height) setFrame(bounds); }}
    onStartShouldSetResponderCapture={() => !finished}
    style={{ flex: 1, width: "100%", maxWidth: 560, alignSelf: "center", overflow: "hidden" }}>
    {frame && <Animated.View style={{ position: "absolute", overflow: "hidden", backgroundColor: palette.bg,
      left: interpolate(card.rect.x - frame.x, 0), top: interpolate(card.rect.y - frame.y, 0),
      width: interpolate(card.rect.width, frame.width), height: interpolate(card.rect.height, frame.height),
      borderRadius: interpolate(Number(StyleSheet.flatten(card.style)?.borderRadius ?? 16), 0) }}>
      <Animated.View pointerEvents={finished ? "auto" : "none"} style={{ width: frame.width, height: frame.height,
        transformOrigin: "top left", transform: [{ scale: interpolate(card.rect.width / frame.width, 1) }],
        opacity: progress.interpolate({ inputRange: [0, 0.2, 0.85, 1], outputRange: [0, 0, 1, 1] }) }}>
        {children}
      </Animated.View>
      {!finished && <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={[themedStyle(card.style, dark), { position: "absolute", left: 0, top: 0, width: card.rect.width, height: card.rect.height,
          minHeight: 0, flexGrow: 0, flexShrink: 0, margin: 0, transformOrigin: "top left",
          transform: [{ scale: interpolate(1, frame.width / card.rect.width) }],
          opacity: progress.interpolate({ inputRange: [0, 0.3, 0.8, 1], outputRange: [1, 1, 0, 0] }) }]}>
        {card.content}
      </Animated.View>}
    </Animated.View>}
  </View>;
}
