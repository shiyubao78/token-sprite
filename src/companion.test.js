import { expect, it, vi } from 'vitest';
import { KEY, defaultState } from './services/pet-store.js';

it('从图鉴切回桌面上的在孵宠物，保留在养对象和进度', async () => {
  vi.useFakeTimers();
  document.body.innerHTML = '<div id="app"></div>';
  const pet = { ...defaultState(), activeEggId: 'a', lastGrowth: 10,
    baseline: { total: 10 }, eggs: [{ id: 'a', species: 'ice', fed: 42 }],
    collection: { shell: { count: 1 } }, settings: { locale: 'zh' } };
  localStorage.setItem(KEY, JSON.stringify(pet));
  vi.stubGlobal('tokenSprite', { getUsage: async () => ({ total: 20 }) });
  try {
    await import('./main.js');
    const click = (selector) => document.querySelector(selector).click();
    const choosePet = () => { click('#menuBtn'); click('#dexBtn'); click('[data-battle="shell"]'); };
    choosePet();
    click('#showIncubating');
    expect(document.querySelector('.petinfo .bar')).not.toBeNull();
    choosePet();
    click('#menuBtn'); click('#incubatorBtn'); click('[data-egg="a"]');
    expect(document.querySelector('#evoActivate').disabled).toBe(false);
    click('#evoActivate');
    expect(document.querySelector('.petinfo .bar')).not.toBeNull();
    expect(JSON.parse(localStorage.getItem(KEY))).toMatchObject({
      activeEggId: 'a', eggs: [{ id: 'a', fed: 42 }], stageMode: 'auto',
    });
  } finally {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    localStorage.clear();
  }
});
