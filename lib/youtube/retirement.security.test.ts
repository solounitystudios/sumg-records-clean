import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const read=(path:string)=>readFileSync(path,"utf8")
const actions=["app/actions/audioInbox.ts","app/actions/youtube.ts","app/actions/ytEngine.ts","app/actions/ytScheduler.ts","app/actions/ytRender.ts","app/actions/generateThumbnailImage.ts","lib/youtube/thumbnails/actions.ts"]
test("website has no cron and all legacy admin routes redirect to the handoff",()=>{
  assert.deepEqual(JSON.parse(read("vercel.json")).crons,[])
  assert.match(read("next.config.ts"),/source:"\/admin\/youtube\/:path\*",destination:"\/admin\/producer-lab"/)
  assert.doesNotMatch(read("components/admin/AdminSidebar.tsx"),/href: "\/admin\/youtube/)
})
test("every retired server action rejects after checking admin access",()=>{
  for(const p of actions){
    const bodies=read(p).split(/^export async function /m).slice(1)
    assert.ok(bodies.length,p)
    for(const body of bodies) assert.match(body,/await requireAdmin\(\)\s*\n\s*rejectLegacyYouTubeOperations\(\)/,p+": "+body.slice(0,50))
  }
})
test("no runtime environment override and both old API endpoints fail closed",()=>{
  const guard=read("lib/youtube/retired.ts")
  assert.match(guard,/legacyYouTubeRetired\(\): boolean \{ return true \}/)
  assert.doesNotMatch(guard,/process\.env/)
  for(const p of ["app/api/youtube/cron/route.ts","app/api/youtube/oauth/callback/route.ts"]){
    const s=read(p)
    assert.match(s,/if \(legacyYouTubeRetired\(\)\) return NextResponse\.json\([^\n]+status: 410/)
    assert.ok(s.indexOf("if (legacyYouTubeRetired())") < (p.includes("cron") ? s.indexOf("autoScheduleAllActiveChannels()") : s.indexOf("consumeOAuthState(")),p)
  }
})
test("website's catalog upload no longer auto-enqueues audio",()=>{
  const s=read("app/actions/assets.ts")
  assert.doesNotMatch(s,/createInboxEntry\(|scoreAudioAsset\(/)
  assert.match(s,/queued: 0, errors: \["Audio inbox migration in progress/)
})
test("direct legacy execution entry points reject",()=>{
  const cases:Record<string,string[]>={"lib/youtube/processor.ts":["runProcessor"],"lib/youtube/scheduler.ts":["autoScheduleChannel","autoScheduleAllActiveChannels"],"lib/youtube/renderer.ts":["renderJobToMp4"],"lib/youtube/oauth.ts":["exchangeCode","getValidToken"],"lib/youtube/analytics.ts":["runAnalyticsSync","syncRecentUploads","syncChannelStats"],"lib/db/audioInbox.ts":["createInboxEntry"]}
  for(const [p,names] of Object.entries(cases)) for(const name of names) {
    assert.match(read(p),new RegExp("export async function "+name+"\\([^\\n]*\\n\\s*rejectLegacyYouTubeOperations\\(\\)"),p+" "+name)
  }
})
