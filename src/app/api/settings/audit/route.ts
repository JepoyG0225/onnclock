import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { requireAuth } from "@/lib/api-auth";
import { ctxHasPermission } from "@/lib/auth/effective-permissions";
import { prisma } from "@/lib/prisma";
const excluded = [
  "CHAT_READ",
  "CHAT_PRESENCE",
  "CHAT_MESSAGE",
  "CHAT_GROUP_MESSAGE",
  "CHAT_GROUP_READ",
  "CHAT_TYPING",
];
const csv = (v: unknown) =>
  '"' +
  String(v ?? "")
    .replace(/^[=+@-]/, "'$&")
    .replaceAll('"', '""') +
  '"';
function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [
        k,
        /password|secret|token|embedding/i.test(k) ? "[redacted]" : redact(v),
      ]),
    );
  return value;
}
export async function GET(req: NextRequest) {
  const { ctx, error } = await requireAuth();
  if (error) return error;
  if (!(await ctxHasPermission(ctx, "audit:read")))
    return NextResponse.json(
      { error: "Audit access required" },
      { status: 403 },
    );
  const p = req.nextUrl.searchParams;
  const page = Math.min(
      10000,
      Math.max(1, Math.floor(Number(p.get("page")) || 1)),
    ),
    limit = Math.max(
      1,
      Math.min(100, Math.floor(Number(p.get("limit")) || 30)),
    ),
    q = (p.get("q") || "").trim().slice(0, 200);
  const date = (key: string) => {
    const v = p.get(key);
    if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
    const d = new Date(v + "T00:00:00+08:00");
    return Number.isNaN(d.getTime()) ||
      new Date(d.getTime() + 8 * 3600000).toISOString().slice(0, 10) !== v
      ? null
      : d;
  };
  const start = date("start"),
    end = date("end");
  if (
    (p.get("start") && !start) ||
    (p.get("end") && !end) ||
    (start && end && start > end)
  )
    return NextResponse.json({ error: "Invalid date range" }, { status: 422 });
  const where: Prisma.AuditLogWhereInput = {
    companyId: ctx.companyId,
    entity: p.get("entity")
      ? { equals: p.get("entity")!, notIn: excluded }
      : { notIn: excluded },
    ...(p.get("action") ? { action: p.get("action")! } : {}),
    ...(p.get("user") ? { userId: p.get("user")! } : {}),
    ...(start || end
      ? {
          createdAt: {
            ...(start ? { gte: start } : {}),
            ...(end ? { lt: new Date(end.getTime() + 86400000) } : {}),
          },
        }
      : {}),
  };
  if (q)
    where.OR = [
      { entity: { contains: q, mode: "insensitive" } },
      { entityId: { contains: q, mode: "insensitive" } },
      { action: { contains: q, mode: "insensitive" } },
      { userId: { contains: q, mode: "insensitive" } },
    ];
  const employeeId=p.get('employee');
  if(employeeId){
    if(!await prisma.employee.findFirst({where:{id:employeeId,companyId:ctx.companyId},select:{id:true}}))return NextResponse.json({error:'Employee not found'},{status:404});
    const [dtr,leaves,documents,slips]=await Promise.all([
      prisma.dTRRecord.findMany({where:{employeeId},select:{id:true}}),prisma.leaveRequest.findMany({where:{employeeId},select:{id:true}}),
      prisma.employeeDocument.findMany({where:{employeeId},select:{id:true}}),prisma.payslip.findMany({where:{employeeId},select:{id:true}})
    ]);
    where.AND=[{OR:[{entityId:employeeId},{newValues:{path:['employeeId'],equals:employeeId}},{oldValues:{path:['employeeId'],equals:employeeId}},
      {entity:{in:['DTR','DTRRecord','DtrRecord']},entityId:{in:dtr.map(r=>r.id)}},
      {entity:{in:['LeaveRequest','LEAVE','Leave']},entityId:{in:leaves.map(r=>r.id)}},
      {entity:'EmployeeDocument',entityId:{in:documents.map(r=>r.id)}},{entity:{in:['Payslip','PAYSLIP']},entityId:{in:slips.map(r=>r.id)}}]}];
  }
  const employeeOptions=await prisma.employee.findMany({where:{companyId:ctx.companyId},select:{id:true,firstName:true,lastName:true,employeeNo:true},orderBy:{lastName:'asc'}});
  const exporting = p.get("format") === "csv";
  const [rows, totalCount, entities, actions, members] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: exporting ? 0 : (page - 1) * limit,
      take: exporting ? 5000 : limit,
    }),
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where: { companyId: ctx.companyId, entity: { notIn: excluded } },
      distinct: ["entity"],
      select: { entity: true },
    }),
    prisma.auditLog.findMany({
      where: { companyId: ctx.companyId, entity: { notIn: excluded } },
      distinct: ["action"],
      select: { action: true },
    }),
    prisma.userCompany.findMany({
      where: { companyId: ctx.companyId },
      select: { userId: true, user: { select: { name: true, email: true } } },
    }),
  ]);
  const users = await prisma.user.findMany({
    where: { id: { in: [...new Set(rows.map((r) => r.userId))] } },
    select: { id: true, name: true, email: true },
  });
  const documentEventIds=rows.filter(r=>r.entity==='EmployeeDocument').map(r=>r.entityId);
  const payslipEventIds=rows.filter(r=>/^(Payslip|PAYSLIP)$/.test(r.entity)).map(r=>r.entityId);
  const [documentOwners,payrollLinks]=await Promise.all([
    documentEventIds.length?prisma.employeeDocument.findMany({where:{id:{in:documentEventIds},employee:{companyId:ctx.companyId}},select:{id:true,employeeId:true}}):[],
    payslipEventIds.length?prisma.payslip.findMany({where:{id:{in:payslipEventIds},employee:{companyId:ctx.companyId}},select:{id:true,payrollRunId:true}}):[]
  ]);
  const logs = rows.map((r) => ({
    ...r,
    oldValues: redact(r.oldValues),
    newValues: redact(r.newValues),
    recordUrl: r.entity === "EmployeeDocument" ? "/employee-files?employee="+encodeURIComponent(String((r.newValues as {employeeId?:string}|null)?.employeeId||employeeId||documentOwners.find(d=>d.id===r.entityId)?.employeeId||r.entityId)) : /^(Employee|EMPLOYEE)$/.test(r.entity) ? "/employees/"+encodeURIComponent(r.entityId) : /^(DTR|DTRRecord|DtrRecord)$/.test(r.entity) ? "/timesheets" : /^(LeaveRequest|LEAVE|Leave)$/.test(r.entity) ? "/leaves" : /^(Payslip|PAYSLIP)$/.test(r.entity) ? (payrollLinks.find(p=>p.id===r.entityId)?"/payroll/"+payrollLinks.find(p=>p.id===r.entityId)!.payrollRunId:"/payroll") : null,
    userName: users.find((u) => u.id === r.userId)?.name ?? null,
    userEmail: users.find((u) => u.id === r.userId)?.email ?? null,
  }));
  if (exporting) {
    if (totalCount > 5000)
      return NextResponse.json(
        {
          error:
            "Narrow the filters to 5,000 events or fewer before exporting.",
        },
        { status: 422 },
      );
    return new Response(
      "\uFEFF" +
        [
          [
            "Timestamp (UTC)",
            "User",
            "Module",
            "Action",
            "Record",
            "Before",
            "After",
          ],
          ...logs.map((r) => [
            r.createdAt.toISOString(),
            r.userName || r.userEmail || r.userId,
            r.entity,
            r.action,
            r.entityId,
            JSON.stringify(r.oldValues),
            JSON.stringify(r.newValues),
          ]),
        ]
          .map((r) => r.map(csv).join(","))
          .join("\r\n"),
      {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="audit-log.csv"',
          "Cache-Control": "private, no-store",
        },
      },
    );
  }
  return NextResponse.json(
    {
      logs,
      employees: employeeOptions.map(e=>({id:e.id,name:`${e.lastName}, ${e.firstName} (${e.employeeNo})`})),
      totalCount,
      page,
      limit,
      entities: entities.map((e) => e.entity).sort(),
      actions: actions.map((a) => a.action).sort(),
      users: members.map((m) => ({
        id: m.userId,
        name: m.user.name || m.user.email,
      })),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
