'use server';

import { mssBySpan } from '@/config/span';
import i18n from '@/i18n';
import { add, format } from '@/lib/date-fns';
import { prisma } from '@/lib/prisma';
import { Span } from '@prisma/client';
import { revalidatePath } from 'next/cache';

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

export const getXpChart = async (span: Span) => {
  const mss = mssBySpan[span];
  const steps = stepsBySpan[span];
  const end = getEnd(span);
  const start = new Date(end.getTime() - mss);
  const people = await prisma.person.findMany({ select: { id: true } });
  const log = await prisma.execution.findMany({
    where: {
      date: {
        gte: start,
        lt: end,
      },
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

  const data: Datum[] = [];
  const ticks: string[] = [];
  const tooltips: string[] = [];
  const initialXpByPerson = Object.fromEntries(people.map(({ id }) => [id, 0]));

  for (let index = 0; index < steps; index++) {
    const stepEnd = new Date(end.getTime() - (index * mss) / steps);
    const stepStart = new Date(end.getTime() - ((index + 1) * mss) / steps);
    const stepData = log.filter(
      ({ date }) => date.getTime() >= stepStart.getTime() && date.getTime() < stepEnd.getTime(),
    );
    const xpByPerson = stepData.reduce(
      (acc, execution) => {
        acc[execution.personId] = (acc[execution.personId] ?? 0) + execution.effort * execution.task.xp;
        return acc;
      },
      { ...initialXpByPerson, x: index } as Datum,
    );

    data.push(xpByPerson);
    tooltips.push(formatXTooltip(span, stepStart));
    ticks.push(formatXTick(span, stepStart));
  }

  return {
    data: data.toReversed(),
    ticks,
    tooltips,
  };
};

export type ChartData = Awaited<ReturnType<typeof getXpChart>>;

export const getTableRows = async (id?: string) => {
  return await prisma.execution.findMany({
    include: {
      task: {
        include: {
          division: true,
        },
      },
    },
    take: 20,
    ...(id && {
      cursor: {
        id,
      },
      take: 21,
      skip: 1,
    }),
    orderBy: {
      date: 'desc',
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
