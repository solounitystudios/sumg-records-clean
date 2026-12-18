import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"
import ts from "typescript"

interface Meta { title: string; description: string; tags: string[]; privacy?: unknown; publishAt?: unknown }
type Upload = (token: string, url: string, type: string, meta: Meta) => Promise<{ videoId: string; videoUrl: string }>
const fixtureMeta = { title: "Synthetic track", description: "", tags: [] }
const source = readFileSync("lib/youtube/uploader.ts", "utf8")
const script = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText

function mockedUploader(status?: { privacyStatus?: string; publishAt?: string }) {
  const requests: Array<{ url: string; options?: RequestInit }> = []
  const exports: { uploadToYouTube?: Upload } = {}
  runInNewContext(script, {
    exports,
    require: (name: string) => { assert.equal(name, "server-only"); return {} },
    fetch: async (url: string, options?: RequestInit) => {
      requests.push({ url, options })
      if (url === "https://fixtures.invalid/video.mp4") return new Response(new Uint8Array(16))
      if (url.startsWith("https://www.googleapis.com/upload/")) {
        return new Response("", { headers: { Location: "https://fixtures.invalid/upload" } })
      }
      if (url === "https://fixtures.invalid/upload") {
        return Response.json({ id: "fixture1234", status })
      }
      throw new Error("Unexpected mocked request; real network disabled")
    },
  })
  assert.ok(exports.uploadToYouTube)
  return { requests, upload: (meta: Meta) => exports.uploadToYouTube!("mock-token", "https://fixtures.invalid/video.mp4", "video/mp4", meta) }
}

test("omitted or private intent sends the actual YouTube uploader only a literal private status and no publishAt", async () => {
  for (const meta of [fixtureMeta, { ...fixtureMeta, privacy: "private" }]) {
    const { upload, requests } = mockedUploader({ privacyStatus: "private" })
    assert.equal((await upload(meta)).videoId, "fixture1234")
    assert.equal(requests.length, 3)
    const payload = JSON.parse(String(requests[1].options?.body))
    assert.deepEqual(payload.status, { privacyStatus: "private" })
  }
})

test("public, unlisted, malformed, or scheduled-publication requests are rejected before asset fetch or provider calls", async () => {
  for (const overrides of [{ privacy: "public" }, { privacy: "unlisted" }, { privacy: null },
                            { privacy: "PRIVATE" }, { publishAt: "2027-01-01T00:00:00Z" }]) {
    const { upload, requests } = mockedUploader({ privacyStatus: "private" })
    await assert.rejects(upload({ ...fixtureMeta, ...overrides }), /private only/i)
    assert.equal(requests.length, 0)
  }
})

test("an unconfirmed or scheduled/public provider result does not return a successful private upload", async () => {
  for (const status of [undefined, {}, { privacyStatus: "public" }, { privacyStatus: "unlisted" },
                        { privacyStatus: "private", publishAt: "2027-01-01T00:00:00Z" }]) {
    const { upload, requests } = mockedUploader(status)
    await assert.rejects(upload(fixtureMeta), /did not confirm a private, unscheduled video/i)
    assert.equal(requests.length, 3)
  }
})

test("all automatic processing through cron uses the explicit private uploader contract", () => {
  const processor = readFileSync("lib/youtube/processor.ts", "utf8")
  const cron = readFileSync("app/api/youtube/cron/route.ts", "utf8")
  assert.match(processor, /uploadToYouTube\(token, asset\.url, mime, \{[\s\S]*?privacy:\s*"private"/)
  assert.match(cron, /runProcessor\("cron"\)/)
  assert.doesNotMatch(cron, /publishAt|privacyStatus/)
})
