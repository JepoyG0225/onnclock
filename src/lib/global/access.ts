/** Copied Philippine financial flows are unavailable until country adapters are validated. */
const UNAVAILABLE = [
 '/payroll', '/payroll-reconciliation', '/thirteenth-month', '/13th-month', '/final-pay',
 '/leaves/encashment', '/leaves/encashments', '/leave-encashment', '/settings/payroll', '/settings/billing',
 '/api/payroll', '/api/thirteenth-month', '/api/13th-month', '/api/final-pay',
 '/api/leave-encashment', '/api/leave-encashments', '/api/leaves/encashment', '/api/billing', '/api/paymongo',
 '/api/holidays/sync-google', '/api/admin/run-migrations', '/api/admin/db-apply',
] as const;
export function isGlobalRouteAvailable(path: string): boolean {
 if (path.startsWith('/settings?') && new URLSearchParams(path.split('?')[1]).get('tab') === 'government') return false;
 const pathname = path.split('?')[0].replace(/\/+$/, '') || '/';
 return !UNAVAILABLE.some(prefix => pathname === prefix || pathname.startsWith(prefix + '/'));
}
