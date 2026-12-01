# System audit ? December 1, 2026

## Scope and limits

Reviewed the current main application, ran all root-level automated test suites, and inspected production data read-only. No historical payrolls, approved requests, attendance punches, payments, or company permission grants were changed in this audit. Passing tests establish coverage of tested behavior, not a guarantee that every production workflow or third-party integration is error-free.

## Confirmed code defects fixed

1. **Schedule reads could delete data.** GET /api/schedules detached employees and deleted legacy templates whose names ended in ?Custom Day Offs?. Removed that mutation; listing schedules is now read-only.
2. **Time corrections ignored half-day leave.** The shared correction handler could overwrite a leave-only DTR with worked punches and compare afternoon work against a full-day shift. It now applies the worked half-day schedule and atomically preserves a separate leave row.
3. **Overnight corrections saved the wrong date.** Next-morning clock-out and break times could be stored before the clock-in date/time. The handler now advances overnight punches to the next day.
4. **One correction could forgive a whole payroll?s lateness.** Late-deduction cleanup previously zeroed the entire payslip deduction, including other late dates, and wrote a manual override that persisted through recomputation. It now preserves other late records and explicit payroll adjustments, and no longer creates that automatic manual override. Recompute an editable run after correcting attendance when other late dates remain.

## Regression coverage

The initial full run had 666 tests: 633 passed and 33 failed. Investigation found obsolete expectations for optional activity photos, removed Disbursement workflows, outdated announcements, and incomplete test mocks for current permissions/payslip/numbering APIs. Updated those fixtures without weakening production permissions or reinstating removed workflows. Seventeen legacy Disbursement scenarios remain explicitly skipped, with replacement checks that retired endpoints return 410. New regressions cover schedule reads, half-day corrections, overnight correction dates, and protection of other late deductions/manual adjustments.

## Final validation

- Full root-level suite: **670 tests, 653 passed, 0 failed, 17 explicitly skipped retired scenarios**.
- TypeScript check and production build passed.
- Authenticated Demo Inc browser smoke checks returned HTTP 200, no uncaught page errors, and no fatal-error screens for Dashboard, Employees, Schedules, Timesheets, Payroll Runs, Reports Center, and Attendance Settings.
- Browser smoke checks are page-load checks, not approval/payment submissions.

## Production records requiring individual review

These are candidates from read-only queries, not blanket authorization to rewrite history:

- **9 leave-tagged DTR rows have clock-in or clock-out times.** Verify the approved leave window and actual work before separating records. None of the leave-tagged rows currently has positive late minutes.
- **1,716 DTR rows have clock-out earlier than clock-in.** Sources: 1,632 MANUAL, 58 DESKTOP, 23 GPS, 3 MANUAL_CORRECTION. Some calculations normalize overnight shifts, so this count is a timestamp-consistency finding, not proof of 1,716 incorrect payroll calculations. Validate intended end date and downstream calculations before repair.
- **2 negative-net payslips:** MKG?s locked May 16?31 run has -PHP 0.02; KNK Billiards Cafe?s computed October 16?31 run has -PHP 118.00. The locked payroll needs an auditable correction rather than silent editing. Review the computed payroll?s statutory/manual deductions and carryovers before recomputing.

## Not validated end to end

Real bank/payment transfers, delivery to external email/SMS services, Android/iOS hardware and biometric cameras, offline device reconnection under real network loss, and every tenant-specific schedule/approval configuration require separate live acceptance tests. Automated coverage exercises these areas only where mocks or policy tests exist.
