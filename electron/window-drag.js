// 窗口和指针都使用 Electron 的桌面 DIP 坐标。移窗本身也会产生 renderer
// pointermove，只有系统指针真的移动时才更新窗口，避免缩放屏上的反馈循环。
export function createWindowDrag(win, readCursor) {
  const [x, y] = win.getPosition();
  const origin = readCursor();
  let previous = origin;
  let moved = false;
  function move() {
    const point = readCursor();
    const dx = point.x - origin.x;
    const dy = point.y - origin.y;
    if (!moved && Math.max(Math.abs(dx), Math.abs(dy)) <= 3) return;
    if (point.x === previous.x && point.y === previous.y) return;
    moved = true;
    previous = point;
    win.setPosition(x + dx, y + dy);
  }
  return { move, finish() { move(); return moved; } };
}
