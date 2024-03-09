'use server';

import i18n from '@/i18n';
import { add, format } from '@/lib/date-fns';
import { prisma } from '@/lib/prisma';
import { Span } from '@prisma/client';
import { revalidatePath } from 'next/cache';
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

const formatXTooltip = (span: Span, date: Date) => {
  switch (span) {
    case Span.DAY:
      return `${format(date, 'HH')}:00 - ${format(add(date, { hours: 1 }), 'HH')}:00`;
    case Span.WEEK:
      return format(date, 'EEEE');
    case Span.MONTH:
      return format(date, `d '${i18n.common.labels.of}' MMMM`);
    case Span.YEAR:
      if (date.getDate() > 15) {
        return format(date, 'MMMM');
      }
      return format(date, 'MMMM');
    default:
      return date.toISOString();
  }
};

const formatXTick = (span: Span, date: Date) => {
  switch (span) {
    case Span.DAY:
      return `${format(date, 'H')}h`;
    case Span.WEEK:
      return format(date, 'E');
    case Span.MONTH: {
      const offsetDate = date;
      if (offsetDate.getDate() === 1) {
        return format(offsetDate, 'MMM');
      }
      return format(offsetDate, 'd');
    }
    case Span.YEAR:
      if (date.getDate() > 15) {
        return format(date, 'MMM');
      }
      return format(date, 'MMM');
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
  const steps = stepsBySpan[span];
  const end = getEnd(span);
  const start = getStart(span, end);
  const people = await prisma.person.findMany({ select: { id: true } });
  const log = await prisma.execution.findMany({
    where: {
      ...(taskId && { taskId }),
      ...(divisionId && { task: { divisionId } }),
    },
    include: {
      task: {
        select: {
          xp: true,
        },
      },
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
    tooltips.push(formatXTooltip(span, stepStart));
    ticks.push(formatXTick(span, stepStart));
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
  return await prisma.execution.findMany({
    include: {
      task: {
        include: {
          division: true,
        },
      },
    },
    take: 21,
    ...(id && {
      cursor: {
        id,
      },
      skip: 1,
    }),
    orderBy: {
      date: 'desc',
    },
    where: {
      ...(taskId && { taskId }),
      ...(divisionId && { task: { divisionId } }),
    },
  });
};

export type TableRows = Awaited<ReturnType<typeof getTableRows>>;

export const deleteExecution = async (id?: string) => {
  await prisma.execution.delete({
    where: { id },
  });

  revalidatePath('/next');
};
