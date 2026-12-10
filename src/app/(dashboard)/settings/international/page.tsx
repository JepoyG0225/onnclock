"use client";
import { globalFetch as fetch } from '@/lib/global/paths'

import { useEffect, useState } from "react";
import { Globe2, CheckCircle2, Clock3, Save } from "lucide-react";
import { toast } from "sonner";
import { SettingsTabs } from "@/components/settings/SettingsTabs";
import { Button } from "@/components/ui/button";
import { AppSpinner } from "@/components/ui/AppSpinner";
import { usePermissions } from "@/components/auth/PermissionsProvider";
import { PermissionGate } from "@/components/auth/PermissionGate";
import {
  COUNTRIES,
  US_STATES,
  regionalDefaults,
  formatRegionalMoney,
  formatRegionalDate,
  PILOT_READINESS,
  type RegionalProfile,
  type CountryCode,
} from "@/lib/international/region";
export default function InternationalSettings() {
  const canEdit = usePermissions().includes("settings:write");
  const [profile, setProfile] = useState<RegionalProfile>(
      regionalDefaults("US"),
    ),
    [loading, setLoading] = useState(true),
    [saving, setSaving] = useState(false),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false);
  useEffect(() => {
    fetch("/api/settings/international")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw Error(d.error);
        if (d.profile) {
          setProfile(d.profile);
          setSaved(true);
        }
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  const field = (key: keyof RegionalProfile, value: unknown) => {
    setProfile((p) => ({ ...p, [key]: value }));
    setSaved(false);
  };
  async function save() {
    setSaving(true);
    try {
      const r = await fetch("/api/settings/international", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const d = await r.json();
      if (!r.ok) throw Error(d.error);
      setProfile(d.profile);
      setSaved(true);
      toast.success("Country profile saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to save");
    } finally {
      setSaving(false);
    }
  }
  const input =
    "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#162d54]";
  let datePreview = "Choose a valid time zone";
  try {
    datePreview = formatRegionalDate(new Date("2026-12-09T15:00:00Z"), profile);
  } catch {}
  return (
    <div className="space-y-6">
      <SettingsTabs />
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <Globe2 className="h-7 w-7 text-[#ff5900]" />
          <div>
            <p className="text-xs uppercase tracking-wider text-orange-700">
              OnClock Global / Country setup
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-[#162d54]">
              Company country & region
            </h1>
          </div>
        </div>
        <p className="mt-4 max-w-3xl text-sm text-slate-600">
          Confirm the legal employment country and regional preferences. This
          profile is saved separately from active attendance and payroll
          settings. It does not activate international payroll or translate the
          application.
        </p>
      </div>
      {loading ? (
        <AppSpinner />
      ) : error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 p-4 text-red-700"
        >
          {error}
        </p>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <fieldset
            disabled={!canEdit || saving}
            className="min-w-0 rounded-2xl border bg-white p-5 sm:p-6"
          >
            <h2 className="text-lg font-semibold">Regional profile</h2>
            <p className="mt-1 text-xs text-slate-500">
              Choose where employees work. Review the proposed workweek with
              your local HR team.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-sm">
                Employment country
                <select
                  className={input}
                  value={profile.country}
                  onChange={(e) => {
                    setProfile(regionalDefaults(e.target.value as CountryCode));
                    setSaved(false);
                  }}
                >
                  {Object.entries(COUNTRIES).map(([code, c]) => (
                    <option value={code} key={code}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm">
                {profile.country === "US"
                  ? "State (required)"
                  : "Province (optional)"}
                {profile.country === "US" ? (
                  <select className={input} value={profile.subdivision} onChange={(e) => field("subdivision", e.target.value)}>
                    <option value="">Choose a state</option>
                    {US_STATES.map((state) => <option key={state} value={state}>{state}</option>)}
                  </select>
                ) : <input className={input} value={profile.subdivision} onChange={(e) => field("subdivision", e.target.value)} />}
              </label>
              <label className="text-sm">
                Payroll currency
                <select
                  className={input}
                  value={profile.currency}
                  onChange={(e) => field("currency", e.target.value)}
                >
                  {[COUNTRIES[profile.country].currency].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="text-sm">
                Number and date locale
                <select
                  className={input}
                  value={profile.locale}
                  onChange={(e) => field("locale", e.target.value)}
                >
                  {(profile.country === "US" ? ["en-US"] : profile.country === "NI" ? ["es-NI"] : ["nl-NL", "en-NL"]).map((locale) => <option key={locale} value={locale}>{locale}</option>)}
                </select>
              </label>
              <label className="text-sm">
                Time zone
                <input
                  className={input}
                  list="pilot-timezones"
                  value={profile.timezone}
                  onChange={(e) => field("timezone", e.target.value)}
                />
                <datalist id="pilot-timezones">
                  {[
                    "Europe/Amsterdam",
                    "America/New_York",
                    "America/Chicago",
                    "America/Denver",
                    "America/Los_Angeles",
                    "America/Phoenix",
                    "Pacific/Honolulu",
                    "America/Anchorage",
                  ].map((z) => (
                    <option key={z} value={z} />
                  ))}
                </datalist>
              </label>
              <label className="text-sm">
                Pay frequency
                <select
                  className={input}
                  value={profile.payFrequency}
                  onChange={(e) => field("payFrequency", e.target.value)}
                >
                  {[
                    ["WEEKLY", "Weekly"],
                    ["BIWEEKLY", "Every two weeks"],
                    ["SEMIMONTHLY", "Twice a month"],
                    ["MONTHLY", "Monthly"],
                  ].map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <fieldset className="mt-5">
              <legend className="text-sm">Proposed working days</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                  (day, i) => (
                    <label
                      key={day}
                      className="flex items-center gap-2 rounded-lg border p-2 text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={profile.workDays.includes(i)}
                        onChange={(e) =>
                          field(
                            "workDays",
                            e.target.checked
                              ? [...profile.workDays, i].sort()
                              : profile.workDays.filter((d) => d !== i),
                          )
                        }
                      />
                      {day}
                    </label>
                  ),
                )}
              </div>
            </fieldset>
            <div className="mt-6 flex items-center justify-end gap-3 border-t pt-4">
              <span className="text-xs text-slate-500">
                {saved ? "Country profile saved" : "Not saved"}
              </span>
              <PermissionGate permission="settings:write">
                <Button disabled={saving} onClick={save}>
                  <Save className="mr-2 h-4 w-4" />
                  {saving ? "Saving..." : "Save country profile"}
                </Button>
              </PermissionGate>
            </div>
          </fieldset>
          <aside className="space-y-5">
            <section className="rounded-2xl border bg-white p-5">
              <h2 className="font-semibold">Regional format preview</h2>
              <p className="mt-4 text-2xl font-semibold text-[#162d54]">
                {formatRegionalMoney(12500.5, profile)}
              </p>
              <p className="mt-2 text-sm text-slate-600">{datePreview}</p>
              <p className="mt-3 text-xs text-slate-500">
                Illustrative amount and date. Currency selection does not
                convert stored amounts.
              </p>
            </section>
            <section className="rounded-2xl border bg-white p-5">
              <h2 className="font-semibold">Country readiness</h2>
              <div className="mt-4 space-y-4">
                {PILOT_READINESS.map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 text-sm"
                  >
                    {item.ready ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-green-700" />
                    ) : (
                      <Clock3 className="h-5 w-5 shrink-0 text-orange-600" />
                    )}
                    <div>
                      {item.title}
                      <p className="text-xs text-slate-500">
                        {item.ready
                          ? "Available"
                          : "Pending validation / implementation"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-5 border-t pt-4 text-xs text-slate-500">
                Statutory payroll remains unavailable until country-specific rules are validated. Employee work and residence jurisdictions must also be configured before payroll.
              </p>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
