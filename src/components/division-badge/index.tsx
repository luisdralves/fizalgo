import type { Division } from '@/db/types';
import { colorHueFromId } from '@/lib/color';
import { ColorBadge } from '../ui/color-badge';

export const DivisionBadge = ({ id, name }: Division) => <ColorBadge colorHue={colorHueFromId(id)}>{name}</ColorBadge>;
