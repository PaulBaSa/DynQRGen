// Reads Playwright's JSON reporter output and posts results to TestRail.
//
// Test titles must include a TestRail case id in the form "[C123] ...";
// tests without a case id are skipped. Requires TESTRAIL_URL,
// TESTRAIL_USERNAME, TESTRAIL_API_KEY, and (optionally) TESTRAIL_PROJECT_ID /
// TESTRAIL_SUITE_ID env vars — see README for TestRail project setup.
import "dotenv/config";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface PlaywrightSpecResult {
  title: string;
  ok: boolean;
}

interface PlaywrightSuite {
  title: string;
  suites?: PlaywrightSuite[];
  specs?: {
    title: string;
    tests: { results: { status: string }[] }[];
  }[];
}

interface PlaywrightReport {
  suites: PlaywrightSuite[];
}

const TESTRAIL_STATUS = {
  PASSED: 1,
  FAILED: 5,
} as const;

function collectResults(suite: PlaywrightSuite, out: PlaywrightSpecResult[]): void {
  for (const spec of suite.specs ?? []) {
    const passed = spec.tests.every((t) => t.results.every((r) => r.status === "passed"));
    out.push({ title: spec.title, ok: passed });
  }
  for (const child of suite.suites ?? []) {
    collectResults(child, out);
  }
}

function extractCaseId(title: string): number | null {
  const match = title.match(/\[C(\d+)\]/);
  return match ? Number(match[1]) : null;
}

async function testrailRequest<T>(url: string, auth: string, method: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    throw new Error(`TestRail request failed (${response.status}): ${await response.text()}`);
  }
  return response.json() as Promise<T>;
}

async function main(): Promise<void> {
  const testrailUrl = process.env.TESTRAIL_URL;
  const username = process.env.TESTRAIL_USERNAME;
  const apiKey = process.env.TESTRAIL_API_KEY;
  const projectId = process.env.TESTRAIL_PROJECT_ID ?? "1";
  const suiteId = process.env.TESTRAIL_SUITE_ID;

  if (!testrailUrl || !username || !apiKey) {
    console.log("TestRail credentials not set — skipping TestRail reporting.");
    return;
  }

  const reportPath = path.resolve(__dirname, "../playwright-report/results.json");
  const report: PlaywrightReport = JSON.parse(readFileSync(reportPath, "utf-8"));

  const results: PlaywrightSpecResult[] = [];
  for (const suite of report.suites) {
    collectResults(suite, results);
  }

  const caseResults = results
    .map((r) => ({ caseId: extractCaseId(r.title), ok: r.ok, title: r.title }))
    .filter((r): r is { caseId: number; ok: boolean; title: string } => r.caseId !== null);

  if (caseResults.length === 0) {
    console.log("No test titles contained a [C#] TestRail case id — nothing to report.");
    return;
  }

  const auth = Buffer.from(`${username}:${apiKey}`).toString("base64");
  const base = `${testrailUrl.replace(/\/$/, "")}/index.php?/api/v2`;

  const run = await testrailRequest<{ id: number }>(`${base}/add_run/${projectId}`, auth, "POST", {
    suite_id: suiteId ? Number(suiteId) : undefined,
    name: `Playwright run — ${new Date().toISOString()}`,
    include_all: false,
    case_ids: caseResults.map((r) => r.caseId),
  });

  await testrailRequest(`${base}/add_results_for_cases/${run.id}`, auth, "POST", {
    results: caseResults.map((r) => ({
      case_id: r.caseId,
      status_id: r.ok ? TESTRAIL_STATUS.PASSED : TESTRAIL_STATUS.FAILED,
      comment: r.title,
    })),
  });

  console.log(`Reported ${caseResults.length} result(s) to TestRail run #${run.id}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
