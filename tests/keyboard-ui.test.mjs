import test from 'node:test';
import assert from 'node:assert/strict';
import { keyboardState, typing } from '../features/navigation/keyboardState.ts';

const idle = { visible: false, inputFocused: false };

test('focus hides controls immediately before the native keyboard show event', () => {
  const focused = keyboardState(idle, 'focus');
  assert.equal(typing(focused), true);
  assert.equal(focused.visible, false);
  assert.equal(typing(keyboardState(focused, 'show')), true);
});

test('blur does not restore the navigation while the keyboard is still visible', () => {
  const shown = keyboardState(keyboardState(idle, 'focus'), 'show');
  const blurred = keyboardState(shown, 'blur');
  assert.equal(typing(blurred), true);
  assert.equal(typing(keyboardState(blurred, 'hide')), false);
});

test('Android back hides the keyboard without requiring an input blur event', () => {
  const shown = keyboardState(keyboardState(idle, 'focus'), 'show');
  const hidden = keyboardState(shown, 'hide');
  assert.deepEqual(hidden, idle);
  assert.equal(typing(hidden), false);
  assert.equal(typing(keyboardState(hidden, 'focus')), true);
});

test('leaving the input without a software keyboard restores normal reading', () => {
  assert.equal(typing(keyboardState(keyboardState(idle, 'focus'), 'blur')), false);
  assert.equal(typing(keyboardState(idle, 'show')), true);
});
