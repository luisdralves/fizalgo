import pick from 'lodash.pick';
import { getRequestDb } from '@/db/request';
import { division } from '@/db/schema';
import { getDict } from '@/i18n/server';
import { DivisionClient } from './division-client';

export async function Division() {
  const [db, dict] = [await getRequestDb(), await getDict()];
  const divisions = await db.select().from(division);
  return <DivisionClient divisions={divisions} i18n={pick(dict.add.form.fields, ['division', 'newDivision'])} />;
}
