# Visit Time Fit 日本語ガイド

「今から出かけて、どの窓口なら手続きを済ませられる？」に答えるTypeScriptライブラリです。移動・待ち時間・手続きにかかる時間から、**受付に間に合い、閉館までに用事が終わる施設**を探します。施設ごとに、何時までに出発すればよいかも分かります。

[操作デモ](https://takumi-dev.github.io/visit-time-fit/?lang=ja) ・ [利用者と活用例](#利用者と活用例) ・ [English](README.md) ・ [MIT](LICENSE) ・ [サンプル](example/)

![サンプルデータによる操作デモ](docs/demo-ja.png)

## 使用例　16時20分に出発するなら、どの窓口に行ける？

同じ手続きができる3か所から、1か所を選びます。どこでも受付後に **5分待ち**、手続きに **15分** かかるとします。

| 窓口 | 移動 | 受付終了 | 閉館 | 到着 | 判定 |
| --- | --- | --- | --- | --- | --- |
| 図書館 | 10分 | 16:45 | 17:00 | 16:30 | **16:50に終了** |
| 西口窓口 | 15分 | 17:10 | 17:30 | 16:35 | **16:55に終了** |
| 市民会館 | 20分 | 16:30 | 17:00 | 16:40 | 受付に10分遅れる |

最も早く終わるのは**図書館**です。市民会館は16時40分に着いてから待ち時間と手続きの20分を足すと、ちょうど閉館の17時になります。ところが、受付は16時30分に終わっているため、列に並べません。

### 市民会館に行くなら、何時に出ればいい？

![市民会館への移動は20分。16時20分発では16時40分着で受付終了。16時05分発では16時25分着で、5分待って16時30分に手続きを始め、16時45分に終了。](docs/visit-timeline.ja.svg)

**最終出発時刻は16時10分**です。移動に20分かかるので、16時30分ちょうどに受付し、5分待っても16時50分には終わります。図のように16時05分に出れば、受付終了までに5分の余裕があり、3か所すべてが候補になります。

[操作デモ](https://takumi-dev.github.io/visit-time-fit/?lang=ja)で「16時20分と16時05分を比較」を押すと、出発時刻が切り替わります。「出発時刻」を16時10分に合わせると、市民会館の出発期限も確認できます。

## 利用者と活用例

| 利用者 | 使い方 |
| --- | --- |
| 自治体・公共施設 | 証明書を発行できる支所を比較し、今から行って最も早く手続きが終わる窓口を案内する。 |
| 遊園地・アミューズメント施設 | 園内の徒歩移動、待ち時間、乗車時間を足し、最終受付と営業終了の両方に間に合うアトラクションを探す。 |
| イベント会社・展示会事務局 | 次の講演までに体験を終えて移動できるブースを、会場案内サイトに表示する。 |
| 美術館・観光案内所 | 最終入館と閉館を区別し、希望する鑑賞時間を確保できる展示を案内する。 |
| 小売店・受取カウンター | 受取期限、移動時間、商品引き渡しの所要時間から、当日受け取れる店舗を絞り込む。 |

例えば15時の講演が始まる10分前までに体験を終えたい場合は、15時まで営業するブースに `bufferMinutes: 10` を指定します。14時50分までに終わる体験が候補になります。

## 導入

```sh
npm install github:takumi-dev/visit-time-fit#v0.1.0
```

Node.js 22以上とGitを用意してください。インストール時にESMと型宣言をビルドするため、スクリプトの実行を有効にします。実行時の外部依存はありません。

手元のソースから使う場合は、リポジトリ直下で `npm ci`、`npm pack` の順に実行します。アプリのフォルダで `npm install /path/to/visit-time-fit-0.1.0.tgz` を実行してください。

上の3か所を `findVisits` に渡すと、16時20分に出発して間に合う窓口だけが、終了予定の早い順に返ります。移動時間は自分で指定でき、地図や位置情報は不要です。

```ts
import { findVisits } from 'visit-time-fit';

const today = (time: string) => new Date('2027-04-05T' + time + ':00+09:00');
const counters = [
  { id: '市民会館', travelMinutes: 20, deadline: '16:30', closing: '17:00' },
  { id: '図書館', travelMinutes: 10, deadline: '16:45', closing: '17:00' },
  { id: '西口窓口', travelMinutes: 15, deadline: '17:10', closing: '17:30' },
];
const venues = counters.map(({ id, travelMinutes, deadline, closing }) => ({
  id, travelMinutes, waitMinutes: 5, serviceMinutes: 15,
  windows: [{ opens: today('09:00'), lastEntry: today(deadline), closes: today(closing) }],
}));
const visits = findVisits(venues, { now: today('16:20') });
console.log(visits.map(v => v.id).join(', ')); // => 図書館, 西口窓口
```

## 受付に間に合っても手続きを始められない場合

移動に5分、順番待ちに6分かかるため、10分後の開始期限に1分遅れます。`waitMinutes` を5に変えると `canFinish` は真になります。待ち時間と余裕時間（`bufferMinutes`）は省略すると0分です。

- `reason` は利用可能（`ok`）、受付終了（`entry-closed`）、待ち時間超過（`queue-too-long`）、終了が閉館に間に合わない（`finish-too-late`）、時間帯なし（`no-window`）のいずれかです。
- `windowIndex` は選ばれた時間帯の位置（0始まり）です。`arrival` は到着、`admission` は受付、`start` と `finish` は手続きの開始と終了、`latestDeparture` は間に合う最終出発時刻です。時間帯がない場合は到着以外の時刻が `null` になります。

次の例をアプリのフォルダに `example.mts` として保存し、Node.js 22.18以降で `node example.mts` を実行すると、末尾のコメントと同じ結果になります。

```ts
import { evaluateVisit } from 'visit-time-fit';

const minute = 60000;
const visit = evaluateVisit({
  id: 'desk', travelMinutes: 5, waitMinutes: 6, serviceMinutes: 10,
  windows: [{ opens: 0, lastStart: 10 * minute, closes: 60 * minute }],
}, 0);
console.log(visit.canFinish, visit.reason); // => false queue-too-long
```

## 判定の仕組み

昼休みなどで営業が途切れる場合は時間帯を分け、日をまたぐ場合は翌日の終了日時を指定します。休日やタイムゾーンの処理、移動・待ち時間の見積もりはアプリ側で行います。所要時間は0以上の整数の分で指定します。

1. 出発時刻に移動時間を足し、開館前に着く場合は開館を待ちます。
2. `lastEntry` までに列に並び、`lastStart` までに手続きを開始します。どちらも省略時は閉館時刻です。
3. 手続き終了に余裕時間を加えて閉館までに収まれば利用できます。各締切ちょうどは有効です。表示する終了時刻に余裕時間は加えません。
4. 最も早く終わる時間帯を選び、全候補が失敗した場合は条件を満たすまでの時間差が最も小さい候補の理由を示します。どの出発時刻でも収まらない時間帯では最終出発時刻はnullです。余裕を表す `slackMinutes` は出発を遅らせられる分数です。

既定では間に合う施設を終了見込み順に返し、同順位では入力順を保ちます。`includeMisses` で対象外も含め、営業時間外・受付終了・待ち時間超過・終了遅れを区別できます。`compare` で並び順を変更できます。結果は見積もりで、予約は行いません。両言語の実装は [test/parity.json](test/parity.json) のミリ秒単位のテストケースを共有しています。

日時はDateオブジェクトまたはUTCのエポックミリ秒で渡し、結果はUTCのエポックミリ秒で受け取ります。1件だけなら `evaluateVisit(venue, now)` を使います。[Flutter版](https://github.com/takumi-dev/visit-time-fit-flutter)もあります。

## 手元で実行する

[docs/index.html](docs/index.html) を保存してブラウザで開くと、オフラインでもデモを使えます。架空のデータを端末内で処理します。「コードをコピー」で現在の条件をアプリでも試せます。

リポジトリ直下で次を実行します。

```sh
npm ci
npm test
npm run check:examples
node example/run.mjs
npm pack --dry-run
```

[テスト・サンプルの追加](CONTRIBUTING.md) · [変更履歴](CHANGELOG.md)
