import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  const safeFilename = path.basename(filename);

  if (!safeFilename.endsWith(".apk")) {
    return new NextResponse("Geçersiz dosya uzantısı", { status: 400 });
  }

  const apkPath = path.join(process.cwd(), "public", "generated-apks", safeFilename);

  if (!fs.existsSync(apkPath)) {
    return new NextResponse("APK dosyası bulunamadı", { status: 404 });
  }

  const fileBuffer = fs.readFileSync(apkPath);
  const stat = fs.statSync(apkPath);

  return new NextResponse(new Uint8Array(fileBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.android.package-archive",
      "Content-Length": stat.size.toString(),
      "Content-Disposition": `attachment; filename="${safeFilename}"`,
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}
