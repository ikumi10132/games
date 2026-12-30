// 画面で動かしてよいスクリプトと、通信してよい相手を決める (Content-Security-Policy)。
// wakalabo-apps/infra/lib/csp.ts をもとに、API もログインもない静的サイト用にしたもの。
// ゲームは HTML に直接スクリプトを書いているので、その中身のハッシュだけを許可する (デプロイのたびに計算し直す)。
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import * as path from 'node:path';

/** site/ 以下のすべての HTML に直接書かれた <script> (src なし) の中身のハッシュ */
export function inlineScriptHashes(siteDir: string): string[] {
  const hashes = new Set<string>();
  for (const file of readdirSync(siteDir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'))) {
    // ブラウザは改行を LF にそろえてからハッシュを計算する
    const html = readFileSync(path.join(siteDir, file), 'utf8').replace(/\r\n?/g, '\n');
    for (const m of html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
      if (m[1]!.trim()) hashes.add(`'sha256-${createHash('sha256').update(m[1]!, 'utf8').digest('base64')}'`);
    }
  }
  return [...hashes].sort();
}

export function contentSecurityPolicy(siteDir: string): string {
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': ["'self'", ...inlineScriptHashes(siteDir)],
    'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    'font-src': ["'self'", 'https://fonts.gstatic.com'],
    'img-src': ["'self'", 'data:', 'blob:'],
    'media-src': ["'self'", 'data:', 'blob:'],
    'frame-ancestors': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'object-src': ["'none'"],
  };
  return Object.entries(directives)
    .map(([k, v]) => `${k} ${v.join(' ')}`)
    .join('; ');
}
