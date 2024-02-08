import type { Division } from '@prisma/client';
import { ColorBadge } from '../ui/color-badge';

const colorHueFromId = (id: string) => (360 * Number(`0x${id.split('-')[0]}`)) / Number('0xffffffff') ?? 0;

export const DivisionBadge = ({ id, name }: Division) => <ColorBadge colorHue={colorHueFromId(id)}>{name}</ColorBadge>;
