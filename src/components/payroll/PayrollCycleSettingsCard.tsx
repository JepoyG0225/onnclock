"use client";
import { AppSpinner } from '@/components/ui/AppSpinner'


import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

type Schedule = 'SPLIT' | 'FIRST_CUTOFF' | 'SECOND_CUTOFF';
type PayrollSettings = {
  sssSchedule: Schedule;
  philhealthSchedule: Schedule;
  pagibigSchedule: Schedule;
  payFrequency: "SEMI_MONTHLY" | "MONTHLY" | "WEEKLY" | "DAILY";
  mandatoryDeductionFrequency: "SEMI_MONTHLY" | "MONTHLY";
  firstCutoffStartDay: number;
  firstCutoffEndDay: number;
  secondCutoffStartDay: number;
  secondCutoffEndDay: number;
  defaultPayDelayDays: number;
  enableOvertime: boolean;
  disableLateDeductions: boolean;
  disableUndertimeDeductions: boolean;
  workingDaysPerMonth: number;
  enableNightDifferential: boolean;
  nightDifferentialStart: string; // "HH:MM" 24-hour, default 22:00
  nightDifferentialEnd: string; // "HH:MM" 24-hour, default 06:00
  nightDifferentialIncludesBreak: boolean; // when true, break time inside ND window counts toward ND
  timezone: string;
  payrollCurrency: string;
};

const DEFAULT_SETTINGS: PayrollSettings = {
  sssSchedule: 'SPLIT',
  philhealthSchedule: 'SPLIT',
  pagibigSchedule: 'SPLIT',
  payFrequency: "SEMI_MONTHLY",
  mandatoryDeductionFrequency: "SEMI_MONTHLY",
  firstCutoffStartDay: 1,
  firstCutoffEndDay: 15,
  secondCutoffStartDay: 16,
  secondCutoffEndDay: 31,
  defaultPayDelayDays: 5,
  enableOvertime: true,
  disableLateDeductions: false,
  disableUndertimeDeductions: false,
  workingDaysPerMonth: 22,
  enableNightDifferential: true,
  nightDifferentialStart: "22:00",
  nightDifferentialEnd: "06:00",
  nightDifferentialIncludesBreak: false,
  timezone: "Asia/Manila",
  payrollCurrency: "PHP",
};

type SettingsSection = "cycle" | "attendance" | "mandatory";

const SECTION_TITLES: Record<SettingsSection, string> = {
  cycle: "Payroll Cycle & Cutoff Setup",
  attendance: "Attendance & Premium Rules",
  mandatory: "Mandatory Deductions",
};

