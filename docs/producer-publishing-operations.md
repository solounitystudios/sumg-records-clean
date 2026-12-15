# Producer publishing operations — December 14, 2026 (Eastern)

## Verified baseline (read-only)
- Two active channels: nightwire and deadzone310, configured cadence 3/day each. Both have stored refresh credentials; recorded access-token expiry dates are past. Refresh and current private upload are not verified.
- Three job rows: two uploaded (NightWire, Apr 30 and May 2), one cancelled. No queued uploads or audio inbox items. Two NightWire audio assets plus eight unassigned audio assets, two unassigned video assets; no rights clearance inferred.
- Cron logs on Dec 14/15 show the processor firing every 5 minutes and processing zero jobs. Last recorded render-worker event September 10 Eastern. Railway SUMG production service last deployment failed, no active dedicated worker verified. Do not restart or deploy paid compute without approval.
- Existing uploader forces private videos and rejects public/scheduled publication. Preserve this security decision.

## Changes staged
- Claim only due scheduled jobs for active channels, atomic conditional claim, database receipt checks; quarantine ambiguous interrupted uploads. Render requeue is restricted to render failures without a video ID.
- Scheduler counts in-progress slots, checks query errors and confirms schedule writes. Cron runs scheduler before processor. These measures do not guarantee global daily limits under arbitrary overlapping scheduler invocations; a transactional per-channel quota and end-to-end test remain required.
- Optional bounded worker mode WORKER_BATCH_LIMIT=1..20 exits on empty queue or cap. Existing polling remains default. No worker activation.
- Public producer profile, news journal and remaining public page polish; roster excludes Marrick but keeps catalog identity and records.

## Initial publishing plan (proposed, not activated)
Start with NightWire and DeadZone 310, three distinct rights-cleared instrumentals per channel/day (six total). Prepare full-length 1080p MP4s with individually appropriate licensed artwork, audio mastering, metadata, credits, BPM/key when measured, licensing CTA, thumbnail, and disclosure when required. Batch a 7-day backlog of 42 videos; publish at 9am, 2pm, 7pm Eastern subject to audience analytics. Separate upload scheduling (UTC currently) from publication timing; owner reviews and schedules private uploads in YouTube Studio until an approved public publishing workflow exists. Do not publish automatically, fabricate music or use unlicensed pool audio. Avoid repetitive or template-only mass production. Quota and per-channel upload limits must be verified in Google Cloud and YouTube Studio. Add other producer channels only when identity, rights and OAuth mapping are verified.

## Shared enterprise architecture (proposal)
One media control plane, existing queue + isolated tenant/channel/brand identifiers and access permissions. Company Brain tracks jobs, costs and evidence, not raw credentials. SUMG uploads prerecorded instrumentals; AI1 Radio and Frequency stream only cleared content (Live365 permission is not assumed to transfer); AI1 Entertainment uses original shows and clips; PersonaWorks supplies existing RTMP/streaming capabilities separately; fashion, Night Shift, Solounity and photography use campaign-specific clips and product stories; FLOW, Perks, Klooiee and SplitProof use tutorials/product updates when needed. Do not duplicate infrastructure or route all brands through one channel. No shared database migration or live publishing without review.

## Release gates
1. Verify all latest CI and preview pages. 2. Verify approved audio, thumbnail and intended channel. 3. Run a single bounded render on authorized capacity; confirm MP4 duration, audio, file and job status. 4. Test OAuth and one private upload, compare ID with Studio, check thumbnail and rights. 5. Review duplicate protection, daily quota and public publication approval. 6. Scale gradually. No new spending or subscriptions authorized by this document.

## Follow-up: instrumental analysis and renderer hardening
- Existing inbox scorer now bounds downloads to 50 MB and 30 seconds, restricts input to the configured SUMG Supabase storage origin, stores SHA-256 for exact-file comparison, and labels BPM/key as embedded tags, not signal-derived estimates. Vocal presence and rights remain unverified. Scoring is heuristic, not predicted audience performance. High-score auto-approval is disabled; review is required.
- Job creation fails if the producer has no active authorized channel or a reviewed title. Existing archive/approval and private-only upload policies remain.
- Renderer uses 24 fps H.264/AAC and a neutral SUMG label instead of an unsupported FREE BEAT claim; bounded FFmpeg timeout, unique temporary directories, download timeouts, and conditional completion receipts. Interrupted renders are quarantined for review rather than silently retried.
- Local synthetic smoke test: FFmpeg output H.264 1920x1080 at 24 fps, AAC, 3.000 seconds. This is not an actual SUMG recording or an end-to-end worker/upload test.
- Database inspection still shows 10 audio candidates (2 NightWire, 8 unassigned); existing inbox asset_id index is nonunique. Transactional intake deduplication and per-channel quota enforcement are remaining gates. SHA-256 matches exact file bytes only; acoustic fingerprinting and measured BPM/key/vocal detection are separate future steps. Do not treat tags or technical scores as authorship, commercial clearance or registration approval.
- Existing storage and public URL policy is unchanged; confirm approved assets and private storage access before production rendering. No Railway compute activation, database writes, publication or distribution registrations performed.

## Motion video focus
- Worker uses animated waveform over artwork by default; explicit clip + instrumental mode loops the video to match audio and maps only the instrumental audio stream. No camera animation added by renderer. Output 1920x1080, 24fps, H.264/AAC MP4.
- For a single approved pilot on already-authorized compute: WORKER_BATCH_LIMIT=1, WORKER_TARGET_JOB_ID=<specific queued job UUID>, WORKER_VISUAL_ASSET_ID=<approved standalone video asset ID>. The clip override cannot affect unrelated jobs. No schema migration required. Do not use past rendered uploads as clip inputs. Per-job clip selector for mass batch mode remains future work.
- Local FFmpeg fixture tests: 2s moving clip with 880Hz embedded audio + 6s 440Hz WAV produced a 6s H.264/AAC file at 1920x1080/24fps, dominant output 440Hz. Artwork+waveform mode also produced six seconds of video/audio. Synthetic fixtures, not real producer uploads.
- Live database contains two historical rendered MP4s only; no standalone approved visual clips located. The actual source MP3 could not be retrieved by the local execution environment. No Railway restart, upload or publish performed. No additional purchases.
