'use client';

/**
 * Thanks to github.com/hsuanyi-chou/shadcn-ui-expansions.
 * Some unneeded features were removed.
 */

import { useMountTransition } from '@/app/hooks/use-mount-transition';
import { Badge } from '@/components/ui/badge';
import { Command, CommandGroup, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { X } from 'lucide-react';
import * as React from 'react';
import { useEffect } from 'react';
import { Button } from './button';

export interface Option {
  value: string;
  labelSelectable: React.ReactNode;
  labelSelected: string;
  disable?: boolean;
  /** fixed option that can't be removed. */
  fixed?: boolean;
}

interface MultiSelectProps {
  value: string[];
  options: Option[];
  creatable?: Option;
  onChange?: (options: string[]) => void;
  /** Limit the maximum number of selected options. */
  maxSelected?: number;
  /** When the number of selected options exceeds the limit, the onMaxSelected will be called. */
  onMaxSelected?: (maxLimit: number) => void;
  disabled?: boolean;
  className?: string;
  badgeClassName?: string;
  /**
   * First item selected is a default behavior by cmdk. That is why the default is true.
   * This is a workaround solution by add a dummy item.
   *
   * @reference: https://github.com/pacocoursey/cmdk/issues/171
   */
  selectFirstItem?: boolean;
  /** Props of `Command` */
  commandProps?: React.ComponentPropsWithoutRef<typeof Command>;
}

export interface MultiSelectRef {
  selectedValue: string[];
}

const MultiSelect = React.forwardRef<MultiSelectRef, MultiSelectProps>(
  (
    {
      value,
      onChange,
      options,
      creatable,
      maxSelected = Number.MAX_SAFE_INTEGER,
      onMaxSelected,
      disabled,
      className,
      badgeClassName,
      selectFirstItem = true,
      commandProps,
    }: MultiSelectProps,
    ref: React.Ref<MultiSelectRef>,
  ) => {
    const inputRef = React.useRef<HTMLInputElement>(null);
    const [selectedOptionsRef] = useAutoAnimate();
    const [selectableOptionsRef] = useAutoAnimate();
    const { isMounted, setIsOpen } = useMountTransition();
    const [selected, setSelected] = React.useState<string[]>(value || []);
    const extendedOptions = React.useMemo(() => [...options, ...(creatable ? [creatable] : [])], [creatable, options]);
    const keyedOptions = React.useMemo(
      () => Object.fromEntries(extendedOptions.map(option => [option.value, option])),
      [extendedOptions],
    );

    React.useImperativeHandle(
      ref,
      () => ({
        selectedValue: [...selected],
        input: inputRef.current as HTMLInputElement,
      }),
      [selected],
    );

    // biome-ignore lint/correctness/useExhaustiveDependencies: onChange is stable
    const handleUnselect = React.useCallback(
      (option: string) => {
        const newOptions = selected.filter(s => s !== option);
        setSelected(newOptions);
        onChange?.(newOptions);
        if (option === creatable?.value) {
          inputRef.current?.blur();
        }
      },
      [creatable?.value, selected],
    );

    const handleKeyDown = React.useCallback(
      (e: React.KeyboardEvent<HTMLDivElement>) => {
        const input = inputRef.current;
        if (input) {
          if (e.key === 'Delete' || e.key === 'Backspace') {
            if (input.value === '' && selected.length > 0) {
              handleUnselect(selected[selected.length - 1]);
            }
          }
          // This is not a default behaviour of the <input /> field
          if (e.key === 'Escape') {
            input.blur();
          }
        }
      },
      [handleUnselect, selected[selected.length - 1]],
    );

    useEffect(() => {
      if (value) {
        setSelected(value);
      }
    }, [value]);

    const selectables = React.useMemo(
      () => extendedOptions.filter(option => !selected.includes(option.value)),
      [extendedOptions, selected],
    );

    return (
      <Command
        {...commandProps}
        onKeyDown={e => {
          handleKeyDown(e);
          commandProps?.onKeyDown?.(e);
        }}
        className={cn('overflow-visible bg-transparent', commandProps?.className)}
        shouldFilter={commandProps?.shouldFilter}
        tabIndex={0}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
      >
        <div
          className={cn(
            'group rounded-md border border-input min-h-10 px-3 py-2 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2',
            className,
          )}
        >
          <div ref={selectedOptionsRef} className='flex flex-wrap gap-1'>
            {selected.map(option => {
              return (
                <Badge
                  key={option}
                  className={cn(
                    'data-[disabled]:bg-muted-foreground data-[disabled]:text-muted data-[disabled]:hover:bg-muted-foreground',
                    'data-[fixed]:bg-muted-foreground data-[fixed]:text-muted data-[fixed]:hover:bg-muted-foreground',
                    'whitespace-nowrap h-max last-of-type:mr-2',
                    badgeClassName,
                  )}
                  variant={'secondary'}
                  data-fixed={keyedOptions[option]?.fixed}
                  data-disabled={disabled}
                >
                  {keyedOptions[option]?.labelSelected}
                  <button
                    className={cn(
                      'ml-1 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2',
                      (disabled || keyedOptions[option]?.fixed) && 'hidden',
                    )}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        handleUnselect(option);
                      }
                    }}
                    onMouseDown={e => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={() => handleUnselect(option)}
                    type='button'
                  >
                    <X className='h-3 w-3 text-muted-foreground hover:text-foreground' />
                  </button>
                </Badge>
              );
            })}
          </div>
        </div>
        <div className='relative mt-1'>
          {!!selectables.length && isMounted && (
            <CommandList
              className={cn(
                'absolute top-0 z-10 w-full rounded-md border bg-popover text-popover-foreground shadow-md',
                isMounted ? 'animate-in fade-in-0 zoom-in-95' : 'animate-out fade-out-0 zoom-out-95',
              )}
            >
              {!selectFirstItem && <CommandItem value='-' className='hidden' />}
              <Button
                variant='ghost'
                type='button'
                className='absolute top-1 right-1 z-20 w-9 h-9 p-0'
                onClick={() => setIsOpen(false)}
              >
                <X className='h-4 w-4' />
              </Button>
              <CommandGroup className='h-full overflow-auto'>
                <div ref={selectableOptionsRef}>
                  {selectables.map(option => {
                    return (
                      <CommandItem
                        key={option.value}
                        value={option.value}
                        disabled={option.disable}
                        onMouseDown={e => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        onSelect={() => {
                          if (selected.length >= maxSelected) {
                            onMaxSelected?.(selected.length);
                            return;
                          }
                          const newOptions = [...selected, option.value];
                          setSelected(newOptions);
                          onChange?.(newOptions);
                          if (option.value === creatable?.value) {
                            inputRef.current?.blur();
                          }
                        }}
                        className={cn(
                          'cursor-pointer first-of-type:w-[calc(100%-40px)]',
                          option.disable && 'cursor-default text-muted-foreground',
                        )}
                      >
                        {option.labelSelectable}
                      </CommandItem>
                    );
                  })}
                </div>
              </CommandGroup>
            </CommandList>
          )}
        </div>
      </Command>
    );
  },
);

MultiSelect.displayName = 'MultiSelect';
export default MultiSelect;
