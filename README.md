# wakalabo games

ゲーム置き場です。トップにゲームの一覧があり、選ぶとそのゲームが開きます。ログインはありません (URL を知っている人は誰でも遊べます。検索には出ないように `noindex` を付けています)。

```
[iPad/PC] ─▶ CloudFront ─▶ S3 (site/ の中身をそのまま置く)   https://games.wakalabo.net
```

| URL | ゲーム | 場所 |
|---|---|---|
| `/coaster/` | コースターご案内係 (iPadOS 15.4 以降) | `site/coaster/` |

## ゲームを足す・更新する

- **更新**: `site/<ゲーム>/` の中身を新しいファイルに入れ替えてデプロイ
- **追加**: `site/<ゲーム>/index.html` を置き、`site/images/` に一覧用の画像 (1200×838) を入れ、`site/index.html` の `<li>` を 1 つ足してデプロイ

ゲームの中のファイルは相対パス (`art-train.svg` など) で読み込みます。外部の CDN のスクリプトや `onclick="..."` は、安全のための設定 (CSP、`infra/lib/csp.ts`) で動きません。

## デプロイ (CloudShell)

AWS コンソールの CloudShell に貼り付けます。

```bash
source ~/.nvm/nvm.sh && nvm use 22 >/dev/null \
  && cd /tmp && rm -rf games && git clone --depth 1 https://github.com/ikumi10132/games.git && cd games \
  && npm ci && npm test && cd infra && npx cdk deploy Games --require-approval never
```

### 独自ドメイン (games.wakalabo.net)

1. 証明書を us-east-1 で作る (CloudFront の証明書は us-east-1 だけ):
   `aws acm request-certificate --region us-east-1 --domain-name games.wakalabo.net --validation-method DNS --tags Key=app,Value=games`
2. 確認用の CNAME をお名前.com の DNS に入れ、ISSUED になったら `infra/cdk.json` の context に `domainName` (`games.wakalabo.net`) と `certificateArn` を書いてデプロイ
3. お名前.com の DNS に CNAME を追加: ホスト名 `games` → `Games.CloudFrontDomain` の値

証明書がないうちは、`Games.SiteUrl` に出る `https://xxxx.cloudfront.net` で遊べます。

## 開発

```bash
npm ci
npm run typecheck
npm test
npm run dev   # http://localhost:5173
```

## 費用

S3 と CloudFront だけなので、ほぼ月 0 円です。AWS のリソースには `app=games` のタグが付きます。
