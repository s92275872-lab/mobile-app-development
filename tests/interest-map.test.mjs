import test from 'node:test';
import assert from 'node:assert/strict';
import { buildInterestMap, contentTopic, cloudTopics } from '../features/profile/interestModel.ts';

const catalog = [
  { id: 'painting', kind: 'article', title: 'Painting', topic: 'art' },
  { id: 'jazz', kind: 'article', title: 'Jazz', topic: 'music' },
  { id: 'looking', kind: 'course', title: 'Looking', topic: 'art' },
];
const empty = () => ({ interests: [], reads: [], courseReads: [], progress: {}, bookmarks: [] });
const topic = (map, id) => map.topics.find(item => item.id === id);

test('an empty profile shows no invented interests, including unknown and unclassified content', () => {
  const data = { ...empty(), reads: [{ id: 'missing' }], bookmarks: [{ id: 'reflection' }], progress: { removed: {} } };
  const map = buildInterestMap(data, catalog);
  assert.equal(map.hasData, false);
  assert.equal(map.maxScore, 0);
  assert.ok(map.topics.every(item => item.score === 0 && item.connections.length === 0));
});

test('chosen interests and saves outweigh single visits; unrelated journal text is ignored', () => {
  const map = buildInterestMap({ ...empty(), interests: ['art', 'art'], reads: [{ id: 'jazz' }],
    bookmarks: [{ id: 'painting' }], thoughts: [{ text: 'music science psychology' }] }, catalog);
  assert.equal(topic(map, 'art').score, 7);
  assert.equal(topic(map, 'music').score, 1);
  assert.equal(topic(map, 'science').score, 0);
  assert.equal(map.ranked[0].id, 'art');
});

test('daily revisits, legacy progress and duplicate catalog records do not inflate a topic', () => {
  const map = buildInterestMap({ ...empty(), reads: [{ id: 'painting' }, { id: 'painting' }],
    courseReads: [{ id: 'looking' }, { id: 'looking' }], progress: { looking: {} },
    bookmarks: [{ id: 'painting' }, { id: 'course:looking' }, { id: 'course:looking' }] }, [...catalog, catalog[0]]);
  const art = topic(map, 'art');
  assert.equal(art.articles, 1);
  assert.equal(art.courses, 1);
  assert.equal(art.favorites, 2);
  assert.equal(art.score, 9);
  assert.equal(art.connections.length, 2);
});

test('article and course IDs stay separate and removing a save or choice updates the map', () => {
  const combined = [...catalog, { id: 'painting', kind: 'course', title: 'Painting course', topic: 'psychology' }];
  const map = buildInterestMap({ ...empty(), reads: [{ id: 'painting' }], bookmarks: [{ id: 'course:painting' }] }, combined);
  assert.equal(topic(map, 'art').favorites, 0);
  assert.equal(topic(map, 'psychology').favorites, 1);
  assert.equal(topic(map, 'psychology').courses, 0);
  assert.equal(buildInterestMap(empty(), combined).hasData, false);
});

test('actual article tags distinguish music, science, literature and nature from legacy domains', () => {
  assert.equal(contentTopic('MUSIC', 'art'), 'music');
  assert.equal(contentTopic('SCIENCE', 'philosophy'), 'science');
  assert.equal(contentTopic('LITERATURE', 'history'), 'literature');
  assert.equal(contentTopic('NATURE', 'psychology'), 'nature');
  assert.equal(contentTopic(undefined, 'psychology'), 'psychology');
  assert.equal(contentTopic('UNKNOWN', 'unknown'), null);
});

test('new interests and secondary content topics are represented without overcrowding the cloud', () => {
  const map = buildInterestMap({ ...empty(), interests: ['film'], reads: [{ id: 'campus' }] }, [
    ...catalog, { id: 'campus', kind: 'article', title: 'Campus', topic: 'history', relatedTopics: ['architecture'] },
  ]);
  assert.equal(topic(map, 'film').score, 4);
  assert.equal(topic(map, 'architecture').articles, 1);
  const initial = cloudTopics(map, null);
  const selected = cloudTopics(map, 'photography');
  assert.equal(initial.length, 8);
  assert.equal(selected.length, 8);
  assert.deepEqual(selected.slice(0, 7), initial.slice(0, 7));
  assert.equal(selected[7].id, 'photography');
});