export default function PayrollCycleSettingsCard({
  section = "cycle",
}: {
  section?: SettingsSection;
}) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<PayrollSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/payroll/settings");
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !active) return;
        if (data?.settings) {
          setSettings({
            ...DEFAULT_SETTINGS,
            ...data.settings,
            ...(data.locale ?? {}),
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  async function save() {
    setSaving(true);
    try {
      const payload = {
        ...settings,
        firstCutoffStartDay: Number(settings.firstCutoffStartDay),
        firstCutoffEndDay: Number(settings.firstCutoffEndDay),
        secondCutoffStartDay: Number(settings.secondCutoffStartDay),
        secondCutoffEndDay: Number(settings.secondCutoffEndDay),
        defaultPayDelayDays: Number(settings.defaultPayDelayDays),
        timezone: settings.timezone,
        payrollCurrency: settings.payrollCurrency.toUpperCase(),
      };
      const res = await fetch("/api/payroll/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Failed to save payroll settings");
        return;
      }
      const recompute = data.recompute as
        | {
            processed: number;
            updated: number;
            windowStart: string;
            windowEnd: string;
          }
        | undefined;
      if (recompute && recompute.updated > 0) {
        toast.success(
          `Payroll settings saved · ${recompute.updated} timesheet${recompute.updated !== 1 ? "s" : ""} recomputed under the new Night Differential settings`,
        );
      } else {
        toast.success("Payroll settings saved");
      }
      if (data.warning) toast.warning(String(data.warning));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle data-tour="ps-cycle" className="text-base">
          {SECTION_TITLES[section]}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <AppSpinner size="md" message="Loading payroll settings..." className="py-8" />
        ) : (
          <>
            {section === "cycle" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Default Pay Frequency</Label>
                  <Select
                    value={settings.payFrequency}
                    onValueChange={(v) =>
                      setSettings((prev) => ({
                        ...prev,
                        payFrequency: v as PayrollSettings["payFrequency"],
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SEMI_MONTHLY">Semi-Monthly</SelectItem>
                      <SelectItem value="MONTHLY">Monthly</SelectItem>
                      <SelectItem value="WEEKLY">Weekly</SelectItem>
                      <SelectItem value="DAILY">Daily</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Default Pay Date Delay (days after period end)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={60}
                    value={settings.defaultPayDelayDays}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        defaultPayDelayDays: Number(e.target.value || 0),
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Company Timezone</Label>
                  <Select
                    value={settings.timezone}
                    onValueChange={(v) =>
                      setSettings((prev) => ({ ...prev, timezone: v }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Asia/Manila">
                        Asia/Manila (PHT)
                      </SelectItem>
                      <SelectItem value="UTC">UTC</SelectItem>
                      <SelectItem value="Asia/Singapore">
                        Asia/Singapore
                      </SelectItem>
                      <SelectItem value="Asia/Tokyo">Asia/Tokyo</SelectItem>
                      <SelectItem value="America/Los_Angeles">
                        America/Los_Angeles
                      </SelectItem>
                      <SelectItem value="America/New_York">
                        America/New_York
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Payroll Currency</Label>
                  <Select
                    value={settings.payrollCurrency}
                    onValueChange={(v) =>
                      setSettings((prev) => ({ ...prev, payrollCurrency: v }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PHP">PHP - Philippine Peso</SelectItem>
                      <SelectItem value="USD">USD - US Dollar</SelectItem>
                      <SelectItem value="SGD">
                        SGD - Singapore Dollar
                      </SelectItem>
                      <SelectItem value="JPY">JPY - Japanese Yen</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
            {section === "mandatory" && (
              <div className="space-y-5">
                <div className="rounded-xl border bg-white p-4 space-y-4">
                  <div>
                    <Label>Deduction schedules</Label>
                    <p className="mt-1 text-xs text-gray-500">Choose when each contribution is collected for semi-monthly employees. Monthly, weekly and daily payrolls keep their existing calculation.</p>
                  </div>
                  {([['sssSchedule', 'SSS'], ['philhealthSchedule', 'PhilHealth'], ['pagibigSchedule', 'Pag-IBIG']] as const).map(([key, label]) => (
                    <div key={key} className="grid gap-2 sm:grid-cols-[1fr_280px] sm:items-center">
                      <Label htmlFor={key}>{label}</Label>
                      <Select value={settings[key]} onValueChange={v => setSettings(prev => ({ ...prev, [key]: v as Schedule }))}>
                        <SelectTrigger id={key}><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="SPLIT">Split</SelectItem>
                          <SelectItem value="FIRST_CUTOFF">Full on 1st cutoff</SelectItem>
                          <SelectItem value="SECOND_CUTOFF">Full on 2nd cutoff</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
                  <p className="text-xs text-gray-500">First-cutoff amounts are provisional. The second cutoff reconciles actual monthly earnings against contributions already collected. SSS and Pag-IBIG loans follow their respective schedules for semi-monthly payroll. Cutoffs follow the earnings period, not payday. Recompute editable payrolls after changing these settings, earliest cutoff first.</p>
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  {[
                    [
                      "SSS",
                      "Uses actual monthly compensation, including overtime and earnings, less attendance deductions. If the first cutoff is missing for a monthly-rated employee, configured monthly salary is used as a provisional minimum basis. Recompute when the complete month is recorded. Earlier contributions are credited; EC is employer-only.",
                    ],
                    [
                      "PhilHealth",
                      "Uses monthly basic salary before late, undertime and absence deductions, subject to statutory limits. Earlier contributions are credited.",
                    ],
                    [
                      "Pag-IBIG",
                      "Uses actual monthly compensation and statutory contribution limits, less amounts already deducted in the same month.",
                    ],
                  ].map(([title, description]) => (
                    <div
                      key={title}
                      className="rounded-xl border bg-slate-50 p-4"
                    >
                      <p className="text-sm font-semibold text-slate-900">
                        {title}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        {description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {section === "attendance" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg border p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Enable Overtime Pay</p>
                      <p className="text-xs text-gray-500">
                        Turn off to exclude OT hours and OT pay in payroll.
                      </p>
                    </div>
                    <Switch
                      checked={settings.enableOvertime}
                      onCheckedChange={(v) =>
                        setSettings((prev) => ({ ...prev, enableOvertime: v }))
                      }
                    />
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">
                        Disable Late Deductions
                      </p>
                      <p className="text-xs text-gray-500">
                        When ON, late minutes recorded on DTRs are NOT docked
                        from pay. Tardiness is handled separately via
                        disciplinary records.
                      </p>
                    </div>
                    <Switch
                      checked={settings.disableLateDeductions}
                      onCheckedChange={(v) =>
                        setSettings((prev) => ({
                          ...prev,
                          disableLateDeductions: v,
                        }))
                      }
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                    <div>
                      <p className="text-sm font-medium">Disable Undertime Deductions</p>
                      <p className="text-xs text-gray-500">
                        When ON, undertime remains visible in attendance but is not docked from pay.
                      </p>
                    </div>
                    <Switch
                      checked={settings.disableUndertimeDeductions}
                      onCheckedChange={(v) =>
                        setSettings((prev) => ({ ...prev, disableUndertimeDeductions: v }))
                      }
                    />
                  </div>
                  <div className="mt-3 border-t border-gray-100 pt-3">
                    <Label>Work Days per Month</Label>
                    <p className="mb-2 text-xs text-gray-500">
                      Divisor used to convert monthly salary into daily, hourly, and per-minute rates.
                    </p>
                    <Input
                      type="number"
                      min={1}
                      max={31}
                      step="0.01"
                      className="w-32"
                      value={settings.workingDaysPerMonth}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          workingDaysPerMonth: Number(e.target.value || 22),
                        }))
                      }
                    />
                  </div>
                </div>
                <div className="rounded-lg border p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">
                        Enable Night Differential
                      </p>
                      <p className="text-xs text-gray-500">
                        Turn off to exclude ND hours and ND pay in payroll.
                      </p>
                    </div>
                    <Switch
                      checked={settings.enableNightDifferential}
                      onCheckedChange={(v) =>
                        setSettings((prev) => ({
                          ...prev,
                          enableNightDifferential: v,
                        }))
                      }
                    />
                  </div>
                  {settings.enableNightDifferential && (
                    <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-gray-100">
                      <div>
                        <Label className="text-xs">ND Start</Label>
                        <Input
                          type="time"
                          value={settings.nightDifferentialStart}
                          onChange={(e) =>
                            setSettings((prev) => ({
                              ...prev,
                              nightDifferentialStart: e.target.value || "22:00",
                            }))
                          }
                        />
                      </div>
                      <div>
                        <Label className="text-xs">ND End</Label>
                        <Input
                          type="time"
                          value={settings.nightDifferentialEnd}
                          onChange={(e) =>
                            setSettings((prev) => ({
                              ...prev,
                              nightDifferentialEnd: e.target.value || "06:00",
                            }))
                          }
                        />
                      </div>
                      <p className="col-span-2 text-[11px] text-gray-500 mt-0.5">
                        Default 22:00–06:00. Used to compute ND hours on every
                        clock-out and payroll run. Wraps midnight when end &le;
                        start (e.g. 22:00–06:00 = 8h window).
                      </p>
                      <div className="col-span-2 mt-1 flex items-center justify-between rounded-md border bg-white p-2">
                        <div>
                          <p className="text-xs font-medium">
                            Include break in ND
                          </p>
                          <p className="text-[11px] text-gray-500">
                            When ON, break minutes inside the ND window also
                            count toward ND pay (employee was on premises).
                            Default OFF — break is deducted.
                          </p>
                        </div>
                        <Switch
                          checked={settings.nightDifferentialIncludesBreak}
                          onCheckedChange={(v) =>
                            setSettings((prev) => ({
                              ...prev,
                              nightDifferentialIncludesBreak: v,
                            }))
                          }
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {section === "cycle" &&
              settings.payFrequency === "SEMI_MONTHLY" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-lg border p-3 space-y-2">
                    <p className="text-sm font-medium">First Cutoff</p>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs">Start Day</Label>
                        <Input
                          type="number"
                          min={1}
                          max={31}
                          value={settings.firstCutoffStartDay}
                          onChange={(e) =>
                            setSettings((prev) => ({
                              ...prev,
                              firstCutoffStartDay: Number(e.target.value || 1),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <Label className="text-xs">End Day</Label>
                        <Input
                          type="number"
                          min={1}
                          max={31}
                          value={settings.firstCutoffEndDay}
                          onChange={(e) =>
                            setSettings((prev) => ({
                              ...prev,
                              firstCutoffEndDay: Number(e.target.value || 15),
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="rounded-lg border p-3 space-y-2">
                    <p className="text-sm font-medium">Second Cutoff</p>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs">Start Day</Label>
                        <Input
                          type="number"
                          min={1}
                          max={31}
                          value={settings.secondCutoffStartDay}
                          onChange={(e) =>
                            setSettings((prev) => ({
                              ...prev,
                              secondCutoffStartDay: Number(
                                e.target.value || 16,
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <Label className="text-xs">End Day</Label>
                        <Input
                          type="number"
                          min={1}
                          max={31}
                          value={settings.secondCutoffEndDay}
                          onChange={(e) =>
                            setSettings((prev) => ({
                              ...prev,
                              secondCutoffEndDay: Number(e.target.value || 31),
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            <div className="flex justify-end">
              <Button onClick={save} disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                  </>
                ) : (
                  `Save ${SECTION_TITLES[section]}`
                )}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
