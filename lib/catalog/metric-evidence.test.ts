import assert from "node:assert/strict";
import test from "node:test";
import { exactCount, showCount } from "./metric-evidence";
test("missing and failed source counts never render as zero", () => {
  for (const x of [null, {}, {count:null}, {count:0,error:"denied"}, {count:NaN}, {count:-1}, {count:4.8}]) {
    assert.equal(showCount(exactCount(x)), "Unavailable");
  }
  assert.equal(showCount(exactCount({count:0,error:null})), "0");
  assert.equal(showCount(exactCount({count:32})), "32");
});
