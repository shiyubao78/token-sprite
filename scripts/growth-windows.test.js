// @vitest-environment node
import { it, expect } from 'vitest';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { runViaLocalAI } from './growth.mjs';

it.runIf(process.platform === 'win32')('Windows npm 命令用 stdin 接收完整 UTF-8 内容，不把正文当命令', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'sprite cli '));
  try {
    await writeFile(path.join(dir, 'codex.cmd'), '@echo off\r\n"' + process.execPath + '" "%~dp0echo.cjs" %*\r\n');
    await writeFile(path.join(dir, 'echo.cjs'),
      "if (process.argv.at(-1) !== '-') process.exit(1); process.stdin.pipe(process.stdout);");
    const env = { ...process.env };
    for (const key of Object.keys(env)) if (key.toUpperCase() === 'PATH') delete env[key];
    env.PATH = [dir, path.join(env.SystemRoot || env.SYSTEMROOT, 'System32')].join(';');
    env.APPDATA = dir;
    env.USERPROFILE = dir;
    const prompt = '成长记录\n' + '中文🐣 & | %PATH% " ( ) '.repeat(1200);
    expect(await runViaLocalAI(prompt, { env })).toEqual({ ok: true, text: prompt.trim() });
    await writeFile(path.join(dir, 'codex.cmd'), '@echo off\r\necho failed\r\nexit /b 1\r\n');
    expect(await runViaLocalAI('test', { env })).toMatchObject({ ok: false, reason: 'ai_error' });
    await rm(path.join(dir, 'codex.cmd'));
    expect(await runViaLocalAI('test', { env })).toMatchObject({ ok: false, reason: 'no_ai' });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
