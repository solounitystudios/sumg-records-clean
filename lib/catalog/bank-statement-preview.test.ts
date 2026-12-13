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
