// Appends a Markdown test summary to $GITHUB_STEP_SUMMARY from Playwright's
// JSON reporter output. Usage: tsx scripts/write-summary.ts "<heading>" ["<base url>"]
import { appendFileSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface PlaywrightSuite {
  title: string;
  suites?: PlaywrightSuite[];
  specs?: {
    title: string;
    tests: { results: { status: string; duration: number }[] }[];
  }[];
}

interface PlaywrightReport {
  suites: PlaywrightSuite[];
}

interface Row {
  title: string;
  ok: boolean;
  durationMs: number;
}

function collect(suite: PlaywrightSuite, out: Row[]): void {
  for (const spec of suite.specs ?? []) {
    const results = spec.tests.flatMap((t) => t.results);
    const ok = results.every((r) => r.status === "passed");
    const durationMs = results.reduce((sum, r) => sum + r.duration, 0);
    out.push({ title: spec.title, ok, durationMs });
  }
  for (const child of suite.suites ?? []) {
    collect(child, out);
  }
}

function main(): void {
  const heading = process.argv[2] ?? "Test Results";
  const targetUrl = process.argv[3];
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;

  const reportPath = path.resolve(__dirname, "../playwright-report/results.json");
  const report: PlaywrightReport = JSON.parse(readFileSync(reportPath, "utf-8"));

  const rows: Row[] = [];
  for (const suite of report.suites) {
    collect(suite, rows);
  }

  const passed = rows.filter((r) => r.ok).length;
  const failed = rows.length - passed;
  const icon = failed === 0 ? "✅" : "❌";

  const lines: string[] = [];
  lines.push(`## ${icon} ${heading}`);
  if (targetUrl) {
    lines.push(`Tested against: ${targetUrl}`);
  }
  lines.push("");
  lines.push(`**${passed}/${rows.length} passed**${failed > 0 ? `, **${failed} failed**` : ""}`);
  lines.push("");
  lines.push("| Test | Status | Duration |");
  lines.push("|---|---|---|");
  for (const row of rows) {
    lines.push(`| ${row.title} | ${row.ok ? "✅ passed" : "❌ failed"} | ${row.durationMs}ms |`);
  }

  const markdown = lines.join("\n") + "\n";

  if (summaryPath) {
    appendFileSync(summaryPath, markdown);
  } else {
    console.log(markdown);
  }
}

main();
