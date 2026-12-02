import { expect, it, vi } from 'vitest';
import { createWindowDrag } from './window-drag.js';

it('原生指针不动时，连续的移动事件不会让窗口漂移', () => {
  const win = { getPosition: () => [-200, 100], setPosition: vi.fn() };
  const point = { x: -130, y: 120 };
  const drag = createWindowDrag(win, () => ({ ...point }));
  drag.move();
  point.x += 2;
  drag.move();
  expect(drag.finish()).toBe(false);
  expect(win.setPosition).not.toHaveBeenCalled();
});

it('只按原生指针位移移动；窗口自身触发的移动事件不再重复移窗', () => {
  const win = { getPosition: () => [60, 90], setPosition: vi.fn() };
  let point = { x: 150, y: 200 };
  const drag = createWindowDrag(win, () => point);
  point = { x: 180, y: 150 };
  drag.move();
  drag.move();
  expect(drag.finish()).toBe(true);
  expect(win.setPosition.mock.calls).toEqual([[90, 40]]);
});
