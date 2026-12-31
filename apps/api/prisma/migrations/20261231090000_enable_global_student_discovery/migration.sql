ALTER TABLE "users"
ALTER COLUMN "discoverability"
SET DEFAULT 'ALL_STUDENTS';

UPDATE "users"
SET "discoverability" = 'ALL_STUDENTS'
WHERE "discoverability" = 'SCHOOL_ONLY';