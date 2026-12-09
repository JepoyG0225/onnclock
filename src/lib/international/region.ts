import { z } from "zod";
export const COUNTRIES = {
  PH: {
    name: "Philippines",
    currency: "PHP",
    locale: "en-PH",
    timezone: "Asia/Manila",
  },
  NI: {
    name: "Nicaragua",
    currency: "NIO",
    locale: "es-NI",
    timezone: "America/Managua",
  },
  US: {
    name: "United States",
    currency: "USD",
    locale: "en-US",
    timezone: "America/New_York",
  },
} as const;
export type CountryCode = keyof typeof COUNTRIES;
export const regionalProfileSchema = z
  .object({
    country: z.enum(["PH", "NI", "US"]),
    subdivision: z.string().trim().max(80).default(""),
    currency: z.enum(["PHP", "NIO", "USD"]),
    locale: z.enum(["en-PH", "en-US", "es-NI"]),
    timezone: z
      .string()
      .max(100)
      .refine((value) => {
        try {
          new Intl.DateTimeFormat("en", { timeZone: value });
          return true;
        } catch {
          return false;
        }
      }, "Choose a valid IANA time zone."),
    workDays: z
      .array(z.number().int().min(0).max(6))
      .min(1)
      .max(7)
      .refine((v) => new Set(v).size === v.length, "Workdays must be unique."),
    payFrequency: z.enum(["WEEKLY", "BIWEEKLY", "SEMIMONTHLY", "MONTHLY"]),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.country === "US" && !value.subdivision)
      ctx.addIssue({
        code: "custom",
        path: ["subdivision"],
        message: "Enter the state where employees work.",
      });
    const currencies =
      value.country === "NI"
        ? ["NIO", "USD"]
        : value.country === "PH"
          ? ["PHP"]
          : ["USD"];
    if (!currencies.includes(value.currency))
      ctx.addIssue({
        code: "custom",
        path: ["currency"],
        message: "Choose a supported currency for this country.",
      });
  });
export type RegionalProfile = z.infer<typeof regionalProfileSchema>;
export function regionalDefaults(country: CountryCode): RegionalProfile {
  const { currency, locale, timezone } = COUNTRIES[country];
  return {
    country,
    currency,
    locale,
    timezone,
    subdivision: "",
    workDays: [1, 2, 3, 4, 5],
    payFrequency: "SEMIMONTHLY",
  };
}
export function formatRegionalMoney(
  amount: number,
  profile: Pick<RegionalProfile, "currency" | "locale">,
) {
  return new Intl.NumberFormat(profile.locale, {
    style: "currency",
    currency: profile.currency,
    currencyDisplay: "code",
  }).format(amount);
}
export function formatRegionalDate(
  value: Date,
  profile: Pick<RegionalProfile, "locale" | "timezone">,
) {
  return new Intl.DateTimeFormat(profile.locale, {
    timeZone: profile.timezone,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}
export const PILOT_READINESS = [
  { title: "Regional profile and format preview", ready: true },
  { title: "Spanish interface translation", ready: false },
  { title: "Attendance, leave and report time-zone audit", ready: false },
  { title: "Local employment and statutory payroll validation", ready: false },
  { title: "Country-specific reporting and payroll exports", ready: false },
] as const;
