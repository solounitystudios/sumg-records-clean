import { existsSync } from "fs"
import { mkdtemp, rm, writeFile, readFile } from "fs/promises"
import { join } from "path"
import { tmpdir } from "os"
import { execSync, spawn } from "child_process"
import sharp from "sharp"
import { supabase, BUCKET } from "./supabase"
import { log } from "./logger"
import { buildRenderArgs } from "./motion"

// ─── FFmpeg detection ─────────────────────────────────────────────────────────

function detectFfmpegPath(): string | null {
  if (process.env.FFMPEG_PATH && existsSync(process.env.FFMPEG_PATH)) {
    return process.env.FFMPEG_PATH
  }
  for (const p of ["/usr/local/bin/ffmpeg", "/usr/bin/ffmpeg", "/opt/homebrew/bin/ffmpeg"]) {
    if (existsSync(p)) return p
  }
  try {
    const r = execSync("which ffmpeg", { stdio: "pipe", encoding: "utf8", timeout: 2_000 })
    if (r.trim()) return r.trim()
  } catch {}
  return null
}

export function isFfmpegAvailable(): boolean {
  return !!detectFfmpegPath()
}

// ─── Thumbnail generator ──────────────────────────────────────────────────────

function escapeXml(s: string): string {
  return s.replace(/[<>&"']/g, (c) =>
    ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[c] ?? c),
  )
}

