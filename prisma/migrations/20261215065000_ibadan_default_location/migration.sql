-- Launch city is Ibadan.
ALTER TABLE "Business" ALTER COLUMN "latitude" SET DEFAULT 7.3775;
ALTER TABLE "Business" ALTER COLUMN "longitude" SET DEFAULT 3.947;
-- Move shops that never set a location off the old Lagos default.
UPDATE "Business" SET "latitude" = 7.3775, "longitude" = 3.947
  WHERE "latitude" = 6.5244 AND "longitude" = 3.3792;
