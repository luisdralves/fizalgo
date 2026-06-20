'use client';

import {
  NumberField,
  NumberFieldDecrementButton,
  NumberFieldGroup,
  NumberFieldIncrementButton,
  NumberFieldInput,
} from '@heroui/react';
import { Minus, Plus } from 'lucide-react';

type Props = {
  value?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  className?: string;
  'aria-label'?: string;
};

export function InputNumber({ value, onChange, min, max, className, ...props }: Props) {
  return (
    <NumberField
      aria-label={props['aria-label'] ?? 'number'}
      value={value}
      onChange={onChange}
      minValue={min}
      maxValue={max}
      className={className}
    >
      <NumberFieldGroup>
        <NumberFieldDecrementButton>
          <Minus className='h-4 w-4' />
        </NumberFieldDecrementButton>
        <NumberFieldInput className='text-center' />
        <NumberFieldIncrementButton>
          <Plus className='h-4 w-4' />
        </NumberFieldIncrementButton>
      </NumberFieldGroup>
    </NumberField>
  );
}

export { InputNumber as default };
