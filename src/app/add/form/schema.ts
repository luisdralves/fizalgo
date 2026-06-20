import * as z from 'zod';
import { Span } from '@/lib/span-enum';

export const newId = 'new';

export type FormErrors = { person: string; division: string; task: string };

export const makeFormSchema = (errors: FormErrors) =>
  z.object({
    personId: z.union([z.literal(newId), z.string().uuid(errors.person)]),
    newPerson: z.object({ name: z.string() }),
    divisionId: z.union([z.literal(newId), z.string().uuid(errors.division)]),
    newDivision: z.object({ name: z.string() }),
    taskIds: z.array(z.string()).min(1, errors.task),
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

export type FormSchema = z.infer<ReturnType<typeof makeFormSchema>>;
