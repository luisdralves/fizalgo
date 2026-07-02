'use client';

import { Button, FieldError, Input, Label, ListBox, Select, TextArea, TextField, toast } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronDown, Loader2, Plus } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { InputNumber } from '@/components/ui/input-number';
import type { Division } from '@/db/types';
import { Span } from '@/lib/span-enum';
import { createTask } from '../actions';
import { FrequencyField } from './frequency-field';
import { type CreateTaskSchema, makeCreateTaskSchema, newId } from './schema';
import type { FormI18n, TaskWithDivision } from './types';

type Props = {
  divisions: Division[];
  i18n: FormI18n;
  onCancel: () => void;
  onCreated: (task: TaskWithDivision) => void;
};

export function CreateTaskForm({ divisions, i18n, onCancel, onCreated }: Props) {
  const form = useForm<CreateTaskSchema>({
    resolver: zodResolver(
      makeCreateTaskSchema({ division: i18n.fields.division.error, task: i18n.fields.newTask.name.error }),
    ),
    defaultValues: {
      divisionId: '',
      newDivision: { name: '' },
      name: '',
      description: '',
      n: 1,
      everyN: 2,
      everySpan: Span.DAY,
      xp: 1,
    },
  });

  const divisionId = form.watch('divisionId');

  const onSubmit = form.handleSubmit(async values => {
    try {
      onCreated(await createTask(values));
    } catch {
      toast.danger(i18n.messages.error);
    }
  });

  return (
    <div className='space-y-4'>
      <Controller
        name='divisionId'
        control={form.control}
        render={({ field, fieldState }) => (
          <Select
            aria-label={i18n.fields.division.label}
            value={field.value || null}
            onChange={key => field.onChange(key ? String(key) : '')}
            isInvalid={!!fieldState.error}
          >
            <Label>{i18n.fields.division.label}</Label>
            <Select.Trigger>
              <Select.Value>
                {({ defaultChildren }) => defaultChildren ?? i18n.fields.division.placeholder}
              </Select.Value>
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
                <ListBox.Item id={newId} textValue={i18n.fields.division.new}>
                  <span className='flex items-center gap-1'>
                    <Plus className='h-4 w-4' /> {i18n.fields.division.new}
                  </span>
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              </ListBox>
            </Select.Popover>
            {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
          </Select>
        )}
      />

      {divisionId === newId && (
        <Controller
          name='newDivision.name'
          control={form.control}
          render={({ field }) => (
            <TextField name={field.name} value={field.value ?? ''} onChange={field.onChange} onBlur={field.onBlur}>
              <Label>{i18n.fields.newDivision.name.label}</Label>
              <Input ref={field.ref} placeholder={i18n.fields.newDivision.name.placeholder} />
            </TextField>
          )}
        />
      )}

      <Controller
        name='name'
        control={form.control}
        render={({ field, fieldState }) => (
          <TextField
            name={field.name}
            value={field.value ?? ''}
            onChange={field.onChange}
            onBlur={field.onBlur}
            isInvalid={!!fieldState.error}
          >
            <Label>{i18n.fields.newTask.name.label}</Label>
            <Input ref={field.ref} placeholder={i18n.fields.newTask.name.placeholder} />
            {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
          </TextField>
        )}
      />

      <Controller
        name='description'
        control={form.control}
        render={({ field }) => (
          <TextField name={field.name} value={field.value ?? ''} onChange={field.onChange} onBlur={field.onBlur}>
            <Label>{i18n.fields.newTask.description.label}</Label>
            <TextArea ref={field.ref} placeholder={i18n.fields.newTask.description.placeholder} />
          </TextField>
        )}
      />

      <FrequencyField control={form.control} i18n={i18n} />

      <Controller
        name='xp'
        control={form.control}
        render={({ field }) => (
          <div className='space-y-2'>
            <p className='font-medium text-sm'>{i18n.fields.newTask.xp.label}</p>
            <InputNumber
              aria-label={i18n.fields.newTask.xp.label}
              className='max-w-[120px]'
              value={field.value}
              onChange={field.onChange}
              min={1}
              max={64}
            />
            <p className='text-muted-foreground text-xs'>{i18n.fields.newTask.xp.description}</p>
          </div>
        )}
      />

      <div className='flex gap-2'>
        <Button type='button' variant='outline' fullWidth onPress={onCancel}>
          {i18n.actions.cancel}
        </Button>
        <Button type='button' fullWidth isDisabled={form.formState.isSubmitting} onPress={() => onSubmit()}>
          {form.formState.isSubmitting && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
          {i18n.actions.create}
        </Button>
      </div>
    </div>
  );
}
