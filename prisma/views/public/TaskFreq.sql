SELECT
  id,
  name,
  n,
  "everyN",
  "everySpan",
  xp,
  "divisionId",
  "everySpanSecs",
  (("everyN" * "everySpanSecs") / n) AS frequency
FROM
  (
    SELECT
      "Task".id,
      "Task".name,
      "Task".n,
      "Task"."everyN",
      "Task"."everySpan",
      "Task".xp,
      "Task"."divisionId",
      CASE
        "Task"."everySpan"
        WHEN 'HOUR' :: "Span" THEN (60 * 60)
        WHEN 'DAY' :: "Span" THEN ((24 * 60) * 60)
        WHEN 'WEEK' :: "Span" THEN (((7 * 24) * 60) * 60)
        WHEN 'WEEK' :: "Span" THEN (((7 * 24) * 60) * 60)
        WHEN 'MONTH' :: "Span" THEN (((30 * 24) * 60) * 60)
        WHEN 'YEAR' :: "Span" THEN (((365 * 24) * 60) * 60)
        ELSE ((((10 * 365) * 24) * 60) * 60)
      END AS "everySpanSecs"
    FROM
      "Task"
  ) unnamed_subquery;