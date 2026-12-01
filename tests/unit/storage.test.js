import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const KEY = 'homerowdefenders.v1';

function fakeStorage(initial) {
  const data = new Map(initial === undefined ? [] : [[KEY, initial]]);
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
}

// storage.js reads saved data when it is first imported.
const importStorage = () => import('../../client/src/core/storage.js');

beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllGlobals());

describe('saved progress', () => {
  it('starts from defaults when nothing is saved', async () => {
    vi.stubGlobal('localStorage', fakeStorage());
    const { S, defaults, memOnly } = await importStorage();
    expect(S).toEqual(defaults());
    expect(memOnly).toBe(false);
  });

  it('fills in missing and malformed fields', async () => {
    const saved = { stars: { a: { stars: 2 } }, hist: 'oops', settings: { sound: true } };
    vi.stubGlobal('localStorage', fakeStorage(JSON.stringify(saved)));
    const { S } = await importStorage();
    expect(S.stars).toEqual(saved.stars);
    expect(S.hist).toEqual([]);
    expect(S.sess).toEqual([]);
    expect(S.settings).toEqual({ sound: true, fx: true });
  });

  it('keeps working in memory when the data is corrupt', async () => {
    vi.stubGlobal('localStorage', fakeStorage('{not json'));
    const storage = await importStorage();
    expect(storage.S).toEqual(storage.defaults());
    expect(storage.memOnly).toBe(true);
  });

  it('keeps working when saving is blocked', async () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => {
        throw new Error('blocked');
      },
    });
    const storage = await importStorage();
    expect(() => storage.save()).not.toThrow();
    expect(storage.memOnly).toBe(true);
  });

  it('reset wipes progress and persists the empty state', async () => {
    const local = fakeStorage(JSON.stringify({ hist: [50] }));
    vi.stubGlobal('localStorage', local);
    const storage = await importStorage();
    storage.resetProgress();
    expect(storage.S.hist).toEqual([]);
    expect(JSON.parse(local.getItem(KEY)).hist).toEqual([]);
  });
});
