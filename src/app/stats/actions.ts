'use server';

import type { Locale } from 'date-fns';
import { and, desc, eq, inArray, lt, or } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getRequestDb } from '@/db/request';
import { execution, person, task } from '@/db/schema';
import { getDict, getLocale } from '@/i18n/server';
import { add, dateFnsLocale, format } from '@/lib/date-fns';
import { Span } from '@/lib/span-enum';
import type { ContentIds } from './content';

const stepsBySpan: Record<Span, number> = {
  [Span.HOUR]: 4,
  [Span.DAY]: 24,
  [Span.WEEK]: 7,
  [Span.MONTH]: 365.2425 / 12,
  [Span.YEAR]: 12,
  [Span.DECADE]: 10,
  [Span.CENTURY]: 10,
};

export type Datum = Record<string, number> & {
  x: number;
};

export type Labels = {
  tooltip: string;
  tick: string;
}[];

const formatXTooltip = (span: Span, date: Date, of: string, locale: Locale) => {
  switch (span) {
    case Span.DAY:
      return `${format(date, 'HH')}:00 - ${format(add(date, { hours: 1 }), 'HH')}:00`;
    case Span.WEEK:
      return format(date, 'EEEE', { locale });
    case Span.MONTH:
      return format(date, `d '${of}' MMMM`, { locale });
    case Span.YEAR:
      return format(date, 'MMMM', { locale });
    default:
      return date.toISOString();
  }
};

const formatXTick = (span: Span, date: Date, locale: Locale) => {
  switch (span) {
    case Span.DAY:
      return `${format(date, 'H')}h`;
    case Span.WEEK:
      return format(date, 'E', { locale });
    case Span.MONTH:
      return date.getDate() === 1 ? format(date, 'MMM', { locale }) : format(date, 'd');
    case Span.YEAR:
      return format(date, 'MMM', { locale });
    default:
      return date.toISOString().split('T')[0];
  }
};

const getEnd = (span: Span) => {
  const now = new Date();
  now.setMilliseconds(0);
  now.setSeconds(0);

  switch (span) {
    case Span.HOUR:
      now.setMinutes(now.getMinutes() + 1);
      return now;

    case Span.DAY:
      now.setMinutes(0);
      now.setHours(now.getHours() + 1);
      return now;

    case Span.WEEK:
    case Span.MONTH:
      now.setMinutes(0);
      now.setHours(0);
      now.setDate(now.getDate() + 1);
      return now;

    case Span.YEAR:
      now.setMinutes(0);
      now.setHours(0);
      now.setDate(1);
      now.setMonth(now.getMonth() + 1);
      return now;

    default:
      now.setMinutes(0);
      now.setHours(0);
      now.setDate(1);
      now.setMonth(0);
      now.setFullYear(now.getFullYear() + 1);
      return now;
  }
};

const getStart = (span: Span, end: Date) => {
  const start = new Date(end);

  switch (span) {
    case Span.HOUR:
      start.setHours(start.getHours() - 1);
      return start;

    case Span.DAY:
      start.setDate(start.getDate() - 1);
      return start;

    case Span.WEEK:
      start.setDate(start.getDate() - 7);
      return start;

    case Span.MONTH:
      start.setMonth(start.getMonth() - 1);
      return start;

    case Span.YEAR:
      start.setFullYear(start.getFullYear() - 1);
      return start;
    case Span.DECADE:
      start.setFullYear(start.getFullYear() - 10);
      return start;

    default:
      start.setFullYear(start.getFullYear() - 100);
      return start;
  }
};

const getStep = (span: Span, end: Date, index: number) => {
  const stepStart = new Date(end);
  const stepEnd = new Date(end);

  switch (span) {
    case Span.HOUR:
      stepStart.setMinutes(stepStart.getMinutes() - (index + 1) * 15);
      stepEnd.setMinutes(stepEnd.getMinutes() - index * 15);
      return [stepStart, stepEnd];

    case Span.DAY:
      stepStart.setHours(stepStart.getHours() - (index + 1));
      stepEnd.setHours(stepEnd.getHours() - index);
      return [stepStart, stepEnd];

    case Span.WEEK:
      stepStart.setDate(stepStart.getDate() - (index + 1));
      stepEnd.setDate(stepEnd.getDate() - index);
      return [stepStart, stepEnd];

    case Span.MONTH:
      stepStart.setDate(stepStart.getDate() - (index + 1));
      stepEnd.setDate(stepEnd.getDate() - index);
      return [stepStart, stepEnd];

    case Span.YEAR:
      stepStart.setMonth(stepStart.getMonth() - (index + 1));
      stepEnd.setMonth(stepEnd.getMonth() - index);
      return [stepStart, stepEnd];

    case Span.DECADE:
      stepStart.setFullYear(stepStart.getFullYear() - (index + 1));
      stepEnd.setFullYear(stepEnd.getFullYear() - index);
      return [stepStart, stepEnd];

    default:
      stepStart.setFullYear(stepStart.getFullYear() - (index + 1));
      stepEnd.setFullYear(stepEnd.getFullYear() - index);
      return [stepStart, stepEnd];
  }
};

