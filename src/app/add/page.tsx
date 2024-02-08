import i18n from '@/i18n';
import { getTitle } from '@/i18n/title';
import pick from 'lodash.pick';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next/types';
import { getAccessState } from '../actions';
import { AddForm } from './form';
import { Division } from './form/division';
import { Execution } from './form/execution';
import { Person } from './form/person';
import { Task } from './form/task';

export const metadata: Metadata = {
  title: getTitle('/add'),
};

export default async function Add() {
  if ((await getAccessState()) !== 'GRANTED') {
    return redirect('/');
  }

  return (
    <div className='m-auto grid max-w-screen-sm gap-8'>
      <h1 className='scroll-m-20 text-center font-extrabold text-4xl tracking-tight lg:text-5xl'>{i18n.add.title}</h1>

      <AddForm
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
