import assert from "node:assert/strict";
import test from "node:test";
import { summarizeRightsEvidence, type Song, type Release } from "./rights-evidence-summary";
const zero={count:0}, read=<T>(data:T[])=>({count:data.length,data});
const missing={count:null,data:null,error:"source failed"};
const start={songs:read<Song>([]),releases:read<Release>([]),publishingWorks:zero,publishingLinked:zero,catalogWorks:zero,catalogRecordings:zero,rightsRecords:zero};
const song:Song={slug:"one",title:"Synthetic",release_slug:"a",isrc:"USABC2600001",rights_metadata:{}};
const release:Release={slug:"a",title:"Synthetic",upc:"012345678901",rights_metadata:null,distribution_record:{},provider_config:{}};

test("absent local status never means draft, unregistered or cleared",()=>{
 const s=summarizeRightsEvidence({...start,songs:read([song]),releases:read([release])});
 assert.deepEqual(s.composition,[{label:"Not recorded",count:1}]);
 assert.deepEqual(s.soundExchange,[{label:"Not recorded",count:1}]);
 assert.equal(s.songLinks,1);assert.equal(s.upcRows,1);assert.equal(s.rowsWithRights,0);
});
test("explicit local statuses and duplicate recording rows remain distinct observations",()=>{
 const s=summarizeRightsEvidence({...start,songs:read([song,{...song,slug:"two",rights_metadata:{compositionStatus:"draft",soundExchangeStatus:"not_registered"}}])});
 assert.equal(s.validIsrcRows,2);assert.equal(s.distinctIsrcs,1);
 assert.deepEqual(s.composition,[{label:"Not recorded",count:1},{label:"draft",count:1}]);
 assert.deepEqual(s.soundExchange,[{label:"Not recorded",count:1},{label:"not registered",count:1}]);
});
test("failed or partial reads hold computed values; a proven empty result is truly zero",()=>{
 const s=summarizeRightsEvidence({...start,songs:{count:1001,data:[song]},releases:missing,publishingWorks:missing});
 assert.equal(s.songCount,1001);assert.equal(s.validIsrcRows,null);assert.equal(s.composition,null);
 assert.equal(s.upcRows,null);assert.equal(s.publishingWorks,null);
 assert.equal(s.catalogWorks,0);assert.equal(summarizeRightsEvidence(start).validIsrcRows,0);
});
test("local UPC conflicts are held rather than picking one silently",()=>{
 const s=summarizeRightsEvidence({...start,releases:read([{...release,distribution_record:{upc:"098765432109"}}])});
 assert.equal(s.upcConflicts,1);assert.equal(s.upcRows,0);assert.equal(s.distributionRows?.[0].upc,null);
});
