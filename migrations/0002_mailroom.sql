CREATE TABLE review (id TEXT PRIMARY KEY, state TEXT NOT NULL DEFAULT 'visible', screen INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE flags (id TEXT PRIMARY KEY, total INTEGER NOT NULL DEFAULT 1);
--> statement-breakpoint
CREATE TABLE schedule (id INTEGER PRIMARY KEY, starts INTEGER NOT NULL, ends INTEGER NOT NULL, moderate INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE limits (key TEXT PRIMARY KEY, until_at INTEGER NOT NULL, hits INTEGER NOT NULL);
