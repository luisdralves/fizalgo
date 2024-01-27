import i18n from '@/i18n';
import { prisma } from '@/lib/prisma';
import pick from 'lodash.pick';
import { DivisionClient } from './division-client';

export async function Division() {
  const divisions = await prisma.division.findMany();
  return <DivisionClient divisions={divisions} i18n={pick(i18n.add.form.fields, ['division', 'newDivision'])} />;
}
