import { ThemedPressable as Pressable, ThemedView as View } from "../settings/native";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { AccessibilityInfo, Animated, AppState, Easing } from "react-native";
import Svg, { Defs, Ellipse, Path, RadialGradient, Stop } from "react-native-svg";
import { Txt, theme } from "../discover/ui";

type Gesture = "wave" | "nod" | "hop";
const gestures: Gesture[] = ["wave", "nod", "hop"];
const captions = { wave: "Hello there!", nod: "A little nod for you", hop: "A little happy hop" };

// Layered vector artwork keeps the hands independently movable on web and native.
function Creature({ size, hand, expression, gesture = "wave" }: {
  size: number; hand?: Animated.Value; expression?: Animated.Value; gesture?: Gesture;
}) {
  const id = useId().replace(/:/g, "");
  const [face, setFace] = useState(0);
  useEffect(() => {
    if (!expression) return;
    // Avoid Animated's native-view-only props being forwarded to SVG DOM nodes.
    const listener = expression.addListener(({ value }) => setFace(value));
    return () => expression.removeListener(listener);
  }, [expression]);
  const eyeHeight = 6.9 + ((gesture === "nod" ? 1.6 : gesture === "wave" ? 7.2 : 6.2) - 6.9) * face;
  return (
    <View style={{ width: size, height: size * 1.04 }} pointerEvents="none" aria-hidden>
      <Svg width={size} height={size * 1.04} viewBox="0 0 120 125" style={{ position: "absolute" }}>
        <Defs>
          <RadialGradient id={`${id}-shadow`}>
            <Stop offset="0" stopColor="#9270BD" stopOpacity={0.28} />
            <Stop offset="1" stopColor="#9270BD" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={61} cy={111} rx={49} ry={7} fill={`url(#${id}-shadow)`} />
      </Svg>
      {[false, true].map((right) => (
        <Animated.View key={String(right)} style={{
          position: "absolute", left: size * (right ? 0.74 : 0.08), top: size * 0.61,
          width: size * 0.18, height: size * 0.26,
          transformOrigin: "50% 20%",
          transform: [{ rotate: !right && hand ? hand.interpolate({ inputRange: [0, 1], outputRange: ["15deg", "115deg"] }) : right ? "-15deg" : "15deg" }],
        }}>
          <Svg width="100%" height="100%" viewBox="0 0 30 42">
            <Defs>
              <RadialGradient id={`${id}-arm-${right}`} cx="30%" cy="30%" r="85%">
                <Stop offset="0" stopColor="#D3ACF4" /><Stop offset="0.6" stopColor="#BE8DE4" /><Stop offset="1" stopColor="#A675D1" />
              </RadialGradient>
            </Defs>
            <Ellipse cx={15} cy={21} rx={12} ry={16} fill={`url(#${id}-arm-${right})`} />
          </Svg>
        </Animated.View>
      ))}
      <Svg width={size} height={size * 1.04} viewBox="0 0 120 125" style={{ position: "absolute" }}>
        <Defs>
          <RadialGradient id={`${id}-body`} cx="35%" cy="25%" r="85%">
            <Stop offset="0" stopColor="#E5C5FF" /><Stop offset="0.4" stopColor="#CCA0EF" />
            <Stop offset="1" stopColor="#B781DB" />
          </RadialGradient>
          <RadialGradient id={`${id}-eye`} cx="33%" cy="24%" r="80%">
            <Stop offset="0" stopColor="#625267" /><Stop offset="0.32" stopColor="#241D2B" /><Stop offset="1" stopColor="#100D17" />
          </RadialGradient>
        </Defs>
        <Ellipse cx={60} cy={64} rx={45} ry={45} fill={`url(#${id}-body)`} />
        <Path d="M27 48 C31 33 44 25 60 25" fill="none" stroke="#F5E7FF" strokeWidth={4} strokeLinecap="round" opacity={0.18} />
        <Ellipse cx={44} cy={57} rx={8.3} ry={eyeHeight}
          transform="rotate(-13 44 57)" fill={`url(#${id}-eye)`} />
        <Ellipse cx={79} cy={60} rx={8.1} ry={eyeHeight}
          transform="rotate(15 79 60)" fill={`url(#${id}-eye)`} />
        <Ellipse cx={41} cy={54} rx={2.7} ry={1.4} fill="white" opacity={gesture === "nod" ? 0.85 * (1 - face) : 0.85} />
        <Ellipse cx={76} cy={57} rx={2.6} ry={1.4} fill="white" opacity={gesture === "nod" ? 0.85 * (1 - face) : 0.85} />
        <Ellipse cx={34} cy={69} rx={6} ry={2.5} fill="#F4C3EE" opacity={0.3} />
        <Ellipse cx={88} cy={72} rx={6} ry={2.5} fill="#F4C3EE" opacity={0.3} />
        <Path d="M57 67 Q61 63 65 67" fill="none" stroke="#31203E" strokeWidth={3.6} strokeLinecap="round"
          opacity={1 - face} />
        {expression && <Path
          d={gesture === "hop" ? "M55 66 Q61 68 67 66 Q67 77 61 77 Q55 77 55 66Z" : gesture === "nod" ? "M56 67 Q61 74 66 67" : "M54 66 Q61 77 68 66"}
          fill={gesture === "hop" ? "#31203E" : "none"} stroke="#31203E" strokeWidth={gesture === "hop" ? 1.5 : 3.2}
          strokeLinecap="round" strokeLinejoin="round" opacity={face} />}
      </Svg>
    </View>
  );
}

