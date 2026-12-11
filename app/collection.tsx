import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { domains, type Domain } from "../data/catalog";
import { useCards } from "../state/cards";
import { toggle, useLibrary } from "../state/library";
import {
  Empty,
  Field,
  Page,
  Tag,
  Tap,
  Txt,
  u,
  theme,
} from "../features/discover/ui";
import { openStory, StoryArtwork } from "../features/discover/StoryCard";
export default function Collection() {
  const params = useLocalSearchParams<{ q?: string }>();
  const [q, setQ] = useState(params.q ?? ""),
    [selectedDomains, setSelectedDomains] = useState<Domain[]>([]);
  const { library } = useLibrary();
  const { cards, refresh } = useCards();
  const items = cards
    .filter(
      (s) =>
        (!selectedDomains.length || selectedDomains.includes(s.domain)) &&
        [s.title, s.heading, s.tag, s.excerpt, ...s.tags].join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort(
      (a, b) =>
        Number(library.interests.includes(b.domain)) -
        Number(library.interests.includes(a.domain)),
    );
  return (
    <Page
      title="Sparks of Insight"
      stableScrollbar
      pullToRefresh={{ refresh, edgeColor: theme.bg }}
    >
      <Field
        value={q}
        onChangeText={setQ}
        placeholder="Search articles and topics"
      />
      <Txt size={12} tone={theme.muted}>Filter by topic · select one or more</Txt>
      <View style={{ gap: 8 }}>
        <Tap
          selected={!selectedDomains.length}
          onPress={() => setSelectedDomains([])}
          style={{
            alignSelf: "flex-start",
            minWidth: 64,
            minHeight: 40,
            paddingHorizontal: 16,
            paddingVertical: 10,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 20,
            backgroundColor: selectedDomains.length ? "white" : theme.accent,
          }}
        >
          <Txt size={13} tone={selectedDomains.length ? theme.deep : "white"}>All</Txt>
        </Tap>
        {Array.from({ length: Math.ceil(domains.length / 2) }, (_, row) => (
          <View key={row} style={{ flexDirection: "row", gap: 8 }}>
            {domains.slice(row * 2, row * 2 + 2).map((domain) => {
              const selected = selectedDomains.includes(domain.id);
              return (
                <Tap
                  key={domain.id}
                  selected={selected}
                  onPress={() => setSelectedDomains((old) => toggle(old, domain.id))}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    minHeight: 58,
                    paddingHorizontal: 10,
                    paddingVertical: 10,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 16,
                    backgroundColor: selected ? theme.accent : "white",
                  }}
                >
                  <Txt size={13} style={{ textAlign: "center" }} tone={selected ? "white" : theme.deep}>
                    {domain.name}
                  </Txt>
                </Tap>
              );
            })}
          </View>
        ))}
      </View>
      {items.map((s) => (
        <Tap
          key={s.id}
          style={[u.card, u.row, { padding: 10 }]}
          onPress={() => openStory(s.id)}
        >
          <StoryArtwork
            item={s}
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
            {!!s.tags.length && <Txt size={11} tone={theme.muted}>{s.tags.slice(0, 3).join(" · ")}</Txt>}
          </View>
        </Tap>
      ))}
      {!items.length && (
        <Empty>No articles match. Try another subject or search term.</Empty>
      )}
    </Page>
  );
}
