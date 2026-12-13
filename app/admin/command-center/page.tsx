import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { supabase } from "@/lib/db/supabase";
import { exactCount, showCount } from "@/lib/catalog/metric-evidence";

export const dynamic = "force-dynamic";
export const metadata = { title: "Command Center — SUMG Admin" };
const review = "Requires reconciliation";
const waiting = "Awaiting import";
const unverified = "Connection unverified";

async function countOps() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { counts: Array<number | null>(9).fill(null), checked: null, latestImport: null };
  }
  const queries = [
    supabase.from("artists").select("id", { head: true, count: "exact" }).eq("status", "active"),
    supabase.from("artists").select("id", { head: true, count: "exact" }).eq("status", "archived"),
    supabase.from("releases").select("id", { head: true, count: "exact" }),
    supabase.from("releases").select("id", { head: true, count: "exact" }).eq("status", "published"),
    supabase.from("releases").select("id", { head: true, count: "exact" }).eq("status", "draft"),
    supabase.from("releases").select("id", { head: true, count: "exact" }).eq("status", "scheduled"),
    supabase.from("songs").select("id", { head: true, count: "exact" }),
    supabase.from("yt_upload_jobs").select("id", { head: true, count: "exact" }).in("status", ["pending","scheduled","needs_render","needs_asset"]),
    supabase.from("audio_inbox").select("id", { head: true, count: "exact" }).in("status", ["new_asset","needs_review","needs_metadata","needs_thumbnail","needs_render"]),
  ];
  const results = await Promise.allSettled(queries);
  const ledger = await Promise.resolve(supabase.from("import_logs").select("imported_at,import_type").order("imported_at", {ascending:false}).limit(1).maybeSingle()).catch(() => null);
  const counts = results.map(r => exactCount(r.status === "fulfilled" ? r.value : null));
  const candidate = !ledger?.error ? ledger?.data : null;
  const latestImport = candidate && typeof candidate.imported_at === "string" && Number.isFinite(Date.parse(candidate.imported_at)) ?
    candidate.imported_at : null;
  return { counts, checked: counts.some(n => n !== null) ? new Date().toISOString() : null, latestImport };
}
const ops = [
  ["Artist rows marked active", "/admin/artists?status=active"],
  ["Artist rows marked archived", "/admin/artists?status=archived"],
  ["Release rows", "/admin/releases"],
  ["Release rows marked published", "/admin/releases?status=published"],
  ["Release rows marked draft", "/admin/releases?status=draft"],
  ["Release rows marked scheduled", "/admin/releases?status=scheduled"],
  ["Song rows", "/admin/songs"],
  ["Queued YouTube job records", "/admin/youtube/queue"],
  ["Audio Inbox items pending review", "/admin/youtube/inbox"],
] as const;

const feeds = [
  ["DistroKid Bank", waiting, "Official Bank detail CSV. Separate report date, sales month, units, earnings and withdrawals.", "/admin/imports"],
  ["DistroKid catalogue", review, "ISRC and UPC reconciliation is separate from earnings and publishing.", "/admin/releases"],
  ["BMI / Songtrust / SoundExchange", waiting, "Use source statements; catalogue matches do not prove royalties or agreed splits.", "/admin/rights"],
  ["Spotify / Apple / Amazon artist analytics", waiting, "Profile links do not verify artist analytics authorization or reporting coverage.", "/admin/analytics"],
  ["YouTube reporting", unverified, "An upload entry or account link does not establish channel analytics or monetization.", "/admin/youtube/command"],
  ["Facebook / Instagram / TikTok / X", unverified, "Require the correct account and approved reporting access. No mixing artist and label audiences.", "/admin/integrations/social"],
  ["Shopify / Stripe", unverified, "No verified sales or payment statement displayed here. Separate orders, payouts, fees and refunds.", "/admin/integrations/payments"],
  ["Site analytics / Live365", unverified, "Listen links, test events and ad impressions are not streams or earnings.", "/admin/analytics"],
] as const;
const nav = [
 ["Assets and artwork","/admin/assets"],["Audio Inbox","/admin/youtube/inbox"],["Thumbnail Studio","/admin/youtube/thumbnail-studio"],
 ["Upload Queue","/admin/youtube/queue"],["Publishing Calendar","/admin/youtube/schedule"],["Catalog checks","/admin/intelligence"],
 ["Releases","/admin/releases"],["Royalties","/admin/royalties"],["Financial ledger","/admin/finance"],["Activity log","/admin/activity"],
 ["Integration settings","/admin/integrations/music"],["Data Health","#data-health"]
] as const;

