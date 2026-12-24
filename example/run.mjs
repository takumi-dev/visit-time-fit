import { findVisits } from '../dist/index.js';
const now = new Date('2027-04-05T16:20:00+09:00');
const visits = findVisits(
  [
    {
      id: 'library',
      travelMinutes: 10,
      waitMinutes: 5,
      serviceMinutes: 15,
      windows: [
        {
          opens: new Date('2027-04-05T09:00:00+09:00'),
          lastEntry: new Date('2027-04-05T16:45:00+09:00'),
          closes: new Date('2027-04-05T17:00:00+09:00'),
        },
      ],
    },
  ],
  { now },
);
console.log(visits[0]?.slackMinutes); // 10
