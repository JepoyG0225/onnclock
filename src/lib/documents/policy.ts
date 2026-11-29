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
