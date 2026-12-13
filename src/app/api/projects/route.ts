import { NextResponse } from "next/server";
import { db } from "@/db";
import { projects, buildRuns } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const projectList = await db.select().from(projects).orderBy(desc(projects.createdAt)).limit(20);
    const runsList = await db.select().from(buildRuns).orderBy(desc(buildRuns.createdAt)).limit(30);

    return NextResponse.json({
      projects: projectList,
      buildRuns: runsList,
    });
  } catch (error: any) {
    console.error("Projeleri getirme hatası:", error);
    return NextResponse.json({ error: "Projeler yüklenemedi", message: error.message }, { status: 500 });
  }
}
