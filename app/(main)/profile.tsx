import { router } from "expo-router";
import { Image, View } from "react-native";
import { portrait } from "../../data/explorations";
import { useLibrary } from "../../state/library";
import { domainName } from "../../data/catalog";
import { Page, Tag, Tap, Txt, u, theme } from "../../features/discover/ui";
export default function Profile() {
  const { library } = useLibrary();
  const links = [
    ["My Favorites", "/saved"],
    ["Learning History", "/history"],
    ["Preferences", "/preferences"],
  ] as const;
  return (
    <Page tab title="Profile" subtitle="Your library">
      <View style={[u.card, u.pad]}>
        <View style={u.row}>
          <Image
            source={portrait}
            style={{ width: 60, height: 60, borderRadius: 30 }}
          />
          <View style={{ flex: 1, gap: 3 }}>
            <Txt serif size={25}>
              {library.displayName}
            </Txt>
            <Txt size={12} tone={theme.muted}>
              {library.reads.length >= 5
                ? "Explorer · Pathfinder"
                : "Explorer · New arrival"}
            </Txt>
          </View>
          <Tap onPress={() => router.push("/preferences")}>
            <Txt tone={theme.accent}>Edit</Txt>
          </Tap>
        </View>
        <View style={[u.between, { marginTop: 12 }]}>
          {[
            [Object.keys(library.progress).length, "Courses"],
            [Math.floor(library.readingSeconds / 60), "Minutes read"],
            [library.thoughts.length, "Entries"],
          ].map(([count, label]) => (
            <View key={label} style={{ alignItems: "center", flex: 1, gap: 2 }}>
              <Txt serif size={26}>
                {count}
              </Txt>
              <Txt size={12} tone={theme.muted}>
                {label}
              </Txt>
            </View>
          ))}
        </View>
      </View>
      <Txt serif size={22}>
        Interests
      </Txt>
      <Tap
        onPress={() => router.push("/interests")}
        style={[u.card, u.between, { padding: 16 }]}
      >
        {library.interests.length ? (
          <View style={[u.row, { flex: 1, flexWrap: "wrap" }]}>
            {library.interests.map((id) => (
              <Tag key={id}>{domainName(id)}</Tag>
            ))}
          </View>
        ) : (
          <Txt style={{ flex: 1 }}>Choose your interests</Txt>
        )}
        <Txt tone={theme.accent}>›</Txt>
      </Tap>
      <Txt serif size={22}>
        Library &amp; settings
      </Txt>
      {links.map(([label, path]) => (
        <Tap
          key={path}
          onPress={() => router.push(path)}
          style={[u.card, u.between, { padding: 16 }]}
        >
          <Txt>{label}</Txt>
          <Txt tone={theme.accent}>›</Txt>
        </Tap>
      ))}
    </Page>
  );
}
