'use client';

import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import type { I18N } from '@/i18n';
import type { Division } from '@prisma/client';
import { Plus } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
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
      <FormField
        control={form.control}
        name='divisionId'
        key='divisionId'
        render={({ field }) => (
          <FormItem>
            <FormLabel>{i18n.division.label}</FormLabel>
            <Select
              onValueChange={value => {
                form.resetField('taskIds');
                field.onChange(value);
              }}
              value={field.value}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder={i18n.division.placeholder} />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {divisions.map(({ id, name }) => (
                  <SelectItem value={id} key={id}>
                    {name}
                  </SelectItem>
                ))}
                <SelectItem value={newId}>
                  <span className='flex items-center gap-1'>
                    <Plus /> {i18n.division.new}
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
            <FormDescription>{i18n.division.description}</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      {divisionId === newId && (
        <>
          <FormField
            control={form.control}
            name='newDivision.name'
            key='newDivision.name'
            render={({ field }) => (
              <FormItem>
                <FormLabel>{i18n.newDivision.name.label}</FormLabel>
                <FormControl>
                  <Input placeholder={i18n.newDivision.name.placeholder} {...field} />
                </FormControl>
                <FormDescription>{i18n.newDivision.name.description}</FormDescription>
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
