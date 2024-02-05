'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function doThings() {
  const personMaxTimes = 6;
  const taskMaxTimes = 4;

  const people = await prisma.person.findMany();
  const tasks = await prisma.task.findMany();

  for (let i = 0; i <= Math.random() * personMaxTimes; i++) {
    const person = people[Math.floor(Math.random() * people.length)];

    for (let j = 0; j <= Math.random() * taskMaxTimes; j++) {
      const task = tasks[Math.floor(Math.random() * tasks.length)];

      await prisma.execution.create({
        data: {
          personId: person.id,
          taskId: task.id,
          date: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
          effort: Math.random() * 1.5 + 0.5,
        },
      });
    }
  }

  revalidatePath('/add');
  revalidatePath('/next');
  revalidatePath('/stats');

  return redirect('/stats');
}
