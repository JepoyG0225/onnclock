/** Copied Philippine financial flows are unavailable until country adapters are validated. */
const UNAVAILABLE = [
 '/sw.js', '/manifest.webmanifest', '/portal-offline.html', '/portal-offline.js', '/api/offline',
 '/api/settings/storage/addon', '/api/admin/payments',
 '/api/admin/seed-super-admin', '/api/admin/seed-subscriptions',
 '/download', '/desktop', '/api/desktop-app', '/api/admin/payroll', '/api/admin/disbursement-topups',
 '/payroll', '/payroll-reconciliation', '/thirteenth-month', '/13th-month', '/final-pay',
 '/leaves/encashment', '/leaves/encashments', '/leave-encashment', '/settings/payroll', '/settings/payroll-rules', '/settings/billing',
 '/api/payroll', '/api/thirteenth-month', '/api/13th-month', '/api/final-pay',
 '/api/leave-encashment', '/api/leave-encashments', '/api/leaves/encashment', '/api/billing', '/api/paymongo',
 '/reports/sss', '/reports/philhealth', '/reports/pagibig', '/reports/bir',
 '/reports/payroll', '/reports/thirteenth', '/api/reports/sss-r3', '/api/reports/philhealth-rf1',
 '/api/reports/pagibig-mcrf', '/api/reports/bir', '/api/cron',
 '/portal/payslips', '/portal/loans', '/portal/cash-advance',
 '/tax-annualization', '/payroll-planning', '/api/tax-annualization',
 '/loans', '/cash-advance', '/api/loans', '/api/cash-advance',
 '/api/holidays/sync-google', '/api/admin/run-migrations', '/api/admin/db-apply',
] as const;
export function isGlobalRouteAvailable(path: string): boolean {
 if (path.startsWith('/settings?') && new URLSearchParams(path.split('?')[1]).get('tab') === 'government') return false;
 const pathname = path.split('?')[0].replace(/\/+$/, '') || '/';
 // Only the replacement Global workspace is enabled; legacy PH subroutes stay blocked.
 if (pathname === '/payroll') return true;
 return !UNAVAILABLE.some(prefix => pathname === prefix || pathname.startsWith(prefix + '/'));
}
