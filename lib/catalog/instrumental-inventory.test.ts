import test from "node:test";
import assert from "node:assert/strict";
import {scanInstrumentalInventory} from "./instrumental-inventory";
const base={id:"a",filename:"test.mp3",mime_type:"audio/mpeg",producer_slug:"nightwire",status:"ready",size_bytes:123};
test("inventory never implies an audio file is a cleared instrumental",()=>{
 const result=scanInstrumentalInventory([base,{...base,id:"b",producer_slug:null},{...base,id:"c",mime_type:"video/mp4"},{...base,id:"d",status:"archived"}],new Set(["a"]));
 assert.equal(result.length,3); assert.equal(result[0].priority,true);assert.equal(result[0].inInbox,true);assert.equal(result[1].review,"Assign producer");assert.equal(result[2].review,"Asset unavailable");assert.ok(result.every(r=>!r.distributionReady));
});

test("historical uploads and existing jobs take priority over producer assignment",()=>{
 const rows=scanInstrumentalInventory([base,{...base,id:"b",producer_slug:null},{...base,id:"c"}],new Set(),new Set(["b"]),new Set(["b","c"]));
 assert.equal(rows[1].previouslyUploaded,true);assert.match(rows[1].review,/Previously uploaded/);assert.match(rows[2].review,/Existing job/);assert.equal(rows[0].previouslyUploaded,false);
});
