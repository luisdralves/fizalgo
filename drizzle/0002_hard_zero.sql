CREATE TABLE "Settings" (
	"id" boolean PRIMARY KEY DEFAULT true NOT NULL,
	"hardZeroAt" timestamp (3),
	CONSTRAINT "Settings_singleton" CHECK ("id")
);
--> statement-breakpoint
INSERT INTO "Settings" ("id") VALUES (true);
--> statement-breakpoint
-- secondsSince counts from the latest of last execution, task creation, and the hard-zero
-- baseline. GREATEST ignores NULLs, so a NULL hardZeroAt has no effect.
DROP VIEW "TaskPeriod";
--> statement-breakpoint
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
    EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - GREATEST(
      COALESCE("Execution".date, "Task"."createdAt"),
      (SELECT "hardZeroAt" FROM "Settings")
    ))) AS "secondsSince"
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
