import { expect, it, vi } from 'vitest';
import { createWindowDrag } from './window-drag.js';

it('快速起拖时按原始抓取点定位，避免把 IPC 到达前的指针移动算成固定偏移', () => {
  const win = { getPosition: () => [-201, 99], setBounds: vi.fn() };
  // 按下时窗内抓取点是 (40, 50)，主进程收到消息时鼠标已经向左移了 20。
  let point = { x: -180, y: 150 };
  const drag = createWindowDrag(win, () => point, { w: 236, h: 348 }, { x: 40, y: 50 });
  point = { x: -190, y: 160 };
  drag.move();
  expect(win.setBounds).toHaveBeenCalledWith({ x: -230, y: 110, width: 236, height: 348 });
});

it('原生指针不动时，连续的移动事件不会让窗口漂移', () => {
  const win = { getPosition: () => [-200, 100], setBounds: vi.fn() };
  const point = { x: -130, y: 120 };
  const drag = createWindowDrag(win, () => ({ ...point }), { w: 236, h: 348 }, { x: 70, y: 20 });
  drag.move();
  point.x += 2;
  drag.move();
  expect(drag.finish()).toBe(false);
  expect(win.setBounds).not.toHaveBeenCalled();
});

it('只按原生指针位移移动；窗口自身触发的移动事件不再重复移窗', () => {
  const win = { getPosition: () => [60, 90], setBounds: vi.fn() };
  let point = { x: 150, y: 200 };
  const drag = createWindowDrag(win, () => point, { w: 236, h: 348 }, { x: 90, y: 110 });
  point = { x: 180, y: 150 };
  drag.move();
  drag.move();
  expect(drag.finish()).toBe(true);
  expect(win.setBounds.mock.calls).toEqual([[{ x: 90, y: 40, width: 236, height: 348 }]]);
});

it.each([{ w: 236, h: 348 }, { w: 56, h: 104 }])(
  '在 124% 缩放下反复竖直拖动，保持 $w × $h 的窗口和精灵中心位置',
  (size) => {
    const scale = 1.24;
    const x = -300, y = 100;
    let pixels;
    function setBounds({ x, y, width, height }) {
      pixels = {
        x: Math.floor(x * scale), y: Math.floor(y * scale),
        width: Math.ceil(width * scale), height: Math.ceil(height * scale),
      };
    }
    setBounds({ x, y, width: size.w, height: size.h });
    // Windows 的物理窗口转回 DIP 时向外取整。仅设置位置会复用取整后的宽高。
    const win = {
      getPosition: () => [x, y],
      setPosition: (left, top) => setBounds({ x: left, y: top,
        width: Math.ceil(pixels.width / scale), height: Math.ceil(pixels.height / scale) }),
      setBounds,
    };
    const start = { ...pixels };
    let point = { x: -280, y: 120 };
    const drag = createWindowDrag(win, () => point, size, { x: 20, y: 20 });
    for (let dy = 5; dy <= 60; dy++) {
      point = { x: -280, y: 120 + dy };
      drag.move();
      expect(pixels).toEqual({ ...start, y: Math.floor((y + dy) * scale) });
    }
    expect(drag.finish()).toBe(true);
  }
);
