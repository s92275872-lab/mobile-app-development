import { Fragment, memo, type ReactNode } from "react";
import { Linking, ScrollView, StyleSheet, Text as NativeText, type TextProps, View } from "react-native";
import MarkdownIt from "markdown-it";
import { theme } from "../discover/ui";
import { usePreferences } from "../settings/Preferences";
import { surfaceColor, textColor } from "../settings/palette";

function Text({ style, ...props }: TextProps) {
  const { dark } = usePreferences();
  const flat = StyleSheet.flatten(style);
  if (!dark || !flat) return <NativeText style={style} {...props} />;
  return <NativeText style={[style, {
    color: textColor(flat.color, dark),
    backgroundColor: surfaceColor(flat.backgroundColor, dark),
  }]} {...props} />;
}

const parser = new MarkdownIt({ html: false, breaks: true });
type Token = ReturnType<typeof parser.parse>[number];
type MarkdownNode = { token: Token; children: MarkdownNode[] };

function toTree(tokens: Token[]) {
  const root: MarkdownNode[] = [];
  const stack = [root];
  for (const token of tokens) {
    if (token.nesting === -1) {
      stack.pop();
      continue;
    }
    const children = token.children ? toTree(token.children) : [];
    stack[stack.length - 1].push({ token, children });
    if (token.nesting === 1) stack.push(children);
  }
  return root;
}

function renderNodes(nodes: MarkdownNode[]) {
  return nodes.map((node, index) => <Fragment key={index}>{renderNode(node)}</Fragment>);
}

function renderNode({ token, children }: MarkdownNode): ReactNode {
  const content = renderNodes(children);
  switch (token.type) {
    case "text":
    case "text_special":
      return token.content;
    case "softbreak":
    case "hardbreak":
      return "\n";
    case "inline":
      return content;
    case "paragraph_open":
      return <Text style={styles.text} selectable>{content}</Text>;
    case "heading_open":
      return <Text accessibilityRole="header" style={[styles.text, styles.bold, styles.heading]} selectable>{content}</Text>;
    case "strong_open":
      return <Text style={styles.bold}>{content}</Text>;
    case "em_open":
      return <Text style={styles.italic}>{content}</Text>;
    case "s_open":
      return <Text style={styles.strike}>{content}</Text>;
    case "link_open": {
      const url = token.attrGet("href");
      if (typeof url !== "string" || !/^https?:\/\//i.test(url)) return content;
      return (
        <Text
          accessibilityRole="link"
          style={styles.link}
          onPress={() => { void Linking.openURL(url).catch(() => undefined); }}
        >
          {content}
        </Text>
      );
    }
    case "image":
      return content;
    case "code_inline":
      return <Text style={styles.code}>{token.content}</Text>;
    case "code_block":
    case "fence":
      return <Text style={[styles.text, styles.code, styles.codeBlock]} selectable>{token.content.trimEnd()}</Text>;
    case "blockquote_open":
      return <View style={styles.quote}>{content}</View>;
    case "bullet_list_open":
    case "ordered_list_open": {
      const start = Number(token.attrGet("start") ?? 1);
      return (
        <View style={styles.stack}>
          {children.map((item, index) => (
            <View key={index} style={styles.listRow}>
              <Text style={styles.text}>{token.type === "bullet_list_open" ? "•" : `${start + index}.`}</Text>
              <View style={styles.listBody}>{renderNodes(item.children)}</View>
            </View>
          ))}
        </View>
      );
    }
    case "hr":
      return <View style={styles.rule} />;
    case "table_open":
      return <ScrollView horizontal><View>{content}</View></ScrollView>;
    case "tr_open":
      return <View style={styles.tableRow}>{content}</View>;
    case "td_open":
    case "th_open":
      return (
        <Text style={[styles.text, styles.cell, token.type === "th_open" && styles.bold]} selectable>
          {content}
        </Text>
      );
    default:
      return content;
  }
}

export default memo(function ChatMarkdown({ text }: { text: string }) {
  return <View style={styles.stack}>{renderNodes(toTree(parser.parse(text, {})))}</View>;
});

const styles = StyleSheet.create({
  stack: { gap: 8 },
  text: { color: theme.ink, fontSize: 14, lineHeight: 20 },
  heading: { fontSize: 17, lineHeight: 23 },
  bold: { fontWeight: "700" },
  italic: { fontStyle: "italic" },
  strike: { textDecorationLine: "line-through" },
  link: { color: theme.deep, textDecorationLine: "underline" },
  code: { fontFamily: "monospace", backgroundColor: theme.chip },
  codeBlock: { padding: 8 },
  quote: { borderLeftWidth: 3, borderLeftColor: theme.accent, paddingLeft: 9, gap: 8 },
  listRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  listBody: { flex: 1, minWidth: 0, gap: 6 },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: theme.muted },
  tableRow: { flexDirection: "row" },
  cell: { width: 120, padding: 6, borderWidth: StyleSheet.hairlineWidth, borderColor: theme.chip },
});
