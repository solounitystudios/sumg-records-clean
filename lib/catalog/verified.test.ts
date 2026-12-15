import test from 'node:test';
import assert from 'node:assert/strict';
import {archivedPersonaSlugs,isArchivedPersona,bobSongs,canonicalArtist,canonicalizeRelease,editorialArtistRows,mergedReleases,publicVerifiedSongs,SITE_ORIGIN,verifiedAlbums,verifiedSingles} from './verified';

test('public metadata uses only the verified canonical www domain',()=>assert.equal(SITE_ORIGIN,'https://www.sumgrecords.com'));
test('only artists with verified releases are public; unreleased personas stay archived',()=>{
 const a=editorialArtistRows([]);
 assert.equal(a.length,5);
 assert.equal(canonicalArtist('mar-rick'),'marrick');
 assert.ok(a.find(x=>x.slug==='marrick'&&x.bio.includes('Mar Rick')&&!x.genre));
 assert.deepEqual([...archivedPersonaSlugs],['yosin','jayno']);
 assert.ok(a.every(x=>!isArchivedPersona(x.slug)));
 assert.equal(editorialArtistRows([{...a[0],slug:'jayno'}]).some(x=>x.slug==='jayno'),false);
 assert.equal(a.filter(x=>x.socialLinks?.spotify?.startsWith('https://open.spotify.com/artist/')).length,4);
 assert.equal(a.find(x=>x.slug==='marrick')?.spotifyId,'4A65fhK41XMNhSAIjCzExs');
});
test('release ordering and explicit badges for B.O.B. preserve exact source evidence',()=>{
 assert.equal(bobSongs.length,12);
 assert.equal(bobSongs.filter(x=>x.isExplicit===true).length,11);
 assert.equal(bobSongs[11].isExplicit,undefined);
 assert.equal(bobSongs[5].slug,'mi-body');
 assert.equal(bobSongs[5].trackNumber,6);
 assert.equal(bobSongs[5].isrc,'QTAJF2692975');
});
test('both Zyson albums and all Apple links/dates are grouped and sourced',()=>{
 assert.equal(publicVerifiedSongs().filter(s=>s.releaseSlug==='tangerine-dreams').length,16);
 assert.equal(publicVerifiedSongs().filter(s=>s.releaseSlug==='soul-in-the-cold').length,12);
 assert.equal(verifiedSingles.length,20);
 assert.ok(publicVerifiedSongs().every(s=>s.appleMusicUrl?.startsWith('https://music.apple.com/')));
 assert.equal(canonicalizeRelease({...verifiedAlbums[0],releaseDate:'2026-05-05'}).releaseDate,'');
 assert.equal(mergedReleases([{...verifiedAlbums[1],title:'Blue Haze',slug:'blue-haze',type:'Single',releaseDate:'2026-05-05'}]).filter(r=>r.slug==='blue-haze').length,0);
});

test('every verified release has official artwork and the newest release comes first',()=>{const rows=mergedReleases([]); assert.equal(rows.length,23); assert.ok(rows.every(r=>r.coverArtUrl?.startsWith('https://is1-ssl.mzstatic.com/'))); assert.equal(rows[0].slug,'bob-beauty-over-brains'); assert.ok(rows.every((r,i)=>i===0 || rows[i-1].releaseDate>=r.releaseDate));});
