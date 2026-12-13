import Link from "next/link";

export function SourceHold({ title, intro, artist = false }: { title: string; intro?: string; artist?: boolean }) {
  return (
    <main className="mx-auto max-w-5xl px-6 py-10 md:px-10">
      <p className="mb-3 font-mono text-xs uppercase tracking-widest text-[#edc78d]">SUMG Records / Source review</p>
      <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-3 max-w-prose text-white/75">{intro ?? "This view only publishes metrics supported by a reconciled source statement."}</p>
      <section className="mt-8 border border-[#b19874] bg-[#1e1813] p-6">
        <h2 className="text-2xl font-semibold text-[#fae3bd]">Awaiting verified statements</h2>
        <p className="mt-3 max-w-prose leading-relaxed text-white/80">Unverified legacy totals are not shown here. An unavailable figure is not zero. No historical records were deleted.</p>
        <div className="mt-6 flex flex-wrap gap-5 text-sm font-semibold">
          {artist ? <Link href="/dashboard" className="underline underline-offset-4">Artist dashboard</Link> : <>
            <Link href="/admin/command-center#data-health" className="underline underline-offset-4">Data Health</Link>
            <Link href="/admin/imports" className="underline underline-offset-4">Review source files</Link>
            <Link href="/admin/finance" className="underline underline-offset-4">Open manual ledger</Link>
          </>}
        </div>
      </section>
    </main>
  );
}
