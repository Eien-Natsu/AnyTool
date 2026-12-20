import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const root = process.env.TEST_BASE_URL || 'http://127.0.0.1:5180/AnyTool/';
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined });
const page = await browser.newPage({ acceptDownloads: true });
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAALnRFWHRwYXJhbWV0ZXJzAGEgbW9vbmxpdCBjYXQsIFN0ZXBzOiAyOCwgU2VlZDogMTIzdH4+TQAAACZ6VFh0Y29tcHJlc3NlZAAAeJxLzs8tKEotLk5NUSgoArJLFEyMAFSsB36fKZS2AAAAJWlUWHR3b3JrZmxvdwAAAAAAeyJwcm9tcHQiOiJoZWxsbyB3b3JsZCJ9Z7wuYAAAAAtJREFUeNpj/P8fAAMDAgDvo0WZAAAAAElFTkSuQmCC', 'base64');
try {
  await page.goto(new URL('viewer/', root).href);
  for (const [name, contents, lang] of [['test.json', '{"answer":42}', 'json'], ['test.cpp', 'int main() { return 2; }', 'cpp'], ['Dockerfile', 'FROM node:20', 'dockerfile']]) {
    await page.locator('#file').setInputFiles({ name, mimeType: 'text/plain', buffer: Buffer.from(contents) });
    await page.locator('pre.code code').waitFor();
    assert.equal(await page.locator('#language').inputValue(), lang);
    assert.ok(await page.locator('pre.code code span').count());
  }
  await page.locator('#file').setInputFiles({ name: 'generated.png', mimeType: 'image/png', buffer: png });
  await page.getByText('a moonlit cat, Steps: 28, Seed: 123').waitFor();
  await page.getByText('compressed prompt 42').waitFor();
  await page.getByText('{"prompt":"hello world"}').waitFor();
  await page.goto(new URL('editor/', root).href);
  const wav = Buffer.alloc(44 + 16000 * 2);
  wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(16000, 24); wav.writeUInt32LE(32000, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(32000, 40);
  for(let i=0;i<16000;i++) wav.writeInt16LE(Math.round(12000*Math.sin(2*Math.PI*440*i/16000)),44+i*2);
  await page.locator('#file').setInputFiles({ name: 'tone.wav', mimeType: 'audio/wav', buffer: wav });
  await page.waitForFunction(() => !document.querySelector('#export').disabled, { timeout: 30000 });
  const pending = page.waitForEvent('download', {timeout: 90000});
  await page.locator('#export').click();
  const result = await pending;
  assert.equal(result.suggestedFilename(), 'tone-edited.mp3');
  const output = await readFile(await result.path());
  assert.ok(output.length > 1000);
  assert.equal(output.subarray(0, 3).toString(), 'ID3');
  console.log('Viewer highlighting, AI image metadata and audio export passed.');
} finally {
  await browser.close();
}
