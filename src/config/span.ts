import { Span } from '@/lib/span-enum';

export const mssBySpan: Record<Span, number> = {
  [Span.HOUR]: 60 * 60 * 1000,
  [Span.DAY]: 24 * 60 * 60 * 1000,
  [Span.WEEK]: 7 * 24 * 60 * 60 * 1000,
  [Span.MONTH]: (365.2425 / 12) * 24 * 60 * 60 * 1000,
  [Span.YEAR]: 365.2425 * 24 * 60 * 60 * 1000,
  [Span.DECADE]: 10 * 365.2425 * 24 * 60 * 60 * 1000,
  [Span.CENTURY]: 100 * 365.2425 * 24 * 60 * 60 * 1000,
};
