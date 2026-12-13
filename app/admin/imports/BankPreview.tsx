"use client";
import { useActionState } from "react";
import { previewOfficialBankFile, type BankPreviewState } from "./bank-preview-action";
const start: BankPreviewState = {};
export function BankPreview(){
  const [state,action,pending]=useActionState(previewOfficialBankFile,start);
  const d=state.data;
  return <section className="my-8 border border-[#b19874] bg-[#1e1813] p-5" aria-labelledby="bank-preview">
    <h2 id="bank-preview" className="text-xl font-semibold text-[#fae3bd]">DistroKid Bank · statement preview</h2>
    <p className="mt-2 text-sm text-white/80">Owner review only. The file is validated and fingerprinted, not retained or posted to the ledger. Parsed earnings are not payouts. Quantity is not automatically streams.</p>
    <form action={action} className="mt-4 space-y-3">
      <label className="block" htmlFor="bank-file">Official Bank Detail export (CSV or TSV, under 2 MB)</label>
      <input className="block w-full" id="bank-file" name="bankFile" type="file" accept=".csv,.tsv,text/csv,text/tab-separated-values" required />
      <button disabled={pending} className="min-h-11 border border-white/40 px-4 font-semibold" type="submit">{pending?"Checking…":"Preview without saving"}</button>
    </form>
    {state.error && <p className="mt-3 text-[#ffd9a5]" role="alert">{state.error}</p>}
    {d && <div className="mt-4 border-t border-white/25 pt-4 text-sm" role="status">
      <p className="font-semibold text-[#fae3bd]">Parsed · Awaiting source verification</p>
      <p className="mt-2">Rows {d.rows} · Rejected {d.invalid} · Exact repeats held {d.duplicates} · Without recording ID {d.withoutRecording} · Exact recording IDs {d.exactRecordingIds}</p>
      <p>Sales months: {d.firstSalesMonth??"Unavailable"} to {d.lastSalesMonth??"Unavailable"}. Latest reporting date: {d.latestReportingDate??"Unavailable"}.</p>
      <p>Reported units: {d.reportedUnits??"Unavailable"} · Reported USD earnings: {d.reportedEarningsUsd??"Unavailable"}.</p>
      <p>SHA-256: <code className="break-all">{d.fingerprint}</code></p>
    </div>}
  </section>;
}
