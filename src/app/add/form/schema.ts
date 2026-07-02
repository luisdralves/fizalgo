import * as z from 'zod';
import { TimeOfDay } from '@/config/time-of-day';
import { Span } from '@/lib/span-enum';

export const newId = 'new';

export type FormErrors = { person: string; task: string };

// New tasks and divisions are created up front (see createTask), so a line always references a real
// task id, never a placeholder: the whole session then commits atomically.
const lineSchema = z.object({
  taskId: z.string().uuid(),
  timeOfDay: z.nativeEnum(TimeOfDay),
  effort: z.number().min(0.25).max(2),
});

export const makeSessionSchema = (errors: FormErrors) =>
  z.object({
    personId: z.union([z.literal(newId), z.string().uuid(errors.person)]),
    newPerson: z.object({ name: z.string() }),
    date: z.date(),
    lines: z.array(lineSchema).min(1, errors.task),
  });

export type SessionSchema = z.infer<ReturnType<typeof makeSessionSchema>>;

// Server payload: the client resolves each line's time-of-day bucket to a full timestamp in its own
// timezone (see applyTimeOfDay), so executions land at the user's wall-clock hour, not the server's.
export const makeRegisterSchema = (errors: FormErrors) =>
  z.object({
    personId: z.union([z.literal(newId), z.string().uuid(errors.person)]),
    newPerson: z.object({ name: z.string() }),
    executions: z
      .array(z.object({ taskId: z.string().uuid(), date: z.date(), effort: z.number().min(0.25).max(2) }))
      .min(1, errors.task),
  });

export const makeCreateTaskSchema = (errors: { division: string; task: string }) =>
  z.object({
    divisionId: z.union([z.literal(newId), z.string().uuid(errors.division)]),
    newDivision: z.object({ name: z.string() }),
    name: z.string().min(1, errors.task),
    description: z.string(),
    n: z.number().min(1).max(32),
    everyN: z.number().min(1).max(32),
    everySpan: z.nativeEnum(Span),
    xp: z.number().min(1).max(64),
  });

export type CreateTaskSchema = z.infer<ReturnType<typeof makeCreateTaskSchema>>;