export function CompanionAvatar({ size = 42, roundedSquare = false }: { size?: number; roundedSquare?: boolean } = {}) {
  return (
    <View accessibilityLabel="Beyond AI purple companion" accessibilityRole="image" style={{
      width: size, height: size, borderRadius: roundedSquare ? 7 : size / 2, backgroundColor: "#F4ECFC",
      borderWidth: 1, borderColor: "#E6D8F3", alignItems: "center", justifyContent: "center", flexShrink: 0,
    }}><Creature size={size - 6} /></View>
  );
}

export default function PurpleCompanion({ replies, compact = false }: { replies: number; compact?: boolean }) {
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(AppState.currentState === "active");
  const [reduced, setReduced] = useState(true);
  const [paused, setPaused] = useState(false);
  const [caption, setCaption] = useState("Tap to say hello");
  const [gesture, setGesture] = useState<Gesture>("wave");
  const wave = useRef(new Animated.Value(0)).current;
  const nod = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const idle = useRef(new Animated.Value(0)).current;
  const expression = useRef(new Animated.Value(0)).current;
  const sequence = useRef<Animated.CompositeAnimation | null>(null);
  const next = useRef(0), previousReplies = useRef(replies);
  const motion = focused && active && !reduced && !paused;
  useFocusEffect(useCallback(() => { setFocused(true); return () => setFocused(false); }, []));
  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (mounted) setReduced(value); }).catch(() => {});
    const preference = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    const app = AppState.addEventListener("change", (state) => setActive(state === "active"));
    return () => { mounted = false; preference.remove(); app.remove(); };
  }, []);
  const reset = useCallback(() => {
    sequence.current?.stop(); wave.setValue(0); nod.setValue(0); hop.setValue(0); expression.setValue(0);
  }, [wave, nod, hop, expression]);
  useEffect(() => {
    if (!motion) { reset(); idle.setValue(0); return; }
    const float = Animated.loop(Animated.sequence([
      Animated.timing(idle, { toValue: -3, duration: 1600, useNativeDriver: true, isInteraction: false }),
      Animated.timing(idle, { toValue: 0, duration: 1600, useNativeDriver: true, isInteraction: false }),
    ]));
    float.start();
    return () => { float.stop(); idle.setValue(0); reset(); };
  }, [motion, idle, reset]);
  const play = useCallback((gesture: Gesture) => {
    reset(); setGesture(gesture); setCaption(captions[gesture]);
    if (!motion) { expression.setValue(1); if (gesture === "wave") wave.setValue(0.7); return; }
    const value = gesture === "wave" ? wave : gesture === "nod" ? nod : hop;
    const frames = gesture === "wave" ? [0.85, 0.5, 1, 0.5, 0.9, 0] : gesture === "nod" ? [0.65, 0, 0.4, 0] : [1, 0, 0.55, 0];
    const duration = gesture === "wave" ? 160 : gesture === "nod" ? 150 : 190;
    sequence.current = Animated.parallel([
      Animated.sequence(frames.map((toValue) => Animated.timing(value, {
        toValue, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true, isInteraction: false,
      }))),
      Animated.sequence([
        Animated.timing(expression, { toValue: 1, duration: 130, useNativeDriver: false, isInteraction: false }),
        Animated.delay(frames.length * duration - 260),
        Animated.timing(expression, { toValue: 0, duration: 130, useNativeDriver: false, isInteraction: false }),
      ]),
    ]);
    sequence.current.start();
  }, [motion, reset, wave, nod, hop, expression]);
  useEffect(() => {
    if (replies > previousReplies.current) play("hop");
    previousReplies.current = replies;
  }, [replies, play]);
  return (
    <View style={compact ? { width: 64, alignItems: "center" }
      : { position: "absolute", right: 0, bottom: 0, width: 128, alignItems: "center" }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Animate purple companion"
        accessibilityHint={compact ? "Tap for an action. Long press to pause or resume motion." : "Tap for a wave, a nod, or a happy hop"}
        onPress={() => play(gestures[next.current++ % gestures.length])}
        onLongPress={compact ? () => setPaused((old) => !old) : undefined}
        style={{ width: compact ? 64 : 116, height: compact ? 58 : 112, alignItems: "center", justifyContent: "center" }}>
        <Animated.View style={{ transform: [
          { translateY: Animated.add(Animated.add(idle, nod.interpolate({ inputRange: [0, 1], outputRange: [0, 2] })), hop.interpolate({ inputRange: [0, 1], outputRange: [0, compact ? -7 : -16] })) },
          { rotate: nod.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "3deg"] }) },
        ] }}><Creature size={compact ? 52 : 100} hand={wave} expression={expression} gesture={gesture} /></Animated.View>
      </Pressable>
      {!compact && <Txt size={10} tone={theme.muted}>{caption}</Txt>}
      {!compact && !reduced && <Pressable accessibilityRole="button" accessibilityLabel={paused ? "Resume companion motion" : "Pause companion motion"}
        onPress={() => setPaused((old) => !old)} style={{ paddingHorizontal: 12, paddingVertical: 7 }}>
        <Txt size={10} tone={theme.accent}>{paused ? "Resume motion" : "Pause motion"}</Txt>
      </Pressable>}
    </View>
  );
}
