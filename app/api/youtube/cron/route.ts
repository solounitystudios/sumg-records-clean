import { legacyYouTubeRetired } from "@/lib/youtube/retired"
import { type NextRequest, NextResponse } from "next/server"
import { autoScheduleAllActiveChannels } from "@/lib/youtube/scheduler"
import { runProcessor } from "@/lib/youtube/processor"
import { runAnalyticsSync } from "@/lib/youtube/analytics"

const CRON_SECRET = process.env.CRON_SECRET ?? ""

function isAuthorized(req: NextRequest): boolean {
  if (!CRON_SECRET) return false

  const auth   = req.headers.get("authorization") ?? ""
  const secret = req.nextUrl.searchParams.get("secret") ?? ""

  return auth === `Bearer ${CRON_SECRET}` || (secret !== "" && secret === CRON_SECRET)
}

async function handle(req: NextRequest) {
  if (legacyYouTubeRetired()) return NextResponse.json({ error: "Legacy YouTube endpoint retired; use SUMG Producer Lab." }, { status: 410 })
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    // Scheduling must finish before the processor can claim due jobs.
    // Do not report a successful empty run if scheduling or uploading threw.
    const schedulerSummary = await autoScheduleAllActiveChannels()
    const processorSummary = await runProcessor()
    const analyticsSummary = await runAnalyticsSync(200).catch((err) => {
      console.error("[cron] analytics failed:", err)
      return { videosSynced: 0, videosSkipped: 0, channelsSynced: 0, channelsSkipped: 0, errors: ["Analytics sync failed; inspect server logs"] }
    })

    return NextResponse.json({
      ok:        processorSummary.failed === 0 && analyticsSummary.errors.length === 0,
      timestamp: new Date().toISOString(),
      scheduler: {
        channels:       schedulerSummary.channels,
        totalScheduled: schedulerSummary.totalScheduled,
        results:        schedulerSummary.results,
      },
      processor: {
        processed: processorSummary.processed,
        uploaded:  processorSummary.uploaded,
        failed:    processorSummary.failed,
        skipped:   processorSummary.skipped,
        safeMode:  processorSummary.safeMode,
      },
      analytics: {
        videosSynced:    analyticsSummary.videosSynced,
        videosSkipped:   analyticsSummary.videosSkipped,
        channelsSynced:  analyticsSummary.channelsSynced,
        channelsSkipped: analyticsSummary.channelsSkipped,
        errors:          analyticsSummary.errors,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ ok: false, error: message }, { status: 500 })
  }
}

export const GET  = handle
export const POST = handle
