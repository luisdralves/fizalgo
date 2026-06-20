import omit from 'lodash.omit';
import { getMetal, type Metal } from '@/components/medal';
import { cn } from '@/lib/utils';
import styles from './index.module.css';

export type BadgeProps = React.HTMLAttributes<HTMLDivElement> &
  (
    | {
        colorHue: number;
        variant?: 'filled' | 'light' | 'outline';
      }
    | ({
        variant: 'metal';
      } & (
        | {
            metal: Metal;
          }
        | {
            metalIndex: number;
          }
      ))
  );

const peakHue = 114;
const threshold = 80;

function ColorBadge({ className, variant = 'filled', style, ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
        styles[variant],
        variant === 'filled' &&
          'colorHue' in props &&
          (Math.abs(props.colorHue - peakHue) < threshold ? 'text-black' : 'text-white'),
        'metal' in props && props.metal,
        'metalIndex' in props && getMetal(props.metalIndex),
        className,
      )}
      style={{
        ...style,
        ...('colorHue' in props && { '--badge-color-hue': props.colorHue }),
      }}
      {...omit(props, ['colorHue', 'metal', 'metalIndex'])}
    />
  );
}

export { ColorBadge };
