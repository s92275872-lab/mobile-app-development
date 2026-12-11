import { useRef, useState } from "react";
import { Image, Platform } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { portrait } from "../../data/explorations";
import { useLibrary } from "../../state/library";
import { usePreferences } from "./Preferences";
import { avatarCrop } from "./avatarGeometry";

export function UserAvatar({ size = 62, radius = size / 2, uri }: { size?: number; radius?: number; uri?: string | null }) {
  const { library } = useLibrary();
  const { t } = usePreferences();
  const value = uri === undefined ? library.avatarUri : uri;
  const [failed, setFailed] = useState<string | null>(null);
  return <Image key={value ?? "default-avatar"} source={value && value !== failed ? { uri: value } : portrait}
    accessibilityLabel={t("Your avatar")} onError={() => setFailed(value ?? null)}
    style={{ width: size, height: size, borderRadius: radius }} />;
}

export function CameraIcon({ color = "white" }: { color?: string }) {
  return <Svg width={15} height={15} viewBox="0 0 24 24" aria-hidden>
    <Path d="M8 6l2-3h4l2 3h4a2 2 0 0 1 2 2v11H2V8a2 2 0 0 1 2-2Z" fill="none" stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
    <Circle cx={12} cy={12} r={4} fill="none" stroke={color} strokeWidth={1.6} />
  </Svg>;
}

export function useAvatarPicker(onChoose: (uri: string) => void) {
  const picking = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function choose() {
    if (picking.current) return;
    picking.current = true;
    setBusy(true); setError("");
    let selectedUri: string | undefined;
    try {
      // Called directly from the tap so the web file picker retains its user gesture.
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 1,
      });
      if (result.canceled || !result.assets?.[0]) return;
      selectedUri = result.assets[0].uri;
      const original = ImageManipulator.manipulate(selectedUri);
      const loaded = await original.renderAsync();
      const context = ImageManipulator.manipulate(loaded);
      const crop = avatarCrop(loaded.width, loaded.height);
      context.crop(crop).resize({ width: Math.min(crop.width, 512), height: Math.min(crop.height, 512) });
      const resized = await context.renderAsync();
      const photo = await resized.saveAsync({ format: SaveFormat.JPEG, compress: 0.75, base64: true });
      if (!photo.base64) throw new Error("Image conversion failed");
      // Store the small image itself, not a temporary picker URL that expires.
      onChoose(`data:image/jpeg;base64,${photo.base64}`);
    } catch {
      setError("Could not open this photo. Please choose another image.");
    } finally {
      if (Platform.OS === "web" && selectedUri?.startsWith("blob:")) URL.revokeObjectURL(selectedUri);
      picking.current = false; setBusy(false);
    }
  }
  return { choose, busy, error };
}
