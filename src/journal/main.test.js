import { expect, it, vi } from 'vitest';

it('显示没有知识点的今日摘要，重新生成失败时保留内容并提示原因', async () => {
  const now = new Date();
  const date = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  document.body.innerHTML = '<main id="journal"></main>';
  vi.stubGlobal('tokenSprite', {
    journalGet: async () => ({ days: { [date]: { summary: '测试摘要', knowledge: [] } }, todos: [], memory: [] }),
    journalGenerate: async () => ({ ok: false, reason: 'ai_error' }),
  });
  try {
    await import('./main.js');
    const today = document.querySelector('.jr-block');
    expect(today.textContent).toContain('测试摘要');
    document.querySelector('#genBtn').click();
    await vi.waitFor(() => {
      const text = document.querySelector('.jr-block').textContent;
      expect(text).toContain('测试摘要');
      expect(text).toMatch(/登录状态|sign-in/);
    });
  } finally {
    vi.unstubAllGlobals();
  }
});
