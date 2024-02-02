import i18n from '@/i18n';
import pick from 'lodash.pick';
import { AddForm } from './form';
import { Division } from './form/division';
import { Execution } from './form/execution';
import { Person } from './form/person';
import { Task } from './form/task';
import { getAccessState } from '../actions';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next/types';
import { getTitle } from '@/i18n/title';

export const metadata: Metadata = {
  title: getTitle('/add'),
};

export default async function Add() {
  if ((await getAccessState()) !== 'GRANTED') {
    return redirect('/');
  }

  const now = new Date();
  return (
    <div className='grid gap-8 max-w-screen-sm m-auto'>
      <h1 className='scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl text-center'>{i18n.add.title}</h1>

      <AddForm
        now={now}
        sections={[
          <Person key={'person'} />,
          <Division key={'division'} />,
          <Task key={'task'} />,
          <Execution key={'execution'} />,
        ]}
        i18n={pick(i18n.add.form, ['actions', 'messages'])}
      />
    </div>
  );
}
