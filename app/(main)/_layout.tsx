import { ThemedPressable as Pressable, ThemedView as View, ThemedGradient as LinearGradient } from "../../features/settings/native";
import { Tabs } from "expo-router";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Picture, Txt, theme } from "../../features/discover/ui";
import { KeyboardUIProvider, useKeyboardUI } from "../../features/navigation/KeyboardUI";
const items = [
  ["index", "Discover"],
  ["read", "Read"],
  ["notes", "Notes"],
  ["profile", "Profile"],
] as const;
function NavIcon({ id, active }: { id: string; active: boolean }) {
  const tint = active ? theme.accent : "#bdbdbd";
  if (id === "index" || id === "profile")
    return (
      <Picture
        asset={
          id === "index"
            ? require("../../assets/discover/imgHouse.svg")
            : require("../../assets/discover/imgUser.svg")
        }
        w={26}
        h={26}
        tint={tint}
      />
    );
  if (id === "read")
    return (
      <View
        style={{
          width: 26,
          height: 26,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 1.5,
        }}
      >
        <Picture
          asset={require("../../assets/discover/imgVector.svg")}
          w={3.5}
          h={19.4}
          tint={tint}
        />
        <Picture
          asset={require("../../assets/discover/imgVector1.svg")}
          w={11.8}
          h={19.4}
          tint={tint}
        />
      </View>
    );
  return (
    <View style={{ width: 26, height: 26 }}>
      <View style={{ position: "absolute", left: 5, top: 4 }}>
        <Picture
          asset={require("../../assets/discover/imgVector3.svg")}
          w={16.5}
          h={18.6}
          tint={tint}
        />
      </View>
      <View style={{ position: "absolute", left: 17, top: 2 }}>
        <Picture
          asset={require("../../assets/discover/imgVector2.svg")}
          w={6.6}
          h={6.2}
          tint={tint}
        />
      </View>
    </View>
  );
}
export default function Main() {
  return <KeyboardUIProvider><MainTabs /></KeyboardUIProvider>;
}
function MainTabs() {
  const { bottom } = useSafeAreaInsets();
  const { keyboardOpen, keyboardVisible } = useKeyboardUI();
  const hideNavigation = keyboardVisible || (Platform.OS !== "web" && keyboardOpen);
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state, navigateToTab }) => hideNavigation ? null : (
        <View
          style={{
            alignSelf: "center",
            width: "100%",
            maxWidth: 560,
            backgroundColor: "white",
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            paddingBottom: bottom || 34,
            paddingHorizontal: 20,
            flexDirection: "row",
            boxShadow: "0 -1px 5px rgba(52,44,67,0.05)",
          }}
        >
          {items.map(([id, name]) => {
            const active = state.routes[state.index].name === id;
            return (
              <Pressable
                key={id}
                accessibilityRole="tab"
                accessibilityLabel={name}
                accessibilityState={{ selected: active }}
                onPress={() =>
                  navigateToTab(
                    state.routes.find((route) => route.name === id)!.key,
                  )
                }
                style={{ flex: 1 }}
              >
                <LinearGradient
                  colors={[active ? "#efeaf8" : "white", "white"]}
                  style={{
                    alignItems: "center",
                    justifyContent: "center",
                    height: 49,
                    borderTopWidth: 2,
                    borderColor: active ? theme.accent : "transparent",
                  }}
                >
                  <NavIcon id={id} active={active} />
                  <Txt
                    size={10}
                    medium={active}
                    tone={active ? theme.accent : "#999"}
                  >
                    {name}
                  </Txt>
                </LinearGradient>
              </Pressable>
            );
          })}
        </View>
      )}
    >
      {items.map(([name, title]) => (
        <Tabs.Screen key={name} name={name} options={{ title }} />
      ))}
    </Tabs>
  );
}
