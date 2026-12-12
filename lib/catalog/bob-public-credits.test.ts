import test from 'node:test';
import assert from 'node:assert/strict';
import {bobCredits,bobCreditsForContributor,bobSummaryForContributor} from './bob-public-credits';

test('public B.O.B. contributor roles are exact and scoped to the release',()=>{
 assert.equal(bobCreditsForContributor('nightwire').length,12);
 assert.deepEqual(bobCredits(6).map(c=>[c.name,c.role]),[['NightWire','Producer'],['Deadzone 310','Additional engineer']]);
 assert.deepEqual(bobCredits(10).map(c=>[c.name,c.role]),[['NightWire','Producer'],['Tidewell','Engineer'],['GRVND','Beat maker']]);
 assert.deepEqual(bobCreditsForContributor('tidewell').map(c=>[c.track,c.role]),[[7,'Assistant producer'],[10,'Engineer'],[11,'Beat maker']]);
 assert.deepEqual(bobCreditsForContributor('grvnd').map(c=>[c.track,c.role]),[[10,'Beat maker'],[11,'Co-producer'],[12,'Beat maker']]);
 assert.equal(bobSummaryForContributor('ironlight'),'');
 assert.equal(bobCredits(13).length,0);
});
