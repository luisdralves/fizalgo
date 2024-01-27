import i18n from '@/i18n';
import { ExecutionClient } from './execution-client';

export async function Execution() {
  return <ExecutionClient i18n={i18n.add.form.fields.newExecution} />;
}
