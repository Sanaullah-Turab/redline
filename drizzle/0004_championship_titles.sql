CREATE TABLE IF NOT EXISTS "championship_titles" (
	"id" serial PRIMARY KEY NOT NULL,
	"season" integer NOT NULL,
	"userId" text NOT NULL,
	"userName" text NOT NULL,
	"points" integer NOT NULL,
	"scoredSessions" integer DEFAULT 0 NOT NULL,
	"rounds" integer DEFAULT 0 NOT NULL,
	"awardedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "championship_titles_season_userId_unique" UNIQUE("season","userId")
);
--> statement-breakpoint
DO $$ BEGIN
	ALTER TABLE "championship_titles" ADD CONSTRAINT "championship_titles_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "championship_titles_season_idx" ON "championship_titles" USING btree ("season");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "championship_titles_user_idx" ON "championship_titles" USING btree ("userId");
--> statement-breakpoint
ALTER TABLE "championship_titles" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
DROP POLICY IF EXISTS "no_public_access" ON "championship_titles";
--> statement-breakpoint
CREATE POLICY "no_public_access" ON "championship_titles" AS RESTRICTIVE FOR ALL TO anon, authenticated USING (false);
