'use client';

import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import type { I18N } from '@/i18n';
import type { Person } from '@prisma/client';
import { useFormContext } from 'react-hook-form';
import { type FormSchema, newId } from './schema';

type Props = {
  i18n: Pick<I18N['add']['form']['fields'], 'person' | 'newPerson'>;
  people: Person[];
};

export function PersonClient({ i18n, people }: Props) {
  const form = useFormContext<FormSchema>();
  const personId = form.watch('personId');
  return (
    <>
      <FormField
        control={form.control}
        name='personId'
        key='personId'
        render={({ field }) => (
          <FormItem className='space-y-3'>
            <FormLabel>{i18n.person.label}</FormLabel>
            <FormControl>
              <RadioGroup onValueChange={field.onChange} value={field.value} className='flex flex-col space-y-1'>
                {[...people, { id: newId, name: i18n.person.new }].map(({ id, name }) => (
                  <FormItem className='flex items-center space-x-3 space-y-0' key={id}>
                    <FormControl>
                      <RadioGroupItem value={id} />
                    </FormControl>
                    <FormLabel className='font-normal'>{name}</FormLabel>
                  </FormItem>
                ))}
              </RadioGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {personId === newId && (
        <>
          <FormField
            control={form.control}
            name='newPerson.name'
            key='newPerson.name'
            render={({ field }) => (
              <FormItem>
                <FormLabel>{i18n.newPerson.name.label}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormDescription>{i18n.newPerson.name.description}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <Separator />
        </>
      )}
    </>
  );
}
