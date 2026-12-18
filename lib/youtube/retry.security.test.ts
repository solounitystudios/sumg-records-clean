import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"
import ts from "typescript"

// Execute actual server actions against an inert query recorder. No database,
// OAuth or provider traffic. A stale eligibility check in a SELECT is not enough.
function fixture(name: string, admin = true, rows: string[] = []) {
  const calls: unknown[][] = []
  const query: Record<string, unknown> = Object.fromEntries(["update", "eq", "is", "in", "ilike", "or", "select"].map(method =>
    [method, (...args: unknown[]) => { calls.push([method, ...args]); return query }]))
  query.data = rows.map(id => ({id}))
  query.maybeSingle = () => ({ data: null, error: null })
  const mocks: Record<string, unknown> = {
    "next/cache": { revalidatePath() {} },
    "@/lib/auth": { requireAdmin() { if (!admin) throw Error("denied") } },
    "@/lib/db/audioInbox": { getInboxItemById: () => ({ ytJobId: "job" }) },
    "@/lib/db/supabase": { supabase: { from(table: string) {
      assert.equal(table, "yt_upload_jobs", "no inbox update without a returned job")
      return query
    } } },
  }
  const code = ts.transpileModule(readFileSync(`app/actions/${name}.ts`, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText
  const actions: Record<string, (input: FormData | string[]) => Promise<unknown>> = {}
  runInNewContext(code, { exports: actions, require: (key: string) => mocks[key] ?? {} })
  return { calls, actions }
}

test("upload engine exposes no blanket reset for quarantined jobs", () => {
  assert.equal(fixture("ytEngine").actions.retryFailedJob, undefined)
})

for (const action of ["requeueRenderJob", "requeueAllFailedRenderJobs", "bulkRender"]) {
  test(`${action} requires admin and filters the write against render eligibility and provider receipts`, async () => {
    const inbox = action === "bulkRender"
    const name = inbox ? "audioInbox" : "ytRender"
    const form = new FormData()
    form.set("job_id", "job")
    const input = inbox ? ["inbox"] : form
    const denied = fixture(name, false)
    await assert.rejects(denied.actions[action](input), /denied/)
    assert.equal(denied.calls.length, 0)

    const { actions, calls } = fixture(name)
    const result = inbox ? await actions[action](input) : await assert.rejects(actions[action](input), /jobs were skipped/)
    if (!inbox) {
      assert.deepEqual(calls.at(-1), ["select", "id"])
      await fixture(name, true, ["job"]).actions[action](input)
    }
    assert.equal(calls[0][0], "update")
    assert.equal((calls[0][1] as { status: string }).status, "needs_render")
    assert.deepEqual(calls.filter(c => c[0] === "is"), [
      ["is", "yt_video_id", null], ["is", "yt_video_url", null], ["is", "uploaded_at", null],
    ])
    if (inbox) {
      assert.deepEqual(calls.find(c => c[0] === "or"), ["or", "status.eq.needs_render,and(status.eq.failed,error_message.ilike.Render failed:*)"])
      assert.equal((result as { processed: number }).processed, 0)
    } else {
      assert.deepEqual(calls.find(c => c[0] === "eq"), ["eq", "status", "failed"])
      assert.deepEqual(calls.find(c => c[0] === "ilike"), ["ilike", "error_message", "Render failed:%"])
    }
  })
}
