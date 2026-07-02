'use client';

import { Button, Calendar, Popover } from '@heroui/react';
import { CalendarDate, getLocalTimeZone, parseDate, today } from '@internationalized/date';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { addDays, dateFnsLocale, format, isToday, isYesterday, subDays } from '@/lib/date-fns';
import type { FormI18n } from './types';

const toCalendarDate = (date: Date) => new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate());

const withDay = (date: Date, year: number, month: number, day: number) => {
  const next = new Date(date);
  next.setFullYear(year, month - 1, day);
  return next;
};

type Props = {
  value: Date;
  onChange: (date: Date) => void;
  i18n: FormI18n;
};

export function DateStepper({ value, onChange, i18n }: Props) {
  const { i18n: i18next } = useTranslation();
  const df = dateFnsLocale(i18next.language);
  const atToday = isToday(value);

  const label = isToday(value)
    ? i18n.labels.today
    : isYesterday(value)
      ? i18n.labels.yesterday
      : format(value, 'PPP', { locale: df });

  return (
    <div className='space-y-2'>
      <p className='font-medium text-sm'>{i18n.fields.session.date}</p>
      <div className='flex items-center gap-2'>
        <Button
          variant='outline'
          isIconOnly
          aria-label={i18n.fields.session.previousDay}
          onPress={() => onChange(subDays(value, 1))}
        >
          <ChevronLeft className='h-4 w-4' />
        </Button>

        <Popover>
          <Popover.Trigger>
            <Button variant='outline' className='flex-1 font-normal'>
              {label}
            </Button>
          </Popover.Trigger>
          <Popover.Content className='w-auto p-0'>
            <Popover.Dialog>
              <Calendar
                aria-label={i18n.fields.session.date}
                value={toCalendarDate(value)}
                onChange={next => next && onChange(withDay(value, next.year, next.month, next.day))}
                minValue={parseDate('2020-01-01')}
                maxValue={today(getLocalTimeZone())}
              >
                <Calendar.Header>
                  <Calendar.NavButton slot='previous' />
                  <Calendar.Heading />
                  <Calendar.NavButton slot='next' />
                </Calendar.Header>
                <Calendar.Grid>
                  <Calendar.GridHeader>{day => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
                  <Calendar.GridBody>{date => <Calendar.Cell date={date} />}</Calendar.GridBody>
                </Calendar.Grid>
              </Calendar>
            </Popover.Dialog>
          </Popover.Content>
        </Popover>

        <Button
          variant='outline'
          isIconOnly
          aria-label={i18n.fields.session.nextDay}
          isDisabled={atToday}
          onPress={() => !atToday && onChange(addDays(value, 1))}
        >
          <ChevronRight className='h-4 w-4' />
        </Button>
      </div>
    </div>
  );
}
