import Link from "next/link"
import { getArtists, getArtistBySlug } from "@/lib/db/artists"
import { getReleases, getArtistReleases } from "@/lib/db/releases"
import { requireAuth, isExecutiveRole } from "@/lib/auth"

export const metadata = { title: "Artist Dashboard — SUMG Records" }

export default async function DashboardPage() {
  const user = await requireAuth()
  const isAdmin = isExecutiveRole(user.role)
  const artistSlug = user.artistSlug ?? ""

  const [allArtists, allReleases] = await Promise.all([
    getArtists(),
    isAdmin ? getReleases() : getArtistReleases(artistSlug),
  ])

  const artists = isAdmin ? allArtists : allArtists.filter((a) => a.slug === artistSlug)
  const releases = allReleases
  const liveReleases = releases.filter((r) => r.status === "published")
  const scheduledReleases = releases.filter((r) => r.status === "scheduled")

  const artistName = isAdmin ? null : artists[0]?.name

  return (
    <main className="px-6 py-10 md:px-10">
      <div className="mb-10">
        <p className="text-xs uppercase tracking-[0.35em] text-white/35 mb-2">{isAdmin ? "Label Admin" : "Artist Portal"}</p>
        <h1 className="text-3xl font-semibold">
          {isAdmin ? "Dashboard" : artistName ?? "Dashboard"}
        </h1>
        <p className="mt-1 text-sm text-white/50">SUMG Records · Label catalogue and statement status</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-10">
        {[
          { label: "Statement revenue", value: "Awaiting import", sub: "No verified financial statement here" },
          { label: "Platform streams", value: "Awaiting import", sub: "No verified source period here" },
          { label: "Release listings", value: liveReleases.length.toString(), sub: "CMS rows marked published, not distributor releases" },
          { label: "Planned listings", value: scheduledReleases.length.toString(), sub: "Internal CMS schedule only" },
        ].map(({ label, value, sub }) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="text-xs uppercase tracking-[0.2em] text-white/35 mb-3">{label}</div>
            <div className="text-2xl font-semibold">{value}</div>
            <div className="mt-1 text-xs text-white/35">{sub}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-10">
        <div className="rounded-2xl border border-white/10 bg-[#0d1016] p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-medium">
              Statement status
            </h2>
            <Link href="/dashboard/royalties" className="text-xs text-white/65 hover:text-white transition">View royalties →</Link>
          </div>
          <p className="text-sm text-white/70">Awaiting reconciled source statements. No amount is shown until verified.</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0d1016] p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-medium">Published CMS listings</h2>
            <Link href="/dashboard/releases" className="text-xs text-white/40 hover:text-white transition">
              All releases →
            </Link>
          </div>
          {liveReleases.length === 0 ? (
            <p className="text-sm text-white/35">No CMS rows marked published in this view.</p>
          ) : (
            <div className="space-y-3">
              {liveReleases.map((release) => (
                <Link
                  key={release.id}
                  href={`/releases/${release.slug}`}
                  className="flex items-center justify-between gap-4 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="shrink-0 w-8 h-8 rounded-lg"
                      style={{
                        background: `${release.accentColor}22`,
                        border: `1px solid ${release.accentColor}44`,
                      }}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate group-hover:text-white/90 transition">{release.title}</div>
                      <div className="text-xs text-white/35">{release.artistName}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs text-white/35">{release.type}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {scheduledReleases.length > 0 && (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6">
          <h2 className="text-sm font-medium text-amber-300 mb-4">Scheduled CMS listings</h2>
          <div className="space-y-3">
            {scheduledReleases.map((release) => (
              <div key={release.id} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className="shrink-0 w-8 h-8 rounded-lg"
                    style={{
                      background: `${release.accentColor}22`,
                      border: `1px solid ${release.accentColor}44`,
                    }}
                  />
                  <div>
                    <div className="text-sm font-medium">{release.title}</div>
                    <div className="text-xs text-white/35">{release.artistName} · {release.type}</div>
                  </div>
                </div>
                <span className="text-xs text-amber-400">{release.releaseDate}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  )
}
