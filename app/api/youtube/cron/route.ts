import { type NextRequest, NextResponse } from "next/server"
import { autoScheduleAllActiveChannels } from "@/lib/youtube/scheduler"
import { runProcessor } from "@/lib/youtube/processor"
import { runAnalyticsSync } from "@/lib/youtube/analytics"
import { isUploadDeployment } from "@/lib/youtube/deployment"

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  return !!secret?.trim() && req.headers.get("authorization") === `Bearer ${secret}`
}

async function handle(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!isUploadDeployment()) {
    return NextResponse.json({ ok: false, error: "YouTube processing disabled for this deployment" }, { status: 403 })
  }

  try {
    const schedulerSummary = await autoScheduleAllActiveChannels()
    const processorSummary = await runProcessor("cron")
    const analyticsSummary = await runAnalyticsSync(200)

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
        errorCount:      analyticsSummary.errors.length,
      },
    })
  } catch {
    return NextResponse.json({ ok: false, error: "YouTube cron failed. Check queue state before retrying." }, { status: 500 })
  }
}

export const GET  = handle
export const POST = handle
