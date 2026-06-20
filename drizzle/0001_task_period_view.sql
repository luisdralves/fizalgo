-- Custom SQL migration file, put your code below! --
-- TaskPeriod view: per-task urgency from the latest execution.
-- Per-span seconds = Math.round(mssBySpan / 1000) from src/config/span.ts:
--   HOUR 3600 · DAY 86400 · WEEK 604800 · MONTH 2629746 · YEAR 31556952
--   DECADE 315569520 · CENTURY 3155695200
-- period   = (everyN * secondsPerSpan) / n
-- urgency  = secondsSince / period   (higher = more overdue)
CREATE VIEW "TaskPeriod" AS
SELECT *, ("secondsSince" / period) AS "urgency" FROM (
  SELECT
    "Task".id,
    (("everyN" * (CASE "Task"."everySpan"
      WHEN 'HOUR'    THEN 3600
      WHEN 'DAY'     THEN 86400
      WHEN 'WEEK'    THEN 604800
      WHEN 'MONTH'   THEN 2629746
      WHEN 'YEAR'    THEN 31556952
      WHEN 'DECADE'  THEN 315569520
      WHEN 'CENTURY' THEN 3155695200
      ELSE 31556952
    END)) / n) AS "period",
    "Execution".id AS "latestExecutionId",
    EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - COALESCE("Execution".date, "Task"."createdAt"))) AS "secondsSince"
  FROM
    "Task"
  LEFT JOIN (
    SELECT
      "Execution".id,
      "Execution"."taskId",
      "Execution".date,
      ROW_NUMBER() OVER (PARTITION BY "Execution"."taskId" ORDER BY "Execution".date DESC) AS rn
    FROM
      "Execution"
  ) AS "Execution" ON "Task".id = "Execution"."taskId" AND "Execution".rn = 1
) sub;