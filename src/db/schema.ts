import { pgTable, serial, text, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  packageName: text("package_name").notNull(),
  projectType: text("project_type").notNull(), // 'native_android' | 'pwa_web' | 'cordova_capacitor' | 'flutter' | 'react_native' | 'unknown'
  versionName: text("version_name").default("1.0.0"),
  versionCode: integer("version_code").default(1),
  minSdk: integer("min_sdk").default(21),
  targetSdk: integer("target_sdk").default(34),
  fileCount: integer("file_count").default(0),
  totalSizeBytes: integer("total_size_bytes").default(0),
  permissions: jsonb("permissions").default([]),
  dependencies: jsonb("dependencies").default([]),
  components: jsonb("components").default([]),
  rawManifest: text("raw_manifest"),
  rawBuildGradle: text("raw_build_gradle"),
  summaryNotes: text("summary_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const buildRuns = pgTable("build_runs", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  capabilityType: text("capability_type").notNull(), // 'direct_local_apk' | 'gradle_build_attempt' | 'pwa_package' | 'diagnostics_only'
  status: text("status").notNull(), // 'success' | 'failed' | 'blocked_technical_constraint'
  exitCode: integer("exit_code"),
  apkFilename: text("apk_filename"),
  apkSizeBytes: integer("apk_size_bytes"),
  apkSha256: text("apk_sha256"),
  apkV1Signed: boolean("apk_v1_signed").default(false),
  apkV2Signed: boolean("apk_v2_signed").default(false),
  stdoutLog: text("stdout_log"),
  stderrLog: text("stderr_log"),
  failureReason: text("failure_reason"),
  missingDependencies: jsonb("missing_dependencies").default([]),
  actionableRecommendations: jsonb("actionable_recommendations").default({}),
  durationMs: integer("duration_ms").default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const diagnosticsSnapshots = pgTable("diagnostics_snapshots", {
  id: serial("id").primaryKey(),
  osInfo: text("os_info"),
  arch: text("arch"),
  memoryFreeMb: integer("memory_free_mb"),
  memoryTotalMb: integer("memory_total_mb"),
  diskFreeMb: integer("disk_free_mb"),
  hasJava: boolean("has_java").default(false),
  javaVersion: text("java_version"),
  hasAapt: boolean("has_aapt").default(false),
  aaptVersion: text("aapt_version"),
  hasApksigner: boolean("has_apksigner").default(false),
  hasZipalign: boolean("has_zipalign").default(false),
  hasGradle: boolean("has_gradle").default(false),
  isAndroidSandbox: boolean("is_android_sandbox").default(false),
  sandboxConstraints: text("sandbox_constraints"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type BuildRun = typeof buildRuns.$inferSelect;
export type NewBuildRun = typeof buildRuns.$inferInsert;
export type DiagnosticsSnapshot = typeof diagnosticsSnapshots.$inferSelect;
