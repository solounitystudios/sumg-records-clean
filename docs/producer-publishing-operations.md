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
