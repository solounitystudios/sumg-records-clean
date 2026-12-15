import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {publicNews} from './public-news';

test('public news renders an evidence-backed list instead of unsourced CMS headlines',()=>{
 const source=readFileSync('app/news/page.tsx','utf8');
 assert.doesNotMatch(source,/getNews|lib\/db\/news/);
 assert.match(source,/\[\.\.\.publicNews\]\.sort/);
 assert.match(source,/stories\[0\]/);
 assert.match(source,/featured\.evidence/);
 assert.match(source,/stories\.slice\(1\)\.map/);
 assert.match(source,/not separately reported news articles/);
 assert.equal(publicNews.length,1);
 assert.ok(publicNews.every(s=>s.evidence.startsWith('https://music.apple.com/')));
 const data=JSON.stringify(publicNews);
 for(const title of ['Woronoff Spring Drop Sells Out in 48 Hours','Floor Frequency','Velocity Protocol','Iron Latitude','Low Current','GRVND'])assert.equal(data.includes(title),false);
});