async function generatePlaceholder(title: string, producer: string, accentColor = "#3b82f6"): Promise<Buffer> {
  accentColor = /^#[0-9a-f]{6}$/i.test(accentColor) ? accentColor : "#3b82f6"
  const t = escapeXml(title.slice(0, 60))
  const p = escapeXml(producer.slice(0, 40))
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1920" y2="1080" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#080a0e"/>
        <stop offset="100%" stop-color="#0d1016"/>
      </linearGradient>
      <linearGradient id="line" x1="0" y1="0" x2="1920" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0%"   stop-color="${accentColor}" stop-opacity="0"/>
        <stop offset="50%"  stop-color="${accentColor}" stop-opacity="0.6"/>
        <stop offset="100%" stop-color="${accentColor}" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="1920" height="1080" fill="url(#bg)"/>
    <rect x="0" y="0"    width="1920" height="1" fill="url(#line)"/>
    <rect x="0" y="1079" width="1920" height="1" fill="url(#line)"/>
    <rect x="760" y="539" width="400" height="1" fill="${accentColor}" opacity="0.25"/>
    <text x="960" y="490" font-family="Arial,Helvetica,sans-serif" font-size="84" font-weight="bold"
      fill="white" text-anchor="middle" opacity="0.9">${t}</text>
    <text x="960" y="580" font-family="Arial,Helvetica,sans-serif" font-size="38"
      fill="white" text-anchor="middle" opacity="0.4">${p}</text>
    <text x="960" y="656" font-family="Arial,Helvetica,sans-serif" font-size="20" letter-spacing="8"
      fill="${accentColor}" text-anchor="middle" opacity="0.55">SUMG RECORDS</text>
  </svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

// ─── FFmpeg runner ────────────────────────────────────────────────────────────

function runFfmpeg(ffmpegPath: string, visualPath: string, audioPath: string, outputPath: string, mode:"clip"|"waveform"): Promise<void> {
  return new Promise((resolve, reject) => {
    const args = buildRenderArgs(visualPath,audioPath,outputPath,mode)
    const proc = spawn(ffmpegPath, args, { stdio: ["ignore", "pipe", "pipe"] })
    let stderr = ""
    let timedOut = false
    const timeout = setTimeout(() => { timedOut = true; proc.kill("SIGKILL") }, 20 * 60 * 1000)
    proc.stderr?.on("data", (d: Buffer) => { stderr = (stderr + d.toString()).slice(-2000) })
    proc.on("error", err => { clearTimeout(timeout); reject(err) })
    proc.on("close", (code) => {
      clearTimeout(timeout)
      if (code === 0 && !timedOut) resolve()
      else reject(new Error(timedOut ? "FFmpeg exceeded 20 minute limit" : `ffmpeg exited ${code}: ${stderr.slice(-600)}`))
    })
  })
}

// ─── Public render interface ──────────────────────────────────────────────────

export interface RenderJob {
  id:                 string
  title:              string | null
  producer_slug:      string
  asset_id:           string | null
  thumbnail_asset_id: string | null
  accent_color:       string | null
}

export async function renderJob(job: RenderJob): Promise<void> {
  const ffmpegPath = detectFfmpegPath()
  if (!ffmpegPath) {
    throw new Error(
      "ffmpeg not found. Set FFMPEG_PATH or install ffmpeg (apt-get install -y ffmpeg).",
    )
  }

  const tmpDir = await mkdtemp(join(tmpdir(), "sumg-render-"))

  try {
    // 1 — Fetch audio asset
    if (!job.asset_id) throw new Error("Job has no audio asset assigned")

    const { data: audioRow, error: audioErr } = await supabase
      .from("assets")
      .select("url, mime_type, filename")
      .eq("id", job.asset_id)
      .single()

    if (audioErr || !audioRow) throw new Error(`Audio asset ${job.asset_id} not found: ${audioErr?.message}`)
    const audio = audioRow as { url: string; mime_type: string | null; filename: string | null }
    if (!audio.url) throw new Error("Audio asset has no storage URL")
    if (!audio.mime_type?.startsWith("audio/")) throw new Error("Source asset is not an audio file")

    await log(job.id, null, "info", `Downloading audio: ${audio.filename ?? job.asset_id}`)
    const audioRes = await fetch(audio.url, { signal: AbortSignal.timeout(120_000), redirect: "error" })
    if (!audioRes.ok) throw new Error(`Audio fetch failed (HTTP ${audioRes.status})`)
    const audioBuffer = Buffer.from(await audioRes.arrayBuffer())
    const audioPath   = join(tmpDir, "source-audio")
    await writeFile(audioPath, audioBuffer)

    // 2 — Thumbnail: use assigned asset or generate placeholder
    const imagePath = join(tmpDir, "thumbnail.png")

    if (job.thumbnail_asset_id) {
      const { data: imgRow } = await supabase
        .from("assets")
        .select("url, filename")
        .eq("id", job.thumbnail_asset_id)
        .single()

      if (imgRow) {
        const img    = imgRow as { url: string; filename: string | null }
        const imgRes = await fetch(img.url, { signal: AbortSignal.timeout(60_000), redirect: "error" })
        if (!imgRes.ok) throw new Error(`Thumbnail fetch failed (HTTP ${imgRes.status})`)
        const pngBuf = await sharp(Buffer.from(await imgRes.arrayBuffer()))
          .resize(1920, 1080, { fit: "cover", position: "centre" })
          .png()
          .toBuffer()
        await writeFile(imagePath, pngBuf)
        await log(job.id, null, "info", `Using thumbnail: ${img.filename ?? job.thumbnail_asset_id}`)
      }
    }

    if (!existsSync(imagePath)) {
      await log(job.id, null, "info", "Generating placeholder thumbnail")
      const buf = await generatePlaceholder(
        job.title ?? "Untitled Beat",
        job.producer_slug,
        job.accent_color ?? "#3b82f6",
      )
      await writeFile(imagePath, buf)
    }

    // Explicit single-job motion asset override; cannot bleed into other jobs.
    let visualPath=imagePath
    let mode:"clip"|"waveform"="waveform"
    const motionId=process.env.WORKER_VISUAL_ASSET_ID
    if(motionId){
      if(process.env.WORKER_TARGET_JOB_ID!==job.id||process.env.WORKER_BATCH_LIMIT!=="1")throw new Error("Motion override requires one explicitly targeted job")
      const {data:clip,error:clipError}=await supabase.from("assets").select("url,mime_type,status,filename,size_bytes").eq("id",motionId).single()
      if(clipError||!clip||clip.status!=="ready"||!clip.mime_type?.startsWith("video/")||clip.filename?.startsWith("render_"))throw new Error("Select an approved standalone motion clip, not a historical rendered upload")
      const origin=new URL(process.env.SUPABASE_URL??"").origin
      const url=new URL(clip.url)
      if(url.protocol!=="https:"||url.origin!==origin||!url.pathname.startsWith("/storage/v1/object/"))throw new Error("Motion clip must be stored in SUMG storage")
      const limit=100*1024*1024
      if(clip.size_bytes&&clip.size_bytes>limit)throw new Error("Motion clip exceeds 100 MB limit")
      const res=await fetch(url,{signal:AbortSignal.timeout(120_000),redirect:"error"})
      if(!res.ok||!res.body)throw new Error("Motion clip download failed")
      const reader=res.body.getReader();const chunks:Buffer[]=[];let size=0
      try{while(true){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>limit)throw new Error("Motion clip exceeds 100 MB limit");chunks.push(Buffer.from(part.value))}}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
      visualPath=join(tmpDir,"motion-source")
      await writeFile(visualPath,Buffer.concat(chunks));mode="clip"
      await log(job.id,null,"info","Using approved motion clip; its original audio is discarded")
    }
    // 3 — ffmpeg render
    const outputPath = join(tmpDir, "output.mp4")
    await log(job.id, null, "info", "Running ffmpeg")
    await runFfmpeg(ffmpegPath, visualPath, audioPath, outputPath,mode)

    // 4 — Upload MP4 to storage
    const mp4Buffer   = await readFile(outputPath)
    const sizeBytes   = mp4Buffer.length
    const storagePath = `renders/${job.id}.mp4`

    const { error: upErr } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, mp4Buffer, { contentType: "video/mp4", cacheControl: "3600", upsert: true })
    if (upErr) throw new Error(`Storage upload failed: ${upErr.message}`)

    const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(storagePath)
    await log(job.id, null, "info", `MP4 uploaded (${(sizeBytes / 1_048_576).toFixed(1)} MB)`)

    // 5 — Upsert asset record (idempotent: re-renders reuse same row)
    const renderFilename = `render_${job.id}.mp4`
    const { data: existing, error: lookupError } = await supabase
      .from("assets")
      .select("id")
      .eq("filename", renderFilename)
      .maybeSingle()

    if (lookupError) throw new Error(`Rendered asset lookup failed: ${lookupError.message}`)
    let newAssetId: string

    if (existing) {
      const row = existing as { id: string }
      const {data: savedAsset, error: updateError} = await supabase
        .from("assets")
        .update({ url: publicUrl, size_bytes: sizeBytes, alt_text: job.title ?? null })
        .eq("id", row.id).select("id").maybeSingle()
      if(updateError || !savedAsset) throw new Error("Rendered asset update not confirmed")
      newAssetId = row.id
    } else {
      const { data: assetRow, error: dbErr } = await supabase
        .from("assets")
        .insert({
          type:        "video",
          url:         publicUrl,
          filename:    renderFilename,
          mime_type:   "video/mp4",
          size_bytes:  sizeBytes,
          alt_text:    job.title ?? null,
          attached_to: null,
          uploaded_by: "render_worker",
        })
        .select("id")
        .single()
      if (dbErr) throw new Error(`Asset DB insert failed: ${dbErr.message}`)
      newAssetId = (assetRow as { id: string }).id
    }

    // 6 — Advance job status (scheduled if already has scheduled_at, else pending)
    const { data: sched, error: scheduleError } = await supabase
      .from("yt_upload_jobs")
      .select("scheduled_at")
      .eq("id", job.id)
      .single()

    if (scheduleError || !sched) throw new Error("Unable to read job schedule")
    const newStatus = (sched as { scheduled_at: string | null } | null)?.scheduled_at
      ? "scheduled"
      : "pending"

    const { data: confirmed, error: jobError } = await supabase
      .from("yt_upload_jobs")
      .update({ asset_id: newAssetId, status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", job.id).eq("status", "rendering").select("id").maybeSingle()
    if(jobError || !confirmed) throw new Error("Rendered video exists but job update was not confirmed; reconcile before retry")

    await log(job.id, null, "info", `Job → ${newStatus} (asset: ${newAssetId})`)
  } catch (err) {
    // Mark failed so the admin render page surfaces it
    await supabase
      .from("yt_upload_jobs")
      .update({
        status:        "failed",
        error_message: `Render failed: ${err instanceof Error ? err.message : String(err)}`,
        updated_at:    new Date().toISOString(),
      })
      .eq("id", job.id).eq("status", "rendering")
    throw err
  } finally {
    await rm(tmpDir, { recursive: true, force: true })
  }
}
