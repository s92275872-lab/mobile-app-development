import type { PropsWithChildren } from "react";
import Svg, { Path } from "react-native-svg";
import { ThemedView as View } from "./native";
import { Tap, Txt, u } from "../discover/ui";
import { usePreferences } from "./Preferences";

const paths = {
  settings: "M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8ZM9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1Z",
  language: "M3 5h12M9 3v2M5 5q1 8 9 10M13 5q-1 7-9 11M14 21l4-11 4 11M15.5 17h5",
  appearance: "M20 14a8 8 0 0 1-10-10 8.5 8.5 0 1 0 10 10Z",
  reading: "M3 4h7q2 0 2 2q0-2 2-2h7v15h-7q-2 0-2 2q0-2-2-2H3ZM12 6v15",
  interests: "M12 21S3 16 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 7-9 12-9 12Z",
  bookmark: "M6 3h12v18l-6-4-6 4Z",
  history: "M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l4 2",
  notes: "M5 3h14v18H5ZM8 8h8M8 12h8M8 16h5",
  data: "M4 5q8-5 16 0v14q-8 5-16 0ZM4 5q8 5 16 0M4 12q8 5 16 0",
  help: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM9 8a3 3 0 1 1 5 2c-2 1-2 2-2 4M12 17v1",
  profile: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 8 0 0 1 16 0v2",
};
export type SettingIcon = keyof typeof paths;
export function SettingsIcon({ name }: { name: SettingIcon }) {
  const { palette } = usePreferences();
  return <Svg width={21} height={21} viewBox="0 0 24 24" aria-hidden>
    <Path d={paths[name]} fill="none" stroke={palette.accent} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}
export function SettingsGroup({ title, children }: PropsWithChildren<{ title: string }>) {
  const { palette } = usePreferences();
  return <View style={{ gap: 10, marginTop: 8 }}>
    <Txt size={11} medium tone={palette.muted} style={{ marginLeft: 4, letterSpacing: 0.5 }}>{title}</Txt>
    <View style={{ borderRadius: 18, overflow: "hidden", backgroundColor: palette.card, borderWidth: 1, borderColor: palette.border }}>{children}</View>
  </View>;
}
export function SettingsRow({ icon, label, value, subtitle, onPress, last = false, translateValue = true }: {
  icon: SettingIcon; label: string; value?: string; subtitle?: string; onPress: () => void; last?: boolean; translateValue?: boolean;
}) {
  const { palette } = usePreferences();
  return <Tap label={label} onPress={onPress} style={[u.row, { paddingHorizontal: 15, paddingVertical: 14, gap: 12,
    minHeight: 64, borderBottomWidth: last ? 0 : 0.5, borderBottomColor: palette.border }]}>
    <View style={{ width: 34, height: 34, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: "#EAE3F5" }}>
      <SettingsIcon name={icon} />
    </View>
    <View style={{ flex: 1, minWidth: 0, gap: 5 }}>
      <Txt size={14} medium>{label}</Txt>
      {!!subtitle && <Txt size={11} line={17} tone={palette.muted}>{subtitle}</Txt>}
    </View>
    {!!value && <Txt translate={translateValue} size={12} tone={palette.muted} style={{ maxWidth: 100 }} numberOfLines={1}>{value}</Txt>}
    <Txt size={20} tone={palette.muted}>›</Txt>
  </Tap>;
}
