import { strict as assert } from "node:assert";
import { test } from "node:test";
import { verifiedRecordingLink, verifiedReleaseLinks } from "./listening";
import { bobSlug, bobSongs, knownRelease, publicVerifiedSongs } from "./verified";

test("B.O.B. links to its official album on three platforms", () => {
  const release = knownRelease(bobSlug)!;
  const links = verifiedReleaseLinks(release);
  assert.deepEqual(links.map((l) => l.name), ["Apple Music", "Spotify", "YouTube"]);
  assert.ok(links[0].href.endsWith("/6844747828") && !links[0].href.includes("?i="));
  assert.deepEqual(verifiedReleaseLinks({ slug: bobSlug, id: "unverified" }), []);
});

test("all 12 B.O.B. rows open exact recordings, without widening to the album", () => {
  const urls = bobSongs.map((s) => verifiedRecordingLink(s));
  assert.equal(urls.length, 12);
  assert.equal(new Set(urls).size, 12);
  for (const u of urls) assert.match(u ?? "", /^https:\/\/music\.apple\.com\/us\/album\/.+\/6844747828\?i=\d+$/);
  const miBody = bobSongs.find((s) => s.slug === "mi-body")!;
  assert.match(verifiedRecordingLink(miBody) ?? "", /\?i=6844747835$/);
  assert.equal(verifiedRecordingLink({ slug: miBody.slug, id: "legacy" }), undefined);
});

test("same title in different release editions keeps its edition URL", () => {
  const tenFour = publicVerifiedSongs().filter((s) => s.title === "10-4");
  assert.equal(tenFour.length, 2);
  assert.notEqual(verifiedRecordingLink(tenFour[0]), verifiedRecordingLink(tenFour[1]));
  assert.match(verifiedRecordingLink(tenFour[0]) ?? "", /6844747828\?/);
  assert.match(verifiedRecordingLink(tenFour[1]) ?? "", /6791909915\?/);
});
