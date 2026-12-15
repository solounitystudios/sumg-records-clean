import { test } from "node:test";
import assert from "node:assert/strict";
import type { CMSRelease } from "../types";
import { publicReleaseIndex, reconcileRelease, relatedImportedReleaseSlugs, sortReleases } from "./verified-release-reconciliation";

function release(slug:string, overrides:Partial<CMSRelease>={}): CMSRelease {
  return {id:slug,slug,title:slug,artistName:"Zyson",artistSlug:"zyson",type:"Single",genre:"",releaseDate:"2026-05-05",status:"published",isVisible:true,description:"",createdAt:"",updatedAt:"",...overrides};
}
test("orders dates newest and oldest with invalid dates last",()=>{
  const rows=[release("unknown",{releaseDate:""}),release("bad",{releaseDate:"2026-02-30"}),release("old",{releaseDate:"2025-01-01"}),release("new",{releaseDate:"2026-01-01"})];
  assert.deepEqual(sortReleases(rows).map(r=>r.slug),["new","old","bad","unknown"]);
  assert.deepEqual(sortReleases(rows,"oldest").map(r=>r.slug),["old","new","bad","unknown"]);
});
test("groups a verified album only when parent exists and preserves unrelated releases",()=>{
  const parent=release("zyson-tangerine-dreams",{coverArtUrl:"https://i.scdn.co/image/existing"});
  const child=release("zyson-blue-haze");
  const other=release("unrelated",{releaseDate:"2026-06-01"});
  const rows=publicReleaseIndex([child,parent,other]);
  assert.deepEqual(rows.map(r=>r.slug),["unrelated",parent.slug]);
  assert.equal(rows[1].type,"Album");
  assert.equal(rows[1].releaseDate,"2025-11-10");
  assert.equal(rows[1].coverArtUrl,parent.coverArtUrl);
  assert.equal(publicReleaseIndex([child]).length,1);
  assert.equal(relatedImportedReleaseSlugs(parent.slug).length,16);
});
test("fills missing verified covers without overriding a changed date or artist",()=>{
  const row=release("zyson-calatrava-frio");
  assert.equal(reconcileRelease(row).releaseDate,"2026-03-06");
  assert.match(reconcileRelease(row).coverArtUrl??"",/mzstatic/);
  const changed=release(row.slug,{releaseDate:"2026-07-01"});
  assert.equal(reconcileRelease(changed),changed);
  const other=release(row.slug,{artistName:"Different artist"});
  assert.equal(reconcileRelease(other),other);
});
