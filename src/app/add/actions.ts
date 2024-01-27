'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { formSchema } from './form/schema';

export async function registerExecution(rawValues: unknown) {
  const values = formSchema.parse(rawValues);
  const executions = await prisma.$transaction(
    values.taskIds.map(taskId =>
      prisma.execution.create({
        select: {
          effort: true,
          person: {
            select: {
              name: true,
            },
          },
          task: {
            select: {
              name: true,
              xp: true,
            },
          },
        },
        data: {
          date: values.newExecution.date,
          effort: values.newExecution.effort,
          person:
            values.personId === 'new'
              ? {
                  create: values.newPerson,
                }
              : {
                  connect: {
                    id: values.personId,
                  },
                },
          task:
            taskId === 'new'
              ? {
                  create: {
                    ...values.newTask,
                    division:
                      values.divisionId === 'new'
                        ? {
                            create: values.newDivision,
                          }
                        : {
                            connect: {
                              id: values.divisionId,
                            },
                          },
                  },
                }
              : {
                  connect: {
                    id: taskId,
                  },
                },
        },
      }),
    ),
  );

  revalidatePath('/add');
  revalidatePath('/next');
  revalidatePath('/stats');

  return executions;
}
