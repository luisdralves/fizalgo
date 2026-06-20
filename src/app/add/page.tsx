import pick from 'lodash.pick';
import type { Metadata } from 'next/types';
import { getDict } from '@/i18n/server';
import { getTitle } from '@/i18n/title';
import { AddForm } from './form';
import { Division } from './form/division';
import { Execution } from './form/execution';
import { Person } from './form/person';
import { Task } from './form/task';

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDict();
  return { title: getTitle(dict.common.navigation, '/add') };
}

export default async function Add() {
  const dict = await getDict();
  return (
    <div className='m-auto grid max-w-screen-sm gap-8'>
      <h1 className='scroll-m-20 text-center font-extrabold text-4xl tracking-tight lg:text-5xl'>{dict.add.title}</h1>

      <AddForm
        sections={[
          <Person key={'person'} />,
          <Division key={'division'} />,
          <Task key={'task'} />,
          <Execution key={'execution'} />,
        ]}
        i18n={pick(dict.add.form, ['actions', 'messages'])}
      />
    </div>
  );
}
