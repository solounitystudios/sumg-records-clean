import assert from "node:assert/strict";
import { test } from "node:test";
import { releaseBrowse } from "./release-browse.ts";

const fixtures = [
  { slug: "b", title: "B Echo", artistSlug: "one", artistName: "Lysandra Noir", releaseDate: "2026-06-01", type: "Single" },
  { slug: "c", title: "Écho", artistSlug: "two", artistName: "Turkz", releaseDate: "2026-06-02", type: "Album" },
  { slug: "a", title: "A Moon", artistSlug: "one", artistName: "Lysandra Noir", releaseDate: "2026-06-01", type: "Single" },
];

test("Sorts by release date with stable title ties without mutating public catalog input", () => {
  assert.deepEqual(releaseBrowse(fixtures).results.map((r) => r.slug), ["c", "a", "b"]);
  assert.deepEqual(releaseBrowse(fixtures,{order:"oldest"}).results.map(r=>r.slug),["a","b","c"]);
  assert.deepEqual(fixtures.map((r) => r.slug), ["b", "c", "a"]);
});

test("Matches title and artist across accents and combined filters", () => {
  assert.deepEqual(releaseBrowse(fixtures, { q: "echo turkz", artist: "two", type: "Album" }).results.map((r) => r.slug), ["c"]);
  assert.equal(releaseBrowse(fixtures, { q: "no matches", artist: "two" }).results.length, 0);
});

test("Blank, unknown, repeated, and overly long search params are safe", () => {
  assert.equal(releaseBrowse(fixtures, { artist: "unknown", type: "fake" }).filtered, false);
  assert.equal(releaseBrowse(fixtures, { artist: ["one", "two"] }).results.length, 2);
  assert.equal(releaseBrowse(fixtures, { q: "x".repeat(120) }).q.length, 100);
});


test("The approved editorial release is discoverable without fabricating a catalog detail route", () => {
  for (const q of ["B.O.B.", "BOB", "Mi Body", "Beauty over brains"]) {
    const browse = releaseBrowse([], { q, artist: "turkz", type: "Album" });
    assert.equal(browse.spotlightMatches, true);
    assert.equal(browse.results.length, 0);
  }
  assert.equal(releaseBrowse(fixtures, { q: "Mi Body", artist: "one" }).spotlightMatches, false);
});
