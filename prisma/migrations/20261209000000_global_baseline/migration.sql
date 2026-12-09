-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('SUPER_ADMIN', 'COMPANY_ADMIN', 'HR_MANAGER', 'PAYROLL_OFFICER', 'DEPARTMENT_HEAD', 'EMPLOYEE');

-- CreateEnum
CREATE TYPE "EmploymentStatus" AS ENUM ('PROBATIONARY', 'REGULAR', 'CONTRACTUAL', 'PROJECT_BASED', 'PART_TIME', 'RESIGNED', 'TERMINATED', 'RETIRED');

-- CreateEnum
CREATE TYPE "EmploymentType" AS ENUM ('FULL_TIME', 'PART_TIME', 'CONTRACTUAL');

-- CreateEnum
CREATE TYPE "PayFrequency" AS ENUM ('SEMI_MONTHLY', 'MONTHLY', 'WEEKLY', 'DAILY');

-- CreateEnum
CREATE TYPE "MandatoryDeductionFrequency" AS ENUM ('SEMI_MONTHLY', 'MONTHLY');

-- CreateEnum
CREATE TYPE "RateType" AS ENUM ('MONTHLY', 'DAILY', 'HOURLY');

-- CreateEnum
CREATE TYPE "IncomeTypeMode" AS ENUM ('FIXED', 'VARIABLE');

-- CreateEnum
CREATE TYPE "PayrollRunStatus" AS ENUM ('DISBURSED', 'DRAFT', 'COMPUTED', 'FOR_APPROVAL', 'APPROVED', 'LOCKED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "LeaveStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "BudgetRequisitionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ExpenseClaimStatus" AS ENUM ('DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'PAID', 'CANCELLED');

-- CreateEnum
CREATE TYPE "BenefitPlanType" AS ENUM ('HMO', 'LIFE_INSURANCE', 'RETIREMENT', 'WELLNESS', 'ALLOWANCE', 'OTHER');

-- CreateEnum
CREATE TYPE "BenefitEnrollmentStatus" AS ENUM ('PENDING', 'ACTIVE', 'WAIVED', 'ENDED');

-- CreateEnum
CREATE TYPE "LoanType" AS ENUM ('SSS_SALARY_LOAN', 'SSS_CALAMITY_LOAN', 'PAGIBIG_MULTI_PURPOSE', 'PAGIBIG_CALAMITY', 'COMPANY_LOAN', 'CASH_ADVANCE', 'OTHER');

-- CreateEnum
CREATE TYPE "CashAdvanceStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "LoanStatus" AS ENUM ('PENDING', 'ACTIVE', 'FULLY_PAID', 'CANCELLED');

-- CreateEnum
CREATE TYPE "SubscriptionPlan" AS ENUM ('TRIAL', 'MONTHLY', 'ANNUAL');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('TRIAL', 'ACTIVE', 'PAST_DUE', 'CANCELLED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "InvoiceStatus" AS ENUM ('DRAFT', 'UNPAID', 'PAID', 'VOID');

-- CreateEnum
CREATE TYPE "PaymentMethodType" AS ENUM ('GCASH', 'BANK_TRANSFER', 'E_WALLET', 'OTHER');

-- CreateEnum
CREATE TYPE "HolidayType" AS ENUM ('REGULAR', 'SPECIAL_NON_WORKING', 'SPECIAL_WORKING');

-- CreateEnum
CREATE TYPE "WorkScheduleType" AS ENUM ('FIXED', 'FLEXITIME', 'SHIFTING', 'COMPRESSED');

-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE', 'OTHER');

-- CreateEnum
CREATE TYPE "CivilStatus" AS ENUM ('SINGLE', 'MARRIED', 'WIDOWED', 'LEGALLY_SEPARATED');

-- CreateEnum
CREATE TYPE "RecruitmentVisibility" AS ENUM ('DRAFT', 'PUBLISHED', 'CLOSED');

-- CreateEnum
CREATE TYPE "RecruitmentStage" AS ENUM ('APPLIED', 'SCREENING', 'INTERVIEW', 'FINAL_INTERVIEW', 'OFFER', 'HIRED', 'REJECTED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "RecruitmentEmailTemplateType" AS ENUM ('INTERVIEW', 'REJECTION', 'OFFER', 'HIRED');

-- CreateEnum
CREATE TYPE "OnboardingStepType" AS ENUM ('DOCUMENT', 'VIDEO', 'TASK', 'ORIENTATION', 'SYSTEM_ACCESS', 'POLICY_ACKNOWLEDGEMENT');

-- CreateEnum
CREATE TYPE "OnboardingProcessStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "OnboardingStepStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'SKIPPED');

-- CreateEnum
CREATE TYPE "PerformanceReviewStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'COMPLETED', 'ACKNOWLEDGED');

-- CreateEnum
CREATE TYPE "OffboardingReason" AS ENUM ('RESIGNATION', 'TERMINATION', 'RETIREMENT', 'END_OF_CONTRACT', 'REDUNDANCY');

-- CreateEnum
CREATE TYPE "OffboardingStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "OvertimeRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "DisciplinaryType" AS ENUM ('INCIDENT_REPORT', 'NOTICE_TO_EXPLAIN', 'NOTICE_OF_DECISION', 'VERBAL_WARNING', 'WRITTEN_WARNING', 'SUSPENSION', 'DEMOTION', 'TERMINATION');

-- CreateEnum
CREATE TYPE "DisciplinaryStatus" AS ENUM ('OPEN', 'RESPONDED', 'CLOSED');

-- CreateEnum
CREATE TYPE "DemoStatus" AS ENUM ('NOT_CONTACTED', 'EMAIL_SENT', 'DEMO_REQUESTED', 'DEMO_SCHEDULED', 'DEMO_COMPLETED', 'NO_SHOW', 'NOT_INTERESTED');

-- CreateEnum
CREATE TYPE "ContributionSchedule" AS ENUM ('SPLIT', 'FIRST_CUTOFF', 'SECOND_CUTOFF');

-- CreateEnum
CREATE TYPE "RecruitmentDocumentType" AS ENUM ('JOB_OFFER', 'EMPLOYMENT_CONTRACT', 'OTHER');

-- CreateEnum
CREATE TYPE "RecruitmentDocumentStatus" AS ENUM ('DRAFT', 'SENT', 'SIGNED', 'DECLINED', 'VOID');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('LEAVE_REQUEST_SUBMITTED', 'LEAVE_REQUEST_APPROVED', 'LEAVE_REQUEST_REJECTED', 'DTR_APPROVED', 'DTR_REJECTED', 'OT_REQUEST_APPROVED', 'OT_REQUEST_REJECTED', 'ANNOUNCEMENT_POSTED', 'DOCUMENT_EXPIRING', 'ASSET_ASSIGNED', 'ASSET_RETURNED', 'PAYSLIP_RELEASED', 'TASK_ASSIGNED', 'TASK_COMMENTED', 'TASK_DUE_SOON', 'TASK_MENTIONED', 'GENERIC');

-- CreateEnum
CREATE TYPE "AssetStatus" AS ENUM ('AVAILABLE', 'ASSIGNED', 'IN_REPAIR', 'RETIRED', 'LOST');

-- CreateEnum
CREATE TYPE "AssetAssignmentStatus" AS ENUM ('ACTIVE', 'RETURNED');

-- CreateEnum
CREATE TYPE "TimeEntryCorrectionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "BiometricDeviceStatus" AS ENUM ('PENDING_PAIRING', 'ACTIVE', 'DISABLED', 'REVOKED');

-- CreateEnum
CREATE TYPE "BiometricEventType" AS ENUM ('CLOCK_IN', 'CLOCK_OUT', 'BREAK_IN', 'BREAK_OUT', 'ENROLL', 'FAIL_NO_MATCH');

-- CreateEnum
CREATE TYPE "TaskPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "TaskStatusCategory" AS ENUM ('TODO', 'IN_PROGRESS', 'DONE');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" TIMESTAMP(3),
    "passwordResetToken" TEXT,
    "passwordResetExpiry" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "tourState" JSONB,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_update_receipts" (
    "userId" TEXT NOT NULL,
    "releaseId" TEXT NOT NULL,
    "shownAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_update_receipts_pkey" PRIMARY KEY ("userId","releaseId")
);

