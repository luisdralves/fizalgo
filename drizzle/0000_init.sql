CREATE TYPE "public"."Span" AS ENUM('HOUR', 'DAY', 'WEEK', 'MONTH', 'YEAR', 'DECADE', 'CENTURY');--> statement-breakpoint
CREATE TABLE "Division" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "Division_name_key" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "Execution" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"taskId" text NOT NULL,
	"personId" text NOT NULL,
	"date" timestamp (3) NOT NULL,
	"effort" double precision NOT NULL
);
--> statement-breakpoint
CREATE TABLE "Person" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "Person_name_key" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "Session" (
	"id" text PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"expiresAt" timestamp (3) with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "Task" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"n" integer NOT NULL,
	"everyN" integer NOT NULL,
	"everySpan" "Span" NOT NULL,
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	"xp" integer NOT NULL,
	"divisionId" text NOT NULL,
	CONSTRAINT "Task_divisionId_name_key" UNIQUE("divisionId","name")
);
--> statement-breakpoint
CREATE TABLE "User" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" text NOT NULL,
	"passwordHash" text NOT NULL,
	"personId" text NOT NULL,
	"createdAt" timestamp (3) DEFAULT now() NOT NULL,
	CONSTRAINT "User_username_key" UNIQUE("username")
);
--> statement-breakpoint
ALTER TABLE "Execution" ADD CONSTRAINT "Execution_taskId_Task_id_fk" FOREIGN KEY ("taskId") REFERENCES "public"."Task"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Execution" ADD CONSTRAINT "Execution_personId_Person_id_fk" FOREIGN KEY ("personId") REFERENCES "public"."Person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_User_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Task" ADD CONSTRAINT "Task_divisionId_Division_id_fk" FOREIGN KEY ("divisionId") REFERENCES "public"."Division"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "User" ADD CONSTRAINT "User_personId_Person_id_fk" FOREIGN KEY ("personId") REFERENCES "public"."Person"("id") ON DELETE no action ON UPDATE no action;