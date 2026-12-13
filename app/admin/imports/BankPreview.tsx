"use client";
import { useActionState } from "react";
import { previewOfficialBankFile, type BankPreviewState } from "./bank-preview-action";
const start: BankPreviewState = {};
export function BankPreview(){
  const [state,action,pending]=useActionState(previewOfficialBankFile,start);
  const d=state.data;
  return <section className="my-8 border border-[#b19874] bg-[#1e1813] p-5" aria-labelledby="bank-preview">
    <h2 id="bank-preview" className="text-xl font-semibold text-[#fae3bd]">DistroKid Bank · statement preview</h2>
    <p className="mt-2 text-sm text-white/80">Owner review only. The file is validated and fingerprinted, not retained or posted to the ledger. Earnings reflect this export only, not label-wide revenue or payout activity. Quantity is not automatically streams.</p>
    <form action={action} className="mt-4 space-y-3">
      <label className="block" htmlFor="bank-file">Official Bank Detail export (CSV or TSV, under 2 MB)</label>
      <p className="text-xs text-white/70" id="bank-file-hint">If DistroKid downloaded a ZIP, tap it in the iPad Files app to unpack it, then select the CSV inside.</p>
      <input aria-describedby="bank-file-hint" className="block w-full" id="bank-file" name="bankFile" type="file" accept=".csv,.tsv,text/csv,text/tab-separated-values" required />
      <button disabled={pending} className="min-h-11 border border-white/40 px-4 font-semibold" type="submit">{pending?"Checking…":"Preview without saving"}</button>
    </form>
    {state.error && <p className="mt-3 text-[#ffd9a5]" role="alert">{state.error}</p>}
    {d && <div className="mt-4 border-t border-white/25 pt-4 text-sm" role="status">
      <p className="font-semibold text-[#fae3bd]">{d.reportedEarningsUsd===null?"Review needed · Totals withheld":"Parsed · Not yet reconciled"}</p>
      <p className="mt-2">Rows {d.rows} · Rejected {d.invalid} · Exact repeats held {d.duplicates} · Without recording ID {d.withoutRecording} · Distinct ISRCs {d.exactRecordingIds} · Distinct UPCs {d.exactReleaseIds} · Rows without UPC {d.withoutRelease}</p>
      <p>Sale months: {d.firstSalesMonth??"Unavailable"} to {d.lastSalesMonth??"Unavailable"}.</p>
      <p>Reporting dates: {d.firstReportingDate??"Unavailable"} to {d.latestReportingDate??"Unavailable"}. Dates inserted: {d.firstInsertedDate??"Unavailable"} to {d.lastInsertedDate??"Unavailable"}.</p>
      <p>Reported units: {d.reportedUnits??"Unavailable"} · Reported USD earnings: {d.reportedEarningsUsd??"Unavailable"}.</p>
      <p>Songwriter royalties withheld: {d.reportedWithheldUsd??"Unavailable"} · Recoup: {d.reportedRecoupUsd??"Unavailable"}. Separate fields; not subtracted again.</p>
      {[["Sale month",d.breakdowns.saleMonth],["Store",d.breakdowns.store],["Country of sale (source codes)",d.breakdowns.country],["Source type",d.breakdowns.sourceType]].map(([label, list])=>
        typeof label==="string" && typeof list!=="string" && list.length>0 && <details className="my-3 border border-white/25 p-3" key={label}>
          <summary className="cursor-pointer font-medium">{label} breakdown</summary>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-left">
              <caption className="sr-only">Reported {label} breakdown</caption>
              <thead><tr><th scope="col">{label}</th><th scope="col">Rows</th><th scope="col">Units</th><th scope="col">Earnings (USD)</th></tr></thead>
              <tbody>{list.map(row=><tr className="border-t border-white/15" key={row.label}><th className="p-2 font-normal" scope="row">{row.label}</th><td className="p-2">{row.rows}</td><td className="p-2">{row.units}</td><td className="p-2 tabular-nums">{row.reportedEarningsUsd}</td></tr>)}</tbody>
            </table>
          </div>
        </details>)}
      <p>CSV/TSV SHA-256: <code className="break-all">{d.fingerprint}</code></p>
    </div>}
  </section>;
}
