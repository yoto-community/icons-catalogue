import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashImages } from './image-hash.js';

function urlKey(url) {
  return url.split('/').pop();
}

test('hashImages : toutes les images réussissent → renvoie chaque id, ne jette pas', async () => {
  const items = [
    { key: 'a', url: 'https://example.com/a.png' },
    { key: 'b', url: 'https://example.com/b.png' },
  ];
  const fetchImage = async (url) => `cid-${urlKey(url)}`;

  const ids = await hashImages(items, { fetchImage, label: 'test' });

  assert.equal(ids.size, 2);
  assert.equal(ids.get('a'), 'cid-a.png');
  assert.equal(ids.get('b'), 'cid-b.png');
});

test('hashImages : quelques images échouent → renvoie seulement les ids disponibles, ne jette pas', async () => {
  const items = [
    { key: 'a', url: 'https://example.com/a.png' },
    { key: 'b', url: 'https://example.com/b.png' },
    { key: 'c', url: 'https://example.com/c.png' },
  ];
  const fetchImage = async (url) => {
    if (urlKey(url) === 'b.png') throw new Error(`HTTP 404 pour ${url}`);
    return `cid-${urlKey(url)}`;
  };

  const ids = await hashImages(items, { fetchImage, label: 'test' });

  assert.equal(ids.size, 2);
  assert.equal(ids.get('a'), 'cid-a.png');
  assert.equal(ids.get('b'), undefined);
  assert.equal(ids.get('c'), 'cid-c.png');
});

test('hashImages : liste vide → renvoie une map vide, ne jette pas', async () => {
  const ids = await hashImages([], { fetchImage: async () => { throw new Error('jamais appelé'); } });
  assert.equal(ids.size, 0);
});

test('hashImages : toutes les images échouent → jette une erreur', async () => {
  const items = [
    { key: 'a', url: 'https://example.com/a.png' },
    { key: 'b', url: 'https://example.com/b.png' },
  ];
  const fetchImage = async () => {
    throw new Error('HTTP 404');
  };

  await assert.rejects(
    () => hashImages(items, { fetchImage, label: 'test' }),
    /Toutes les images test sont indisponibles/
  );
});