export default async function CommandCenterPage() {
  const { role } = await requireAdmin();
  const {counts,checked,latestImport}=await countOps();
  return (
    <main className="mx-auto max-w-7xl px-5 py-8 md:px-10">
      <header className="sumg-ops-mast p-5 md:p-9">
        <p className="sumg-ops-kicker">SUMG Records / Executive operations</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-6xl">Command Center</h1>
        <p className="mt-4 max-w-xl text-white/80">Only claim what the source can prove. Catalog records and reported performance stay separate.</p>
      </header>
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Verified revenue",waiting,"No reconciled source statement yet.","/admin/royalties"],
          ["Platform streams",waiting,"No verified account or coverage period yet.","/admin/analytics"],
          ["Active roster",review,"CMS status and public listings are not equivalent.","/admin/artists"],
          ["Distributor releases",review,"CMS published is not a delivery receipt.","/admin/releases"],
        ].map(([label,state,note,link])=>
          <Link key={label} href={link} className="sumg-ops-panel sumg-site-focus block p-5">
            <div className="text-sm text-white/80">{label}</div><div className="my-2 text-xl font-semibold text-[#fae3bd]">{state}</div><div className="text-sm text-white/75">{note}</div>
          </Link>
        )}
      </div>
      <section className="mt-10" aria-labelledby="operations-navigation">
        <h2 id="operations-navigation" className="text-2xl font-semibold">Open an existing workspace</h2>
        <nav aria-label="Label workspaces" className="mt-4 flex flex-wrap gap-2">
          {nav.map(([text,href])=><Link key={href} className="sumg-ops-panel sumg-site-focus inline-flex min-h-11 items-center px-3 text-sm hover:bg-white/10" href={href}>{text}</Link>)}
        </nav>
      </section>
      {role === "owner" && (
        <section className="sumg-ops-panel mt-8 p-5" aria-labelledby="design-governance">
          <p className="sumg-ops-kicker">Owner only / Design</p>
          <h2 id="design-governance" className="mt-2 text-2xl font-semibold">Creative Lab and site audit</h2>
          <p className="mt-2 text-sm text-white/80">Review design references and audit findings in their existing private workspaces.</p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
            <li><a className="sumg-site-focus inline-flex min-h-11 items-center underline underline-offset-4" href="https://chatgpt.com/space/page_78154748a9ac81918f42b581038f9816">Open Creative Lab</a></li>
            <li><a className="sumg-site-focus inline-flex min-h-11 items-center underline underline-offset-4" href="https://chatgpt.com/space/page_5833312d277481919bb9331c8d2bc0ed">Open site audit</a></li>
          </ul>
        </section>
      )}
      <section id="data-health" className="mt-12 scroll-mt-20" aria-labelledby="data-health-title">
        <p className="sumg-ops-kicker">Source coverage / private</p>
        <h2 id="data-health-title" className="mt-2 text-3xl font-semibold">Data Health</h2>
        <p className="mt-3 max-w-prose text-white/80">Legacy royalty rows are preserved but not used in totals. A stored number or configured account link is not statement proof. Reporting period and last successful financial refresh are unavailable.</p>
        <dl className="mt-5 grid gap-3 sm:grid-cols-2">
          {feeds.map(([label,status,reason,link])=><div className="sumg-ops-panel p-4" key={label}>
            <dt className="font-semibold"><Link className="underline underline-offset-4" href={link}>{label}</Link></dt>
            <dd className="mt-1 font-semibold text-[#fae3bd]">{status}</dd><dd className="mt-2 text-sm text-white/75">{reason}</dd>
          </div>)}
        </dl>
        <details className="mt-6 rounded border border-white/25 p-4">
          <summary className="cursor-pointer font-semibold">Internal database counts for reconciliation</summary>
          <p className="mt-2 text-sm text-white/80">Source: SUMG Supabase operational tables. Snapshot only. No distributor certification, audience measurement, or external activity is implied.</p>
          <p className="mt-1 text-sm text-white/70">Successful count read (UTC): {checked ? <time dateTime={checked}>{checked}</time> : "Unavailable"}. Latest recorded intake log: {latestImport ? <time dateTime={latestImport}>{latestImport}</time> : "Unavailable"}. An intake log is not a verified statement.</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {ops.map(([label,link],i)=><li key={label} className="flex justify-between gap-3 border-b border-white/15 py-2 text-sm"><Link className="underline underline-offset-4" href={link}>{label}</Link><span>{showCount(counts[i])}</span></li>)}
          </ul>
        </details>
      </section>
    </main>
  );
}
