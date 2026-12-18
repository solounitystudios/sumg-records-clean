// Local synthetic exercise only. No route, media storage, legal issuance or money.
import { createHash } from "node:crypto";
import { scanInstrumentalInventory, type InstrumentalAsset } from "./instrumental-inventory";
import { isActionBlocked } from "./policy";
import { canDistribute, canSync } from "./rights";
import type { CatalogRightsRecord, PolicyFlag } from "./types";

type Review = {
  rights: CatalogRightsRecord;
  flags: PolicyFlag[];
  source: "founder_assigned" | "editor_assigned";
};

export type RehearsalOffer = {
  asset: InstrumentalAsset;
  recording: Review;
  work: Review;
  scope: {
    recordingId: string;
    workId: string;
    territory: string;
    recordingSha256: string;
    stemSha256: string;
    termsId: string;
    buyer: string;
    producer: string;
    cents: number;
    producerBps: number;
    kind: "synthetic-nonexclusive-sync";
    stemPermission: boolean;
    contributorsApproved: boolean;
  };
};

const digest = (data: string | Uint8Array) => createHash("sha256").update(data).digest("hex");
const fixture = (id: string) => typeof id === "string" && /^fixture-[a-z0-9_-]{1,64}$/.test(id);
function requireCheck(ok: unknown): asserts ok {
  if (!ok) throw new Error("Rehearsal unavailable");
}

// UTC normalization prevents the existing catalog's string comparison from
// accepting ambiguous or malformed timestamps.
function utc(value: string) {
  return Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
}

function checkReview(review: Review, type: "work" | "recording", id: string, territory: string, now: string) {
  const r = review.rights;
  requireCheck(fixture(r.id) && r.ownerEntity && fixture(r.ownerEntity));
  requireCheck(r.subjectType === type && r.subjectId === id && fixture(id));
  requireCheck(review.source === "editor_assigned" || review.source === "founder_assigned");
  requireCheck(r.setBy && fixture(r.setBy) && r.evidenceDocumentId && fixture(r.evidenceDocumentId));
  requireCheck(r.territory === territory && utc(r.setAt) && r.setAt <= now);
  requireCheck(r.expiresAt === null || utc(r.expiresAt));
  requireCheck(canDistribute(r, now) && !isActionBlocked(review.flags, "distribute"));
  requireCheck(canSync(r, now) && !isActionBlocked(review.flags, "sync"));
}

function reviewOffer(offer: RehearsalOffer, now: string) {
  const { scope: s, asset } = offer;
  requireCheck(utc(now) && fixture(asset.id) && fixture(s.termsId) && fixture(s.buyer));
  requireCheck(asset.status === "ready" && asset.mime_type === "audio/wav");
  requireCheck(s.producer === "nightwire" && asset.producer_slug === s.producer);
  requireCheck(s.recordingId !== s.workId && offer.work.rights.id !== offer.recording.rights.id);
  requireCheck(s.kind === "synthetic-nonexclusive-sync" && s.territory === "TEST");
  requireCheck(s.stemPermission === true && s.contributorsApproved === true);
  requireCheck(Number.isSafeInteger(s.cents) && s.cents > 0 && s.cents <= 100_000_000);
  requireCheck(Number.isInteger(s.producerBps) && s.producerBps >= 0 && s.producerBps <= 10_000);
  checkReview(offer.recording, "recording", s.recordingId, s.territory, now);
  checkReview(offer.work, "work", s.workId, s.territory, now);
  return digest(JSON.stringify([asset, s, offer.recording, offer.work]));
}

// The loader is the trusted fixture registry, never request JSON. Re-read it
// before both payment simulation and delivery. A new instance discards all data.
export function createProducerRehearsal(load: (id: string) => RehearsalOffer, clock: () => string) {
  const items = new Map<string, { fingerprint: string; stem: Uint8Array; masterHash: string }>();
  const receipts = new Map<string, { id: string; buyer: string; delivered: boolean; grossCents: number; producerCents: number }>();

  function current(id: string, buyer: string) {
    const item = items.get(id);
    requireCheck(item);
    const offer = load(id);
    requireCheck(offer.scope.buyer === buyer && reviewOffer(offer, clock()) === item.fingerprint);
    return { item, scope: offer.scope };
  }

  return {
    ingest(id: string, master: Uint8Array, stem: Uint8Array) {
      requireCheck(fixture(id) && !items.has(id) && items.size < 10);
      const offer = load(id);
      const asset = scanInstrumentalInventory([offer.asset], new Set())[0];
      requireCheck(asset && asset.id === id && asset.priority && master.length > 0 && stem.length > 0);
      // Admit deterministic test markers only. Never accept an actual WAV or stem.
      requireCheck(digest(master) === digest("synthetic-master:" + id));
      requireCheck(digest(stem) === digest("synthetic-stem:" + id));
      const masterHash = digest(master);
      requireCheck(asset.size_bytes === master.length && masterHash === offer.scope.recordingSha256);
      requireCheck(digest(stem) === offer.scope.stemSha256 && masterHash !== offer.scope.stemSha256);
      requireCheck(!Array.from(items.values()).some(item => item.masterHash === masterHash));
      items.set(id, { fingerprint: reviewOffer(offer, clock()), stem: Uint8Array.from(stem), masterHash });
    },

    simulatePayment(id: string, buyer: string, event: string, cents: number) {
      const { scope, item } = current(id, buyer);
      requireCheck(fixture(event) && scope.cents === cents);
      const prior = receipts.get(event);
      if (prior) requireCheck(prior.id === id && prior.buyer === buyer);
      else {
        requireCheck(!Array.from(receipts.values()).some(r => r.id === id));
        receipts.set(event, { id, buyer, delivered: false, grossCents: cents,
          producerCents: Math.floor(cents * scope.producerBps / 10_000) });
      }
      return { simulation: true, event, termsId: scope.termsId, termsHash: item.fingerprint, licenseIssued: false } as const;
    },

    consumeStem(event: string, buyer: string) {
      const receipt = receipts.get(event);
      requireCheck(receipt && !receipt.delivered && receipt.buyer === buyer);
      const { item, scope } = current(receipt.id, buyer);
      requireCheck(digest(item.stem) === scope.stemSha256);
      receipt.delivered = true;
      return Uint8Array.from(item.stem);
    },

    statement() {
      return Array.from(receipts, ([event, r]) => ({
        simulation: true, event, assetId: r.id, currency: "USD", producer: "nightwire", delivered: r.delivered,
        grossCents: r.grossCents, producerCents: r.producerCents,
        remainderCents: r.grossCents - r.producerCents, paidOutCents: 0,
      }));
    },
  };
}
