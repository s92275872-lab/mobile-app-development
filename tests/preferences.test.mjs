import test from 'node:test';
import assert from 'node:assert/strict';
import { surfaceColor, textColor, borderColor, darkPalette } from '../features/settings/palette.ts';
import { translateText } from '../features/settings/translations.ts';

test('light mode preserves existing colors, including images and reading marks', () => {
  for (const color of ['#F4F1FA', 'white', '#F7E6A3', 'transparent', 'rgba(255,255,255,.47)']) {
    assert.equal(surfaceColor(color, false), color);
  }
  assert.equal(surfaceColor('#F7E6A3', true), '#F7E6A3');
  assert.equal(surfaceColor('transparent', true), 'transparent');
  assert.equal(borderColor('transparent', true), 'transparent');
});

test('legacy surfaces and text resolve to readable dark colors without mutating tokens', () => {
  assert.equal(surfaceColor('#F4F1FA', true), darkPalette.bg);
  assert.equal(surfaceColor('rgba(255, 255, 255, .47)', true), darkPalette.surface);
  assert.equal(textColor('#342C43', true), darkPalette.ink);
  assert.equal(textColor('#70677A', true), darkPalette.muted);
  assert.equal(borderColor('rgba(255,255,255,.72)', true), darkPalette.border);
  assert.equal(textColor('white', true), 'white');
  assert.equal(surfaceColor(darkPalette.surface, true), darkPalette.surface);
});

test('interface labels switch both ways and preserve whitespace and unknown original content', () => {
  assert.equal(translateText('Appearance', 'zh'), '外观');
  assert.equal(translateText('  Data & privacy  ', 'zh'), '  数据与隐私  ');
  assert.equal(translateText('Appearance', 'en'), 'Appearance');
  assert.equal(translateText('I wrote about my day. Profile and Read are my favorite words.', 'zh'), 'I wrote about my day. Profile and Read are my favorite words.');
  assert.equal(translateText('Save interests (3)', 'zh'), '保存兴趣（3）');
});
