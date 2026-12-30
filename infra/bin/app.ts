import * as cdk from 'aws-cdk-lib';
import { GamesStack } from '../lib/games-stack.js';

const app = new cdk.App();

// wakalabo games。CloudShell からデプロイする (README 参照)
const stack = new GamesStack(app, 'Games', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    // wakalabo のほかのアプリと同じリージョン
    region: process.env.CDK_DEFAULT_REGION ?? 'ap-southeast-2',
  },
  // 独自ドメインと証明書 (us-east-1 の ACM)。証明書ができたら cdk.json の context に書く
  domainName: app.node.tryGetContext('domainName') || undefined,
  certificateArn: app.node.tryGetContext('certificateArn') || undefined,
});

// アプリごとの利用料を出すための目印 (ダッシュボード apps.wakalabo.net が集計する)
cdk.Tags.of(stack).add('app', 'games');
