import assert from "node:assert/strict";
import test from "node:test";
import { previewBankFile } from "./bank-statement-preview";
const head='Reporting Date,Sale Month,Store,Artist,Title,ISRC,UPC,Quantity,Earnings (USD)\r\n';
const row='12/10/2026,2026-09,Example DSP,Example Artist,"Title, Live",QTAJF2692975,721985658016,2,0.0100502\r\n';
const bytes=(s:string)=>new TextEncoder().encode(s);
test("statement preview handles quoted data, exact decimals and repeat fingerprints",()=>{
 const a=previewBankFile(bytes(head+row));
 assert.equal(a.reportedEarningsUsd,"0.0100502");
 assert.equal(a.reportedUnits,"2");
 assert.equal(a.latestReportingDate,"2026-12-10");
 assert.equal(a.firstSalesMonth,"2026-09");
 assert.equal(a.exactRecordingIds,1);
 assert.equal(previewBankFile(bytes(head+row)).fingerprint,a.fingerprint);
});
test("repeated or invalid rows block totals; missing is not zero",()=>{
 const d=previewBankFile(bytes(head+row+row));assert.equal(d.duplicates,1);assert.equal(d.reportedEarningsUsd,null);
 const bad=previewBankFile(bytes(head+row.replace("0.0100502","1.0bad")));assert.equal(bad.invalid,1);assert.equal(bad.reportedUnits,null);
 const empty=previewBankFile(bytes(head));assert.equal(empty.reportedEarningsUsd,null);
 const zero=previewBankFile(bytes(head+row.replace("0.0100502","0").replace(",2,0",",0,0")));assert.equal(zero.reportedEarningsUsd,"0.00");
});
test("compatibility does not accept ambiguous currencies, invalid dates or unclosed quoted fields",()=>{
 assert.throws(()=>previewBankFile(bytes(head.replace("Earnings (USD)","EUR")+row)));
 assert.throws(()=>previewBankFile(bytes(head+row.replace('"Title, Live"','"Title, Live'))));
 assert.equal(previewBankFile(bytes(head+row.replace("12/10/2026","2/30/2026"))).invalid,1);
});

const officialHead = "Date Inserted,Reporting Date,Sale Month,Store,Artist,Title,ISRC,UPC,Quantity,Team Percentage,Source Type,Country of Sale,Songwriter Royalties Withheld (USD),Earnings (USD),Recoup (USD)\n";
const original = "2026-11-20,2026-11-12,2026-08,Example Store,Example Artist,Example Song,USABC2600001,012345678901,3,100,Example Source,US,0.00000,0.000000123457,\n";
const adjustment = "2026-12-20,2026-12-12,09/2026,Example Store,Example Artist,Example Song,USABC2600001,012345678901,-1,50,Example Source,,0,-0.000000000001,\n";

test("official format preserves signed 12-digit exactness, dates and reconcilable dimensions",()=>{
  const p=previewBankFile(bytes(officialHead+original+adjustment));
  assert.equal(p.invalid,0); assert.equal(p.duplicates,0);
  assert.equal(p.reportedEarningsUsd,"0.000000123456");
  assert.equal(p.reportedUnits,"2");
  assert.equal(p.reportedWithheldUsd,"0.00");
  assert.equal(p.reportedRecoupUsd,null);
  assert.equal(p.firstInsertedDate,"2026-11-20");
  assert.equal(p.latestReportingDate,"2026-12-12");
  assert.equal(p.exactReleaseIds,1);
  assert.deepEqual(p.breakdowns.saleMonth.map(r=>[r.label,r.units]),[["2026-08","3"],["2026-09","-1"]]);
  assert.equal(p.breakdowns.store[0].reportedEarningsUsd,p.reportedEarningsUsd);
  assert.equal(p.breakdowns.sourceType[0].rows,2);
  assert.equal(p.breakdowns.country.find(r=>r.label==="Not supplied")?.rows,1);
  assert.doesNotMatch(JSON.stringify(p),/Example Artist|Example Song|USABC2600001|012345678901/);
});
test("rejects ambiguous aliases and invalid optional official fields without yielding partial aggregates",()=>{
  assert.throws(()=>previewBankFile(bytes(head.trimEnd()+",Report Date\n"+row.trimEnd()+",2026-03-01\n")));
  for(const r of [original.replace(",100,",",101,"),original.replace("2026-11-20","2026-11-31"),original.replace("0.00000,","NA,")]){
    const p=previewBankFile(bytes(officialHead+r+adjustment));
    assert.equal(p.invalid,1);
    assert.equal(p.reportedEarningsUsd,null);
    assert.equal(p.reportedWithheldUsd,null);
    assert.equal(p.firstSalesMonth,null);
    assert.deepEqual(p.breakdowns.store,[]);
  }
});
test("TSV with UTF-8 BOM works; no loss at 18 places; excess precision does not round",()=>{
  const t=previewBankFile(bytes("\uFEFF"+head.replace(/,/g,"\t")+row.replace('"Title, Live"','"Title, Live"').replace(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/g,"\t").replace("0.0100502","0.000000000000000001")));
  assert.equal(t.reportedEarningsUsd,"0.000000000000000001");
  const oversized=previewBankFile(bytes(head+row.replace("0.0100502","0.0000000000000000001")));
  assert.equal(oversized.reportedEarningsUsd,null);
});
test("caps oversized input, non-UTF8 bytes, and group cardinality",()=>{
  assert.throws(()=>previewBankFile(new Uint8Array(2_000_001)));
  assert.throws(()=>previewBankFile(Uint8Array.from([255,255,255])));
  assert.throws(()=>previewBankFile(bytes(head+Array.from({length:251},(_,i)=>row.replace("Example DSP","Store "+i)).join(""))),/Too many unique groups/);
});
