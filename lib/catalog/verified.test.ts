import test from 'node:test';
import assert from 'node:assert/strict';
import {bobSongs,canonicalArtist,canonicalizeRelease,editorialArtistRows,mergedReleases,publicVerifiedSongs,SITE_ORIGIN,verifiedAlbums,verifiedSingles} from './verified';

test('public metadata uses only the verified canonical www domain',()=>assert.equal(SITE_ORIGIN,'https://www.sumgrecords.com'));
test('all seven roster links work without an active CMS row; artist alias unifies',()=>{
 const a=editorialArtistRows([]);
 assert.equal(a.length,7);
 assert.equal(canonicalArtist('mar-rick'),'marrick');
 assert.ok(a.find(x=>x.slug==='marrick'&&x.bio.includes('Mar Rick')&&!x.genre));
 assert.ok(a.find(x=>x.slug==='yosin'&&!x.socialLinks?.appleMusic));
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
 assert.equal(verifiedSingles.length,18);
 assert.ok(publicVerifiedSongs().every(s=>s.appleMusicUrl?.startsWith('https://music.apple.com/')));
 assert.equal(canonicalizeRelease({...verifiedAlbums[0],releaseDate:'2026-05-05'}).releaseDate,'');
 assert.equal(mergedReleases([{...verifiedAlbums[1],title:'Blue Haze',slug:'blue-haze',type:'Single',releaseDate:'2026-05-05'}]).filter(r=>r.slug==='blue-haze').length,0);
});
