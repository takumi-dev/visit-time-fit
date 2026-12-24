# Visit Time Fit 日本語ガイド

移動・待ち時間と受付締切から間に合う施設を検索。 [操作デモ](https://takumi-dev.github.io/visit-time-fit/) ・ [英語のAPI解説](README.md#how-it-works) ・ [サンプル](example/)

営業時間内でも受付が終了していたり、待ち時間を含めると閉館に間に合わない場合があります。移動・待ち・手続き・余裕時間は分単位で指定します。開館前に着いた場合は開館まで待ちます。受付・開始・終了の各締切ちょうどは有効です。昼休みのある施設は時間帯を分けて指定します。

地図や位置情報は不要です。利用側で候補施設と移動時間を渡してください。既定では間に合う施設を終了見込み順に返します。

## 導入

```sh
npm install github:takumi-dev/visit-time-fit#v0.1.0
```

Node.js 22以上とGitを用意してください。インストール時のビルドを有効にします。デモの設定を変えて「Copy code」を押すと、その設定でのコードを取得できます。ローカルでは `docs/index.html` を直接開けます。

```ts
import { findVisits } from 'visit-time-fit';
const now = new Date('2027-04-05T16:20:00+09:00');
const visits = findVisits([{
  id: 'library', travelMinutes: 10, waitMinutes: 5, serviceMinutes: 15,
  windows: [{
    opens: new Date('2027-04-05T09:00:00+09:00'),
    lastEntry: new Date('2027-04-05T16:45:00+09:00'),
    closes: new Date('2027-04-05T17:00:00+09:00')
  }]
}], { now });
console.log(visits[0]?.slackMinutes); // 10
```
