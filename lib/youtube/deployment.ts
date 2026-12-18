import "server-only"

// Only one approved Vercel project should process the shared upload queue.
// Keep the ID server-side. Never infer permission from OAuth credentials.
export function isUploadDeployment(): boolean {
  const { VERCEL_ENV, VERCEL_PROJECT_ID, YOUTUBE_PROCESSOR_PROJECT_ID } = process.env
  return VERCEL_ENV === "production" &&
    !!VERCEL_PROJECT_ID && /^prj_[A-Za-z0-9]+$/.test(VERCEL_PROJECT_ID) &&
    VERCEL_PROJECT_ID === YOUTUBE_PROCESSOR_PROJECT_ID
}
