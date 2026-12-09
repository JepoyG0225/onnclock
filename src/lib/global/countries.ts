/** Country packs describe capability, not a validated statutory calculation engine. */
export const GLOBAL_COUNTRIES = {
  US: {
    name: "United States", currency: "USD", locales: ["en-US"],
    defaultTimezone: "America/New_York", requiresWorkState: true,
    employeeIdentifiers: ["SSN"], employerIdentifiers: ["EIN"],
    payrollStatus: "validation-required",
    employeeDeductions: ["Federal income tax", "Social Security", "Medicare", "Additional Medicare", "Applicable state and local withholding", "Applicable state employee insurance contributions"],
    employerCosts: ["Employer FICA", "FUTA", "State unemployment", "Applicable paid leave and workers compensation"],
  },
  NI: {
    name: "Nicaragua", currency: "NIO", locales: ["es-NI"],
    defaultTimezone: "America/Managua", requiresWorkState: false,
    employeeIdentifiers: ["National ID", "INSS number"], employerIdentifiers: ["RUC", "INSS employer registration"],
    payrollStatus: "validation-required",
    employeeDeductions: ["Income tax withholding", "Applicable INSS employee contribution"],
    employerCosts: ["Applicable INSS employer contribution", "Applicable training levy"],
  },
  NL: {
    name: "Netherlands", currency: "EUR", locales: ["nl-NL", "en-NL"],
    defaultTimezone: "Europe/Amsterdam", requiresWorkState: false,
    employeeIdentifiers: ["BSN"], employerIdentifiers: ["Payroll tax number", "KVK number"],
    payrollStatus: "validation-required",
    employeeDeductions: ["Wage tax and national insurance", "Applicable employee pension contribution", "Zvw employee contribution only where legally applicable"],
    employerCosts: ["Employee insurance contributions", "Employer Zvw where applicable", "Applicable employer pension contribution"],
  },
} as const;
export type GlobalCountry = keyof typeof GLOBAL_COUNTRIES;
export const PH_ONLY_FEATURES = ["sss", "philhealth", "pagibig", "bir", "sil", "philippine-13th-month", "philippine-holidays"] as const;
export function countryPack(country: string) {
  if (!Object.prototype.hasOwnProperty.call(GLOBAL_COUNTRIES, country)) throw new Error("Unsupported employment country");
  return GLOBAL_COUNTRIES[country as GlobalCountry];
}
export function assertPayrollReady(country: string): never {
  countryPack(country);
  throw new Error("Statutory payroll validation is required for this country. Philippine payroll rules must not be used.");
}
export type EmploymentJurisdiction = {
  country: GlobalCountry; workState?: string; residenceCountry: string;
  residenceState?: string; workLocality?: string; residenceLocality?: string;
  effectiveFrom: string; timezone: string;
};
