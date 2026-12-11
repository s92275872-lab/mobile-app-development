import { createContext, useCallback, useContext, useEffect, useReducer, type PropsWithChildren } from "react";
import { Keyboard, Platform } from "react-native";
import { keyboardState, typing } from "./keyboardState";

const Context = createContext({ keyboardOpen: false, keyboardVisible: false, setInputFocused: (_focused: boolean) => {} });

export function KeyboardUIProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(keyboardState, { visible: Keyboard.isVisible(), inputFocused: false });
  const setInputFocused = useCallback((focused: boolean) => dispatch(focused ? "focus" : "blur"), []);
  useEffect(() => {
    const subscriptions = [
      Keyboard.addListener("keyboardDidShow", () => dispatch("show")),
      Keyboard.addListener("keyboardDidHide", () => dispatch("hide")),
      ...(Platform.OS === "ios" ? [
        Keyboard.addListener("keyboardWillShow", () => dispatch("show")),
      ] : []),
    ];
    const viewport = Platform.OS === "web" && typeof window !== "undefined" ? window.visualViewport : null;
    const updateViewport = () => {
      if (viewport) dispatch(window.innerHeight - viewport.height > 140 ? "show" : "hide");
    };
    viewport?.addEventListener("resize", updateViewport);
    return () => {
      subscriptions.forEach((subscription) => subscription.remove());
      viewport?.removeEventListener("resize", updateViewport);
    };
  }, []);
  return <Context.Provider value={{ keyboardOpen: typing(state), keyboardVisible: state.visible, setInputFocused }}>{children}</Context.Provider>;
}

export function useKeyboardUI() { return useContext(Context); }