export const getXpChart = async (span: Span, { taskId, divisionId }: ContentIds = {}) => {
  const db = await getRequestDb();
  const { of } = (await getDict()).common.labels;
  const df = dateFnsLocale(await getLocale());
  const steps = stepsBySpan[span];
  const end = getEnd(span);
  const start = getStart(span, end);
  const people = await db.select({ id: person.id }).from(person);
  const log = await db.query.execution.findMany({
    where: and(
      taskId ? eq(execution.taskId, taskId) : undefined,
      divisionId
        ? inArray(execution.taskId, db.select({ id: task.id }).from(task).where(eq(task.divisionId, divisionId)))
        : undefined,
    ),
    with: {
      task: { columns: { xp: true } },
      person: true,
    },
  });

  const logBefore: typeof log = [];
  const logWithin: typeof log = [];
  for (const exec of log) {
    if (exec.date < start) {
      logBefore.push(exec);
    } else if (exec.date >= start && exec.date < end) {
      logWithin.push(exec);
    }
  }

  const data: Datum[] = [];
  const ticks: string[] = [];
  const tooltips: string[] = [];
  const zeroedXpByPerson = Object.fromEntries(people.map(({ id }) => [id, 0]));
  const initialXpByPerson = Object.fromEntries(
    people.map(({ id }) => [
      id,
      logBefore.reduce((total, exec) => {
        if (exec.personId === id) {
          return total + exec.effort * exec.task.xp;
        }
        return total;
      }, 0),
    ]),
  );

  for (let index = 0; index < steps; index++) {
    const [stepStart, stepEnd] = getStep(span, end, index);
    const stepData = logWithin.filter(({ date }) => date >= stepStart && date < stepEnd);
    const xpByPerson = stepData.reduce(
      (acc, execution) => {
        acc[execution.personId] = (acc[execution.personId] ?? 0) + execution.effort * execution.task.xp;
        return acc;
      },
      { ...zeroedXpByPerson, x: index } as Datum,
    );

    data.push(xpByPerson);
    tooltips.push(formatXTooltip(span, stepStart, of, df));
    ticks.push(formatXTick(span, stepStart, df));
  }

  const cummulative = data.reduceRight((newData: Datum[], { x, ...datum }) => {
    const last = newData.at(-1);
    const newDatum = Object.fromEntries(Object.entries(datum).map(([key, value]) => [key, value + (last?.[key] ?? 0)]));
    newData.push({ x, ...newDatum });

    return newData;
  }, []);

  for (const datum of cummulative) {
    for (const id in initialXpByPerson) {
      datum[id] += initialXpByPerson[id];
    }
  }

  return {
    data: cummulative,
    ticks,
    tooltips,
  };
};

export type ChartData = Awaited<ReturnType<typeof getXpChart>>;

export const getTableRows = async (id?: string, { taskId, divisionId }: ContentIds = {}) => {
  const db = await getRequestDb();

  // Keyset pagination on (date desc, id desc): look up the cursor row's date, then page past it.
  let cursorDate: Date | undefined;
  if (id) {
    const [cursor] = await db.select({ date: execution.date }).from(execution).where(eq(execution.id, id)).limit(1);
    cursorDate = cursor?.date;
  }

  return await db.query.execution.findMany({
    with: {
      task: {
        with: {
          division: true,
        },
      },
    },
    limit: 21,
    orderBy: [desc(execution.date), desc(execution.id)],
    where: and(
      taskId ? eq(execution.taskId, taskId) : undefined,
      divisionId
        ? inArray(execution.taskId, db.select({ id: task.id }).from(task).where(eq(task.divisionId, divisionId)))
        : undefined,
      cursorDate && id
        ? or(lt(execution.date, cursorDate), and(eq(execution.date, cursorDate), lt(execution.id, id)))
        : undefined,
    ),
  });
};

export type TableRows = Awaited<ReturnType<typeof getTableRows>>;

export const deleteExecution = async (id?: string) => {
  if (!id) {
    return;
  }
  const db = await getRequestDb();
  await db.delete(execution).where(eq(execution.id, id));

  // Deletion happens on /stats, so refresh its server-rendered chart + medals in place.
  // Other routes (e.g. /next) re-render on navigation (dynamic, staleTimes.dynamic=0).
  revalidatePath('/stats');
};
