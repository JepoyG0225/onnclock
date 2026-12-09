import { z } from "zod";
export const US_STATES = "AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC".split(" ");
export const COUNTRIES = {
 US: { name: "United States", currency: "USD", locale: "en-US", timezone: "America/New_York" },
 NI: { name: "Nicaragua", currency: "NIO", locale: "es-NI", timezone: "America/Managua" },
 NL: { name: "Netherlands", currency: "EUR", locale: "nl-NL", timezone: "Europe/Amsterdam" },
} as const;
export type CountryCode = keyof typeof COUNTRIES;
export const regionalProfileSchema = z
  .object({
    country: z.enum(["US", "NL", "NI"]),
    subdivision: z.string().trim().max(80).default(""),
    currency: z.enum(["USD", "EUR", "NIO"]),
    locale: z.enum(["en-US", "nl-NL", "en-NL", "es-NI"]),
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
    if (value.country === "US" && !US_STATES.includes(value.subdivision))
      ctx.addIssue({ code: "custom", path: ["subdivision"], message: "Choose a valid US state or District of Columbia." });
    if (value.currency !== COUNTRIES[value.country].currency)
      ctx.addIssue({ code: "custom", path: ["currency"], message: "Currency must match the employment country." });
    const locales = value.country === "US" ? ["en-US"] : value.country === "NI" ? ["es-NI"] : ["nl-NL", "en-NL"];
    if (!locales.includes(value.locale))
      ctx.addIssue({ code: "custom", path: ["locale"], message: "Choose a supported locale for this country." });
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
    payFrequency: country === "NL" ? "MONTHLY" : country === "NI" ? "SEMIMONTHLY" : "BIWEEKLY",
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
  { title: "Dated employee work and residence records", ready: true },
  { title: "Dutch interface translation", ready: false },
  { title: "Attendance, leave and report time-zone audit", ready: false },
  { title: "Local employment and statutory payroll validation", ready: false },
  { title: "Country-specific reporting and payroll exports", ready: false },
] as const;
