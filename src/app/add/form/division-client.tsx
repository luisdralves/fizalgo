'use client';

import { Description, FieldError, Input, Label, ListBox, Select, Separator, TextField } from '@heroui/react';
import { ChevronDown, Plus } from 'lucide-react';
import { Controller, useFormContext } from 'react-hook-form';
import type { Division } from '@/db/types';
import type { I18N } from '@/i18n';
import { type FormSchema, newId } from './schema';

type Props = {
  i18n: Pick<I18N['add']['form']['fields'], 'division' | 'newDivision'>;
  divisions: Division[];
};

export function DivisionClient({ i18n, divisions }: Props) {
  const form = useFormContext<FormSchema>();
  const divisionId = form.watch('divisionId');

  return (
    <>
      <Controller
        name='divisionId'
        control={form.control}
        render={({ field, fieldState }) => (
          <Select
            aria-label={i18n.division.label}
            value={field.value || null}
            onChange={key => {
              form.resetField('taskIds');
              field.onChange(key ? String(key) : '');
            }}
            isInvalid={!!fieldState.error}
          >
            <Label>{i18n.division.label}</Label>
            <Select.Trigger>
              <Select.Value>{({ defaultChildren }) => defaultChildren ?? i18n.division.placeholder}</Select.Value>
              <Select.Indicator>
                <ChevronDown className='h-4 w-4 opacity-50' />
              </Select.Indicator>
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {divisions.map(({ id, name }) => (
                  <ListBox.Item key={id} id={id} textValue={name}>
                    {name}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
                <ListBox.Item id={newId} textValue={i18n.division.new}>
                  <span className='flex items-center gap-1'>
                    <Plus className='h-4 w-4' /> {i18n.division.new}
                  </span>
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              </ListBox>
            </Select.Popover>
            {fieldState.error ? (
              <FieldError>{fieldState.error.message}</FieldError>
            ) : (
              <Description>{i18n.division.description}</Description>
            )}
          </Select>
        )}
      />

      {divisionId === newId && (
        <>
          <Controller
            name='newDivision.name'
            control={form.control}
            render={({ field, fieldState }) => (
              <TextField
                name={field.name}
                value={field.value ?? ''}
                onChange={field.onChange}
                onBlur={field.onBlur}
                isInvalid={!!fieldState.error}
              >
                <Label>{i18n.newDivision.name.label}</Label>
                <Input ref={field.ref} placeholder={i18n.newDivision.name.placeholder} />
                {fieldState.error ? (
                  <FieldError>{fieldState.error.message}</FieldError>
                ) : (
                  <Description>{i18n.newDivision.name.description}</Description>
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
