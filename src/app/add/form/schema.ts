import * as z from 'zod';
// Zod messages use the default (pt) bundle: the schema is module-level/static and these
// validation strings rarely surface. Field labels/descriptions are localized at runtime.
import i18n from '@/i18n/pt.json';
import { Span } from '@/lib/span-enum';

export const newId = 'new';

export const formSchema = z.object({
  personId: z.union([z.literal(newId), z.string().uuid(i18n.add.form.fields.person.error)]),
  newPerson: z.object({ name: z.string() }),
  divisionId: z.union([z.literal(newId), z.string().uuid(i18n.add.form.fields.division.error)]),
  newDivision: z.object({ name: z.string() }),
  taskIds: z.array(z.string()).min(1, i18n.add.form.fields.task.empty),
  newTask: z.object({
    name: z.string(),
    n: z.number().min(1).max(8),
    everyN: z.number().min(1).max(8),
    everySpan: z.nativeEnum(Span),
    xp: z.number().min(1).max(64),
  }),
  newExecution: z.object({
    date: z.date(),
    effort: z.number().min(0.5).max(2),
  }),
});

/*
const personSchema = z.union([
  z.object({
    personId: z.string(),
  }),
  z.object({
    personId: z.literal(newId),
    newPerson: z.object({ name: z.string() }),
  }),
]);

const divisionSchema = z.union([
  z.object({
    divisionId: z.string(),
  }),
  z.object({
    divisionId: z.literal(newId),
    newDivision: z.object({ name: z.string() }),
  }),
]);

const taskSchema = z.union([
  z.object({
    taskId: z.string(),
  }),
  z.object({
    taskId: z.literal(newId),
    newTask: z.object({
      name: z.string(),
      n: z.number().min(1).max(8),
      everyN: z.number().min(1).max(8),
      everySpan: z.nativeEnum(Span),
      xp: z.number().min(1).max(64),
    })
  }),
]);

export const formSchema = z.intersection(z.object({
  newExecution: z.object({
    date: z.date(),
    effort: z.number().min(0.5).max(2),
  })
}), z.intersection(personSchema, z.intersection(divisionSchema, taskSchema)))

*/

export type FormSchema = z.infer<typeof formSchema>;
