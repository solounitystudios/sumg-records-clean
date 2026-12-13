import { test } from "node:test";
import assert from "node:assert/strict";
import { licensingInquiry, licensingUses } from "./licensing-intake";
test("licensing inquiries use the existing contact mailbox and never submit a message", () => {
  for (const [use] of licensingUses) {
    const u = new URL(licensingInquiry(use));
    assert.equal(u.protocol, "mailto:");
    assert.equal(u.pathname, "contact@sumgrecords.com");
    assert.match(u.searchParams.get("subject") || "", /SUMG licensing inquiry/);
    for (const label of [use, "exact version", "territories", "deadline", "Budget range"]) {
      assert.ok(u.searchParams.get("body")?.includes(label), label);
    }
  }
});
test("unsupported project input cannot alter the recipient or headers", () => {
  const u = new URL(licensingInquiry("Unknown\r\nBCC: other@example.test"));
  assert.equal(u.pathname, "contact@sumgrecords.com");
  assert.equal(u.searchParams.get("subject"), "SUMG licensing inquiry: Music project");
  assert.deepEqual([...u.searchParams.keys()], ["subject", "body"]);
});