-- CreateTable
CREATE TABLE "companies" (
    "globalPilotProfile" JSONB,
    "setupJourney" JSONB,
    "payslipDesign" JSONB,
    "hrOperationsSettings" JSONB,
    "expenseClaimTypes" JSONB,
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tradeName" TEXT,
    "industry" TEXT,
    "tin" TEXT,
    "sssRegistrationNo" TEXT,
    "philhealthNo" TEXT,
    "pagibigNo" TEXT,
    "address" TEXT,
    "city" TEXT,
    "province" TEXT,
    "zipCode" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "senderEmail" TEXT,
    "senderName" TEXT,
    "smtpHost" TEXT,
    "smtpPort" INTEGER,
    "smtpSecure" BOOLEAN NOT NULL DEFAULT true,
    "smtpUser" TEXT,
    "smtpPass" TEXT,
    "smtpFromEmail" TEXT,
    "smtpFromName" TEXT,
    "website" TEXT,
    "birNo" TEXT,
    "portalUrl" TEXT,
    "portalSubdomain" TEXT,
    "logoUrl" TEXT,
    "geofenceEnabled" BOOLEAN NOT NULL DEFAULT false,
    "fingerprintRequired" BOOLEAN NOT NULL DEFAULT true,
    "activityPhotoUploadEnabled" BOOLEAN NOT NULL DEFAULT true,
    "selfieRequired" BOOLEAN NOT NULL DEFAULT false,
    "faceRecognitionRequired" BOOLEAN NOT NULL DEFAULT false,
    "screenCaptureEnabled" BOOLEAN NOT NULL DEFAULT false,
    "screenCaptureFrequencyMinutes" INTEGER NOT NULL DEFAULT 5,
    "shiftEndClockoutEnabled" BOOLEAN NOT NULL DEFAULT false,
    "shiftEndClockoutEnabledAt" TIMESTAMP(3),
    "autoClockoutEnabled" BOOLEAN NOT NULL DEFAULT false,
    "autoClockoutMinutes" INTEGER NOT NULL DEFAULT 10,
    "employeeScheduleSelectionEnabled" BOOLEAN NOT NULL DEFAULT false,
    "geofenceLat" DOUBLE PRECISION,
    "geofenceLng" DOUBLE PRECISION,
    "geofenceRadiusMeters" INTEGER,
    "defaultBreakMinutes" INTEGER NOT NULL DEFAULT 60,
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Manila',
    "payrollCurrency" TEXT NOT NULL DEFAULT 'PHP',
    "disbursementBalance" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "disbursementSourceAccountNo" TEXT,
    "disbursementSourceAccountName" TEXT,
    "disbursementSourceBic" TEXT,
    "thirteenthPayStartMonth" INTEGER NOT NULL DEFAULT 1,
    "thirteenthPayStartDay" INTEGER NOT NULL DEFAULT 1,
    "thirteenthPayEndMonth" INTEGER NOT NULL DEFAULT 12,
    "thirteenthPayEndDay" INTEGER NOT NULL DEFAULT 31,
    "careerBannerUrl" TEXT,
    "careerTagline" TEXT,
    "careerDescription" TEXT,
    "careerSocialFacebook" TEXT,
    "careerSocialLinkedin" TEXT,
    "careerSocialTwitter" TEXT,
    "careerSocialInstagram" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "demoStatus" "DemoStatus" NOT NULL DEFAULT 'NOT_CONTACTED',
    "demoEmailSentAt" TIMESTAMP(3),
    "demoScheduledAt" TIMESTAMP(3),
    "demoNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "taskCounter" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payroll_cycle_configs" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "payFrequency" "PayFrequency" NOT NULL DEFAULT 'SEMI_MONTHLY',
    "mandatoryDeductionFrequency" "MandatoryDeductionFrequency" NOT NULL DEFAULT 'SEMI_MONTHLY',
    "sssSchedule" "ContributionSchedule",
    "philhealthSchedule" "ContributionSchedule",
    "pagibigSchedule" "ContributionSchedule",
    "firstCutoffStartDay" INTEGER NOT NULL DEFAULT 1,
    "firstCutoffEndDay" INTEGER NOT NULL DEFAULT 15,
    "secondCutoffStartDay" INTEGER NOT NULL DEFAULT 16,
    "secondCutoffEndDay" INTEGER NOT NULL DEFAULT 31,
    "defaultPayDelayDays" INTEGER NOT NULL DEFAULT 5,
    "enableOvertime" BOOLEAN NOT NULL DEFAULT true,
    "disableLateDeductions" BOOLEAN NOT NULL DEFAULT false,
    "disableUndertimeDeductions" BOOLEAN NOT NULL DEFAULT false,
    "workingDaysPerMonth" DECIMAL(5,2) NOT NULL DEFAULT 22,
    "enableNightDifferential" BOOLEAN NOT NULL DEFAULT true,
    "nightDifferentialRate" DECIMAL(5,4) NOT NULL DEFAULT 0.10,
    "nightDifferentialStart" TEXT NOT NULL DEFAULT '22:00',
    "nightDifferentialEnd" TEXT NOT NULL DEFAULT '06:00',
    "nightDifferentialIncludesBreak" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payroll_cycle_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_companies" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'EMPLOYEE',
    "managedDepartmentId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "departments" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,
    "parentId" TEXT,
    "headId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "positions" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "code" TEXT,
    "payGradeId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "positions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pay_grades" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "minSalary" DECIMAL(12,2) NOT NULL,
    "maxSalary" DECIMAL(12,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pay_grades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employees" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeNo" TEXT NOT NULL,
    "userId" TEXT,
    "lastName" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "middleName" TEXT,
    "suffix" TEXT,
    "gender" "Gender" NOT NULL,
    "birthDate" DATE NOT NULL,
    "birthPlace" TEXT,
    "civilStatus" "CivilStatus" NOT NULL DEFAULT 'SINGLE',
    "nationality" TEXT NOT NULL DEFAULT 'Filipino',
    "religion" TEXT,
    "personalEmail" TEXT,
    "workEmail" TEXT,
    "mobileNo" TEXT,
    "phoneNo" TEXT,
    "presentAddress" TEXT,
    "permanentAddress" TEXT,
    "sssNo" TEXT,
    "tinNo" TEXT,
    "philhealthNo" TEXT,
    "pagibigNo" TEXT,
    "emergencyContactName" TEXT,
    "emergencyContactRelation" TEXT,
    "emergencyContactPhone" TEXT,
    "departmentId" TEXT,
    "positionId" TEXT,
    "directManagerId" TEXT,
    "employmentStatus" "EmploymentStatus" NOT NULL DEFAULT 'PROBATIONARY',
    "employmentType" "EmploymentType" NOT NULL DEFAULT 'FULL_TIME',
    "hireDate" DATE NOT NULL,
    "regularizationDate" DATE,
    "resignationDate" DATE,
    "terminationDate" DATE,
    "rateType" "RateType" NOT NULL DEFAULT 'MONTHLY',
    "basicSalary" DECIMAL(12,2) NOT NULL,
    "dailyRate" DECIMAL(10,2),
    "hourlyRate" DECIMAL(8,2),
    "payFrequency" "PayFrequency" NOT NULL DEFAULT 'SEMI_MONTHLY',
    "workScheduleId" TEXT,
    "canSelectOwnSchedule" BOOLEAN NOT NULL DEFAULT false,
    "bankName" TEXT,
    "bankAccountNo" TEXT,
    "bankBic" TEXT,
    "isExemptFromTax" BOOLEAN NOT NULL DEFAULT false,
    "isMinimumWageEarner" BOOLEAN NOT NULL DEFAULT false,
    "trackTime" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "fingerprintExempt" BOOLEAN NOT NULL DEFAULT false,
    "geofenceExempt" BOOLEAN NOT NULL DEFAULT false,
    "selfieExempt" BOOLEAN NOT NULL DEFAULT false,
    "sssEnabled" BOOLEAN NOT NULL DEFAULT true,
    "philhealthEnabled" BOOLEAN NOT NULL DEFAULT true,
    "pagibigEnabled" BOOLEAN NOT NULL DEFAULT true,
    "withholdingTaxEnabled" BOOLEAN NOT NULL DEFAULT true,
    "disableNightDifferential" BOOLEAN NOT NULL DEFAULT false,
    "disableHolidayPay" BOOLEAN NOT NULL DEFAULT false,
    "disableEarlyInOt" BOOLEAN NOT NULL DEFAULT false,
    "disableBeyondScheduleOt" BOOLEAN NOT NULL DEFAULT false,
    "disableLateDeduction" BOOLEAN NOT NULL DEFAULT false,
    "disableUndertimeDeduction" BOOLEAN NOT NULL DEFAULT false,
    "overtimePayOverride" BOOLEAN NOT NULL DEFAULT false,
    "photoUrl" TEXT,
    "faceEmbedding" JSONB,
    "faceEmbeddingModel" TEXT,
    "faceSetupAt" TIMESTAMP(3),
    "faceConsentAt" TIMESTAMP(3),
    "faceSetupPhoto" TEXT,
    "biometricCredential" JSONB,
    "biometricChallenge" TEXT,
    "biometricChallengeAt" TIMESTAMP(3),
    "signatureDataUrl" TEXT,
    "signatureCapturedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employees_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_documents" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "notes" TEXT,

    CONSTRAINT "employee_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "work_schedules" (
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Manila',
    "attendanceLocation" JSONB,
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "scheduleType" "WorkScheduleType" NOT NULL DEFAULT 'FIXED',
    "requireSelfieOnClockIn" BOOLEAN NOT NULL DEFAULT false,
    "workDays" JSONB NOT NULL,
    "timeIn" TEXT,
    "timeOut" TEXT,
    "breakEnabled" BOOLEAN NOT NULL DEFAULT true,
    "breakMinutes" INTEGER NOT NULL DEFAULT 60,
    "workHoursPerDay" DECIMAL(4,2) NOT NULL DEFAULT 8,
    "workDaysPerWeek" INTEGER NOT NULL DEFAULT 5,
    "repeatCycle" TEXT NOT NULL DEFAULT 'WEEKLY',
    "cycleWeeks" JSONB,
    "cycleStartDate" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "work_schedules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_shift_assignments" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "scheduleId" TEXT,
    "timeIn" TEXT,
    "timeOut" TEXT,
    "isRestDay" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employee_shift_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "schedule_shifts" (
    "id" TEXT NOT NULL,
    "workScheduleId" TEXT NOT NULL,
    "shiftName" TEXT NOT NULL,
    "dayOfWeek" INTEGER,
    "timeIn" TEXT NOT NULL,
    "timeOut" TEXT NOT NULL,
    "breakMinutes" INTEGER NOT NULL DEFAULT 60,

    CONSTRAINT "schedule_shifts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "holidays" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "type" "HolidayType" NOT NULL,
    "isRecurring" BOOLEAN NOT NULL DEFAULT true,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "holidays_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dtr_records" (
    "restDayApproval" TEXT,
    "restDayReviewedBy" TEXT,
    "restDayReviewedAt" TIMESTAMP(3),
    "restDayReviewNote" TEXT,
    "attendanceLocation" JSONB,
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "timeIn" TIMESTAMP(3),
    "timeOut" TIMESTAMP(3),
    "breakIn" TIMESTAMP(3),
    "breakOut" TIMESTAMP(3),
    "regularHours" DECIMAL(6,2),
    "overtimeHours" DECIMAL(6,2),
    "nightDiffHours" DECIMAL(6,2),
    "lateMinutes" INTEGER DEFAULT 0,
    "undertimeMinutes" INTEGER DEFAULT 0,
    "isRestDay" BOOLEAN NOT NULL DEFAULT false,
    "isHoliday" BOOLEAN NOT NULL DEFAULT false,
    "holidayType" "HolidayType",
    "isAbsent" BOOLEAN NOT NULL DEFAULT false,
    "isLeave" BOOLEAN NOT NULL DEFAULT false,
    "isLeavePaid" BOOLEAN NOT NULL DEFAULT false,
    "isHalfDay" BOOLEAN NOT NULL DEFAULT false,
    "halfDayPeriod" TEXT,
    "halfDayWindow" JSONB,
    "leaveRequestId" TEXT,
    "source" TEXT NOT NULL DEFAULT 'MANUAL',
    "remarks" TEXT,
    "approvedBy" TEXT,
    "clockInLat" DOUBLE PRECISION,
    "clockInLng" DOUBLE PRECISION,
    "clockInAccuracy" DOUBLE PRECISION,
    "clockInAddress" TEXT,
    "clockInPhoto" TEXT,
    "clockOutPhoto" TEXT,
    "breakInPhoto" TEXT,
    "breakOutPhoto" TEXT,
    "clockOutLat" DOUBLE PRECISION,
    "clockOutLng" DOUBLE PRECISION,
    "clockOutAccuracy" DOUBLE PRECISION,
    "clockOutAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dtr_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance_activities" (
    "photos" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "photoCount" INTEGER NOT NULL DEFAULT 0,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "locationAccuracy" DOUBLE PRECISION,
    "locationCapturedAt" TIMESTAMP(3),
    "id" TEXT NOT NULL,
    "description" VARCHAR(2000) NOT NULL,
    "notes" VARCHAR(2000),
    "photo" TEXT,
    "loggedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dtrRecordId" TEXT NOT NULL,

    CONSTRAINT "attendance_activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance_screenshots" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "dtrRecordId" TEXT NOT NULL,
    "imageDataUrl" TEXT NOT NULL,
    "capturedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attendance_screenshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leave_types" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "daysEntitled" DECIMAL(6,2) NOT NULL,
    "isWithPay" BOOLEAN NOT NULL DEFAULT true,
    "isPaidOut" BOOLEAN NOT NULL DEFAULT false,
    "isMandatory" BOOLEAN NOT NULL DEFAULT true,
    "requiresDocuments" BOOLEAN NOT NULL DEFAULT false,
    "genderRestriction" TEXT,
    "accrualType" TEXT NOT NULL DEFAULT 'ANNUAL',
    "carryOver" BOOLEAN NOT NULL DEFAULT false,
    "maxCarryOver" DECIMAL(6,2),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leave_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leave_balances" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "leaveTypeId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "entitled" DECIMAL(6,2) NOT NULL,
    "used" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "pending" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "carriedOver" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "encashed" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leave_balances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leave_requests" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "leaveTypeId" TEXT NOT NULL,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "totalDays" DECIMAL(6,2) NOT NULL,
    "isHalfDay" BOOLEAN NOT NULL DEFAULT false,
    "halfDayPeriod" TEXT,
    "halfDayWindow" JSONB,
    "reason" TEXT,
    "status" "LeaveStatus" NOT NULL DEFAULT 'PENDING',
    "approvalLevel" INTEGER NOT NULL DEFAULT 0,
    "approvalTrail" JSONB NOT NULL DEFAULT '[]',
    "supportingDocs" JSONB NOT NULL DEFAULT '[]',
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leave_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contribution_configs" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "sssEmployeeRate" DECIMAL(6,4) NOT NULL DEFAULT 0.0450,
    "sssEmployerRate" DECIMAL(6,4) NOT NULL DEFAULT 0.0950,
    "sssEcRate" DECIMAL(6,4) NOT NULL DEFAULT 0.0010,
    "sssMinMsc" DECIMAL(12,2) NOT NULL DEFAULT 4000,
    "sssMaxMsc" DECIMAL(12,2) NOT NULL DEFAULT 30000,
    "philhealthRate" DECIMAL(6,4) NOT NULL DEFAULT 0.0500,
    "philhealthMinPremium" DECIMAL(12,2) NOT NULL DEFAULT 500,
    "philhealthMaxSalary" DECIMAL(12,2) NOT NULL DEFAULT 100000,
    "pagibigEmployeeRate1" DECIMAL(6,4) NOT NULL DEFAULT 0.0100,
    "pagibigEmployeeRate2" DECIMAL(6,4) NOT NULL DEFAULT 0.0200,
    "pagibigThreshold" DECIMAL(12,2) NOT NULL DEFAULT 1500,
    "pagibigEmployerRate" DECIMAL(6,4) NOT NULL DEFAULT 0.0200,
    "pagibigMaxEmployee" DECIMAL(12,2) NOT NULL DEFAULT 100,
    "pagibigMaxEmployer" DECIMAL(12,2) NOT NULL DEFAULT 100,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contribution_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payroll_runs" (
    "runType" TEXT NOT NULL DEFAULT 'REGULAR',
    "computationStartedAt" TIMESTAMP(3),
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "periodLabel" TEXT NOT NULL,
    "periodStart" DATE NOT NULL,
    "periodEnd" DATE NOT NULL,
    "payFrequency" "PayFrequency" NOT NULL,
    "payDate" DATE NOT NULL,
    "status" "PayrollRunStatus" NOT NULL DEFAULT 'DRAFT',
    "approvalLevel" INTEGER NOT NULL DEFAULT 0,
    "approvalTrail" JSONB NOT NULL DEFAULT '[]',
    "totalBasic" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "totalGross" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "totalDeductions" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "totalNetPay" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "totalSssEr" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "totalPhEr" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "totalPagibigEr" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "payGroupLabel" TEXT,
    "employeeScopeMode" TEXT NOT NULL DEFAULT 'ALL',
    "employmentTypeFilter" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "employeeIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdBy" TEXT NOT NULL,
    "approvedBy" TEXT,
    "approvedAt" TIMESTAMP(3),
    "disbursedAt" TIMESTAMP(3),
    "disbursedBy" TEXT,
    "lockedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payroll_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payslips" (
    "calculationBasis" JSONB,
    "id" TEXT NOT NULL,
    "payrollRunId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "basicSalary" DECIMAL(12,2) NOT NULL,
    "dailyRate" DECIMAL(10,2) NOT NULL,
    "daysWorked" DECIMAL(6,2) NOT NULL,
    "hoursWorked" DECIMAL(8,2) NOT NULL DEFAULT 0,
    "regularOtHours" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "regularOtAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "restDayOtHours" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "restDayOtAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "holidayOtHours" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "holidayOtAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "nightDiffHours" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "nightDiffAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "holidayPayAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "riceAllowance" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "clothingAllowance" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "medicalAllowance" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "otherAllowances" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "otherEarnings" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "grossPay" DECIMAL(12,2) NOT NULL,
    "sssEmployee" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "sssEc" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "philhealthEmployee" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "pagibigEmployee" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "withholdingTax" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "sssEmployer" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "philhealthEmployer" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "pagibigEmployer" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "sssLoanDeduction" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "pagibigLoan" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "companyLoan" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "lateDeduction" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "undertimeDeduction" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "absenceDeduction" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "otherDeductions" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "totalDeductions" DECIMAL(12,2) NOT NULL,
    "netPay" DECIMAL(12,2) NOT NULL,
    "thirteenthMonthContribution" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "taxableIncome" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "nonTaxableIncome" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "ytdGrossPay" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "ytdTaxableIncome" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "ytdWithholdingTax" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "pdfUrl" TEXT,
    "manualEdits" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payslips_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "overtime_records" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "hours" DECIMAL(6,2) NOT NULL,
    "type" TEXT NOT NULL,
    "rate" DECIMAL(6,4) NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "approvedBy" TEXT,
    "payrollRunId" TEXT,
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "overtime_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "income_types" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,
    "mode" "IncomeTypeMode" NOT NULL DEFAULT 'VARIABLE',
    "defaultAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "isTaxable" BOOLEAN NOT NULL DEFAULT true,
    "excludeFrom2316" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "income_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_income_assignments" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "incomeTypeId" TEXT NOT NULL,
    "fixedAmount" DECIMAL(12,2),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employee_income_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_other_deductions" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employee_other_deductions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payroll_run_income_entries" (
    "id" TEXT NOT NULL,
    "payrollRunId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "incomeTypeId" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payroll_run_income_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payslip_incomes" (
    "id" TEXT NOT NULL,
    "payslipId" TEXT NOT NULL,
    "incomeTypeId" TEXT NOT NULL,
    "typeName" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "isTaxable" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payslip_incomes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_loans" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "loanType" "LoanType" NOT NULL,
    "loanNo" TEXT,
    "principalAmount" DECIMAL(12,2) NOT NULL,
    "balance" DECIMAL(12,2) NOT NULL,
    "monthlyAmortization" DECIMAL(10,2) NOT NULL,
    "manualPaidBalance" DECIMAL(12,2),
    "cutoffInstallment" DECIMAL(12,2),
    "startDate" DATE NOT NULL,
    "endDate" DATE,
    "status" "LoanStatus" NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employee_loans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cash_advance_requests" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "amountRequested" DECIMAL(12,2) NOT NULL,
    "reason" TEXT NOT NULL,
    "repaymentMonths" INTEGER NOT NULL DEFAULT 1,
    "repaymentCutoffs" INTEGER,
    "status" "CashAdvanceStatus" NOT NULL DEFAULT 'PENDING',
    "approvedById" TEXT,
    "approvedAt" TIMESTAMP(3),
    "rejectionReason" TEXT,
    "approvalLevel" INTEGER NOT NULL DEFAULT 0,
    "approvalTrail" JSONB,
    "linkedLoanId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cash_advance_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payslip_loan_deductions" (
    "id" TEXT NOT NULL,
    "payslipId" TEXT NOT NULL,
    "loanId" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payslip_loan_deductions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "de_minimis_configs" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "riceSubsidy" DECIMAL(10,2) NOT NULL DEFAULT 2000,
    "clothingAllowance" DECIMAL(10,2) NOT NULL DEFAULT 6000,
    "medicalCash" DECIMAL(10,2) NOT NULL DEFAULT 10000,
    "laundryAllowance" DECIMAL(10,2) NOT NULL DEFAULT 300,
    "mealAllowance" DECIMAL(10,2) NOT NULL DEFAULT 2000,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "de_minimis_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "de_minimis_items" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "riceSubsidy" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "clothing" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "medical" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "laundry" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "meal" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "other" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "total" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "de_minimis_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tax_exemptions" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "effectiveYear" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'S',
    "qualifyingDependents" INTEGER NOT NULL DEFAULT 0,
    "premiumsOnHealthHospital" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tax_exemptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_posts" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "department" TEXT,
    "employmentType" TEXT,
    "workSetup" TEXT,
    "location" TEXT,
    "requirements" JSONB NOT NULL DEFAULT '[]',
    "benefits" JSONB NOT NULL DEFAULT '[]',
    "salaryMin" DECIMAL(12,2),
    "salaryMax" DECIMAL(12,2),
    "visibility" "RecruitmentVisibility" NOT NULL DEFAULT 'DRAFT',
    "publicApplyToken" TEXT NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "closesAt" TIMESTAMP(3),
    "createdByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_applications" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "jobPostId" TEXT NOT NULL,
    "stage" "RecruitmentStage" NOT NULL DEFAULT 'APPLIED',
    "pipelineStageId" TEXT,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "currentAddress" TEXT,
    "expectedSalary" DECIMAL(12,2),
    "resumeUrl" TEXT,
    "coverLetter" TEXT,
    "requirementAnswers" JSONB NOT NULL DEFAULT '{}',
    "source" TEXT DEFAULT 'PUBLIC_PORTAL',
    "internalNotes" TEXT,
    "appliedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastStageUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedByUserId" TEXT,
    "hiredEmployeeId" TEXT,
    "hiredAt" TIMESTAMP(3),
    "rejectedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recruitment_pipeline_stages" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT '#0b6ffb',
    "category" "RecruitmentStage" NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recruitment_pipeline_stages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recruitment_email_templates" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "type" "RecruitmentEmailTemplateType" NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recruitment_email_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recruitment_document_templates" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "RecruitmentDocumentType" NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "paperSize" TEXT NOT NULL DEFAULT 'A4',
    "signatories" JSONB NOT NULL DEFAULT '[]',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recruitment_document_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recruitment_documents" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "templateId" TEXT,
    "type" "RecruitmentDocumentType" NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "paperSize" TEXT NOT NULL DEFAULT 'A4',
    "signatories" JSONB NOT NULL DEFAULT '[]',
    "status" "RecruitmentDocumentStatus" NOT NULL DEFAULT 'DRAFT',
    "publicToken" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3),
    "sentAt" TIMESTAMP(3),
    "signedAt" TIMESTAMP(3),
    "declinedAt" TIMESTAMP(3),
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recruitment_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "onboarding_templates" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "onboarding_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "onboarding_template_steps" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "instructions" TEXT,
    "stepType" "OnboardingStepType" NOT NULL DEFAULT 'TASK',
    "isRequired" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL,
    "dueDaysFromStart" INTEGER,
    "metadata" JSONB DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "onboarding_template_steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "onboarding_processes" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "templateId" TEXT,
    "applicationId" TEXT,
    "status" "OnboardingProcessStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "ownerUserId" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "onboarding_processes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "onboarding_step_progress" (
    "id" TEXT NOT NULL,
    "processId" TEXT NOT NULL,
    "templateStepId" TEXT,
    "title" TEXT NOT NULL,
    "stepType" "OnboardingStepType" NOT NULL DEFAULT 'TASK',
    "isRequired" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL,
    "status" "OnboardingStepStatus" NOT NULL DEFAULT 'PENDING',
    "dueDate" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "assigneeUserId" TEXT,
    "proofUrl" TEXT,
    "notes" TEXT,
    "metadata" JSONB DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "onboarding_step_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "performance_reviews" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "reviewerId" TEXT,
    "cycleLabel" TEXT NOT NULL,
    "periodStart" DATE NOT NULL,
    "periodEnd" DATE NOT NULL,
    "status" "PerformanceReviewStatus" NOT NULL DEFAULT 'DRAFT',
    "overallRating" DECIMAL(4,2),
    "strengths" TEXT,
    "improvementAreas" TEXT,
    "goals" JSONB NOT NULL DEFAULT '[]',
    "competencyScores" JSONB DEFAULT '{}',
    "employeeComment" TEXT,
    "managerComment" TEXT,
    "completedAt" TIMESTAMP(3),
    "acknowledgedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "performance_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "performance_competencies" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "performance_competencies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offboarding_processes" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "reason" "OffboardingReason" NOT NULL,
    "lastWorkingDate" DATE NOT NULL,
    "status" "OffboardingStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "notes" TEXT,
    "clearanceDate" DATE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "offboarding_processes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offboarding_items" (
    "id" TEXT NOT NULL,
    "processId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isDone" BOOLEAN NOT NULL DEFAULT false,
    "doneAt" TIMESTAMP(3),
    "doneBy" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "offboarding_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offboarding_template_items" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "offboarding_template_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "overtime_requests" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "hours" DOUBLE PRECISION NOT NULL,
    "reason" TEXT NOT NULL,
    "status" "OvertimeRequestStatus" NOT NULL DEFAULT 'PENDING',
    "approvedById" TEXT,
    "approvedAt" TIMESTAMP(3),
    "rejectionReason" TEXT,
    "approvalLevel" INTEGER NOT NULL DEFAULT 0,
    "approvalTrail" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "overtime_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disciplinary_records" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "type" "DisciplinaryType" NOT NULL,
    "incident" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "dateOfIncident" DATE NOT NULL,
    "dateIssued" DATE NOT NULL,
    "issuedBy" TEXT NOT NULL,
    "response" TEXT,
    "respondedAt" TIMESTAMP(3),
    "status" "DisciplinaryStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "disciplinary_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "announcements" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "announcements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL DEFAULT 'GENERIC',
    "title" TEXT NOT NULL,
    "body" TEXT,
    "link" TEXT,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "company_assets" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "assetTag" TEXT,
    "category" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "serialNumber" TEXT,
    "purchaseDate" TIMESTAMP(3),
    "purchaseCost" DECIMAL(12,2),
    "warrantyUntil" TIMESTAMP(3),
    "status" "AssetStatus" NOT NULL DEFAULT 'AVAILABLE',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "company_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asset_assignments" (
    "id" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "returnedAt" TIMESTAMP(3),
    "conditionAtIssue" TEXT,
    "conditionAtReturn" TEXT,
    "status" "AssetAssignmentStatus" NOT NULL DEFAULT 'ACTIVE',
    "assignedById" TEXT,
    "returnedById" TEXT,
    "notes" TEXT,

    CONSTRAINT "asset_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "oldValues" JSONB,
    "newValues" JSONB,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "location_pings" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "dtrRecordId" TEXT,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "accuracy" DOUBLE PRECISION,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "location_pings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "thirteenth_month_logs" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "janBasic" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "febBasic" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "marBasic" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "aprBasic" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "mayBasic" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "junBasic" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "julBasic" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "augBasic" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "sepBasic" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "octBasic" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "novBasic" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "decBasic" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "totalBasicPaid" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "thirteenthAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "proRatedMonths" DECIMAL(4,2) NOT NULL DEFAULT 0,
    "isPaid" BOOLEAN NOT NULL DEFAULT false,
    "paidAt" TIMESTAMP(3),
    "payrollRunId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "thirteenth_month_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "company_role_permissions" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "role" "UserRole" NOT NULL,
    "permissions" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "company_role_permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscriptions" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "plan" "SubscriptionPlan" NOT NULL DEFAULT 'TRIAL',
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'TRIAL',
    "trialEndsAt" TIMESTAMP(3),
    "currentPeriodStart" TIMESTAMP(3),
    "currentPeriodEnd" TIMESTAMP(3),
    "billingCycle" TEXT,
    "pricePerSeat" DECIMAL(10,2) NOT NULL DEFAULT 50,
    "seatCount" INTEGER NOT NULL DEFAULT 0,
    "creditBalance" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "storageAddOnGb" INTEGER NOT NULL DEFAULT 0,
    "storageAddOnPrice" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoices" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "subscriptionId" TEXT NOT NULL,
    "invoiceNo" TEXT NOT NULL,
    "status" "InvoiceStatus" NOT NULL DEFAULT 'UNPAID',
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "seatCount" INTEGER NOT NULL,
    "pricePerSeat" DECIMAL(10,2) NOT NULL,
    "subtotal" DECIMAL(12,2) NOT NULL,
    "discountPct" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "discountAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "total" DECIMAL(12,2) NOT NULL,
    "paymentMethodCode" TEXT,
    "paymentMethodLabel" TEXT,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "paidAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "billing_credit_entries" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "reason" TEXT NOT NULL,
    "sourceEmployeeId" TEXT,
    "sourceInvoiceId" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "billing_credit_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_methods" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "type" "PaymentMethodType" NOT NULL DEFAULT 'OTHER',
    "bankName" TEXT,
    "accountName" TEXT,
    "accountNumber" TEXT,
    "instructions" TEXT,
    "qrImageUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_methods_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "approver_configs" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "approver_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "approval_workflows" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "departmentId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "approval_workflows_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "approval_workflow_steps" (
    "id" TEXT NOT NULL,
    "workflowId" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "stepType" TEXT NOT NULL DEFAULT 'APPROVAL',
    "conditions" JSONB,
    "approverType" TEXT,
    "approverUserId" TEXT,
    "approverRole" TEXT,
    "notifyTarget" TEXT,
    "notifyUserId" TEXT,
    "notifyRole" TEXT,
    "notifyChannel" TEXT DEFAULT 'IN_APP',
    "messageTitle" TEXT,
    "messageBody" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "approval_workflow_steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chat_groups" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chat_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chat_group_members" (
    "id" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chat_group_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "budget_requisitions" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "totalAmount" DECIMAL(14,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'PHP',
    "status" "BudgetRequisitionStatus" NOT NULL DEFAULT 'PENDING',
    "neededBy" DATE,
    "reviewedBy" TEXT,
    "reviewNote" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "approvalLevel" INTEGER NOT NULL DEFAULT 0,
    "approvalTrail" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "budget_requisitions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "budget_requisition_items" (
    "id" TEXT NOT NULL,
    "requisitionId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "quantity" DECIMAL(10,2) NOT NULL,
    "unit" TEXT,
    "unitCost" DECIMAL(14,2) NOT NULL,
    "totalCost" DECIMAL(14,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "budget_requisition_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "budget_req_attachments" (
    "id" TEXT NOT NULL,
    "requisitionId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "mimeType" TEXT NOT NULL,
    "uploadedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "budget_req_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "time_entry_corrections" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "dtrRecordId" TEXT,
    "date" DATE NOT NULL,
    "timeIn" TEXT,
    "timeOut" TEXT,
    "breakIn" TEXT,
    "breakOut" TEXT,
    "reason" TEXT NOT NULL,
    "status" "TimeEntryCorrectionStatus" NOT NULL DEFAULT 'PENDING',
    "adminNotes" TEXT,
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "approvalLevel" INTEGER NOT NULL DEFAULT 0,
    "approvalTrail" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "time_entry_corrections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "signatures" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT,
    "signerName" TEXT NOT NULL,
    "signerEmail" TEXT,
    "documentType" TEXT NOT NULL,
    "documentRefId" TEXT,
    "documentTitle" TEXT,
    "signatureDataUrl" TEXT NOT NULL,
    "typedName" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "signedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "signatures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "biometric_devices" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "serialNumber" TEXT,
    "pairCode" TEXT,
    "pairCodeExpiresAt" TIMESTAMP(3),
    "tokenHash" TEXT,
    "pairedAt" TIMESTAMP(3),
    "lastSeenAt" TIMESTAMP(3),
    "status" "BiometricDeviceStatus" NOT NULL DEFAULT 'PENDING_PAIRING',
    "location" TEXT,
    "ipAddress" TEXT,
    "firmwareVersion" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdByUserId" TEXT,

    CONSTRAINT "biometric_devices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fingerprint_enrollments" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "finger" TEXT NOT NULL,
    "templateB64" TEXT NOT NULL,
    "qualityScore" INTEGER,
    "enrolledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "enrolledByDeviceId" TEXT,
    "enrolledByUserId" TEXT,

    CONSTRAINT "fingerprint_enrollments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "biometric_clock_events" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT,
    "eventType" "BiometricEventType" NOT NULL,
    "matchScore" INTEGER,
    "capturedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "syncedAt" TIMESTAMP(3),
    "dtrRecordId" TEXT,
    "notes" TEXT,

    CONSTRAINT "biometric_clock_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wallet_funding" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "initiatedBy" TEXT NOT NULL,
    "amountCentavos" INTEGER NOT NULL,
    "feePolicy" TEXT NOT NULL,
    "parentAccountId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "walletId" TEXT NOT NULL,
    "livemode" BOOLEAN NOT NULL,
    "sourceAccount" JSONB NOT NULL,
    "destinationAccount" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'CREATING',
    "checkoutId" TEXT,
    "checkoutUrl" TEXT,
    "paymentId" TEXT,
    "payoutId" TEXT,
    "payoutCursor" TEXT,
    "netCentavos" INTEGER,
    "creditCentavos" INTEGER,
    "batchId" TEXT,
    "transferId" TEXT,
    "transferFee" INTEGER,
    "payload" JSONB,
    "error" TEXT,
    "checkedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processingUntil" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wallet_funding_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disbursement_top_ups" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "amountPeso" DECIMAL(12,2) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "paymentIntentId" TEXT,
    "qrImage" TEXT,
    "expiresAt" TIMESTAMP(3),
    "confirmedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "disbursement_top_ups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payroll_disbursements" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "payrollRunId" TEXT NOT NULL,
    "totalAmount" DECIMAL(14,2) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "batchTransferId" TEXT,
    "initiatedBy" TEXT NOT NULL,
    "initiatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "notes" TEXT,
    "pmAccountId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payroll_disbursements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payroll_disbursement_items" (
    "id" TEXT NOT NULL,
    "disbursementId" TEXT NOT NULL,
    "payslipId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "employeeName" TEXT NOT NULL,
    "bankName" TEXT,
    "bankAccountNo" TEXT,
    "bankBic" TEXT,
    "amount" DECIMAL(12,2) NOT NULL,
    "channel" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "pmTransferId" TEXT,
    "referenceNo" TEXT,
    "failureReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payroll_disbursement_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "company_paymongo_wallets" (
    "companyId" TEXT NOT NULL,
    "accountId" TEXT,
    "walletId" TEXT,
    "livemode" BOOLEAN NOT NULL,
    "profileEncrypted" TEXT,
    "documents" JSONB NOT NULL DEFAULT '[]',
    "consentedBy" TEXT NOT NULL,
    "consentedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "activationStatus" TEXT NOT NULL DEFAULT 'pending',
    "identityStatus" TEXT NOT NULL DEFAULT 'pending',
    "verificationEncrypted" TEXT,
    "kybRequestId" TEXT,
    "webhookId" TEXT,
    "webhookSecretEncrypted" TEXT,
    "kybStatus" TEXT NOT NULL DEFAULT 'not_submitted',
    "reviewerNote" JSONB,
    "walletStatus" TEXT,
    "walletType" TEXT,
    "operation" TEXT,
    "operationKey" TEXT,
    "operationStartedAt" TIMESTAMP(3),
    "lastError" TEXT,
    "lastSyncedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "company_paymongo_wallets_pkey" PRIMARY KEY ("companyId")
);

-- CreateTable
CREATE TABLE "disbursement_transfer_attempts" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PROCESSING',
    "batchId" TEXT,
    "transferId" TEXT,
    "feeCentavos" INTEGER,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "disbursement_transfer_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "task_statuses" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT '#64748b',
    "order" INTEGER NOT NULL DEFAULT 0,
    "category" "TaskStatusCategory" NOT NULL DEFAULT 'TODO',
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "wipLimit" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "task_statuses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "task_labels_catalog" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT '#6366f1',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "task_labels_catalog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tasks" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "statusId" TEXT NOT NULL,
    "parentTaskId" TEXT,
    "number" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "priority" "TaskPriority" NOT NULL DEFAULT 'MEDIUM',
    "order" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "startDate" DATE,
    "dueDate" DATE,
    "estimateHours" DECIMAL(7,2),
    "completedAt" TIMESTAMP(3),
    "createdByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "task_assignees" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "task_assignees_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "task_labels" (
    "taskId" TEXT NOT NULL,
    "labelId" TEXT NOT NULL,

    CONSTRAINT "task_labels_pkey" PRIMARY KEY ("taskId","labelId")
);

-- CreateTable
CREATE TABLE "task_checklist_items" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "isDone" BOOLEAN NOT NULL DEFAULT false,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "task_checklist_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "task_comments" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "mentions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "task_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "task_attachments" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "mimeType" TEXT NOT NULL,
    "uploadedByUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "task_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "task_activity" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "meta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "task_activity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "task_time_logs" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "hours" DECIMAL(6,2) NOT NULL,
    "note" TEXT,
    "billable" BOOLEAN NOT NULL DEFAULT true,
    "createdByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "task_time_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "task_dependencies" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "dependsOnTaskId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "task_dependencies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "expense_claims" (
    "items" JSONB NOT NULL DEFAULT '[]',
    "receiptPath" TEXT,
    "requestKey" TEXT,
    "history" JSONB NOT NULL DEFAULT '[]',
    "paymentMethod" TEXT,
    "paymentReference" TEXT,
    "settledAmount" DECIMAL(12,2),
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "expenseDate" DATE NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "approvedAmount" DECIMAL(12,2),
    "currency" TEXT NOT NULL DEFAULT 'PHP',
    "receiptUrl" TEXT,
    "receiptFileName" TEXT,
    "isLiquidation" BOOLEAN NOT NULL DEFAULT false,
    "cashAdvanceAmount" DECIMAL(12,2),
    "status" "ExpenseClaimStatus" NOT NULL DEFAULT 'PENDING',
    "reviewNote" TEXT,
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "expense_claims_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "accounting_connections" (
    "currency" TEXT NOT NULL DEFAULT 'PHP',
    "environment" TEXT NOT NULL DEFAULT 'PRODUCTION',
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "refreshLeaseUntil" TIMESTAMP(3),
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "tenantName" TEXT,
    "accessTokenEncrypted" TEXT NOT NULL,
    "refreshTokenEncrypted" TEXT NOT NULL,
    "tokenExpiresAt" TIMESTAMP(3) NOT NULL,
    "scopes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "accountMappings" JSONB NOT NULL DEFAULT '{}',
    "status" TEXT NOT NULL DEFAULT 'CONNECTED',
    "lastSyncAt" TIMESTAMP(3),
    "lastError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "accounting_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "accounting_sync_records" (
    "payload" JSONB,
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "externalId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "payloadHash" TEXT,
    "error" TEXT,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "syncedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "accounting_sync_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "benefit_plans" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "provider" TEXT,
    "type" "BenefitPlanType" NOT NULL DEFAULT 'HMO',
    "description" TEXT,
    "employerShare" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "employeeShare" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "dependentLimit" INTEGER NOT NULL DEFAULT 0,
    "eligibilityMonths" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "benefit_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_benefit_enrollments" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "benefitPlanId" TEXT NOT NULL,
    "status" "BenefitEnrollmentStatus" NOT NULL DEFAULT 'ACTIVE',
    "effectiveDate" DATE NOT NULL,
    "endDate" DATE,
    "memberNumber" TEXT,
    "dependents" JSONB NOT NULL DEFAULT '[]',
    "employeeShare" DECIMAL(12,2),
    "employerShare" DECIMAL(12,2),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employee_benefit_enrollments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "certificate_templates" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "backgroundPath" TEXT NOT NULL,
    "backgroundMime" TEXT NOT NULL,
    "width" DOUBLE PRECISION NOT NULL,
    "height" DOUBLE PRECISION NOT NULL,
    "fields" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "certificate_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_courses" (
    "certificateTemplateId" TEXT,
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "provider" TEXT,
    "description" TEXT,
    "category" TEXT,
    "durationHours" DECIMAL(8,2),
    "validityMonths" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "thumbnailUrl" TEXT,
    "passingScore" INTEGER NOT NULL DEFAULT 70,
    "sequential" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_courses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_enrollments" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ASSIGNED',
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dueDate" DATE,
    "completedAt" DATE,
    "score" DECIMAL(5,2),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_enrollments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_modules" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_modules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_lessons" (
    "id" TEXT NOT NULL,
    "moduleId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'TEXT',
    "content" TEXT,
    "resourceUrl" TEXT,
    "durationMinutes" INTEGER,
    "position" INTEGER NOT NULL,
    "isRequired" BOOLEAN NOT NULL DEFAULT true,
    "passingScore" INTEGER,
    "attemptLimit" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_lessons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quiz_questions" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'SINGLE_CHOICE',
    "options" JSONB NOT NULL DEFAULT '[]',
    "answer" JSONB NOT NULL,
    "points" INTEGER NOT NULL DEFAULT 1,
    "explanation" TEXT,
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "quiz_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lesson_progress" (
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NOT_STARTED',
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "lastPosition" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lesson_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quiz_attempts" (
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "score" DECIMAL(5,2) NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "attemptedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quiz_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_certifications" (
    "templateSnapshot" JSONB,
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "sourceCourseId" TEXT,
    "name" TEXT NOT NULL,
    "issuingBody" TEXT,
    "credentialId" TEXT,
    "issuedDate" DATE,
    "expiryDate" DATE,
    "certificateUrl" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employee_certifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leave_encashments" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "balanceId" TEXT NOT NULL,
    "payrollRunId" TEXT NOT NULL,
    "incomeTypeId" TEXT NOT NULL,
    "days" DECIMAL(6,2) NOT NULL,
    "dailyRate" DECIMAL(12,2) NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "isTaxable" BOOLEAN NOT NULL,
    "approvedBy" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'APPROVED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cancelledAt" TIMESTAMP(3),

    CONSTRAINT "leave_encashments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "office_kiosks" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT 'Office kiosk',
    "tokenHash" TEXT,
    "pairHash" TEXT,
    "pairExpiresAt" TIMESTAMP(3),
    "pairedAt" TIMESTAMP(3),
    "lastSeenAt" TIMESTAMP(3),
    "lastChallengeAt" TIMESTAMP(3),
    "busyUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "office_kiosks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "office_kiosk_attempts" (
    "id" TEXT NOT NULL,
    "kioskId" TEXT NOT NULL,
    "employeeId" TEXT,
    "action" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'CHALLENGE',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "result" JSONB,

    CONSTRAINT "office_kiosk_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hr_requests" (
    "payrollContext" JSONB,
    "id" TEXT NOT NULL,
    "requestKey" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "subject" VARCHAR(150) NOT NULL,
    "description" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "neededBy" DATE,
    "assigneeId" TEXT,
    "resolution" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hr_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hr_request_messages" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "authorName" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "internal" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hr_request_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hr_request_attachments" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "uploadedBy" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "storagePath" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "isDeliverable" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hr_request_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hr_operations" (
    "id" TEXT NOT NULL,
    "requestKey" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT,
    "kind" TEXT NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "status" TEXT NOT NULL,
    "dueDate" DATE,
    "ownerId" TEXT,
    "data" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "acknowledgedAt" TIMESTAMP(3),
    "reminderOn" DATE,

    CONSTRAINT "hr_operations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hr_operation_events" (
    "id" TEXT NOT NULL,
    "operationId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "detail" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hr_operation_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hr_operation_files" (
    "id" TEXT NOT NULL,
    "operationId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "storagePath" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hr_operation_files_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offline_attendance_events" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "payloadHash" TEXT NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "offline_attendance_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_passwordResetToken_key" ON "users"("passwordResetToken");

-- CreateIndex
CREATE UNIQUE INDEX "companies_portalSubdomain_key" ON "companies"("portalSubdomain");

-- CreateIndex
CREATE UNIQUE INDEX "payroll_cycle_configs_companyId_key" ON "payroll_cycle_configs"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "user_companies_userId_companyId_key" ON "user_companies"("userId", "companyId");

-- CreateIndex
CREATE INDEX "employees_companyId_idx" ON "employees"("companyId");

-- CreateIndex
CREATE INDEX "employees_companyId_isActive_idx" ON "employees"("companyId", "isActive");

-- CreateIndex
CREATE INDEX "employees_companyId_departmentId_idx" ON "employees"("companyId", "departmentId");

-- CreateIndex
CREATE INDEX "employees_companyId_employmentStatus_idx" ON "employees"("companyId", "employmentStatus");

-- CreateIndex
CREATE UNIQUE INDEX "employees_companyId_employeeNo_key" ON "employees"("companyId", "employeeNo");

-- CreateIndex
CREATE INDEX "employee_shift_assignments_employeeId_date_idx" ON "employee_shift_assignments"("employeeId", "date");

-- CreateIndex
CREATE INDEX "employee_shift_assignments_companyId_date_idx" ON "employee_shift_assignments"("companyId", "date");

-- CreateIndex
CREATE INDEX "holidays_companyId_date_idx" ON "holidays"("companyId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "holidays_companyId_date_key" ON "holidays"("companyId", "date");

-- CreateIndex
CREATE INDEX "dtr_records_employeeId_approvedBy_idx" ON "dtr_records"("employeeId", "approvedBy");

-- CreateIndex
CREATE INDEX "dtr_records_employeeId_date_idx" ON "dtr_records"("employeeId", "date");

-- CreateIndex
CREATE INDEX "dtr_records_employeeId_timeOut_idx" ON "dtr_records"("employeeId", "timeOut");

-- CreateIndex
CREATE INDEX "attendance_activities_dtrRecordId_loggedAt_idx" ON "attendance_activities"("dtrRecordId", "loggedAt");

-- CreateIndex
CREATE INDEX "attendance_screenshots_companyId_capturedAt_idx" ON "attendance_screenshots"("companyId", "capturedAt");

-- CreateIndex
CREATE INDEX "attendance_screenshots_employeeId_capturedAt_idx" ON "attendance_screenshots"("employeeId", "capturedAt");

-- CreateIndex
CREATE INDEX "attendance_screenshots_dtrRecordId_capturedAt_idx" ON "attendance_screenshots"("dtrRecordId", "capturedAt");

-- CreateIndex
CREATE UNIQUE INDEX "leave_types_companyId_code_key" ON "leave_types"("companyId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "leave_balances_employeeId_leaveTypeId_year_key" ON "leave_balances"("employeeId", "leaveTypeId", "year");

-- CreateIndex
CREATE INDEX "leave_requests_employeeId_status_idx" ON "leave_requests"("employeeId", "status");

-- CreateIndex
CREATE INDEX "leave_requests_employeeId_status_startDate_endDate_idx" ON "leave_requests"("employeeId", "status", "startDate", "endDate");

-- CreateIndex
CREATE INDEX "leave_requests_employeeId_createdAt_idx" ON "leave_requests"("employeeId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "contribution_configs_companyId_key" ON "contribution_configs"("companyId");

-- CreateIndex
CREATE INDEX "payroll_runs_companyId_status_idx" ON "payroll_runs"("companyId", "status");

-- CreateIndex
CREATE INDEX "payroll_runs_companyId_periodStart_idx" ON "payroll_runs"("companyId", "periodStart");

-- CreateIndex
CREATE INDEX "payslips_employeeId_idx" ON "payslips"("employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "payslips_payrollRunId_employeeId_key" ON "payslips"("payrollRunId", "employeeId");

-- CreateIndex
CREATE INDEX "income_types_companyId_isActive_idx" ON "income_types"("companyId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "income_types_companyId_name_key" ON "income_types"("companyId", "name");

-- CreateIndex
CREATE INDEX "employee_income_assignments_employeeId_isActive_idx" ON "employee_income_assignments"("employeeId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "employee_income_assignments_employeeId_incomeTypeId_key" ON "employee_income_assignments"("employeeId", "incomeTypeId");

-- CreateIndex
CREATE INDEX "employee_other_deductions_employeeId_isActive_idx" ON "employee_other_deductions"("employeeId", "isActive");

-- CreateIndex
CREATE INDEX "payroll_run_income_entries_payrollRunId_employeeId_idx" ON "payroll_run_income_entries"("payrollRunId", "employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "payroll_run_income_entries_payrollRunId_employeeId_incomeTy_key" ON "payroll_run_income_entries"("payrollRunId", "employeeId", "incomeTypeId");

-- CreateIndex
CREATE INDEX "payslip_incomes_payslipId_idx" ON "payslip_incomes"("payslipId");

-- CreateIndex
CREATE INDEX "payslip_incomes_incomeTypeId_idx" ON "payslip_incomes"("incomeTypeId");

-- CreateIndex
CREATE UNIQUE INDEX "cash_advance_requests_linkedLoanId_key" ON "cash_advance_requests"("linkedLoanId");

-- CreateIndex
CREATE INDEX "cash_advance_requests_companyId_status_createdAt_idx" ON "cash_advance_requests"("companyId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "cash_advance_requests_employeeId_status_idx" ON "cash_advance_requests"("employeeId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "de_minimis_configs_companyId_key" ON "de_minimis_configs"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "de_minimis_items_employeeId_period_key" ON "de_minimis_items"("employeeId", "period");

-- CreateIndex
CREATE UNIQUE INDEX "tax_exemptions_employeeId_effectiveYear_key" ON "tax_exemptions"("employeeId", "effectiveYear");

-- CreateIndex
CREATE UNIQUE INDEX "job_posts_publicApplyToken_key" ON "job_posts"("publicApplyToken");

-- CreateIndex
CREATE INDEX "job_posts_companyId_visibility_createdAt_idx" ON "job_posts"("companyId", "visibility", "createdAt");

-- CreateIndex
CREATE INDEX "job_posts_companyId_publishedAt_idx" ON "job_posts"("companyId", "publishedAt");

-- CreateIndex
CREATE UNIQUE INDEX "job_posts_companyId_slug_key" ON "job_posts"("companyId", "slug");

-- CreateIndex
CREATE INDEX "job_applications_companyId_stage_appliedAt_idx" ON "job_applications"("companyId", "stage", "appliedAt");

-- CreateIndex
CREATE INDEX "job_applications_companyId_pipelineStageId_appliedAt_idx" ON "job_applications"("companyId", "pipelineStageId", "appliedAt");

-- CreateIndex
CREATE INDEX "job_applications_jobPostId_stage_appliedAt_idx" ON "job_applications"("jobPostId", "stage", "appliedAt");

-- CreateIndex
CREATE INDEX "job_applications_email_appliedAt_idx" ON "job_applications"("email", "appliedAt");

-- CreateIndex
CREATE INDEX "recruitment_pipeline_stages_companyId_order_idx" ON "recruitment_pipeline_stages"("companyId", "order");

-- CreateIndex
CREATE UNIQUE INDEX "recruitment_pipeline_stages_companyId_name_key" ON "recruitment_pipeline_stages"("companyId", "name");

-- CreateIndex
CREATE INDEX "recruitment_email_templates_companyId_isActive_idx" ON "recruitment_email_templates"("companyId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "recruitment_email_templates_companyId_type_key" ON "recruitment_email_templates"("companyId", "type");

-- CreateIndex
CREATE INDEX "recruitment_document_templates_companyId_type_isActive_idx" ON "recruitment_document_templates"("companyId", "type", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "recruitment_documents_publicToken_key" ON "recruitment_documents"("publicToken");

-- CreateIndex
CREATE INDEX "recruitment_documents_companyId_applicationId_status_idx" ON "recruitment_documents"("companyId", "applicationId", "status");

-- CreateIndex
CREATE INDEX "recruitment_documents_publicToken_status_idx" ON "recruitment_documents"("publicToken", "status");

-- CreateIndex
CREATE INDEX "onboarding_templates_companyId_isActive_isDefault_idx" ON "onboarding_templates"("companyId", "isActive", "isDefault");

-- CreateIndex
CREATE INDEX "onboarding_template_steps_templateId_stepType_idx" ON "onboarding_template_steps"("templateId", "stepType");

-- CreateIndex
CREATE UNIQUE INDEX "onboarding_template_steps_templateId_sortOrder_key" ON "onboarding_template_steps"("templateId", "sortOrder");

-- CreateIndex
CREATE INDEX "onboarding_processes_companyId_status_createdAt_idx" ON "onboarding_processes"("companyId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "onboarding_processes_employeeId_status_createdAt_idx" ON "onboarding_processes"("employeeId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "onboarding_processes_applicationId_idx" ON "onboarding_processes"("applicationId");

-- CreateIndex
CREATE INDEX "onboarding_step_progress_processId_sortOrder_idx" ON "onboarding_step_progress"("processId", "sortOrder");

-- CreateIndex
CREATE INDEX "onboarding_step_progress_processId_status_idx" ON "onboarding_step_progress"("processId", "status");

-- CreateIndex
CREATE INDEX "performance_reviews_companyId_status_periodEnd_idx" ON "performance_reviews"("companyId", "status", "periodEnd");

-- CreateIndex
CREATE INDEX "performance_reviews_employeeId_periodEnd_idx" ON "performance_reviews"("employeeId", "periodEnd");

-- CreateIndex
CREATE INDEX "performance_reviews_reviewerId_periodEnd_idx" ON "performance_reviews"("reviewerId", "periodEnd");

-- CreateIndex
CREATE INDEX "performance_competencies_companyId_isActive_sortOrder_idx" ON "performance_competencies"("companyId", "isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "performance_competencies_companyId_key_key" ON "performance_competencies"("companyId", "key");

-- CreateIndex
CREATE INDEX "offboarding_processes_companyId_idx" ON "offboarding_processes"("companyId");

-- CreateIndex
CREATE INDEX "offboarding_processes_employeeId_idx" ON "offboarding_processes"("employeeId");

-- CreateIndex
CREATE INDEX "offboarding_items_processId_idx" ON "offboarding_items"("processId");

-- CreateIndex
CREATE INDEX "offboarding_template_items_companyId_idx" ON "offboarding_template_items"("companyId");

-- CreateIndex
CREATE INDEX "overtime_requests_companyId_idx" ON "overtime_requests"("companyId");

-- CreateIndex
CREATE INDEX "overtime_requests_employeeId_idx" ON "overtime_requests"("employeeId");

-- CreateIndex
CREATE INDEX "disciplinary_records_companyId_idx" ON "disciplinary_records"("companyId");

-- CreateIndex
CREATE INDEX "disciplinary_records_employeeId_idx" ON "disciplinary_records"("employeeId");

-- CreateIndex
CREATE INDEX "announcements_companyId_isActive_idx" ON "announcements"("companyId", "isActive");

-- CreateIndex
CREATE INDEX "notifications_userId_isRead_createdAt_idx" ON "notifications"("userId", "isRead", "createdAt");

-- CreateIndex
CREATE INDEX "notifications_companyId_createdAt_idx" ON "notifications"("companyId", "createdAt");

-- CreateIndex
CREATE INDEX "company_assets_companyId_status_idx" ON "company_assets"("companyId", "status");

-- CreateIndex
CREATE INDEX "company_assets_companyId_category_idx" ON "company_assets"("companyId", "category");

-- CreateIndex
CREATE INDEX "asset_assignments_assetId_status_idx" ON "asset_assignments"("assetId", "status");

-- CreateIndex
CREATE INDEX "asset_assignments_employeeId_status_idx" ON "asset_assignments"("employeeId", "status");

-- CreateIndex
CREATE INDEX "audit_logs_companyId_entity_idx" ON "audit_logs"("companyId", "entity");

-- CreateIndex
CREATE INDEX "audit_logs_entityId_idx" ON "audit_logs"("entityId");

-- CreateIndex
CREATE INDEX "audit_logs_companyId_entity_entityId_createdAt_idx" ON "audit_logs"("companyId", "entity", "entityId", "createdAt");

-- CreateIndex
CREATE INDEX "audit_logs_companyId_entity_userId_createdAt_idx" ON "audit_logs"("companyId", "entity", "userId", "createdAt");

-- CreateIndex
CREATE INDEX "location_pings_employeeId_recordedAt_idx" ON "location_pings"("employeeId", "recordedAt");

-- CreateIndex
CREATE INDEX "thirteenth_month_logs_companyId_year_idx" ON "thirteenth_month_logs"("companyId", "year");

-- CreateIndex
CREATE UNIQUE INDEX "thirteenth_month_logs_employeeId_year_key" ON "thirteenth_month_logs"("employeeId", "year");

-- CreateIndex
CREATE UNIQUE INDEX "company_role_permissions_companyId_role_key" ON "company_role_permissions"("companyId", "role");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_companyId_key" ON "subscriptions"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_invoiceNo_key" ON "invoices"("invoiceNo");

-- CreateIndex
CREATE INDEX "billing_credit_entries_companyId_createdAt_idx" ON "billing_credit_entries"("companyId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "payment_methods_code_key" ON "payment_methods"("code");

-- CreateIndex
CREATE UNIQUE INDEX "approver_configs_companyId_type_level_key" ON "approver_configs"("companyId", "type", "level");

-- CreateIndex
CREATE INDEX "approval_workflows_companyId_type_idx" ON "approval_workflows"("companyId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "approval_workflows_companyId_type_departmentId_key" ON "approval_workflows"("companyId", "type", "departmentId");

-- CreateIndex
CREATE INDEX "approval_workflow_steps_workflowId_idx" ON "approval_workflow_steps"("workflowId");

-- CreateIndex
CREATE UNIQUE INDEX "approval_workflow_steps_workflowId_order_key" ON "approval_workflow_steps"("workflowId", "order");

-- CreateIndex
CREATE INDEX "chat_groups_companyId_idx" ON "chat_groups"("companyId");

-- CreateIndex
CREATE INDEX "chat_group_members_userId_idx" ON "chat_group_members"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "chat_group_members_groupId_userId_key" ON "chat_group_members"("groupId", "userId");

-- CreateIndex
CREATE INDEX "budget_requisitions_companyId_status_idx" ON "budget_requisitions"("companyId", "status");

-- CreateIndex
CREATE INDEX "budget_requisitions_employeeId_createdAt_idx" ON "budget_requisitions"("employeeId", "createdAt");

-- CreateIndex
CREATE INDEX "budget_requisition_items_requisitionId_idx" ON "budget_requisition_items"("requisitionId");

-- CreateIndex
CREATE INDEX "budget_req_attachments_requisitionId_idx" ON "budget_req_attachments"("requisitionId");

-- CreateIndex
CREATE INDEX "time_entry_corrections_companyId_status_idx" ON "time_entry_corrections"("companyId", "status");

-- CreateIndex
CREATE INDEX "time_entry_corrections_employeeId_createdAt_idx" ON "time_entry_corrections"("employeeId", "createdAt");

-- CreateIndex
CREATE INDEX "signatures_companyId_documentType_documentRefId_idx" ON "signatures"("companyId", "documentType", "documentRefId");

-- CreateIndex
CREATE INDEX "signatures_employeeId_signedAt_idx" ON "signatures"("employeeId", "signedAt");

-- CreateIndex
CREATE UNIQUE INDEX "biometric_devices_serialNumber_key" ON "biometric_devices"("serialNumber");

-- CreateIndex
CREATE UNIQUE INDEX "biometric_devices_pairCode_key" ON "biometric_devices"("pairCode");

-- CreateIndex
CREATE INDEX "biometric_devices_companyId_status_idx" ON "biometric_devices"("companyId", "status");

-- CreateIndex
CREATE INDEX "biometric_devices_companyId_lastSeenAt_idx" ON "biometric_devices"("companyId", "lastSeenAt");

-- CreateIndex
CREATE INDEX "fingerprint_enrollments_companyId_idx" ON "fingerprint_enrollments"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "fingerprint_enrollments_employeeId_finger_key" ON "fingerprint_enrollments"("employeeId", "finger");

-- CreateIndex
CREATE INDEX "biometric_clock_events_companyId_capturedAt_idx" ON "biometric_clock_events"("companyId", "capturedAt");

-- CreateIndex
CREATE INDEX "biometric_clock_events_deviceId_capturedAt_idx" ON "biometric_clock_events"("deviceId", "capturedAt");

-- CreateIndex
CREATE INDEX "biometric_clock_events_employeeId_capturedAt_idx" ON "biometric_clock_events"("employeeId", "capturedAt");

-- CreateIndex
CREATE UNIQUE INDEX "wallet_funding_checkoutId_key" ON "wallet_funding"("checkoutId");

-- CreateIndex
CREATE UNIQUE INDEX "wallet_funding_paymentId_key" ON "wallet_funding"("paymentId");

-- CreateIndex
CREATE UNIQUE INDEX "wallet_funding_batchId_key" ON "wallet_funding"("batchId");

-- CreateIndex
CREATE UNIQUE INDEX "wallet_funding_transferId_key" ON "wallet_funding"("transferId");

-- CreateIndex
CREATE INDEX "wallet_funding_companyId_createdAt_idx" ON "wallet_funding"("companyId", "createdAt");

-- CreateIndex
CREATE INDEX "wallet_funding_status_checkedAt_idx" ON "wallet_funding"("status", "checkedAt");

-- CreateIndex
CREATE INDEX "disbursement_top_ups_companyId_createdAt_idx" ON "disbursement_top_ups"("companyId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "payroll_disbursements_payrollRunId_key" ON "payroll_disbursements"("payrollRunId");

-- CreateIndex
CREATE INDEX "payroll_disbursements_companyId_createdAt_idx" ON "payroll_disbursements"("companyId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "payroll_disbursement_items_payslipId_key" ON "payroll_disbursement_items"("payslipId");

-- CreateIndex
CREATE INDEX "payroll_disbursement_items_disbursementId_idx" ON "payroll_disbursement_items"("disbursementId");

-- CreateIndex
CREATE UNIQUE INDEX "company_paymongo_wallets_accountId_key" ON "company_paymongo_wallets"("accountId");

-- CreateIndex
CREATE UNIQUE INDEX "company_paymongo_wallets_walletId_key" ON "company_paymongo_wallets"("walletId");

-- CreateIndex
CREATE UNIQUE INDEX "company_paymongo_wallets_kybRequestId_key" ON "company_paymongo_wallets"("kybRequestId");

-- CreateIndex
CREATE UNIQUE INDEX "disbursement_transfer_attempts_idempotencyKey_key" ON "disbursement_transfer_attempts"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "disbursement_transfer_attempts_transferId_key" ON "disbursement_transfer_attempts"("transferId");

-- CreateIndex
CREATE INDEX "disbursement_transfer_attempts_itemId_createdAt_idx" ON "disbursement_transfer_attempts"("itemId", "createdAt");

-- CreateIndex
CREATE INDEX "task_statuses_companyId_order_idx" ON "task_statuses"("companyId", "order");

-- CreateIndex
CREATE UNIQUE INDEX "task_statuses_companyId_name_key" ON "task_statuses"("companyId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "task_labels_catalog_companyId_name_key" ON "task_labels_catalog"("companyId", "name");

-- CreateIndex
CREATE INDEX "tasks_companyId_dueDate_idx" ON "tasks"("companyId", "dueDate");

-- CreateIndex
CREATE INDEX "tasks_companyId_statusId_order_idx" ON "tasks"("companyId", "statusId", "order");

-- CreateIndex
CREATE INDEX "tasks_parentTaskId_idx" ON "tasks"("parentTaskId");

-- CreateIndex
CREATE UNIQUE INDEX "tasks_companyId_number_key" ON "tasks"("companyId", "number");

-- CreateIndex
CREATE INDEX "task_assignees_employeeId_idx" ON "task_assignees"("employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "task_assignees_taskId_employeeId_key" ON "task_assignees"("taskId", "employeeId");

-- CreateIndex
CREATE INDEX "task_labels_labelId_idx" ON "task_labels"("labelId");

-- CreateIndex
CREATE INDEX "task_checklist_items_taskId_order_idx" ON "task_checklist_items"("taskId", "order");

-- CreateIndex
CREATE INDEX "task_comments_taskId_createdAt_idx" ON "task_comments"("taskId", "createdAt");

-- CreateIndex
CREATE INDEX "task_attachments_taskId_createdAt_idx" ON "task_attachments"("taskId", "createdAt");

-- CreateIndex
CREATE INDEX "task_activity_taskId_createdAt_idx" ON "task_activity"("taskId", "createdAt");

-- CreateIndex
CREATE INDEX "task_time_logs_taskId_idx" ON "task_time_logs"("taskId");

-- CreateIndex
CREATE INDEX "task_time_logs_employeeId_date_idx" ON "task_time_logs"("employeeId", "date");

-- CreateIndex
CREATE INDEX "task_dependencies_dependsOnTaskId_idx" ON "task_dependencies"("dependsOnTaskId");

-- CreateIndex
CREATE UNIQUE INDEX "task_dependencies_taskId_dependsOnTaskId_key" ON "task_dependencies"("taskId", "dependsOnTaskId");

-- CreateIndex
CREATE UNIQUE INDEX "expense_claims_requestKey_key" ON "expense_claims"("requestKey");

-- CreateIndex
CREATE INDEX "expense_claims_companyId_status_createdAt_idx" ON "expense_claims"("companyId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "expense_claims_employeeId_status_idx" ON "expense_claims"("employeeId", "status");

-- CreateIndex
CREATE INDEX "accounting_connections_companyId_status_idx" ON "accounting_connections"("companyId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "accounting_connections_companyId_provider_key" ON "accounting_connections"("companyId", "provider");

-- CreateIndex
CREATE INDEX "accounting_sync_records_companyId_status_updatedAt_idx" ON "accounting_sync_records"("companyId", "status", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "accounting_sync_records_provider_sourceType_sourceId_key" ON "accounting_sync_records"("provider", "sourceType", "sourceId");

-- CreateIndex
CREATE INDEX "benefit_plans_companyId_isActive_idx" ON "benefit_plans"("companyId", "isActive");

-- CreateIndex
CREATE INDEX "employee_benefit_enrollments_benefitPlanId_status_idx" ON "employee_benefit_enrollments"("benefitPlanId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "employee_benefit_enrollments_employeeId_benefitPlanId_key" ON "employee_benefit_enrollments"("employeeId", "benefitPlanId");

-- CreateIndex
CREATE INDEX "certificate_templates_companyId_idx" ON "certificate_templates"("companyId");

-- CreateIndex
CREATE INDEX "learning_courses_companyId_isActive_idx" ON "learning_courses"("companyId", "isActive");

-- CreateIndex
CREATE INDEX "learning_enrollments_employeeId_status_idx" ON "learning_enrollments"("employeeId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "learning_enrollments_courseId_employeeId_key" ON "learning_enrollments"("courseId", "employeeId");

-- CreateIndex
CREATE INDEX "learning_modules_courseId_idx" ON "learning_modules"("courseId");

-- CreateIndex
CREATE UNIQUE INDEX "learning_modules_courseId_position_key" ON "learning_modules"("courseId", "position");

-- CreateIndex
CREATE INDEX "learning_lessons_moduleId_idx" ON "learning_lessons"("moduleId");

-- CreateIndex
CREATE UNIQUE INDEX "learning_lessons_moduleId_position_key" ON "learning_lessons"("moduleId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "quiz_questions_lessonId_position_key" ON "quiz_questions"("lessonId", "position");

-- CreateIndex
CREATE INDEX "lesson_progress_lessonId_status_idx" ON "lesson_progress"("lessonId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "lesson_progress_enrollmentId_lessonId_key" ON "lesson_progress"("enrollmentId", "lessonId");

-- CreateIndex
CREATE INDEX "quiz_attempts_enrollmentId_lessonId_attemptedAt_idx" ON "quiz_attempts"("enrollmentId", "lessonId", "attemptedAt");

-- CreateIndex
CREATE INDEX "employee_certifications_employeeId_expiryDate_idx" ON "employee_certifications"("employeeId", "expiryDate");

-- CreateIndex
CREATE UNIQUE INDEX "employee_certifications_employeeId_sourceCourseId_key" ON "employee_certifications"("employeeId", "sourceCourseId");

-- CreateIndex
CREATE INDEX "leave_encashments_companyId_payrollRunId_status_idx" ON "leave_encashments"("companyId", "payrollRunId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "office_kiosks_companyId_key" ON "office_kiosks"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "office_kiosks_tokenHash_key" ON "office_kiosks"("tokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "office_kiosks_pairHash_key" ON "office_kiosks"("pairHash");

-- CreateIndex
CREATE INDEX "office_kiosk_attempts_kioskId_employeeId_createdAt_idx" ON "office_kiosk_attempts"("kioskId", "employeeId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "hr_requests_requestKey_key" ON "hr_requests"("requestKey");

-- CreateIndex
CREATE INDEX "hr_requests_companyId_status_createdAt_idx" ON "hr_requests"("companyId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "hr_requests_employeeId_createdAt_idx" ON "hr_requests"("employeeId", "createdAt");

-- CreateIndex
CREATE INDEX "hr_request_messages_requestId_createdAt_idx" ON "hr_request_messages"("requestId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "hr_request_attachments_storagePath_key" ON "hr_request_attachments"("storagePath");

-- CreateIndex
CREATE INDEX "hr_request_attachments_requestId_createdAt_idx" ON "hr_request_attachments"("requestId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "hr_operations_requestKey_key" ON "hr_operations"("requestKey");

-- CreateIndex
CREATE INDEX "hr_operations_companyId_kind_status_dueDate_idx" ON "hr_operations"("companyId", "kind", "status", "dueDate");

-- CreateIndex
CREATE INDEX "hr_operations_employeeId_kind_idx" ON "hr_operations"("employeeId", "kind");

-- CreateIndex
CREATE INDEX "hr_operation_events_operationId_createdAt_idx" ON "hr_operation_events"("operationId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "hr_operation_files_storagePath_key" ON "hr_operation_files"("storagePath");

-- CreateIndex
CREATE INDEX "hr_operation_files_operationId_idx" ON "hr_operation_files"("operationId");

-- CreateIndex
CREATE INDEX "offline_attendance_events_companyId_employeeId_idx" ON "offline_attendance_events"("companyId", "employeeId");

-- AddForeignKey
ALTER TABLE "user_update_receipts" ADD CONSTRAINT "user_update_receipts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payroll_cycle_configs" ADD CONSTRAINT "payroll_cycle_configs_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_companies" ADD CONSTRAINT "user_companies_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_companies" ADD CONSTRAINT "user_companies_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "departments" ADD CONSTRAINT "departments_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "departments" ADD CONSTRAINT "departments_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "positions" ADD CONSTRAINT "positions_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "positions" ADD CONSTRAINT "positions_payGradeId_fkey" FOREIGN KEY ("payGradeId") REFERENCES "pay_grades"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pay_grades" ADD CONSTRAINT "pay_grades_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_positionId_fkey" FOREIGN KEY ("positionId") REFERENCES "positions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_workScheduleId_fkey" FOREIGN KEY ("workScheduleId") REFERENCES "work_schedules"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_directManagerId_fkey" FOREIGN KEY ("directManagerId") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_documents" ADD CONSTRAINT "employee_documents_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_schedules" ADD CONSTRAINT "work_schedules_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_shift_assignments" ADD CONSTRAINT "employee_shift_assignments_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_shift_assignments" ADD CONSTRAINT "employee_shift_assignments_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_shift_assignments" ADD CONSTRAINT "employee_shift_assignments_scheduleId_fkey" FOREIGN KEY ("scheduleId") REFERENCES "work_schedules"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "schedule_shifts" ADD CONSTRAINT "schedule_shifts_workScheduleId_fkey" FOREIGN KEY ("workScheduleId") REFERENCES "work_schedules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "holidays" ADD CONSTRAINT "holidays_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dtr_records" ADD CONSTRAINT "dtr_records_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_activities" ADD CONSTRAINT "attendance_activities_dtrRecordId_fkey" FOREIGN KEY ("dtrRecordId") REFERENCES "dtr_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_screenshots" ADD CONSTRAINT "attendance_screenshots_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_screenshots" ADD CONSTRAINT "attendance_screenshots_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_screenshots" ADD CONSTRAINT "attendance_screenshots_dtrRecordId_fkey" FOREIGN KEY ("dtrRecordId") REFERENCES "dtr_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_types" ADD CONSTRAINT "leave_types_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_balances" ADD CONSTRAINT "leave_balances_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_balances" ADD CONSTRAINT "leave_balances_leaveTypeId_fkey" FOREIGN KEY ("leaveTypeId") REFERENCES "leave_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_requests" ADD CONSTRAINT "leave_requests_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_requests" ADD CONSTRAINT "leave_requests_leaveTypeId_fkey" FOREIGN KEY ("leaveTypeId") REFERENCES "leave_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contribution_configs" ADD CONSTRAINT "contribution_configs_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payroll_runs" ADD CONSTRAINT "payroll_runs_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payslips" ADD CONSTRAINT "payslips_payrollRunId_fkey" FOREIGN KEY ("payrollRunId") REFERENCES "payroll_runs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payslips" ADD CONSTRAINT "payslips_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "overtime_records" ADD CONSTRAINT "overtime_records_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "income_types" ADD CONSTRAINT "income_types_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_income_assignments" ADD CONSTRAINT "employee_income_assignments_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_income_assignments" ADD CONSTRAINT "employee_income_assignments_incomeTypeId_fkey" FOREIGN KEY ("incomeTypeId") REFERENCES "income_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_other_deductions" ADD CONSTRAINT "employee_other_deductions_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payroll_run_income_entries" ADD CONSTRAINT "payroll_run_income_entries_payrollRunId_fkey" FOREIGN KEY ("payrollRunId") REFERENCES "payroll_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payroll_run_income_entries" ADD CONSTRAINT "payroll_run_income_entries_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payroll_run_income_entries" ADD CONSTRAINT "payroll_run_income_entries_incomeTypeId_fkey" FOREIGN KEY ("incomeTypeId") REFERENCES "income_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payslip_incomes" ADD CONSTRAINT "payslip_incomes_payslipId_fkey" FOREIGN KEY ("payslipId") REFERENCES "payslips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payslip_incomes" ADD CONSTRAINT "payslip_incomes_incomeTypeId_fkey" FOREIGN KEY ("incomeTypeId") REFERENCES "income_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_loans" ADD CONSTRAINT "employee_loans_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_loans" ADD CONSTRAINT "employee_loans_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_advance_requests" ADD CONSTRAINT "cash_advance_requests_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_advance_requests" ADD CONSTRAINT "cash_advance_requests_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_advance_requests" ADD CONSTRAINT "cash_advance_requests_linkedLoanId_fkey" FOREIGN KEY ("linkedLoanId") REFERENCES "employee_loans"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payslip_loan_deductions" ADD CONSTRAINT "payslip_loan_deductions_payslipId_fkey" FOREIGN KEY ("payslipId") REFERENCES "payslips"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payslip_loan_deductions" ADD CONSTRAINT "payslip_loan_deductions_loanId_fkey" FOREIGN KEY ("loanId") REFERENCES "employee_loans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "de_minimis_configs" ADD CONSTRAINT "de_minimis_configs_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "de_minimis_items" ADD CONSTRAINT "de_minimis_items_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tax_exemptions" ADD CONSTRAINT "tax_exemptions_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_posts" ADD CONSTRAINT "job_posts_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_applications" ADD CONSTRAINT "job_applications_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_applications" ADD CONSTRAINT "job_applications_jobPostId_fkey" FOREIGN KEY ("jobPostId") REFERENCES "job_posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_applications" ADD CONSTRAINT "job_applications_pipelineStageId_fkey" FOREIGN KEY ("pipelineStageId") REFERENCES "recruitment_pipeline_stages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_applications" ADD CONSTRAINT "job_applications_hiredEmployeeId_fkey" FOREIGN KEY ("hiredEmployeeId") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recruitment_pipeline_stages" ADD CONSTRAINT "recruitment_pipeline_stages_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recruitment_email_templates" ADD CONSTRAINT "recruitment_email_templates_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_templates" ADD CONSTRAINT "onboarding_templates_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_template_steps" ADD CONSTRAINT "onboarding_template_steps_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "onboarding_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_processes" ADD CONSTRAINT "onboarding_processes_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_processes" ADD CONSTRAINT "onboarding_processes_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_processes" ADD CONSTRAINT "onboarding_processes_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "onboarding_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_processes" ADD CONSTRAINT "onboarding_processes_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "job_applications"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_step_progress" ADD CONSTRAINT "onboarding_step_progress_processId_fkey" FOREIGN KEY ("processId") REFERENCES "onboarding_processes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "onboarding_step_progress" ADD CONSTRAINT "onboarding_step_progress_templateStepId_fkey" FOREIGN KEY ("templateStepId") REFERENCES "onboarding_template_steps"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "performance_reviews" ADD CONSTRAINT "performance_reviews_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "performance_reviews" ADD CONSTRAINT "performance_reviews_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "performance_reviews" ADD CONSTRAINT "performance_reviews_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "performance_competencies" ADD CONSTRAINT "performance_competencies_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offboarding_processes" ADD CONSTRAINT "offboarding_processes_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offboarding_processes" ADD CONSTRAINT "offboarding_processes_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offboarding_items" ADD CONSTRAINT "offboarding_items_processId_fkey" FOREIGN KEY ("processId") REFERENCES "offboarding_processes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offboarding_template_items" ADD CONSTRAINT "offboarding_template_items_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "overtime_requests" ADD CONSTRAINT "overtime_requests_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "overtime_requests" ADD CONSTRAINT "overtime_requests_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disciplinary_records" ADD CONSTRAINT "disciplinary_records_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disciplinary_records" ADD CONSTRAINT "disciplinary_records_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "announcements" ADD CONSTRAINT "announcements_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_assets" ADD CONSTRAINT "company_assets_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asset_assignments" ADD CONSTRAINT "asset_assignments_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "company_assets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asset_assignments" ADD CONSTRAINT "asset_assignments_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "location_pings" ADD CONSTRAINT "location_pings_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "location_pings" ADD CONSTRAINT "location_pings_dtrRecordId_fkey" FOREIGN KEY ("dtrRecordId") REFERENCES "dtr_records"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "thirteenth_month_logs" ADD CONSTRAINT "thirteenth_month_logs_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "thirteenth_month_logs" ADD CONSTRAINT "thirteenth_month_logs_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_role_permissions" ADD CONSTRAINT "company_role_permissions_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "subscriptions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approver_configs" ADD CONSTRAINT "approver_configs_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approver_configs" ADD CONSTRAINT "approver_configs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approval_workflows" ADD CONSTRAINT "approval_workflows_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approval_workflow_steps" ADD CONSTRAINT "approval_workflow_steps_workflowId_fkey" FOREIGN KEY ("workflowId") REFERENCES "approval_workflows"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chat_group_members" ADD CONSTRAINT "chat_group_members_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "chat_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "budget_requisitions" ADD CONSTRAINT "budget_requisitions_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "budget_requisitions" ADD CONSTRAINT "budget_requisitions_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "budget_requisition_items" ADD CONSTRAINT "budget_requisition_items_requisitionId_fkey" FOREIGN KEY ("requisitionId") REFERENCES "budget_requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "budget_req_attachments" ADD CONSTRAINT "budget_req_attachments_requisitionId_fkey" FOREIGN KEY ("requisitionId") REFERENCES "budget_requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "time_entry_corrections" ADD CONSTRAINT "time_entry_corrections_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "time_entry_corrections" ADD CONSTRAINT "time_entry_corrections_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "signatures" ADD CONSTRAINT "signatures_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "signatures" ADD CONSTRAINT "signatures_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "biometric_devices" ADD CONSTRAINT "biometric_devices_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fingerprint_enrollments" ADD CONSTRAINT "fingerprint_enrollments_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fingerprint_enrollments" ADD CONSTRAINT "fingerprint_enrollments_enrolledByDeviceId_fkey" FOREIGN KEY ("enrolledByDeviceId") REFERENCES "biometric_devices"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "biometric_clock_events" ADD CONSTRAINT "biometric_clock_events_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "biometric_devices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "biometric_clock_events" ADD CONSTRAINT "biometric_clock_events_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallet_funding" ADD CONSTRAINT "wallet_funding_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disbursement_top_ups" ADD CONSTRAINT "disbursement_top_ups_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payroll_disbursements" ADD CONSTRAINT "payroll_disbursements_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payroll_disbursements" ADD CONSTRAINT "payroll_disbursements_payrollRunId_fkey" FOREIGN KEY ("payrollRunId") REFERENCES "payroll_runs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payroll_disbursement_items" ADD CONSTRAINT "payroll_disbursement_items_disbursementId_fkey" FOREIGN KEY ("disbursementId") REFERENCES "payroll_disbursements"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_paymongo_wallets" ADD CONSTRAINT "company_paymongo_wallets_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disbursement_transfer_attempts" ADD CONSTRAINT "disbursement_transfer_attempts_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "payroll_disbursement_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_statuses" ADD CONSTRAINT "task_statuses_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_labels_catalog" ADD CONSTRAINT "task_labels_catalog_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_statusId_fkey" FOREIGN KEY ("statusId") REFERENCES "task_statuses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_parentTaskId_fkey" FOREIGN KEY ("parentTaskId") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_assignees" ADD CONSTRAINT "task_assignees_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_assignees" ADD CONSTRAINT "task_assignees_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_labels" ADD CONSTRAINT "task_labels_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_labels" ADD CONSTRAINT "task_labels_labelId_fkey" FOREIGN KEY ("labelId") REFERENCES "task_labels_catalog"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_checklist_items" ADD CONSTRAINT "task_checklist_items_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_comments" ADD CONSTRAINT "task_comments_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_attachments" ADD CONSTRAINT "task_attachments_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_activity" ADD CONSTRAINT "task_activity_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_time_logs" ADD CONSTRAINT "task_time_logs_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_time_logs" ADD CONSTRAINT "task_time_logs_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_dependencies" ADD CONSTRAINT "task_dependencies_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_dependencies" ADD CONSTRAINT "task_dependencies_dependsOnTaskId_fkey" FOREIGN KEY ("dependsOnTaskId") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "expense_claims" ADD CONSTRAINT "expense_claims_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "expense_claims" ADD CONSTRAINT "expense_claims_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "accounting_connections" ADD CONSTRAINT "accounting_connections_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "accounting_sync_records" ADD CONSTRAINT "accounting_sync_records_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "accounting_sync_records" ADD CONSTRAINT "accounting_sync_records_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "accounting_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "benefit_plans" ADD CONSTRAINT "benefit_plans_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_benefit_enrollments" ADD CONSTRAINT "employee_benefit_enrollments_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_benefit_enrollments" ADD CONSTRAINT "employee_benefit_enrollments_benefitPlanId_fkey" FOREIGN KEY ("benefitPlanId") REFERENCES "benefit_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certificate_templates" ADD CONSTRAINT "certificate_templates_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_courses" ADD CONSTRAINT "learning_courses_certificateTemplateId_fkey" FOREIGN KEY ("certificateTemplateId") REFERENCES "certificate_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_courses" ADD CONSTRAINT "learning_courses_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_enrollments" ADD CONSTRAINT "learning_enrollments_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "learning_courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_enrollments" ADD CONSTRAINT "learning_enrollments_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_modules" ADD CONSTRAINT "learning_modules_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "learning_courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_lessons" ADD CONSTRAINT "learning_lessons_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "learning_modules"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quiz_questions" ADD CONSTRAINT "quiz_questions_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "learning_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "learning_enrollments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "learning_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quiz_attempts" ADD CONSTRAINT "quiz_attempts_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "learning_enrollments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quiz_attempts" ADD CONSTRAINT "quiz_attempts_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "learning_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_certifications" ADD CONSTRAINT "employee_certifications_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_certifications" ADD CONSTRAINT "employee_certifications_sourceCourseId_fkey" FOREIGN KEY ("sourceCourseId") REFERENCES "learning_courses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_encashments" ADD CONSTRAINT "leave_encashments_balanceId_fkey" FOREIGN KEY ("balanceId") REFERENCES "leave_balances"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_encashments" ADD CONSTRAINT "leave_encashments_payrollRunId_fkey" FOREIGN KEY ("payrollRunId") REFERENCES "payroll_runs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_encashments" ADD CONSTRAINT "leave_encashments_incomeTypeId_fkey" FOREIGN KEY ("incomeTypeId") REFERENCES "income_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "office_kiosks" ADD CONSTRAINT "office_kiosks_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "office_kiosk_attempts" ADD CONSTRAINT "office_kiosk_attempts_kioskId_fkey" FOREIGN KEY ("kioskId") REFERENCES "office_kiosks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_requests" ADD CONSTRAINT "hr_requests_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_requests" ADD CONSTRAINT "hr_requests_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_request_messages" ADD CONSTRAINT "hr_request_messages_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "hr_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_request_attachments" ADD CONSTRAINT "hr_request_attachments_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "hr_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_operations" ADD CONSTRAINT "hr_operations_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_operations" ADD CONSTRAINT "hr_operations_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_operation_events" ADD CONSTRAINT "hr_operation_events_operationId_fkey" FOREIGN KEY ("operationId") REFERENCES "hr_operations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hr_operation_files" ADD CONSTRAINT "hr_operation_files_operationId_fkey" FOREIGN KEY ("operationId") REFERENCES "hr_operations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
