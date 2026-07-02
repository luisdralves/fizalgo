'use client';

import { Controller, useFormContext } from 'react-hook-form';
import type { Person } from '@/db/types';
import { DateStepper } from './date-stepper';
import { PersonPicker } from './person-picker';
import type { SessionSchema } from './schema';
import type { FormI18n } from './types';

type Props = {
  people: Person[];
  defaultPersonId?: string;
  i18n: FormI18n;
};

export function SessionHeader({ people, defaultPersonId, i18n }: Props) {
  const form = useFormContext<SessionSchema>();

  return (
    <div className='space-y-6'>
      <PersonPicker people={people} defaultPersonId={defaultPersonId} i18n={i18n} />

      <Controller
        name='date'
        control={form.control}
        render={({ field }) => <DateStepper value={field.value} onChange={field.onChange} i18n={i18n} />}
      />
    </div>
  );
}
