'use client';

import { Button } from '@heroui/react';
import { Check } from 'lucide-react';
import type { CSSProperties } from 'react';
import { colorHueFromId, hueNeedsDarkText } from '@/lib/color';
import { cn } from '@/lib/utils';
import chipStyles from './division-chip.module.css';
import type { TaskWithDivision } from './types';

type Props = {
  name: string;
  rooms: TaskWithDivision[];
  selected: Set<string>;
  onToggle: (taskId: string) => void;
};

const hueStyle = (hue: number, selected: boolean) =>
  ({ '--chip-hue': hue, ...(selected && { color: hueNeedsDarkText(hue) ? '#000' : '#fff' }) }) as CSSProperties;

type ChipProps = { name: string; hue: number; selected: boolean; onPress: () => void };

function DivisionChip({ name, hue, selected, onPress }: ChipProps) {
  return (
    <Button
      size='sm'
      variant='outline'
      onPress={onPress}
      style={hueStyle(hue, selected)}
      className={cn('gap-1', chipStyles.chip, selected && chipStyles.selected)}
    >
      {selected && <Check className='h-3.5 w-3.5 shrink-0' />}
      {name}
    </Button>
  );
}

export function TaskOption({ name, rooms, selected, onToggle }: Props) {
  if (rooms.length === 1) {
    const task = rooms[0];
    const isSelected = selected.has(task.id);
    const hue = colorHueFromId(task.division.id);
    return (
      <Button
        variant='outline'
        fullWidth
        style={hueStyle(hue, isSelected)}
        className={cn(
          'h-auto min-h-10 items-center justify-start gap-2 whitespace-normal py-2 text-left',
          chipStyles.chip,
          isSelected && chipStyles.selected,
        )}
        onPress={() => onToggle(task.id)}
      >
        {isSelected && <Check className='h-4 w-4 shrink-0' />}
        <span className='flex-1'>{name}</span>
        <span className='shrink-0 text-xs opacity-60'>{task.division.name}</span>
      </Button>
    );
  }

  return (
    <div className='space-y-2'>
      <p className='font-medium text-sm'>{name}</p>
      <div className='flex flex-wrap gap-2'>
        {rooms.map(task => (
          <DivisionChip
            key={task.id}
            name={task.division.name}
            hue={colorHueFromId(task.division.id)}
            selected={selected.has(task.id)}
            onPress={() => onToggle(task.id)}
          />
        ))}
      </div>
    </div>
  );
}
