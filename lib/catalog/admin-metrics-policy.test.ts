import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read = (p:string) => readFileSync(p,"utf8");
test("legacy royalty aggregates are not consumed by audited admin and artist views",()=>{
 const paths=["app/admin/page.tsx","app/admin/command-center/page.tsx","app/admin/revenue/page.tsx","app/admin/royalties/page.tsx","app/admin/analytics/page.tsx","app/admin/intelligence/page.tsx","app/dashboard/page.tsx","app/dashboard/royalties/page.tsx"];
 for(const p of paths)assert.doesNotMatch(read(p), /getRoyalties\(|from\("royalties"\)|2026-Q1|formatRevenue\(/,p);
 assert.doesNotMatch(read(paths[1]),/\bLIVE\b|from\("finance_transactions"\)|from\("songs"\)\.select\("streams"\)/);
 assert.match(read(paths[1]),/exactCount\(/);
});
test("Bank preview does not write or change catalogue, and legacy importer routes statement headers away from catalogue writes",()=>{
 const src=read("app/admin/imports/bank-preview-action.ts");
 assert.match(src,/await requireAdmin\(\)/);assert.doesNotMatch(src,/supabase|\.insert|\.update|\.delete/);
 const loader=read("app/actions/imports.ts");
 assert.match(loader,/Bank earnings reports must use the read-only Bank Detail preview/);
 assert.ok(loader.indexOf("Bank earnings reports")<loader.indexOf("const rows = parseDistroRows"));
});
