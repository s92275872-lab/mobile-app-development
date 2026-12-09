import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View, Image } from "react-native";
import { domains, domainName } from "../data/catalog";
import { stories } from "../data/explorations";
import { useLibrary } from "../state/library";
import {
  Button,
  Choices,
  Empty,
  Field,
  Page,
  Tag,
  Tap,
  Txt,
  u,
  theme,
} from "../features/discover/ui";
import { openStory } from "../features/discover/StoryCard";
export default function Collection() {
  const params = useLocalSearchParams<{ q?: string }>();
  const [q, setQ] = useState(params.q ?? ""),
    [domain, setDomain] = useState("All");
  const { library } = useLibrary();
  const items = stories
    .filter(
      (s) =>
        (domain === "All" || domainName(s.domain) === domain) &&
        (s.title + s.heading + s.tag + s.excerpt)
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort(
      (a, b) =>
        Number(library.interests.includes(b.domain)) -
        Number(library.interests.includes(a.domain)),
    );
  return (
    <Page title="Sparks of Insight">
      <Field
        value={q}
        onChangeText={setQ}
        placeholder="Search articles and topics"
      />
      <Choices
        items={["All", ...domains.map((d) => d.name)]}
        active={domain}
        onChange={setDomain}
      />
      {!library.interests.length && (
        <Button secondary onPress={() => router.push("/interests")}>
          Choose my interests
        </Button>
      )}
      {items.map((s) => (
        <Tap
          key={s.id}
          style={[u.card, u.row, { padding: 10 }]}
          onPress={() => openStory(s.id)}
        >
          <Image
            source={s.image}
            style={{ height: 74, width: 78, borderRadius: 14 }}
          />
          <View style={{ flex: 1, gap: 5 }}>
            <Tag>{s.tag}</Tag>
            <Txt serif size={19}>
              {s.title}
            </Txt>
            <Txt size={12} tone={theme.muted}>
              {s.heading}
            </Txt>
          </View>
        </Tap>
      ))}
      {!items.length && (
        <Empty>No articles match. Try another subject or search term.</Empty>
      )}
    </Page>
  );
}
