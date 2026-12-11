import { forwardRef, type ComponentProps, type ComponentRef } from "react";
import { View, Pressable, KeyboardAvoidingView, TextInput, StyleSheet, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { usePreferences } from "./Preferences";
import { borderColor, surfaceColor, textColor } from "./palette";

// Adapt legacy palette values at the shared native-component boundary, so
// every screen uses the same surfaces without mutating global style objects.
export function themedStyle<S extends ViewStyle | TextStyle>(style: StyleProp<S>, dark: boolean): StyleProp<S> {
  if (!dark || !style) return style;
  const flat = StyleSheet.flatten(style) as ViewStyle & TextStyle;
  return { ...flat,
    ...(flat.backgroundColor ? { backgroundColor: surfaceColor(flat.backgroundColor, true) } : {}),
    ...(flat.borderColor ? { borderColor: borderColor(flat.borderColor, true) } : {}),
    ...(flat.borderTopColor ? { borderTopColor: borderColor(flat.borderTopColor, true) } : {}),
    ...(flat.borderBottomColor ? { borderBottomColor: borderColor(flat.borderBottomColor, true) } : {}),
    ...(flat.color ? { color: textColor(flat.color, true) } : {}),
    ...(flat.textDecorationColor ? { textDecorationColor: textColor(flat.textDecorationColor, true) } : {}),
    ...(typeof flat.boxShadow === "string" ? { boxShadow: flat.boxShadow.replace("rgba(236,236,241,0.85)", "rgba(79,68,94,.8)") } : {}),
  } as S;
}

export const ThemedView = forwardRef<ComponentRef<typeof View>, ComponentProps<typeof View>>((props, ref) => {
  const { dark } = usePreferences();
  return <View {...props} ref={ref} style={themedStyle(props.style, dark)} />;
});
export const ThemedPressable = forwardRef<ComponentRef<typeof Pressable>, ComponentProps<typeof Pressable>>(({ style, ...props }, ref) => {
  const { dark, t } = usePreferences();
  return <Pressable {...props} ref={ref} accessibilityLabel={props.accessibilityLabel ? t(props.accessibilityLabel) : undefined}
    style={typeof style === "function" ? (state) => themedStyle(style(state), dark) : themedStyle(style, dark)} />;
});
export const ThemedKeyboardAvoidingView = forwardRef<ComponentRef<typeof KeyboardAvoidingView>, ComponentProps<typeof KeyboardAvoidingView>>((props, ref) => {
  const { dark } = usePreferences();
  return <KeyboardAvoidingView {...props} ref={ref} style={themedStyle(props.style, dark)} />;
});
export const ThemedTextInput = forwardRef<ComponentRef<typeof TextInput>, ComponentProps<typeof TextInput>>((props, ref) => {
  const { dark, t, palette } = usePreferences();
  return <TextInput {...props} ref={ref} placeholder={props.placeholder ? t(props.placeholder) : props.placeholder}
    placeholderTextColor={dark ? palette.muted : props.placeholderTextColor}
    accessibilityLabel={props.accessibilityLabel ? t(props.accessibilityLabel) : props.accessibilityLabel}
    style={themedStyle(props.style, dark)} />;
});
export const ThemedGradient = forwardRef<ComponentRef<typeof LinearGradient>, ComponentProps<typeof LinearGradient>>((props, ref) => {
  const { dark } = usePreferences();
  const colors: ComponentProps<typeof LinearGradient>["colors"] = [surfaceColor(props.colors[0], dark), surfaceColor(props.colors[1], dark), ...props.colors.slice(2).map((color) => surfaceColor(color, dark))];
  return <LinearGradient {...props} ref={ref} colors={colors} style={themedStyle(props.style, dark)} />;
});
