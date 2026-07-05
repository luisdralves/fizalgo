'use client';

import { Button, Drawer, SearchField, Separator, useMediaQuery } from '@heroui/react';
import { Plus } from 'lucide-react';
import { Fragment, type ReactNode, useMemo, useState } from 'react';
import type { Division } from '@/db/types';
import { tReplacer } from '@/i18n/t';
import { cn } from '@/lib/utils';
import { CreateTaskForm } from './create-task-form';
import { TaskOption } from './task-option';
import type { FormI18n, TaskWithDivision } from './types';

type Props = {
  tasks: TaskWithDivision[];
  divisions: Division[];
  usedTaskIds: Set<string>;
  i18n: FormI18n;
  onAdd: (taskIds: string[]) => void;
  onRemove: (taskIds: string[]) => void;
  onTaskCreated: (task: TaskWithDivision) => void;
  children: ReactNode;
};

// Group task rows by name so a chore that exists in several rooms shows once, with a chip per room.
const groupByName = (tasks: TaskWithDivision[]) => {
  const groups = new Map<string, TaskWithDivision[]>();
  for (const task of tasks) {
    const bucket = groups.get(task.name);
    if (bucket) {
      bucket.push(task);
    } else {
      groups.set(task.name, [task]);
    }
  }
  return [...groups.entries()];
};

export function AddTaskDrawer({
  tasks,
  divisions,
  usedTaskIds,
  i18n,
  onAdd,
  onRemove,
  onTaskCreated,
  children,
}: Props) {
  const [search, setSearch] = useState('');
  // Selection reflects the desired final basket: seeded from what's already added, so untouched
  // rows stay put and toggling an added task off marks it for removal.
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [creating, setCreating] = useState(false);

  // Bottom sheet on mobile, side drawer everywhere else.
  const isWide = useMediaQuery('(min-width: 640px)', { defaultValue: false });
  const placement = isWide ? 'right' : 'bottom';

  const groups = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = term
      ? tasks.filter(t => t.name.toLowerCase().includes(term) || t.division.name.toLowerCase().includes(term))
      : tasks;
    return groupByName(filtered);
  }, [tasks, search]);

  const addIds = [...selected].filter(id => !usedTaskIds.has(id));
  const removeIds = [...usedTaskIds].filter(id => !selected.has(id));

  const toggle = (taskId: string) =>
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });

  const submitLabel = removeIds.length
    ? addIds.length
      ? tReplacer(i18n.actions.addRemoveCount, { add: String(addIds.length), remove: String(removeIds.length) })
      : tReplacer(i18n.actions.removeCount, { count: String(removeIds.length) })
    : tReplacer(i18n.actions.addCount[addIds.length === 1 ? 'singular' : 'plural'], { count: String(addIds.length) });

  return (
    <Drawer
      onOpenChange={isOpen => {
        setSearch('');
        setCreating(false);
        setSelected(isOpen ? new Set(usedTaskIds) : new Set());
      }}
    >
      {children}
      <Drawer.Backdrop>
        <Drawer.Content placement={placement}>
          <Drawer.Dialog className={cn('flex flex-col', placement === 'right' ? 'h-full w-[32rem]' : 'max-h-[85dvh]')}>
            {({ close }: { close: () => void }) => (
              <>
                <Drawer.Header>
                  <Drawer.Heading>{i18n.actions.addTask}</Drawer.Heading>
                  <Drawer.CloseTrigger aria-label={i18n.actions.close} />
                </Drawer.Header>

                <Drawer.Body className='-mx-6 flex-1 space-y-4 overflow-y-auto px-6'>
                  {!creating && (
                    <>
                      <SearchField aria-label={i18n.fields.task.label} value={search} onChange={setSearch}>
                        <SearchField.Group>
                          <SearchField.SearchIcon />
                          <SearchField.Input placeholder={i18n.fields.task.search} />
                          <SearchField.ClearButton />
                        </SearchField.Group>
                      </SearchField>

                      {groups.length === 0 && (
                        <p className='py-4 text-center text-muted-foreground text-sm'>{i18n.fields.task.notFound}</p>
                      )}

                      <div className='space-y-3'>
                        {groups.map(([name, rooms], index) => (
                          <Fragment key={name}>
                            {index > 0 && <Separator />}
                            <TaskOption name={name} rooms={rooms} selected={selected} onToggle={toggle} />
                          </Fragment>
                        ))}
                      </div>

                      <Separator />

                      <Button variant='ghost' fullWidth onPress={() => setCreating(true)}>
                        <Plus className='mr-2 h-4 w-4' />
                        {i18n.actions.create}
                      </Button>
                    </>
                  )}

                  {creating && (
                    <CreateTaskForm
                      divisions={divisions}
                      i18n={i18n}
                      onCancel={() => setCreating(false)}
                      onCreated={task => {
                        onTaskCreated(task);
                        onAdd([task.id]);
                        close();
                      }}
                    />
                  )}
                </Drawer.Body>

                {!creating && (
                  <Drawer.Footer>
                    <Button
                      fullWidth
                      isDisabled={addIds.length === 0 && removeIds.length === 0}
                      onPress={() => {
                        onAdd(addIds);
                        onRemove(removeIds);
                        close();
                      }}
                    >
                      {submitLabel}
                    </Button>
                  </Drawer.Footer>
                )}
              </>
            )}
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
