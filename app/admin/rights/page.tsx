import Link from "next/link"
import { requireAdmin } from "@/lib/auth"
import { supabase } from "@/lib/db/supabase"
import { showCount } from "@/lib/catalog/metric-evidence"
import { summarizeRightsEvidence } from "@/lib/catalog/rights-evidence-summary"

export const dynamic = "force-dynamic"
export const metadata = {title:"Rights evidence — SUMG Admin",robots:{index:false,follow:false}}

function CountCard({label,value}: {label:string;value:number|null}) {
  return <div className="border border-white/15 bg-[#121618] p-4">
    <dt className="text-sm text-white/75">{label}</dt>
    <dd className="mt-1 text-xl font-semibold tabular-nums">{showCount(value)}</dd>
  </div>
}
function LocalStatuses({heading,statuses}:{heading:string;statuses:{label:string;count:number}[]|null}) {
  return <div className="border border-white/15 p-4">
    <h3 className="font-semibold">{heading}</h3>
    {statuses===null?<p className="mt-2 text-sm text-white/70">Unavailable</p>:statuses.length===0?
      <p className="mt-2 text-sm text-white/70">No local song rows to check.</p>:
      <dl className="mt-2 space-y-2">{statuses.map(item=><div className="flex justify-between gap-3 text-sm" key={item.label}>
        <dt className="text-white/75">{item.label}</dt><dd className="tabular-nums">{showCount(item.count)}</dd>
      </div>)}</dl>}
  </div>
}
export default async function RightsPage() {
  await requireAdmin()
  const [songs,releases,publishingWorks,publishingLinked,catalogWorks,catalogRecordings,rightsRecords] = await Promise.all([
    supabase.from("songs").select("slug,title,release_slug,isrc,rights_metadata",{count:"exact"}).order("slug"),
    supabase.from("releases").select("slug,title,upc,rights_metadata,distribution_record,provider_config",{count:"exact"}).order("slug"),
    supabase.from("publishing_works").select("id",{count:"exact",head:true}),
    supabase.from("publishing_works").select("id",{count:"exact",head:true}).not("song_id","is",null),
    supabase.from("catalog_works").select("id",{count:"exact",head:true}),
    supabase.from("catalog_recordings").select("id",{count:"exact",head:true}),
    supabase.from("catalog_rights_records").select("id",{count:"exact",head:true}),
  ])
  const stats=summarizeRightsEvidence({songs,releases,publishingWorks,publishingLinked,catalogWorks,catalogRecordings,rightsRecords})
  const scopeCard=[
    ["Internal song rows",stats.songCount],["Song rows with a valid-format ISRC",stats.validIsrcRows],
    ["Distinct internal ISRCs",stats.distinctIsrcs],["Song rows linked to an internal release",stats.songLinks],
    ["Internal release rows",stats.releaseCount],["Release rows with a usable local UPC",stats.upcRows],
    ["Release rows with conflicting UPC fields",stats.upcConflicts],["Song rows with local rights fields",stats.rowsWithRights],
    ["Song rows with local writer-credit entries",stats.writerRows],
  ] as const
  const linksCard=[
    ["Local publishing work rows",stats.publishingWorks],["Publishing rows with a linked song",stats.publishingLinked],
    ["Catalog work rows",stats.catalogWorks],["Catalog recording rows",stats.catalogRecordings],
    ["Catalog rights policy records",stats.rightsRecords],
  ] as const
  return <main className="max-w-5xl px-6 py-8">
    <header className="mb-8 border-b border-white/20 pb-6">
      <p className="text-xs uppercase tracking-[.18em] text-white/70">SUMG Records / Catalog Operations</p>
      <h1 className="mt-2 text-3xl font-semibold">Rights evidence</h1>
      <p className="mt-3 max-w-3xl text-sm text-white/80">This page shows what’s recorded in the SUMG database. An empty field is not a draft, a rejected filing, or a missing external registration. A valid-format code is not proof of ownership or clearance.</p>
    </header>
    <section className="mb-8" aria-labelledby="internal-catalog">
      <h2 id="internal-catalog" className="text-lg font-semibold">Internal catalog</h2>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {scopeCard.map(([label,value])=><CountCard key={label} label={label} value={value}/>)}
      </dl>
    </section>
    <section className="mb-8" aria-labelledby="evidence-links">
      <h2 id="evidence-links" className="text-lg font-semibold">Internal rights linkage</h2>
      <p className="mt-2 text-sm text-white/75">A work number identifies a composition. An ISRC identifies a recording. A UPC identifies a release. They aren’t interchangeable. Title matches are review leads, not verified links.</p>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {linksCard.map(([label,value])=><CountCard key={label} label={label} value={value}/>)}
      </dl>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <LocalStatuses heading="Composition status, as entered locally" statuses={stats.composition}/>
        <LocalStatuses heading="SoundExchange status, as entered locally" statuses={stats.soundExchange}/>
      </div>
    </section>
    <section className="mb-8" aria-labelledby="internal-release-details">
      <h2 id="internal-release-details" className="text-lg font-semibold">Local release details</h2>
      {stats.distributionRows===null?<p className="mt-2 text-sm text-white/75">The complete release data could not be read. Unavailable figures are not zero.</p>
      :stats.distributionRows.length===0?<p className="mt-2 text-sm text-white/75">No internal release rows yet.</p>
      :<details className="mt-3 border border-white/15 px-4 py-3">
        <summary className="cursor-pointer font-medium">Review release rows</summary>
        <ul className="mt-3 divide-y divide-white/15">{stats.distributionRows.map(r=><li className="grid gap-2 py-3 sm:grid-cols-3" key={r.slug}>
          <strong>{r.title}</strong><span className="text-sm text-white/80">UPC: {r.upc??r.upcState}</span>
          <span className="text-sm text-white/80">Distributor: {r.distributor??"Not recorded"} · Submission: {r.submission??"Not recorded"}</span>
        </li>)}</ul>
      </details>}
    </section>
    <section className="border-t border-white/20 pt-5" aria-labelledby="outside-records">
      <h2 id="outside-records" className="text-lg font-semibold">Official source checks</h2>
      <p className="mt-2 max-w-3xl text-sm text-white/80">BMI, distributor, MLC, Songtrust, and SoundExchange records aren’t reconciled into this dashboard. Compare source records before filing or changing anything: review the work number or ISWC with writer and publisher evidence, check the exact ISRC and version, then verify the release UPC. Don’t create duplicate registrations.</p>
      <div className="mt-3 flex flex-wrap gap-4 text-sm">
        <Link className="underline underline-offset-4" href="/admin/publishing">Open internal publishing register</Link>
        <Link className="underline underline-offset-4" href="/admin/imports">Open imports and Bank preflight</Link>
      </div>
      <ul className="mt-4 flex flex-wrap gap-3 text-sm">
        {[
          ["BMI Online Services","https://www.bmi.com/login"],
          ["DistroKid Bank","https://distrokid.com/bank"],
          ["The MLC","https://www.themlc.com/"],
          ["Songtrust login and support","https://help.songtrust.com/"],
          ["SoundExchange Direct","https://sxdirect.soundexchange.com/"],
        ].map(([label,url])=><li key={label}><a className="inline-flex min-h-11 items-center border border-white/30 px-3" href={url} target="_blank" rel="noopener noreferrer">{label}<span className="sr-only"> (opens in a new tab)</span></a></li>)}
      </ul>
    </section>
  </main>
}
