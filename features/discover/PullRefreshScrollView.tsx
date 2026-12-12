import { useMemo, useRef, useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import {
  ActivityIndicator, Animated, Platform, RefreshControl, ScrollView, StyleSheet, Text, View,
  type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewProps,
} from "react-native";
import { usePreferences } from "../settings/Preferences";

const pullThreshold = 24;
const minimumSpinnerMs = 500;
const gradientDepth = 100;
const accent = "#7556B5";

export type PullRefreshOptions = {
  refresh: () => Promise<void>;
  edgeColor: string;
  indicatorTop?: number;
};

type Props = ScrollViewProps & { pullToRefresh?: PullRefreshOptions };

export default function PullRefreshScrollView({ pullToRefresh, ...props }: Props) {
  const { dark, palette } = usePreferences();
  const exposedColor = dark ? palette.bg : "#FFFFFF";
  const [pull, setPull] = useState(0);
  const [loading, setLoading] = useState(false);
  const [scrollY] = useState(() => new Animated.Value(0));
  const dragActive = useRef(false);
  const lastPull = useRef(0);
  const loadingRef = useRef(false);
  const customPull = Platform.OS === "ios";
  const gradientY = useMemo(() => scrollY.interpolate({
    inputRange: [-1, 0],
    outputRange: [1, 0],
    extrapolateLeft: "extend",
    extrapolateRight: "clamp",
  }), [scrollY]);
  const { onScroll } = props;
  const trackPull = useMemo(() => customPull ? Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: true,
      listener: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const distance = Math.max(0, -event.nativeEvent.contentOffset.y);
        if (dragActive.current) lastPull.current = distance;
        setPull(distance);
        onScroll?.(event);
      },
    },
  ) : onScroll, [customPull, onScroll, scrollY]);

  async function startRefresh() {
    if (!pullToRefresh || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      await Promise.all([
        pullToRefresh.refresh().catch(() => {}),
        new Promise<void>((resolve) => setTimeout(resolve, minimumSpinnerMs)),
      ]);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }

  if (!pullToRefresh) return <ScrollView {...props} />;

  return (
    <View style={[styles.frame, { backgroundColor: exposedColor }]}>
      {customPull && (
        <Animated.View
          pointerEvents="none"
          style={[styles.gradient, { transform: [{ translateY: gradientY }] }]}
        >
          <LinearGradient
            colors={[exposedColor, pullToRefresh.edgeColor, pullToRefresh.edgeColor]}
            locations={[0, 0.98, 1]}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}
      <Animated.ScrollView
        {...props}
        style={[styles.scroll, props.style]}
        contentInsetAdjustmentBehavior="never"
        alwaysBounceVertical
        bounces
        overScrollMode="never"
        scrollEventThrottle={16}
        refreshControl={customPull ? undefined : (
          <RefreshControl
            refreshing={loading}
            onRefresh={startRefresh}
            colors={[palette.accent]}
            progressBackgroundColor={palette.surface}
          />
        )}
        onScrollBeginDrag={(event) => {
          dragActive.current = true;
          lastPull.current = 0;
          props.onScrollBeginDrag?.(event);
        }}
        onScroll={trackPull}
        onScrollEndDrag={(event) => {
          if (customPull && dragActive.current) {
            const distance = Math.max(lastPull.current, -event.nativeEvent.contentOffset.y);
            lastPull.current = 0;
            if (distance >= pullThreshold) void startRefresh();
          }
          dragActive.current = false;
          props.onScrollEndDrag?.(event);
        }}
      />
      {customPull && (loading || pull >= 8) && (
        <View
          pointerEvents="none"
          accessible={loading}
          accessibilityRole={loading ? "progressbar" : undefined}
          accessibilityLabel={loading ? "Refreshing cards" : undefined}
          style={[
            styles.indicator,
            {
              top: (pullToRefresh.indicatorTop ?? 8) + (loading ? 0 : Math.min(pull * 0.15, 10)),
              opacity: loading ? 1 : Math.min(pull / pullThreshold, 1),
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          {loading ? <ActivityIndicator color={palette.accent} size="small" /> : (
            <Text style={[styles.arrow, { color: palette.accent }]}>
              {pull >= pullThreshold ? "↑" : "↓"}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1, backgroundColor: "#FFFFFF" },
  // A small overlap keeps the seam covered even when the scroll offset is fractional.
  gradient: { position: "absolute", top: -gradientDepth, height: gradientDepth + 2, left: 0, right: 0 },
  scroll: { flex: 1 },
  indicator: {
    position: "absolute",
    alignSelf: "center",
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#D9C8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  arrow: { color: accent, fontSize: 19, lineHeight: 22, fontWeight: "600" },
});
