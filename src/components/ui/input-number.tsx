import * as React from 'react';

import { cn } from '@/lib/utils';
import { Minus, Plus } from 'lucide-react';
import { Button } from './button';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onDecrease: () => void;
  onIncrease: () => void;
}

const InputNumber = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, onDecrease, onIncrease, ...props }, ref) => {
    return (
      <span className='flex'>
        <Button
          className='rounded-r-none border-r-0'
          variant='secondary'
          size='icon'
          type='button'
          onClick={() => onDecrease()}
        >
          <Minus className='h-4 w-4' />
        </Button>
        <input
          type={'number'}
          className={cn(
            'relative z-[1] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
            'flex h-10 w-full border border-input bg-background px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed file:border-0 file:bg-transparent file:font-medium file:text-sm placeholder:text-muted-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
            className,
          )}
          ref={ref}
          {...props}
        />
        <Button
          className='rounded-l-none border-l-0'
          variant='secondary'
          size='icon'
          type='button'
          onClick={() => onIncrease()}
        >
          <Plus className='h-4 w-4' />
        </Button>
      </span>
    );
  },
);
InputNumber.displayName = 'InputNumber';

export { InputNumber };
