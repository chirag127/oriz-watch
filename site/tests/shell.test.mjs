// Build-output check for the shared Oriz kit shell. Run `pnpm build` first, then `pnpm test`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const html = readFileSync(new URL('../out/index.html', import.meta.url), 'utf8');
const header = html.match(/<header data-oriz-header[\s\S]*?<\/header>/)?.[0] ?? '';
const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';

test('header is the kit header with no pills and nothing sticky', () => {
  assert.ok(header, 'kit header present');
  assert.doesNotMatch(header, /rounded-full/);
  assert.doesNotMatch(html, /\bsticky\b/);
  assert.match(header, /data-oriz-palette-open/);
  assert.equal((html.match(/data-oriz-palette-open/g) ?? []).length, 1, 'one search button');
});

test('page uses the kit frame, sidebar and right-column TOC', () => {
  assert.match(html, /data-oriz-frame-grid/);
  assert.match(html, /<nav aria-label="Sidebar"/);
  assert.match(html, /href="\/watch\/order\/"/);
  assert.match(html, /<nav aria-label="On this page"/);
});

test('current page is /watch/ (served under the watch prefix), not the Oriz home', () => {
  assert.match(html, /<a href="\/watch\/" aria-current="page"/);
  assert.doesNotMatch(html, /<a href="\/" aria-current="page"/);
});

test('link grids use kit link cards', () => {
  assert.match(html, /group\/card/);
  assert.match(html, /data-oriz-card-description/);
  assert.doesNotMatch(html, /class="rounded-lg border p-4"/, 'no home-made cards');
});

test('footer is the kit footer under AGPL-3.0-or-later with a Cookies link', () => {
  assert.match(footer, /AGPL-3\.0-or-later/);
  assert.match(footer, /href="\/legal\/cookies\/"[^>]*>Cookies</);
  assert.doesNotMatch(html, /\bMIT\b/);
  assert.doesNotMatch(html, /Cookie policy/);
  const labels = [...footer.matchAll(/<nav aria-label="Footer: ([^"]+)"[\s\S]*?<\/nav>/g)];
  for (const [col, title] of labels) {
    const items = [...col.matchAll(/>([^<]+)<\/a>/g)].map((m) => m[1]);
    assert.equal(new Set(items).size, items.length, `no repeated links in footer column ${title}`);
  }
});
