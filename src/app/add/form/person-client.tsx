'use client';

import { Description, FieldError, Input, Label, Radio, RadioGroup, Separator, TextField } from '@heroui/react';
import { useEffect } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import type { Person } from '@/db/types';
import type { I18N } from '@/i18n';
import { type FormSchema, newId } from './schema';

type Props = {
  i18n: Pick<I18N['add']['form']['fields'], 'person' | 'newPerson'>;
  people: Person[];
  defaultPersonId?: string;
};

export function PersonClient({ i18n, people, defaultPersonId }: Props) {
  const form = useFormContext<FormSchema>();
  const personId = form.watch('personId');

  // Default to the logged-in user's person (when authenticated), still overridable.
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
            aria-label={i18n.person.label}
            value={field.value}
            onChange={field.onChange}
            isInvalid={!!fieldState.error}
          >
            <Label>{i18n.person.label}</Label>
            {[...people, { id: newId, name: i18n.person.new }].map(({ id, name }) => (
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
        <>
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
                <Label>{i18n.newPerson.name.label}</Label>
                <Input ref={field.ref} />
                {fieldState.error ? (
                  <FieldError>{fieldState.error.message}</FieldError>
                ) : (
                  <Description>{i18n.newPerson.name.description}</Description>
                )}
              </TextField>
            )}
          />

          <Separator />
        </>
      )}
    </>
  );
}
