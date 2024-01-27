import i18n from '@/i18n';
import { prisma } from '@/lib/prisma';
import pick from 'lodash.pick';
import { PersonClient } from './person-client';

export async function Person() {
  const people = await prisma.person.findMany();
  return <PersonClient people={people} i18n={pick(i18n.add.form.fields, ['person', 'newPerson'])} />;
}
