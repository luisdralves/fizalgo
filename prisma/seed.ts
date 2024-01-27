import { mssBySpan } from '@/config/span';
import { PrismaClient, Span } from '@prisma/client';
import seed from './seed.json';

const prisma = new PrismaClient();

await prisma.$executeRawUnsafe(`
  CREATE VIEW "TaskPeriod" AS 
  SELECT *, ("secondsSince" / period) as "urgency" FROM
  (SELECT 
    "Task".id,
    (("everyN" * (CASE "Task"."everySpan"
      ${Object.entries(mssBySpan)
        .map(([span, mss]) => `WHEN '${span}' THEN ${Math.round(mss / 1000)}`)
        .join(`
      `)}
      ELSE ${Math.round(mssBySpan[Span.CENTURY] / 100)}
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
  ) AS "Execution" ON "Task".id = "Execution"."taskId" AND "Execution".rn = 1);
`);

await prisma.person.createMany({ data: seed.people });

await prisma.division.createMany({
  data: seed.divisions.map(({ name }) => ({ name })),
});

// TODO: Check if Object.groupBy is available
const divisionsByName = (await prisma.division.findMany()).reduce(
  (byName, { id, name }) => {
    byName[name] = id;
    return byName;
  },
  {} as Record<string, string>,
);

await prisma.task.createMany({
  data: seed.divisions
    .flatMap(({ tasks, ...division }) =>
      (tasks ?? []).map(({ freq, ...task }) => {
        const [nString, everyNString, everySpan] = freq.split('.');
        const n = Number(nString);
        const everyN = Number(everyNString);

        if (Number.isNaN(n) || Number.isNaN(everyN) || !(everySpan in Span)) {
          throw new Error(`Invalid task frequency for \"${task.name}\":" "{freq}`);
        }

        return {
          ...task,
          divisionId: divisionsByName[division.name],
          n,
          everyN,
          everySpan: everySpan as Span,
        };
      }),
    )
    .filter(Boolean),
});

await prisma.$disconnect();
