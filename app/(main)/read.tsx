import { router } from "expo-router";
import Svg, { Path } from "react-native-svg";
import { Page, Tap, Txt, theme, u } from "../../features/discover/ui";
import LearningHistory from "../../features/learning/LearningHistory";
export default function Read() {
  return (
    <Page tab title="Read" subtitle="Your reading history"
      right={<Tap label="Open My Favorites" onPress={() => router.push("/saved")}
        style={[u.row, { minHeight: 44, paddingHorizontal: 12, gap: 7, borderRadius: 15,
          backgroundColor: "rgba(255,255,255,.65)", borderWidth: 1, borderColor: "white" }]}>
        <Svg width={15} height={18} viewBox="0 0 18 22" aria-hidden>
          <Path d="M4 2H14Q16 2 16 4V20L9 15.5L2 20V4Q2 2 4 2Z"
            fill="none" stroke="#8C70AF" strokeWidth={1.5} strokeLinejoin="round" />
        </Svg>
        <Txt size={12} medium tone={theme.accent}>Favorites</Txt>
      </Tap>}>
      <LearningHistory />
    </Page>
  );
}
