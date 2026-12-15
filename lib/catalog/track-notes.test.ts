import test from 'node:test';
import assert from 'node:assert/strict';
import { publicVerifiedSongs } from './verified';
import { trackNotes } from './track-notes';

test('all verified recordings have source-backed notes and release context',()=>{
 const songs=publicVerifiedSongs();
 assert.equal(songs.length,60);
 for(const song of songs){
  const notes=trackNotes(song);
  assert.ok(notes,song.slug);
  assert.ok(notes.notes.length);
  assert.ok(notes.position>=1 && notes.position<=notes.total);
  assert.ok(notes.appleUrl?.startsWith('https://music.apple.com/'));
 }
});
test('track notes retain exact recording identity and feature billing',()=>{
 const songs=publicVerifiedSongs();
 const song=songs.find(s=>s.slug==='mi-body')!;
 assert.equal(trackNotes({...song,id:'unverified'}),null);
 assert.equal(trackNotes(song)?.position,6);
 assert.ok(trackNotes(song)?.credits.some(c=>c.name==='NightWire'));
 assert.ok(trackNotes(song)?.notes.some(n=>n.heading==='Featured billing'&&n.body==='Lysandra Noir'));
 const edit=songs.find(s=>s.title.includes('Radio Edit'))!;
 assert.ok(trackNotes(edit)?.notes.some(n=>n.heading==='Edition'));
});
