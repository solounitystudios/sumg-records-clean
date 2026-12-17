import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"
import ts from "typescript"

type Env = Record<string, string | undefined>
const approved = {
  CRON_SECRET: "fixture",
  VERCEL_ENV: "production",
  VERCEL_PROJECT_ID: "prj_selected",
  YOUTUBE_PROCESSOR_PROJECT_ID: "prj_selected",
}

function load(path: string, env: Env, mocks: Record<string, unknown>) {
  const script = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText
  const exports = {}
  runInNewContext(script, {
    exports, process: { env },
    require(name: string) {
      if (name === "server-only") return {}
      assert.ok(Object.prototype.hasOwnProperty.call(mocks, name), name)
      return mocks[name]
    },
  })
  return exports
}

function fixture(overrides: Env = {}, fail = false) {
  const env = { ...approved, ...overrides }
  const calls: string[] = []
  const deployment = load("lib/youtube/deployment.ts", env, {})
  const cron = load("app/api/youtube/cron/route.ts", env, {
    "next/server": { NextResponse: Response },
    "@/lib/youtube/deployment": deployment,
    "@/lib/youtube/scheduler": { autoScheduleAllActiveChannels: async () => {
      calls.push("schedule")
      if (fail) throw new Error("provider details")
      return { channels: 0, results: [] }
    } },
    "@/lib/youtube/processor": { runProcessor: async () => { calls.push("process"); return { failed: 0 } } },
    "@/lib/youtube/analytics": { runAnalyticsSync: async () => { calls.push("analytics"); return { errors: [] } } },
  }) as Record<"GET" | "POST", (request: Request) => Promise<Response>>
  return { calls, cron, env, deployment }
}

const request = new Request("https://fixture.invalid", { headers: { authorization: "Bearer fixture" } })

test("rejects URL-only, absent and empty cron authentication before work", async () => {
  const { calls, cron } = fixture()
  assert.equal((await cron.GET(new Request("https://fixture.invalid/?secret=fixture"))).status, 401)
  assert.equal((await cron.POST(new Request("https://fixture.invalid"))).status, 401)
  assert.equal((await fixture({ CRON_SECRET: "" }).cron.GET(request)).status, 401)
  assert.deepEqual(calls, [])
})

test("cron and admin processor reject previews, secondary projects and incomplete configuration", async () => {
  for (const overrides of [
    { VERCEL_ENV: "preview" }, { VERCEL_PROJECT_ID: "prj_other" },
    { YOUTUBE_PROCESSOR_PROJECT_ID: undefined }, { VERCEL_PROJECT_ID: undefined },
    { VERCEL_PROJECT_ID: " ", YOUTUBE_PROCESSOR_PROJECT_ID: " " },
  ]) {
    const { calls, cron, env, deployment } = fixture(overrides)
    assert.equal((await cron.GET(request)).status, 403)
    assert.equal((await cron.POST(request)).status, 403)
    assert.deepEqual(calls, [])
    const processor = load("lib/youtube/processor.ts", env, {
      "./deployment": deployment, "./oauth": {}, "./uploader": {}, "@/lib/db/assets": {}, "@/lib/db/supabase": {},
    }) as { runProcessor(): Promise<unknown> }
    await assert.rejects(processor.runProcessor(), /processing disabled/)
  }
})

test("authorized cron orders stages and aborts on thrown scheduler failure without exposing details", async () => {
  const ok = fixture()
  assert.equal((await ok.cron.GET(request)).status, 200)
  assert.deepEqual(ok.calls, ["schedule", "process", "analytics"])
  const failed = fixture({}, true)
  const result = await failed.cron.POST(request)
  assert.equal(result.status, 500)
  assert.doesNotMatch(await result.text(), /provider details/)
  assert.deepEqual(failed.calls, ["schedule"])
})

test("only scheduled, due uploads on active channels are eligible and interrupted jobs are quarantined", () => {
  const processor = readFileSync("lib/youtube/processor.ts", "utf8")
  assert.match(processor, /\.eq\("status", "scheduled"\)\s*\.lte\("scheduled_at", now\)\s*\.eq\("yt_channels.status", "active"\)/)
  assert.match(processor, /const newStatus = "failed"/)
  assert.match(processor, /if \(!claimed\) return/)
  assert.match(processor, /if \(markUploadedErr \|\| !savedUpload\)/)
})
