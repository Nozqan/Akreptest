import { NextRequest, NextResponse } from "next/server";
import { analyzeZipBuffer } from "@/server/projectAnalyzer";
import { createSamplePwaZip, createSampleAndroidNativeZip, createSampleCapacitorZip } from "@/server/sampleProjects";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";

    let buffer: Buffer;
    let fileName = "project.zip";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      if (!file) {
        return NextResponse.json({ error: "Lütfen bir ZIP dosyası yükleyin." }, { status: 400 });
      }
      fileName = file.name;
      const arrayBuf = await file.arrayBuffer();
      buffer = Buffer.from(arrayBuf);
    } else {
      const body = await req.json();
      const sampleKey = body.sampleKey;

      if (sampleKey === "pwa") {
        buffer = await createSamplePwaZip();
        fileName = "akrep_pwa_project.zip";
      } else if (sampleKey === "native") {
        buffer = await createSampleAndroidNativeZip();
        fileName = "akrep_native_android_project.zip";
      } else if (sampleKey === "capacitor") {
        buffer = await createSampleCapacitorZip();
        fileName = "akrep_capacitor_project.zip";
      } else {
        return NextResponse.json({ error: "Geçersiz istek parametresi." }, { status: 400 });
      }
    }

    const analysis = await analyzeZipBuffer(buffer, fileName);
    return NextResponse.json({ success: true, analysis });
  } catch (error: any) {
    console.error("ZIP Analiz Hatası:", error);
    return NextResponse.json(
      {
        error: "ZIP Analizi Gerçekleştirilemedi",
        details: error.message || String(error),
      },
      { status: 500 }
    );
  }
}
