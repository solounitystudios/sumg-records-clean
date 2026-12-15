# SUMG Records — Visual Technology Roadmap

## Phase 1 — cinematic discovery (this branch)

- TypeScript / React / Next.js App Router: server-fetch published catalog; send only public display fields to the client component.
- CSS and Tailwind: responsive black/gold art direction, large typography and touch targets.
- WebGL and GLSL: procedural decorative signal field, device pixel ratio cap, pause offscreen and in background tabs; resource cleanup and static fallback.
- SVG: record grooves and decorative interface geometry; not a chart or audio visualization.
- React state: previous/next release, real release links and explicit motion toggle.
- Accessibility: reduced-motion media query, keyboard buttons and links, visible focus, polite release announcements, tablet navigation and inert closed menu.
- No audio autoplay, no claims of audio playback, no new packages, paid services, database changes or rights changes.

## Next phases (proposed, not implemented)

| Surface | Technology candidates | Interaction / outcome |
| --- | --- | --- |
| Homepage and release campaigns | GSAP + ScrollTrigger, Motion, CSS View Transitions | Choreographed story sections, reversible transitions, static fallback |
| Artist worlds | Three.js / React Three Fiber, WebGL, optional WebGPU/WGSL | Interactive artist environments linked to verified profiles |
| Release vault | CSS/SVG, Motion, virtualized lists | Search, filter, group by artist and format; preserve existing catalog work |
| Music player | Web Audio API, Canvas, AudioWorklet | User-initiated playback and waveform from rights-cleared audio only |
| Producer network | D3, Cytoscape.js or React Flow | Explore verified collaborations, credits and production relationships |
| Label admin | React Flow, D3, ECharts, Rive | Explain release workflow, rights gaps, tasks and their real states |
| Artist portal | SVG, Rive, accessible chart library | Explain verified performance and royalty data without invented numbers |
| AI assistant | Streaming AI SDK, explicit permissioned tools | Explain catalog and operations, distinguish verified evidence and inference |
| Live events | Supabase Realtime, existing service telemetry | Actual events only; timestamp and stale indicators |
| Brand / merch | Blender, glTF, optional model-viewer | Product exploration with approved imagery and actual availability |
| Mobile | Responsive web/PWA first; native only if justified | Accessible touch navigation and low-power fallback |

## Integration gates

- Do not install every visual library. Select one library per job; pin versions and update the lockfile together.
- No remote CDN script injection; verify licensing and bundle cost.
- Coordinate with open catalog PR #29; do not replace pending release availability improvements.
- Public pages must never expose private artist metadata, contracts, royalties, credentials or drafts.
- Never depict a fictional agent, metric, audio playback, purchase or release as live.
- Test npm ci, npm run typecheck, npm run lint, npm test and npm run build in a trusted environment before merge.
- Browser test iPhone/iPad portrait and landscape, desktop, reduced motion, keyboard navigation, disabled WebGL, missing artwork and empty catalog.
- Verify links and CMS data in a preview; validate no console errors and compare performance to baseline.
- No production deployment until checks and review pass.

This roadmap adapts the Visual Technology Master Encyclopedia; it is a project-specific implementation guide, not a claim that the full registry is installed.

## Phase 2 — public discovery (implemented on this branch)

- /vault: independent interactive gallery and list view with search, artist and format filters, selection inspector, pagination, and real release-detail links. The regular /releases route remains untouched because PR #29 owns its pending browse changes.
- /artists: selectable artist worlds use existing public portraits and bios, an editorial color palette, SVG geometry, and published release counts. Existing profile routes remain authoritative.
- /producers: selectable catalog credit visualizer shows explicitly linked release-level producer credits only; zero links is not evidence of zero career credits. Existing profile pages remain available.
- Native React, SVG, CSS and Tailwind were selected for these screens instead of adding GSAP, Three.js or a graph library without a demonstrated need. The homepage already uses WebGL/GLSL. Advanced libraries remain optional future candidates.
- Do not merge PR #32 before reconciling the overlapping app/page.tsx changes in PRs #29 and #30. Preserve B.O.B. spotlight and existing release availability fixes; no force pushes.
- QA: test empty data, missing covers, filters, pagination, selected card, mobile portrait/landscape, keyboard focus, credit counts and navigation. No new dependencies or database changes.

## Integration checkpoint
The original PR #32 remains preserved. The new integration branch starts from PR #33 and reuses only presentation components. Do not replace the production-derived canonical catalog or current security/navigation code with the older branch's reconciliation layer.
