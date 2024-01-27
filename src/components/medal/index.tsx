import { cn } from '@/lib/utils';
import { Card } from '../ui/card';
import styles from './index.module.css';

type Props = React.HTMLAttributes<HTMLDivElement> &
  (
    | {
        metal: 'gold' | 'silver' | 'bronze' | 'stone';
      }
    | {
        metalIndex: number;
      }
  );

export const metals = ['gold', 'silver', 'bronze', 'stone'] as const;

export type Metal = (typeof metals)[number];

export const getMetal = (index: number) => metals[Math.max(0, Math.min(metals.length - 1, Math.round(index)))];

export const Medal = ({ className, ...props }: Props) => {
  if ('metalIndex' in props) {
    const { metalIndex, ...rest } = props;
    return <Card {...rest} className={cn(className, styles.medal, getMetal(metalIndex))} />;
  }
  const { metal, ...rest } = props;
  return <Card {...rest} className={cn(className, styles.medal, metal)} />;
};
