'use client';

import { Description, FieldError, Input, Label, Radio, RadioGroup, TextField } from '@heroui/react';
import { useEffect } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import type { Person } from '@/db/types';
import { newId, type SessionSchema } from './schema';
import type { FormI18n } from './types';

type Props = {
  people: Person[];
  defaultPersonId?: string;
  i18n: FormI18n;
};

export function PersonPicker({ people, defaultPersonId, i18n }: Props) {
  const form = useFormContext<SessionSchema>();
  const personId = form.watch('personId');

  useEffect(() => {
    if (defaultPersonId && !form.getValues('personId')) {
      form.setValue('personId', defaultPersonId);
    }
  }, [defaultPersonId, form]);

  return (
    <>
      <Controller
        name='personId'
        control={form.control}
        render={({ field, fieldState }) => (
          <RadioGroup
            aria-label={i18n.fields.session.who}
            value={field.value}
            onChange={field.onChange}
            isInvalid={!!fieldState.error}
            orientation='horizontal'
            className='flex-wrap gap-x-4 gap-y-2'
          >
            <Label>{i18n.fields.session.who}</Label>
            {[...people, { id: newId, name: i18n.fields.person.new }].map(({ id, name }) => (
              <Radio key={id} value={id}>
                <Radio.Content>
                  <Radio.Control>
                    <Radio.Indicator />
                  </Radio.Control>
                  {name}
                </Radio.Content>
              </Radio>
            ))}
            {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
          </RadioGroup>
        )}
      />

      {personId === newId && (
        <Controller
          name='newPerson.name'
          control={form.control}
          render={({ field, fieldState }) => (
            <TextField
              name={field.name}
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              isInvalid={!!fieldState.error}
            >
              <Label>{i18n.fields.newPerson.name.label}</Label>
              <Input ref={field.ref} />
              {fieldState.error ? (
                <FieldError>{fieldState.error.message}</FieldError>
              ) : (
                <Description>{i18n.fields.newPerson.name.description}</Description>
              )}
            </TextField>
          )}
        />
      )}
    </>
  );
}
