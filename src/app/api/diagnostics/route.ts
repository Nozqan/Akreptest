import { NextResponse } from "next/server";
import { runFullEnvironmentDiagnostics } from "@/server/environment";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const diagnostics = await runFullEnvironmentDiagnostics();
    return NextResponse.json(diagnostics);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Diagnostics error", message: error.message || String(error) },
      { status: 500 }
    );
  }
}
