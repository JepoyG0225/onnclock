-- The holiday sync saved special days as REGULAR. The nightly job no longer
-- covers 2026, so correct those rows here. Only rows created by a sync (tagged
-- in "description") are touched; holidays added by hand are left alone.
UPDATE "public"."holidays"
SET "type" = (CASE
  WHEN "name" ~* 'edsa|people power' THEN 'SPECIAL_WORKING'
  ELSE 'SPECIAL_NON_WORKING'
END)::"public"."HolidayType"
WHERE "date" >= DATE '2026-01-01' AND "date" < DATE '2027-01-01'
  AND "type" = 'REGULAR'
  AND ("description" LIKE '[AUTO:PH\_HOLIDAYS]%'
    OR "description" LIKE '[AUTO:GOOGLE\_CALENDAR]%'
    OR "description" LIKE '[AUTO:PUBLIC\_PH\_HOLIDAYS]%')
  AND "name" !~* 'regular holiday'
  AND "name" ~* 'edsa|people power|christmas eve|new year.?s eve|last day of (the )?year|all saints|all souls|ninoy aquino|immaculate conception|(chinese|lunar) new year|(black|holy|easter) saturday|election|iglesia ni cristo';
