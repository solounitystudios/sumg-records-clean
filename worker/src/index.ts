import { supabase } from "./supabase"
import { renderJob, isFfmpegAvailable, type RenderJob } from "./render"
import { log } from "./logger"

// ─── Config ───────────────────────────────────────────────────────────────────

const POLL_INTERVAL_MS      = parseInt(process.env.WORKER_POLL_INTERVAL_MS    ?? "10000", 10)
const RENDER_TIMEOUT_MINUTES = parseInt(process.env.RENDER_TIMEOUT_MINUTES ?? "30",    10)
const targetJobId=process.env.WORKER_TARGET_JOB_ID
const motionAssetId=process.env.WORKER_VISUAL_ASSET_ID
if((targetJobId||motionAssetId)&&(!targetJobId||process.env.WORKER_BATCH_LIMIT!=="1"))throw new Error("Targeted rendering requires a target job and batch limit 1")

// ─── Startup ──────────────────────────────────────────────────────────────────

console.log("[worker] SUMG Render Worker")
console.log(`[worker] Poll: ${POLL_INTERVAL_MS}ms  Timeout: ${RENDER_TIMEOUT_MINUTES}min`)

if (!isFfmpegAvailable()) {
  console.error("[worker] FATAL: ffmpeg not found. Set FFMPEG_PATH or install ffmpeg.")
  process.exit(1)
}
console.log("[worker] ffmpeg OK")

// ─── Recovery: unstick jobs whose worker crashed mid-render ───────────────────

async function recoverStuckJobs(): Promise<void> {
  const cutoff = new Date(Date.now() - RENDER_TIMEOUT_MINUTES * 60_000).toISOString()

  const { data: stuck, error: stuckError } = await supabase
    .from("yt_upload_jobs")
    .select("id")
    .eq("status", "rendering")
    .lt("updated_at", cutoff)

  if(stuckError) throw new Error("Unable to inspect stale render jobs")
  if (!stuck?.length) return

  for (const row of stuck as { id: string }[]) {
    const {data: recovered, error } = await supabase
      .from("yt_upload_jobs")
      .update({
        status:        "failed",
        error_message: `Interrupted render after ${RENDER_TIMEOUT_MINUTES}min — inspect existing output before retry`,
        updated_at:    new Date().toISOString(),
      })
      .eq("id", row.id)
      .eq("status", "rendering").lt("updated_at",cutoff).select("id").maybeSingle()

    if (!error && recovered) {
      console.warn(`[worker] Recovered stuck job: ${row.id}`)
      await log(row.id, null, "warn", `Recovered from stuck rendering after ${RENDER_TIMEOUT_MINUTES}min`)
    }
  }
}

// ─── Claim ────────────────────────────────────────────────────────────────────

async function claimNextJob(): Promise<RenderJob | null> {
  // Fetch oldest waiting job
  let query=supabase
    .from("yt_upload_jobs")
    .select("id, title, producer_slug, asset_id, thumbnail_asset_id, accent_color")
    .eq("status", "needs_render")
  if(targetJobId)query=query.eq("id",targetJobId)
  const { data: rows, error: queueError }=await query
    .order("created_at", { ascending: true })
    .limit(1)

  if(queueError) throw new Error("Unable to read render queue")
  if (!rows?.length) return null

  const candidate = rows[0] as RenderJob

  // Atomic claim: only succeed if status hasn't changed since we read it
  const { data: claimed, error } = await supabase
    .from("yt_upload_jobs")
    .update({ status: "rendering", updated_at: new Date().toISOString() })
    .eq("id", candidate.id)
    .eq("status", "needs_render")
    .select("id")

  if (error) throw new Error("Render claim failed")
  if (!claimed?.length) return null
  return candidate
}

// ─── Poll tick ────────────────────────────────────────────────────────────────

async function tick(): Promise<boolean> {
  await recoverStuckJobs()

  const job = await claimNextJob()
  if (!job) return false

  console.log(`[worker] Rendering job ${job.id} — "${job.title ?? "Untitled"}"`)
  await log(job.id, null, "info", `[render-worker] claimed job "${job.title ?? "Untitled"}"`)

  try {
    await renderJob(job)
    console.log(`[worker] ✓ ${job.id} done`)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error(`[worker] ✗ ${job.id} failed: ${msg}`)
    // renderJob already marked the DB row as failed — just log here
  }
  return true
}

// ─── Main loop ────────────────────────────────────────────────────────────────

async function run(): Promise<void> {
  await log(null, null, "info", "[render-worker] started")
  // Optional bounded execution for existing authorized batch compute. Default polling is unchanged.
  const batch = process.env.WORKER_BATCH_LIMIT
  if (batch !== undefined) {
    const limit = Number(batch)
    if (!Number.isInteger(limit) || limit < 1 || limit > 20) throw new Error("WORKER_BATCH_LIMIT must be an integer from 1 to 20")
    let processed = 0
    while (processed < limit && await tick()) processed++
    await log(null, null, "info", `[render-worker] bounded batch finished: ${processed} attempted`)
    if(targetJobId&&processed===0)throw new Error("Target job not available for render")
    return
  }
  console.log("[worker] polling…")

  while (true) {
    try {
      await tick()
    } catch (err) {
      console.error("[worker] Unexpected tick error:", err)
    }
    await new Promise<void>((resolve) => setTimeout(resolve, POLL_INTERVAL_MS))
  }
}

run().catch((err) => {
  console.error("[worker] Fatal:", err)
  process.exit(1)
})
