import { NextRequest, NextResponse } from "next/server";
import { createSamplePwaZip, createSampleAndroidNativeZip, createSampleCapacitorZip } from "@/server/sampleProjects";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;

  let buffer: Buffer;
  let filename = "project.zip";

  if (type === "pwa") {
    buffer = await createSamplePwaZip();
    filename = "akrep-pwa-sample.zip";
  } else if (type === "native") {
    buffer = await createSampleAndroidNativeZip();
    filename = "akrep-android-native-sample.zip";
  } else if (type === "capacitor") {
    buffer = await createSampleCapacitorZip();
    filename = "akrep-capacitor-sample.zip";
  } else {
    return new NextResponse("Bilinmeyen örnek türü", { status: 400 });
  }

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Length": buffer.length.toString(),
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
