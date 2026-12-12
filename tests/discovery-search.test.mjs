import test from 'node:test';
import assert from 'node:assert/strict';
import { topics, topicName } from '../data/topics.ts';
import { searchContent, searchTopics, normalizeSearch } from '../features/discover/search.ts';

const content = [
  { id: 'jazz', format: 'article', title: 'Jazz Origins', summary: 'Rhythm and improvisation', topicIds: ['music', 'history'], keywords: ['爵士', '爵士乐'] },
  { id: 'campus', format: 'article', title: 'Reading a building', summary: 'A campus in the city', topicIds: ['architecture', 'history'], keywords: ['校园', '建筑'] },
  { id: 'cafe', format: 'article', title: 'A café conversation', summary: 'People gathering', topicIds: ['anthropology'], keywords: ['咖啡馆'] },
  { id: 'belong', format: 'article', title: 'Joining a party', summary: 'Meeting new people', topicIds: ['sociology'], keywords: [] },
  { id: 'film-clip', format: 'video', title: 'The language of cinema', summary: 'Framing and movement', topicIds: ['film'], keywords: ['电影镜头'] },
];

test('the shared registry expands existing preferences to twenty distinct directions', () => {
  assert.equal(topics.length, 20);
  assert.equal(new Set(topics.map(topic => topic.id)).size, 20);
  for (const id of ['philosophy', 'history', 'art', 'psychology', 'film', 'archaeology', 'language', 'religion']) {
    assert.ok(topics.some(topic => topic.id === id));
  }
  assert.equal(topicName('future-topic'), 'future-topic');
});

test('Chinese and English names and specific keywords find the same real content', () => {
  assert.deepEqual(searchContent(content, '音乐').map(item => item.id), ['jazz']);
  assert.deepEqual(searchContent(content, 'music').map(item => item.id), ['jazz']);
  assert.deepEqual(searchContent(content, '爵士乐').map(item => item.id), ['jazz']);
  assert.deepEqual(searchContent(content, '建筑').map(item => item.id), ['campus']);
  assert.equal(searchTopics('电影')[0].id, 'film');
  assert.equal(searchTopics('archeology')[0].id, 'archaeology');
});

test('queries are case, punctuation and accent tolerant without matching unrelated substrings', () => {
  assert.equal(normalizeSearch('  CAFÉ!  '), 'cafe');
  assert.deepEqual(searchContent(content, 'CAFE').map(item => item.id), ['cafe']);
  assert.deepEqual(searchContent(content, 'jazz, RHYTHM').map(item => item.id), ['jazz']);
  assert.deepEqual(searchContent(content, 'art'), []);
  assert.deepEqual(searchContent(content, 'jazz buildings'), []);
});

test('single and multiple topic filters use unions while the free-text query remains an intersection', () => {
  assert.deepEqual(searchContent(content, '', ['music']).map(item => item.id), ['jazz']);
  assert.deepEqual(searchContent(content, '', ['music', 'architecture']).map(item => item.id), ['jazz', 'campus']);
  assert.deepEqual(searchContent(content, 'jazz', ['music', 'architecture']).map(item => item.id), ['jazz']);
  assert.equal(searchContent(content, '').length, content.length);
});

test('unknown queries and empty categories do not invent results or suggest unrelated interests', () => {
  assert.deepEqual(searchContent(content, 'medieval weaving'), []);
  assert.deepEqual(searchContent(content, '', ['religion']), []);
  assert.deepEqual(searchTopics('medieval weaving'), []);
});

test('the search model accepts future video records and newly registered or unknown topic IDs', () => {
  assert.deepEqual(searchContent(content, '电影').map(item => [item.id, item.format]), [['film-clip', 'video']]);
  const future = { id: 'new', format: 'video', title: 'A future subject', summary: '', topicIds: ['new-direction'], keywords: ['新的问题'] };
  assert.deepEqual(searchContent([future], '新的问题', ['new-direction']), [future]);
  const extra = { ...topics[0], id: 'new-direction', name: 'New direction', nameZh: '新方向', shortName: 'New direction', shortNameZh: '新方向', aliases: [] };
  assert.deepEqual(searchTopics('新方向', [...topics, extra]).map(topic => topic.id), ['new-direction']);
});
