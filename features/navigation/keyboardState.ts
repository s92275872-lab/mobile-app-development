export type KeyboardState = { visible: boolean; inputFocused: boolean };
export type KeyboardAction = "focus" | "blur" | "show" | "hide";

export function keyboardState(state: KeyboardState, action: KeyboardAction): KeyboardState {
  switch (action) {
    case "focus": return { ...state, inputFocused: true };
    case "blur": return { ...state, inputFocused: false };
    case "show": return { ...state, visible: true };
    // Android's back button can hide the keyboard without blurring the input.
    case "hide": return { visible: false, inputFocused: false };
  }
}

export function typing(state: KeyboardState) { return state.visible || state.inputFocused; }
