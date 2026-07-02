// Coarse time-of-day buckets used when logging an execution: the session carries a single
// date, each task line picks a bucket, and the bucket maps to a fixed hour on that date.
// Labels are i18n (common.labels.timeOfDay); the hour mapping lives here, not in the DB.
export const timesOfDay = ['MORNING', 'AFTERNOON', 'NIGHT'] as const;

export type TimeOfDay = (typeof timesOfDay)[number];

export const TimeOfDay = {
  MORNING: 'MORNING',
  AFTERNOON: 'AFTERNOON',
  NIGHT: 'NIGHT',
} as const satisfies Record<TimeOfDay, TimeOfDay>;

export const hourByTimeOfDay: Record<TimeOfDay, number> = {
  [TimeOfDay.MORNING]: 9,
  [TimeOfDay.AFTERNOON]: 15,
  [TimeOfDay.NIGHT]: 21,
};

export const timeOfDayFromHours = (hours: number): TimeOfDay =>
  hours < 12 ? TimeOfDay.MORNING : hours < 18 ? TimeOfDay.AFTERNOON : TimeOfDay.NIGHT;

export const applyTimeOfDay = (date: Date, timeOfDay: TimeOfDay) => {
  const next = new Date(date);
  next.setHours(hourByTimeOfDay[timeOfDay], 0, 0, 0);
  return next;
};
