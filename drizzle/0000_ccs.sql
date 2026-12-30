CREATE TABLE IF NOT EXISTS settings (id TEXT PRIMARY KEY, value TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS enquiries (id TEXT PRIMARY KEY, created TEXT NOT NULL, status TEXT NOT NULL, details TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS enquiries_created ON enquiries(created);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS attempts (id TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires BIGINT NOT NULL);
