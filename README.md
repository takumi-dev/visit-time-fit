# Visit Time Fit

Find places you can still reach and finish visiting before closing.

[Try it now](https://takumi-dev.github.io/visit-time-fit/) · [Copy the example](example/) · [日本語ガイド](README.ja.md) · [MIT](LICENSE)

移動・待ち時間と受付締切から間に合う施設を検索。

Supply a list of venues and estimated journey times. No maps, geolocation or backend needed. [Flutter package](https://github.com/takumi-dev/visit-time-fit-flutter) uses the same timing rules.

## Quick start

Use Node 22+ and Git with install scripts enabled. The package builds its ESM and TypeScript declarations on install. No runtime dependencies.

```sh
npm install github:takumi-dev/visit-time-fit#v0.1.0
```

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

## How it works

Use one window per continuous service period. Supply absolute instants for each date, including the next date for overnight closing. Resolve local time zones and holidays in the host. Minutes are nonnegative integers. Calculate travel and waiting estimates using any provider.

1. Arrival is departure plus travel. Early arrivals wait for opening.
2. Join the queue by `lastEntry`. Begin service by `lastStart`. Both default to closing.
3. Finish plus the optional buffer must fit before or at closing. The buffer does not change the displayed finish.
4. Pick the earliest successful finish. If all fail, explain the closest miss. The latest departure is null for a window that can never fit the visit. The slack is the time you can delay departure.

The list excludes misses by default. Set `includeMisses` for diagnostics or provide `compare` for custom ordering. Closed windows, missed entry, queue overrun and late finish have distinct reasons. Input order is preserved for ties. This is an estimate, not a reservation. The two implementations share the same millisecond test cases in test/parity.json.

Pass Date objects or UTC epoch milliseconds. Output instants are UTC epoch milliseconds. Use `evaluateVisit(venue, now)` for one venue.

## Run locally

Download [docs/index.html](docs/index.html) and open it directly, even offline. Adjust the inputs and select **Copy code** to reproduce the result. The page runs the compiled library with fictional examples. It sends no form data anywhere.

From a checkout, run the following commands.

```sh
npm ci
npm test
npm run check:examples
node example/run.mjs
npm pack --dry-run
```

[Contribute a test or example](CONTRIBUTING.md) · [Changes](CHANGELOG.md)
