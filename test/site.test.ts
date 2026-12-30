import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import * as path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ROUTING_CODE } from '../infra/lib/routing.js';

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../site');
const games = readdirSync(site, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== 'images')
  .map((d) => d.name);
const portal = readFileSync(path.join(site, 'index.html'), 'utf8');

test('どのゲームも index.html があり、一覧に載っている', () => {
  assert.ok(games.length > 0);
  for (const g of games) {
    assert.ok(existsSync(path.join(site, g, 'index.html')), `site/${g}/index.html がない`);
    assert.ok(portal.includes(`href="/${g}/"`), `一覧に /${g}/ へのリンクがない`);
  }
});

test('一覧のリンクと画像の先がある', () => {
  for (const [, url] of portal.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const file = url!.endsWith('/') ? `${url}index.html` : url!;
    assert.ok(existsSync(path.join(site, file)), `${url} がない`);
  }
});

test('ゲームの HTML に onclick= などがない (CSP で動かないため)', () => {
  for (const g of games) {
    const html = readFileSync(path.join(site, g, 'index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');
    assert.doesNotMatch(html, /<[a-z][^>]*\son[a-z]+\s*=/i, `site/${g}/index.html`);
  }
});

test('フォルダの URL', () => {
  const handler = new Function(`${ROUTING_CODE}; return handler;`)();
  const run = (uri: string) => handler({ request: { uri, headers: { host: { value: 'games.wakalabo.net' } } } });
  assert.equal(run('/').uri, '/index.html');
  assert.equal(run('/coaster/').uri, '/coaster/index.html');
  assert.equal(run('/coaster/art-train.svg').uri, '/coaster/art-train.svg');
  assert.equal(run('/coaster').headers.location.value, 'https://games.wakalabo.net/coaster/');
  // よそのサイトには移動させない
  assert.equal(run('//example').headers.location.value, 'https://games.wakalabo.net//example/');
});
