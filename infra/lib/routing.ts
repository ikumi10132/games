/**
 * CloudFront Functions で動かすコード。S3 にはフォルダの index.html を返す機能がないので、ここで補う。
 * - /coaster/ → /coaster/index.html を返す
 * - /coaster  → /coaster/ に移動させる (ゲームの画像は相対パスなので、最後の / がないと読み込めない)
 */
export const ROUTING_CODE = `function handler(event) {
  var r = event.request;
  if (r.uri.endsWith('/')) {
    r.uri += 'index.html';
  } else if (r.uri.lastIndexOf('.') < r.uri.lastIndexOf('/')) {
    return {
      statusCode: 302,
      statusDescription: 'Found',
      headers: { location: { value: 'https://' + r.headers.host.value + r.uri + '/' } },
    };
  }
  return r;
}`;
