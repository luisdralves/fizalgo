// Runtime + type shim for the `Span` enum (value object + union type). Keeps
// `Span.HOUR` value usages, `Record<Span, …>` keys and `z.nativeEnum(Span)` working.
export const spans = ['HOUR', 'DAY', 'WEEK', 'MONTH', 'YEAR', 'DECADE', 'CENTURY'] as const;

export type Span = (typeof spans)[number];

export const Span = {
  HOUR: 'HOUR',
  DAY: 'DAY',
  WEEK: 'WEEK',
  MONTH: 'MONTH',
  YEAR: 'YEAR',
  DECADE: 'DECADE',
  CENTURY: 'CENTURY',
} as const satisfies Record<Span, Span>;
