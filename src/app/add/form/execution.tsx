import { getDict } from '@/i18n/server';
import { ExecutionClient } from './execution-client';

export async function Execution() {
  const dict = await getDict();
  return <ExecutionClient i18n={dict.add.form.fields.newExecution} />;
}
