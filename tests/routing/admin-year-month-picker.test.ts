import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

test('admin weekly hours use explicit year and month controls', async () => {
  const admin = await readFile(new URL('../../src/pages/admin/index.astro', import.meta.url), 'utf8');

  assert.equal((admin.match(/data-month-year \/>/g) ?? []).length, 2);
  assert.equal((admin.match(/<select data-month-input>/g) ?? []).length, 2);
  assert.doesNotMatch(admin, /<input type="month" data-month-input/);
  assert.match(admin, /months\.add\(`\$\{year\.value\}-\$\{month\.value\}`\)/);
  assert.match(admin, /form\.addEventListener\('submit',[\s\S]*?if \(month\.value && !addSelectedMonth\(\)\)/);
});

