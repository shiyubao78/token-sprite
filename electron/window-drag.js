// 窗口和指针都使用 Electron 的桌面 DIP 坐标。移窗本身也会产生 renderer
// pointermove，只有系统指针真的移动时才更新窗口，避免缩放屏上的反馈循环。
export function createWindowDrag(win, readCursor, size, grip) {
  const [x, y] = win.getPosition();
  const origin = { x: x + grip.x, y: y + grip.y };
  let previous = null;
  let moved = false;
  function move() {
    const point = readCursor();
    const dx = point.x - origin.x;
    const dy = point.y - origin.y;
    if (!moved && Math.max(Math.abs(dx), Math.abs(dy)) <= 3) return;
    if (previous && point.x === previous.x && point.y === previous.y) return;
    moved = true;
    previous = point;
    // Windows 非整数缩放下，setPosition 会沿用从物理像素向外取整的宽高。
    // 每次移动都传入桌宠的设计尺寸，避免窗口逐帧变宽、居中的精灵向右漂。
    win.setBounds({
      x: Math.round(point.x - grip.x), y: Math.round(point.y - grip.y),
      width: size.w, height: size.h,
    });
  }
  return { move, finish() { move(); return moved; } };
}
