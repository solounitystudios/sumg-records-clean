import test from "node:test";
import assert from "node:assert/strict";
import { parseNoteInput } from "./editorial-notes-input";
import { publicVerifiedSongs } from "./verified";
function form(intent:string){
 const s=publicVerifiedSongs()[0];const f=new FormData();
 for(const [k,v] of Object.entries({recording_slug:s.slug,recording_id:s.id,intent,title:"Track story",body:"Reviewed text"}))f.set(k,v);
 return f;
}
test("draft is accepted, publication requires explicit approval",()=>{
 assert.equal(parseNoteInput(form("draft"))?.intent,"draft");
 const f=form("published");assert.equal(parseNoteInput(f),null);f.set("approve","yes");assert.equal(parseNoteInput(f)?.intent,"published");
});
test("rejects invalid identity, action and oversized or empty text",()=>{
 const f=form("draft");f.set("recording_id","other");assert.equal(parseNoteInput(f),null);
 assert.equal(parseNoteInput(form("unknown")),null);
 const g=form("draft");g.set("body","x".repeat(5001));assert.equal(parseNoteInput(g),null);g.set("body"," ");assert.equal(parseNoteInput(g),null);
});
