import { ColorBadge } from '../ui/color-badge';

const colorHues = [90, 45, 0];

export const UrgencyBadge = ({ urgency }: { urgency: number }) => {
  const value = Math.max(0, urgency);
  const index = Math.min(2, Math.round(value));

  return (
    <ColorBadge colorHue={colorHues[index]} variant='light'>
      {`${Math.round(value * 100)}%`}
    </ColorBadge>
  );
};
