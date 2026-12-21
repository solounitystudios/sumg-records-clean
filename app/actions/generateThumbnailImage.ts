"use server"

import { requireAdmin } from "@/lib/auth"
import { rejectLegacyYouTubeOperations } from "@/lib/youtube/retired"
import { supabase } from "@/lib/db/supabase"
import { generateWithOpenAI, isImageGenerationConfigured } from "@/lib/image-generation"
import type { DalleSize } from "@/lib/image-generation/types"

export interface GeneratedThumbnailImage {
  imageUrl:       string
  assetId:        string
  versionId?:     string
  revisedPrompt?: string
}

export interface ThumbnailGenerationResult {
  images: GeneratedThumbnailImage[]
}

export async function generateThumbnailImages({
  prompt,
  count = 2,
  producerSlug,
  projectId,
  dalleSize,
  dalleQuality,
  isCoverArt,
  outputMetaJson,
}: {
  prompt:          string
  count?:          1 | 2 | 3 | 4
  producerSlug?:   string
  projectId?:      string
  dalleSize?:      DalleSize
  dalleQuality?:   "standard" | "hd"
  isCoverArt?:     boolean
  outputMetaJson?: string
}): Promise<ThumbnailGenerationResult | { error: string }> {
  await requireAdmin()
  rejectLegacyYouTubeOperations()

  if (!isImageGenerationConfigured()) {
    return {
      error: "OPENAI_API_KEY is not configured. Add it to your environment variables to enable direct image generation.",
    }
  }

  if (!prompt.trim()) {
    return { error: "A prompt is required to generate images." }
  }

  try {
    // Cover art must be hd regardless of what the client requested
    const resolvedQuality = isCoverArt ? "hd" : (dalleQuality ?? "hd")

    const result = await generateWithOpenAI({
      prompt,
      count,
      size:    dalleSize ?? "1792x1024",
      quality: resolvedQuality,
      style:   "vivid",
    })

    const images: GeneratedThumbnailImage[] = []

    // Get current max version_number for this project (if provided)
    let nextVersionNum = 1
    if (projectId) {
      const { data: maxVer } = await supabase
        .from("thumbnail_versions")
        .select("version_number")
        .eq("project_id", projectId)
        .order("version_number", { ascending: false })
        .limit(1)
      nextVersionNum = ((maxVer?.[0] as { version_number: number } | undefined)?.version_number ?? 0) + 1
    }

    for (const img of result.images) {
      const fileKey = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
      const filename = `thumbnail_ai_${fileKey}.png`

      // Download OpenAI image immediately — their URLs expire in ~1 hour.
      // Re-upload to Supabase storage so we have a permanent URL.
      let permanentUrl = img.url
      try {
        const dlResp = await fetch(img.url)
        if (dlResp.ok) {
          const imageBuffer = await dlResp.arrayBuffer()
          const storagePath = `thumbnails/${fileKey}.png`
          const { error: storageErr } = await supabase.storage
            .from("sumg-assets")
            .upload(storagePath, imageBuffer, { contentType: "image/png", upsert: false })
          if (!storageErr) {
            const { data: urlData } = supabase.storage.from("sumg-assets").getPublicUrl(storagePath)
            permanentUrl = urlData.publicUrl
          } else {
            console.error("[generateThumbnailImages] storage upload failed:", storageErr.message)
          }
        }
      } catch (dlErr) {
        console.error("[generateThumbnailImages] image download failed:", dlErr)
      }

      // Save to assets table using permanent URL
      const { data: assetRow, error: assetErr } = await supabase
        .from("assets")
        .insert({
          type:          "image",
          url:           permanentUrl,
          filename,
          mime_type:     "image/png",
          size_bytes:    null,
          alt_text:      "AI generated thumbnail",
          attached_to:   null,
          uploaded_by:   "thumbnail_studio_openai",
          producer_slug: producerSlug ?? null,
          status:        "ready",
          tags:          ["thumbnail", "ai-generated", "openai"],
        })
        .select("id")
        .single()

      if (assetErr) {
        console.error("[generateThumbnailImages] asset insert failed:", assetErr.message)
        continue
      }

      const assetId = (assetRow as { id: string }).id

      // Record in thumbnail_assets for the library
      await supabase.from("thumbnail_assets").insert({
        producer_slug:        producerSlug ?? null,
        image_url:            permanentUrl,
        prompt_used:          img.revisedPrompt ?? prompt,
        asset_id:             assetId,
        name:                 `AI Generated — ${new Date().toLocaleDateString()}`,
        linked_upload_job_id: null,
      })

      // Attach as a version to the project if specified; return real DB id
      let versionId: string | undefined
      if (projectId) {
        const { data: versionRow } = await supabase
          .from("thumbnail_versions")
          .insert({
            project_id:     projectId,
            image_url:      permanentUrl,
            asset_id:       assetId,
            prompt:         img.revisedPrompt ?? prompt,
            provider:       "openai",
            style_bucket:   null,
            version_number: nextVersionNum++,
            notes:          outputMetaJson ?? null,
          })
          .select("id")
          .single()
        versionId = (versionRow as { id: string } | null)?.id
      }

      images.push({ imageUrl: permanentUrl, assetId, versionId, revisedPrompt: img.revisedPrompt })
    }

    if (images.length === 0) {
      return { error: "No images were generated. Check the prompt and try again." }
    }

    return { images }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return { error: `Generation failed: ${msg}` }
  }
}
