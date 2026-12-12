import { useRef, useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import {
  ActivityIndicator, Platform, RefreshControl, ScrollView, StyleSheet, Text, View,
  type ScrollViewProps,
} from "react-native";
import { usePreferences } from "../settings/Preferences";

const pullThreshold = 24;
const minimumSpinnerMs = 500;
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
  const dragActive = useRef(false);
  const lastPull = useRef(0);
  const loadingRef = useRef(false);
  const customPull = Platform.OS === "ios";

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

  // The gradient sits behind the transparent viewport and ends at the moving top edge.
  const gradientHeight = Math.ceil(pull);
  return (
    <View style={[styles.frame, { backgroundColor: exposedColor }]}>
      {customPull && gradientHeight > 0 && (
        <LinearGradient
          pointerEvents="none"
          colors={[exposedColor, pullToRefresh.edgeColor]}
          style={[styles.gradient, { height: gradientHeight + 1 }]}
        />
      )}
      <ScrollView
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
        onScroll={(event) => {
          if (customPull) {
            const distance = Math.max(0, -event.nativeEvent.contentOffset.y);
            if (dragActive.current) lastPull.current = distance;
            setPull(distance);
          }
          props.onScroll?.(event);
        }}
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
  gradient: { position: "absolute", top: 0, left: 0, right: 0 },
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
