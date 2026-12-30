-- 1. Create discoverability enum
CREATE TYPE "user_discoverability" AS ENUM (
  'SCHOOL_ONLY',
  'ALL_STUDENTS',
  'NOBODY'
);

-- 2. Add username column
ALTER TABLE "users"
ADD COLUMN "username" VARCHAR(30);

-- 3. Assign username to existing account
UPDATE "users"
SET "username" = 'jerome_dev'
WHERE "id" = '4597c72b-ebc2-402c-bbab-f0be4f0c4b87';

-- 4. Ensure all users have usernames
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "users"
    WHERE "username" IS NULL
  ) THEN
    RAISE EXCEPTION 'Some users are missing usernames.';
  END IF;
END $$;

-- 5. Make username required
ALTER TABLE "users"
ALTER COLUMN "username" SET NOT NULL;

-- 6. Enforce unique usernames
CREATE UNIQUE INDEX "users_username_key"
ON "users" ("username");

-- 7. Add discoverability setting
ALTER TABLE "users"
ADD COLUMN "discoverability" "user_discoverability"
NOT NULL DEFAULT 'SCHOOL_ONLY';