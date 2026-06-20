'use server';

import { redirect } from 'next/navigation';
import { getRequestDb } from '@/db/request';
import { execution, person, task } from '@/db/schema';

export async function doThings() {
  const db = await getRequestDb();
  const personMaxTimes = 6;
  const taskMaxTimes = 4;

  const people = await db.select().from(person);
  const tasks = await db.select().from(task);

  const rows: (typeof execution.$inferInsert)[] = [];
  for (let i = 0; i <= Math.random() * personMaxTimes; i++) {
    const randomPerson = people[Math.floor(Math.random() * people.length)];

    for (let j = 0; j <= Math.random() * taskMaxTimes; j++) {
      const randomTask = tasks[Math.floor(Math.random() * tasks.length)];

      rows.push({
        personId: randomPerson.id,
        taskId: randomTask.id,
        date: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
        effort: Math.random() * 1.5 + 0.5,
      });
    }
  }

  if (rows.length) {
    await db.insert(execution).values(rows);
  }

  // redirect('/stats') navigates -> fresh server render (dynamic, staleTimes.dynamic=0).
  return redirect('/stats');
}
