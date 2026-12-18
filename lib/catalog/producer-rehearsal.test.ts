import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createProducerRehearsal, type RehearsalOffer } from "./producer-rehearsal";

const NOW = "2026-12-18T00:00:00.000Z";
const BUYER = "fixture-buyer";
const EVENT = "fixture-payment";
const hash = (data: Uint8Array) => createHash("sha256").update(data).digest("hex");

function fixture(index = 1) {
  const id = "fixture-track-" + index;
  const master = Buffer.from("synthetic-master:" + id);
  const stem = Buffer.from("synthetic-stem:" + id);
  const review = (subjectType: "work" | "recording"): RehearsalOffer["work"] => ({
    flags: [], source: "editor_assigned",
    rights: {
      id: id + "-rights-" + subjectType, subjectId: id + "-" + subjectType, subjectType,
      status: "cleared", ownerEntity: "fixture-owner", territory: "TEST",
      evidenceDocumentId: id + "-evidence-" + subjectType, contractId: null,
      permissions: { sync: true, distribution: true, personaworks: false, aiTraining: false },
      setBy: "fixture-reviewer", setAt: NOW, expiresAt: null,
    },
  });
  const offer: RehearsalOffer = {
    asset: { id, filename: "fixture.wav", mime_type: "audio/wav", status: "ready",
      producer_slug: "nightwire", size_bytes: master.length },
    recording: review("recording"), work: review("work"),
    scope: {
      recordingId: id + "-recording", workId: id + "-work", territory: "TEST",
      recordingSha256: hash(master), stemSha256: hash(stem), termsId: id + "-terms",
      buyer: BUYER, producer: "nightwire", cents: 1001, producerBps: 6555,
      kind: "synthetic-nonexclusive-sync", stemPermission: true, contributorsApproved: true,
    },
  };
  const lab = createProducerRehearsal(() => offer, () => NOW);
  return { id, master, stem, offer, lab };
}

test("ten isolated fixtures and no eleventh slot or reused payment", () => {
  const entries = Array.from({ length: 11 }, (_, i) => fixture(i));
  const lab = createProducerRehearsal(id => entries.find(x => x.id === id)!.offer, () => NOW);
  for (const { id, master, stem } of entries.slice(0, 10)) lab.ingest(id, master, stem);
  const last = entries[10];
  assert.throws(() => lab.ingest(last.id, last.master, last.stem));
  lab.simulatePayment(entries[0].id, BUYER, EVENT, 1001);
  assert.throws(() => lab.simulatePayment(entries[1].id, BUYER, EVENT, 1001));
  assert.equal(lab.statement().length, 1);
});

test("a duplicate receipt is idempotent, delivery is buyer-specific and single use", () => {
  const { lab, id, master, stem } = fixture();
  lab.ingest(id, master, stem);
  assert.throws(() => lab.ingest(id, master, stem));
  assert.throws(() => lab.consumeStem(EVENT, BUYER));
  assert.throws(() => lab.simulatePayment(id, BUYER, EVENT, 1000));
  const pay = () => lab.simulatePayment(id, BUYER, EVENT, 1001);
  const receipt = pay();
  assert.equal(receipt.licenseIssued, false);
  assert.match(receipt.termsHash, /^[0-9a-f]{64}$/);
  assert.deepEqual(pay(), receipt);
  assert.throws(() => lab.simulatePayment(id, BUYER, "fixture-second", 1001));
  assert.throws(() => lab.consumeStem(EVENT, "fixture-other"));
  assert.deepEqual(Buffer.from(lab.consumeStem(EVENT, BUYER)), stem);
  assert.deepEqual(pay(), receipt);
  assert.throws(() => lab.consumeStem(EVENT, BUYER));
  assert.deepEqual(lab.statement(), [{ event: EVENT, simulation: true, producer: "nightwire",
    assetId: id, currency: "USD", grossCents: 1001, producerCents: 656,
    remainderCents: 345, delivered: true, paidOutCents: 0 }]);
});

test("unknown, denied, held, expired, unassigned and mismatched inputs fail closed", () => {
  const changes: ((o: RehearsalOffer) => void)[] = [
    o => o.recording.rights.status = "unknown", o => o.work.rights.status = "denied",
    o => o.work.flags.push("RIGHTS_HOLD"), o => o.work.flags.push("DO_NOT_DISTRIBUTE"),
    o => o.recording.flags.push("PRIVATE_PERSONAL"), o => o.recording.rights.expiresAt = NOW,
    o => o.work.rights.permissions.sync = false, o => o.recording.rights.permissions.distribution = false,
    o => o.recording.rights.evidenceDocumentId = null, o => o.asset.producer_slug = null,
    o => o.scope.recordingSha256 = o.scope.stemSha256, o => o.scope.stemSha256 = "",
    o => o.scope.stemPermission = false, o => o.scope.contributorsApproved = false,
    o => o.scope.producerBps = 10001, o => o.scope.workId = "fixture-other",
    o => o.scope.territory = "US", o => o.work.rights.setAt = "invalid",
  ];
  for (const change of changes) {
    const { lab, id, master, stem, offer } = fixture();
    change(offer);
    assert.throws(() => lab.ingest(id, master, stem), /Rehearsal unavailable/);
    assert.deepEqual(lab.statement(), []);
  }
});

test("rejects a nonfixture payload even with a matching hash", () => {
  const { lab, id, master, offer } = fixture();
  const other = Buffer.from("other bytes");
  offer.scope.stemSha256 = hash(other);
  assert.throws(() => lab.ingest(id, master, other));
});

test("late holds prevent payment, and later rights changes prevent delivery", () => {
  const { lab, id, master, stem, offer } = fixture();
  lab.ingest(id, master, stem);
  offer.work.flags.push("DO_NOT_SYNC");
  assert.throws(() => lab.simulatePayment(id, BUYER, EVENT, 1001));
  offer.work.flags.pop();
  lab.simulatePayment(id, BUYER, EVENT, 1001);
  offer.recording.rights.evidenceDocumentId = "fixture-replaced";
  assert.throws(() => lab.consumeStem(EVENT, BUYER));
  assert.equal(lab.statement()[0].delivered, false);
});
