import { NextRequest, NextResponse } from "next/server";
import { documentAccess } from "@/lib/documents/access";
import { prisma } from "@/lib/prisma";
import { hrRequestStorage } from "@/lib/hr-requests/storage";
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const a = await documentAccess();
  if (a.error || !a.ctx) return a.error!;
  const { id } = await params;
  const file = await prisma.hrOperationFile.findFirst({
    where: {
      id,
      operation: {
        companyId: a.ctx.companyId,
        kind: "DOCUMENT_SUBMISSION",
        ...(!a.read ? { employeeId: a.employee?.id ?? "none" } : {}),
      },
    },
  });
  if (
    !file ||
    !file.storagePath.startsWith(a.ctx.companyId + "/employee-submissions/")
  )
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  const storage = await hrRequestStorage(),
    r = await storage.createSignedUrl(
      file.storagePath,
      60,
      req.nextUrl.searchParams.has("download")
        ? { download: file.fileName }
        : undefined,
    );
  if (r.error)
    return NextResponse.json({ error: "File unavailable" }, { status: 503 });
  return new NextResponse(null, {
    status: 302,
    headers: {
      Location: r.data.signedUrl,
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
