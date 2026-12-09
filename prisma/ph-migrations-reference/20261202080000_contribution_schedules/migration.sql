CREATE TYPE "ContributionSchedule" AS ENUM ('SPLIT', 'FIRST_CUTOFF', 'SECOND_CUTOFF');
ALTER TABLE "payroll_cycle_configs"
 ADD COLUMN "sssSchedule" "ContributionSchedule",
 ADD COLUMN "philhealthSchedule" "ContributionSchedule",
 ADD COLUMN "pagibigSchedule" "ContributionSchedule";
