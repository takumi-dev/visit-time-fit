# Visit Time Fit

Visit Time Fit is a TypeScript library for answering “If I leave now, where can I get this done?” It uses travel, waiting and service times to find places where you can **check in on time and finish by closing**. It also tells you the latest time you can leave for each place.

[Try it now](https://takumi-dev.github.io/visit-time-fit/) · [Use cases](#who-can-use-it) · [Copy the example](example/) · [日本語ガイド](README.ja.md) · [MIT](LICENSE)

![Interactive demo with sample data](docs/demo.png)

## Example · Which counters can you use if you leave at 16:20?

Three counters offer the same service. You only need to visit one. At each counter, expect a **5-minute wait** followed by **15 minutes of service**.

| Counter | Travel | Last entry | Closing | Arrival | Result |
| --- | --- | --- | --- | --- | --- |
| Library | 10 min | 16:45 | 17:00 | 16:30 | **Finish at 16:50** |
| West desk | 15 min | 17:10 | 17:30 | 16:35 | **Finish at 16:55** |
| Civic hall | 20 min | 16:30 | 17:00 | 16:40 | 10 min late for check-in |

You finish earliest at the **library**. At Civic hall, arriving at 16:40 would leave exactly 20 minutes to wait and finish by closing. The catch is that the queue closes at 16:30, so you can't join it.

### How late can you leave for Civic hall?

![Leaving at 16:20 gets you to Civic hall at 16:40, after last entry. Leaving at 16:05 gets you there at 16:25. You wait five minutes, start at 16:30 and finish at 16:45.](docs/visit-timeline.svg)

**The latest departure is 16:10.** After 20 minutes of travel, you can still join the queue at exactly 16:30. Even with the wait, you finish at 16:50. Leaving at 16:05 gives you five minutes to spare at check-in and puts all three counters within reach.

In the [demo](https://takumi-dev.github.io/visit-time-fit/?lang=en), select **Compare 16:20 and 16:05** to switch between departures. Move **Leave at** to 16:10 to try the cutoff for Civic hall.

## Who can use it?

| Team | Example |
| --- | --- |
| Municipalities and public offices | Compare branches that issue the same certificate and suggest the earliest finish. |
| Amusement parks | Factor in walking, queue and ride times to check both the queue cutoff and closing time. |
| Event companies and exhibition teams | List booths visitors can finish exploring in time to walk to the next talk. |
| Museums and tourist offices | Check both last admission and whether visitors have enough time to see the exhibit. |
| Retailers and pickup services | Filter pickup locations by travel time, collection cutoff and handover time. |

For a booth that closes at 15:00, set `bufferMinutes: 10` to allow a ten-minute walk to a 15:00 talk. The activity must finish by 14:50.

## Quick start

Use Node 22+ and Git with install scripts enabled. The package builds its ESM and TypeScript declarations on install. No runtime dependencies.

```sh
npm install github:takumi-dev/visit-time-fit#v0.1.0
```

To install from a checkout, run `npm ci` and `npm pack` in the repository. In your app, run `npm install /path/to/visit-time-fit-0.1.0.tgz`.

Pass the three counters to `findVisits`. It returns only the options that work for a 16:20 departure, sorted by earliest finish. Supply your own travel estimates. No maps, geolocation or backend needed. The [Flutter package](https://github.com/takumi-dev/visit-time-fit-flutter) uses the same timing rules.

```ts
import { findVisits } from 'visit-time-fit';

const today = (time: string) => new Date('2027-04-05T' + time + ':00+09:00');
const counters = [
  { id: 'Civic hall', travelMinutes: 20, deadline: '16:30', closing: '17:00' },
  { id: 'Library', travelMinutes: 10, deadline: '16:45', closing: '17:00' },
  { id: 'West desk', travelMinutes: 15, deadline: '17:10', closing: '17:30' },
];
const venues = counters.map(({ id, travelMinutes, deadline, closing }) => ({
  id, travelMinutes, waitMinutes: 5, serviceMinutes: 15,
  windows: [{ opens: today('09:00'), lastEntry: today(deadline), closes: today(closing) }],
}));
const visits = findVisits(venues, { now: today('16:20') });
console.log(visits.map(v => v.id).join(', ')); // => Library, West desk
```

## Check a start deadline after queueing

Five minutes of travel and six minutes of waiting put the start one minute past the deadline. Set `waitMinutes` to five and `canFinish` becomes true. Both `waitMinutes` and `bufferMinutes` default to zero.

- `reason` distinguishes `ok`, `entry-closed`, `queue-too-long`, `finish-too-late` and `no-window`.
- `windowIndex` is the zero-based index of the selected window. Read `arrival`, `admission`, `start` and `finish` for each stage, and `latestDeparture` for the last feasible departure. Without a window, all these times except arrival are null.

Save the following block as `example.mts` in your app and run `node example.mts` with Node.js 22.18 or later. The last comment shows the expected output.

```ts
import { evaluateVisit } from 'visit-time-fit';

const minute = 60000;
const visit = evaluateVisit({
  id: 'desk', travelMinutes: 5, waitMinutes: 6, serviceMinutes: 10,
  windows: [{ opens: 0, lastStart: 10 * minute, closes: 60 * minute }],
}, 0);
console.log(visit.canFinish, visit.reason); // => false queue-too-long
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
