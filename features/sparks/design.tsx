import { Text, type TextProps } from "react-native";
import { SvgXml } from "react-native-svg";
import { icons } from "./icons";

export const color = {
  page: "#FDF8F3",
  paper: "#F8F1E9",
  edge: "#E8D5C4",
  ink: "#3A2E28",
  body: "#5C4D42",
  muted: "#8C7A6B",
  gold: "#D4A373",
};
export const fonts = {
  "Satoshi-Regular": require("../../assets/sparks/Satoshi-Regular.otf"),
  "Satoshi-Medium": require("../../assets/sparks/Satoshi-Medium.otf"),
  "Gambetta-Regular": require("../../assets/sparks/Gambetta-Regular.otf"),
  "Gambetta-Medium": require("../../assets/sparks/Gambetta-Medium.otf"),
  "Gambetta-Italic": require("../../assets/sparks/Gambetta-Italic.otf"),
  "Gambetta-MediumItalic": require("../../assets/sparks/Gambetta-MediumItalic.otf"),
};
export function Label({
  family = "Satoshi-Regular",
  size = 14,
  leading = Math.round(size * 1.4),
  tone = color.body,
  style,
  ...props
}: TextProps & {
  family?: keyof typeof fonts;
  size?: number;
  leading?: number;
  tone?: string;
}) {
  return (
    <Text
      {...props}
      style={[
        {
          fontFamily: family,
          fontSize: size,
          lineHeight: leading,
          color: tone,
          includeFontPadding: false,
        },
        style,
      ]}
    />
  );
}
export function Icon({
  name,
  size = 16,
  tone = color.muted,
  filled = false,
}: {
  name: keyof typeof icons;
  size?: number;
  tone?: string;
  filled?: boolean;
}) {
  const xml = filled
    ? icons[name].replace('fill="none"', 'fill="currentColor"')
    : icons[name];
  return <SvgXml xml={xml} width={size} height={size} color={tone} />;
}
