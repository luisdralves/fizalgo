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
            '[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none relative z-[1]',
            'flex h-10 w-full border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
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
