import { prisma } from "@/lib/prisma";
import { readChecklist, requiredTypes, currentDocuments } from "./policy";
export async function remindDocuments(
  companyId: string,
  actorId: string,
  employeeId?: string,
) {
  const config = await prisma.hrOperation.findUnique({
    where: { requestKey: "document-checklist:" + companyId },
  });
  const policy = readChecklist(config?.data);
  const employees = await prisma.employee.findMany({
    where: {
      companyId,
      isActive: true,
      ...(employeeId ? { id: employeeId } : {}),
    },
    include: { documents: true },
  });
  const revisions = await prisma.hrOperation.findMany({
    where: {
      companyId,
      kind: "DOCUMENT_SUBMISSION",
      status: { in: ["APPROVED", "PENDING"] },
    },
    select: { data: true, status: true, employeeId: true },
  });
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Manila",
  });
  let sent = 0;
  for (const e of employees) {
    if (!e.userId) continue;
    const docs = currentDocuments(e.documents, revisions),
      pending = revisions
        .filter((r) => r.employeeId === e.id && r.status === "PENDING")
        .map((r) =>
          (r.data as { documentType: string }).documentType.toLowerCase(),
        );
    const missing = requiredTypes(policy, e).filter(
      (type) =>
        !pending.includes(type.toLowerCase()) &&
        !docs.some(
          (d) =>
            d.documentType.toLowerCase() === type.toLowerCase() &&
            (!d.expiresAt || d.expiresAt.toISOString().slice(0, 10) >= today),
        ),
    );
    for (const type of missing) {
      const key =
        "doc-reminder:" + e.id + ":" + type.toLowerCase() + ":" + today;
      const exists = await prisma.hrOperation.findUnique({
        where: { requestKey: key },
        select: { id: true },
      });
      if (exists) continue;
      try {
        await prisma.$transaction(async (tx) => {
          await tx.hrOperation.create({
            data: {
              companyId,
              employeeId: e.id,
              requestKey: key,
              kind: "DOCUMENT_REQUEST",
              title: type,
              status: "OPEN",
              createdBy: actorId,
              data: { documentType: type },
            },
          });
          await tx.notification.create({
            data: {
              companyId,
              userId: e.userId!,
              type: "GENERIC",
              title: "Document required",
              body: "Please upload or renew your " + type + ".",
              link: "/portal/hr-documents",
            },
          });
        });
        sent++;
      } catch (e) {
        if ((e as { code?: string }).code !== "P2002") throw e;
      }
    }
  }
  return sent;
}
export async function automaticDocumentReminders() {
  const configs = await prisma.hrOperation.findMany({
    where: {
      kind: "DOCUMENT_CHECKLIST_CONFIG",
      status: "ACTIVE",
      data: { path: ["reminders"], equals: true },
    },
  });
  let sent = 0;
  for (const c of configs)
    sent += await remindDocuments(c.companyId, c.createdBy);
  return sent;
}
