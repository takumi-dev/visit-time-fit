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
console.log(visits.map(v => v.id).join(', '));
