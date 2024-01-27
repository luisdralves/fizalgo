import { ColorBadge } from '../ui/color-badge';

const colorHues = [90, 45, 0];

export const UrgencyBadge = ({ urgency }: { urgency: number }) => {
  const index = Math.max(0, Math.min(2, Math.round(urgency)));

  return (
    <ColorBadge colorHue={colorHues[index]} variant='light'>
      {`${Math.round(urgency * 100)}%`}
    </ColorBadge>
  );
};
