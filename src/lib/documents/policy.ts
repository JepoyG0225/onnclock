import { z } from "zod";
export const ruleSchema = z.object({
  name: z.string().trim().min(1).max(100),
  departmentId: z.string().max(100).default(""),
  positionId: z.string().max(100).default(""),
  employmentType:z.enum(["","FULL_TIME","PART_TIME","CONTRACTUAL"]).default(""),
  employmentStatus: z
    .enum([
      "",
      "PROBATIONARY",
      "REGULAR",
      "CONTRACTUAL",
      "PROJECT_BASED",
      "PART_TIME",
      "RESIGNED",
      "TERMINATED",
      "RETIRED",
    ])
    .default(""),
  types: z.array(z.string().trim().min(1).max(100)).min(1).max(50),
});
export const checklistSchema = z.object({
  types: z.array(z.string().trim().min(1).max(100)).max(50),
  rules: z.array(ruleSchema).max(50).default([]),
  reminders: z.boolean().default(false),
});
export type Checklist = z.infer<typeof checklistSchema>;
export function readChecklist(data: unknown): Checklist {
  const p = checklistSchema.safeParse(data);
  return p.success ? p.data : { types: [], rules: [], reminders: false };
}
export function requiredTypes(
  config: Checklist,
  e: {
    departmentId?: string | null;
    positionId?: string | null;
    employmentStatus?: string; employmentType?:string;
  },
) {
  const names = [
    ...config.types,
    ...config.rules
      .filter(
        (r) =>
          (!r.departmentId || r.departmentId === e.departmentId) &&
          (!r.positionId || r.positionId === e.positionId) &&
          (!r.employmentStatus || r.employmentStatus === e.employmentStatus) && (!r.employmentType || r.employmentType === e.employmentType),
      )
      .flatMap((r) => r.types),
  ];
  return [...new Map(names.map((n) => [n.toLowerCase(), n])).values()];
}
export function currentDocuments<T extends { id: string }>(
  docs: T[],
  revisions: { data: unknown; status: string }[],
) {
  const replaced = new Set(
    revisions
      .filter((r) => r.status === "APPROVED")
      .map((r) => (r.data as { replacesId?: string })?.replacesId)
      .filter(Boolean),
  );
  return docs.filter((d) => !replaced.has(d.id));
}

// Ignore untouched editor rows; preserve partially filled groups for explicit validation.
export function prepareChecklistInput(input: unknown): unknown {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return input;
  const data = input as Record<string, unknown>;
  const cleanTypes = (types: unknown) => Array.isArray(types) ? types.filter(t => typeof t !== 'string' || t.trim().length > 0) : types;
  const rules = Array.isArray(data.rules) ? data.rules.filter(rule => {
    if (!rule || typeof rule !== 'object') return true;
    const r = rule as Record<string, unknown>;
    return ['name', 'departmentId', 'positionId', 'employmentType', 'employmentStatus'].some(k => r[k] != null && String(r[k]).trim() !== '') || !Array.isArray(r.types) || r.types.some((t: unknown) => typeof t !== 'string' || t.trim() !== '');
  }).map(rule => rule && typeof rule === 'object' ? { ...rule, types: cleanTypes(rule.types) } : rule) : data.rules;
  return { ...data, types: cleanTypes(data.types), rules };
}
export function checklistValidationMessage(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return 'Please review the document checklist.';
  const p = issue.path;
  if (p[0] === 'rules') {
    if (typeof p[1] !== 'number') return 'Add no more than 50 employee groups.';
    const group = `Employee group ${p[1] + 1}`;
    if (p[2] === 'name') return `${group}: enter a group name of 1-100 characters.`;
    if (p[2] === 'types') return typeof p[3] === 'number' ? `${group}, document ${p[3] + 1}: enter a name of 1-100 characters.` : `${group}: add 1-50 document types, or remove the group.`;
    return `${group}: review the ${String(p[2] || 'settings')} selection.`;
  }
  if (p[0] === 'types') return typeof p[1] === 'number' ? `Document ${p[1] + 1}: enter a name of 1-100 characters.` : 'Add no more than 50 company document types.';
  if (p[0] === 'reminders') return 'Choose whether daily reminders are enabled.';
  return 'Invalid document checklist. Please review your entries.';
}
