import {appleArtwork} from './apple-artwork';
import {applePublic} from './apple-public';
import type {CMSArtist,CMSRelease,CMSSong} from '../types';

export const SITE_ORIGIN = 'https://www.sumgrecords.com';
export const roster = [
 ['turkz','Turkz'],['zyson','Zyson'],['sorin','Sorin'],['lysandra-noir','Lysandra Noir'],['marrick','Marrick'],
] as const;
// Preserve the private persona records. Public listing requires a verified release.
export const archivedPersonaSlugs = ['yosin','jayno'] as const;
export const isArchivedPersona = (slug:string) => archivedPersonaSlugs.some(s=>s===slug);
export const canonicalArtist = (slug:string) => slug === 'mar-rick' ? 'marrick' : slug;
const artistApple:Record<string,string> = {
 turkz:'https://music.apple.com/us/artist/turkz/1893067447',
 zyson:'https://music.apple.com/us/artist/zyson/1851929052',
 sorin:'https://music.apple.com/us/artist/sorin/1878575208',
 'lysandra-noir':'https://music.apple.com/us/artist/lysandra-noir/1878581682',
};
const spotifyArtist:Record<string,string>={
 turkz:'6jDrrrRc5oeiq6RyfkF2po',zyson:'7EYhgV16nWMakkdC0yyJ4I',
 'lysandra-noir':'4C4l8gFb7IrCpSy3kkCANN',marrick:'4A65fhK41XMNhSAIjCzExs',
};
const artistSocials:Record<string,CMSArtist["socialLinks"]>={
 'lysandra-noir':{youtube:'https://www.youtube.com/channel/UCQwKIuB3MuFDdqwbHA_7Y_g'},
 sorin:{youtube:'https://www.youtube.com/channel/UCuCS7Bk9nWfPNebSdwNNFbw'},
 marrick:{youtube:'https://www.youtube.com/channel/UC2DgX2C89w_SQRwM34WGZaw'},
 turkz:{instagram:'https://www.instagram.com/turkzsumg/'},
 zyson:{instagram:'https://www.instagram.com/zysonmusic/',soundcloud:'https://soundcloud.com/timothy-broadus'},
};
export const zysonFacebook='https://www.facebook.com/Zysonmusic';
export const bobYouTube='https://www.youtube.com/playlist?list=OLAK5uy_lXPzU3Fa0Qh3CqQQpXUcGlEQhiJQdDsw4';
export const bobSlug='bob-beauty-over-brains';
export const bobArt='https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/4b/09/fd/4b09fd43-a020-661b-73b0-67ca111d5ba1/artwork.jpg/800x800bb.jpg';
export const miBodyApple='https://music.apple.com/us/album/mi-body-feat-lysandra-noir/6844747828?i=6844747835';
const bobTrackNames=['No ID','Work it out','Bounce it Baby','10-4','Save me (feat. Lysandra Noir & Zyson)','Mi Body (feat. Lysandra Noir)','You need lovin','In the Trenches','Trance (feat. Lysandra Noir)','Break it','Summer Hills','Leave it on'];
const bobISRCs=['QTAJF2692971','QTAJF2692972','QTAJF2692973','QT6F82651153','QTAJF2692974','QTAJF2692975','QTAJF2692977','QTAJF2692979','QTAJF2692981','QTAJF2692983','QTAJF2692984','QTAJF2692986'];
const [bobApple]=applePublic;
const formatTime=(s:number)=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const bobTrackSlugs=['no-id','work-it-out','bounce-it-baby','10-4','save-me','mi-body','you-need-lovin','in-the-trenches','trance','break-it','summer-hills','leave-it-on'];
export const bobSongs:CMSSong[]=bobTrackNames.map((title,i)=>({
 id:'verified-bob-'+(i+1),slug:i===5?'mi-body':bobSlug+'-'+bobTrackSlugs[i],title,artistSlug:'turkz',artistName:'Turkz',
 releaseSlug:bobSlug,releaseName:'B.O.B. (Beauty Over Brains)',coverArtUrl:bobArt,trackNumber:i+1,isrc:bobISRCs[i],
 ...(i!==11?{isExplicit:true}:{}), duration:formatTime(bobApple[5][i][3]),appleMusicUrl:bobApple[5][i][2],dspLinks:{appleMusic:bobApple[5][i][2]},
 status:'published',isVisible:true,createdAt:'2026-12-08',updatedAt:'2026-12-08',
}));
const album=(slug:string,title:string,artistSlug:string,artistName:string,releaseDate:string,appleMusicUrl:string,description:string,extra:Partial<CMSRelease>={}):CMSRelease=>({
 id:'verified-'+slug,slug,title,artistSlug,artistName,releaseDate,appleMusicUrl,description,genre:'',type:'Album',status:'published',isVisible:true,createdAt:releaseDate,updatedAt:releaseDate,appleMusicAlbumId:appleMusicUrl.split('/').at(-1),coverArtUrl:appleArtwork[appleMusicUrl.split('/').at(-1)??''],...extra,
});
export const verifiedAlbums=[
 album(bobSlug,'B.O.B. (Beauty Over Brains)','turkz','Turkz','2026-12-08','https://music.apple.com/us/album/b-o-b-beauty-over-brains/6844747828','12 tracks · ℗ 2026 SUMG Records',{coverArtUrl:bobArt,dspLinks:{spotify:'https://open.spotify.com/album/0qqoWRQququ2bQc7JcGJ5i'}}),
 album('tangerine-dreams','Tangerine Dreams','zyson','Zyson','2025-11-10','https://music.apple.com/us/album/tangerine-dreams/1853144282','16 tracks · ℗ 2025 Solounity Music Group'),
 album('soul-in-the-cold','Søul In The Cøld','zyson','Zyson','2025-12-12','https://music.apple.com/us/album/s%C3%B8ul-in-the-c%C3%B8ld/1856818725','12 tracks · ℗ 2025 Solounity Music Group'),
];
// Track lists below are sourced from the two album pages, not separate releases.
const dates:Record<string,string> = {
 'zyson:calatrava-frio':'2026-03-06','zyson:cellular-blur':'2026-04-16','zyson:ill-do-anything':'2026-05-22','zyson:venom-in-my-veins':'2026-06-26','zyson:whitney':'2026-06-30','zyson:just-tryin':'2026-07-24','zyson:freeway':'2026-07-31','lysandra-noir:never-in-the-sun':'2026-03-06','lysandra-noir:back-2-me':'2026-06-26','lysandra-noir:still-want-you':'2026-07-10','sorin:sinful':'2026-02-27',
};
const appleArtistSlug:Record<string,string>={'Turkz':'turkz','Zyson':'zyson','Sorin':'sorin','Lysandra Noir':'lysandra-noir','Mar Rick':'marrick'};
const slugify=(s:string)=>s.normalize('NFKD').toLowerCase().replace(/ø/g,'o').replace(/ł/g,'l').replace(/ı/g,'i').replace(/\p{M}/gu,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const editorialArtistRows=(rows:CMSArtist[]):CMSArtist[]=> roster.map(([slug,name])=>{
 const row=rows.find(a=>a.slug===slug)??rows.find(a=>canonicalArtist(a.slug)===slug);
 const meta=artistApple[slug];
 const spotify=spotifyArtist[slug];
 return {...(row??{id:'roster-'+slug,role:'Artist',genre:'',bio:'',featured:false,tier:'secondary',createdAt:'',updatedAt:''}),slug,name,
  ...(slug==='marrick'?{bio:'Also credited as Mar Rick.',longBio:undefined,genre:''}:{}),
  ...(slug==='turkz'&&row?{bio:row.bio.replace(/His releases clock high stream velocity from day one\.?/gi,'').trim(),longBio:row.longBio?.replace(/His releases clock high stream velocity from day one\.?/gi,'').trim()}:{}),
  socialLinks:{...row?.socialLinks,...artistSocials[slug],...(meta?{appleMusic:meta}:{}),...(spotify?{spotify:"https://open.spotify.com/artist/"+spotify}:{})},
  ...(spotify?{spotifyId:spotify}:{}),
  ...(meta?{appleMusicId:meta.split('/').at(-1),appleMusicUrl:meta}:{}),
 };
});
export function canonicalizeRelease(release:CMSRelease):CMSRelease{
 const artistSlug=canonicalArtist(release.artistSlug);
 const store=verifiedSingles.find(r=>r.artistSlug===artistSlug && titleKey(r.title)===titleKey(release.title));
 const date=store?.releaseDate??dates[artistSlug+':'+slugify(release.title)];
 return {...release,artistSlug,artistName:artistSlug==='marrick'?'Marrick':release.artistName,
  coverArtUrl:release.coverArtUrl||store?.coverArtUrl,appleMusicUrl:store?.appleMusicUrl??release.appleMusicUrl,releaseDate:date??(release.releaseDate?.startsWith('2026-05-05')?'':release.releaseDate)};
}
export const knownRelease = (slug:string) => [...verifiedAlbums,...verifiedSingles].find(r=>r.slug===slug);
export function canonicalizeSong(song:CMSSong):CMSSong{
  const artistSlug=canonicalArtist(song.artistSlug);
  const track=artistSlug==='zyson'?zysonCatalogTrack(song.title):undefined;
  return {...song,artistSlug,...(track?{releaseSlug:track.album,releaseName:knownRelease(track.album)?.title,trackNumber:track.trackNumber,title:track.title}:{})};
}
export function mergedSongs(rows:CMSSong[]){
 const official=publicVerifiedSongs();
 return [...official,...rows.map(canonicalizeSong).filter(r=>!official.some(s=>s.slug===r.slug||(s.isrc&&s.isrc===r.isrc)||(s.artistSlug===r.artistSlug && titleKey(s.title)===titleKey(r.title))))];
}
export function mergedReleases(rows:CMSRelease[]) {
 return [...verifiedAlbums,...verifiedSingles,...rows.map(canonicalizeRelease).filter(r=>!knownRelease(r.slug) && ![...verifiedAlbums,...verifiedSingles].some(x=>r.artistSlug===x.artistSlug&&titleKey(r.title)===titleKey(x.title)) && !(r.artistSlug==="zyson" && r.type==="Single" && (!r.releaseDate || r.releaseDate==='2025-11-10' || r.releaseDate==='2025-12-12') && !!zysonCatalogTrack(r.title)))].sort((a,b)=>(b.releaseDate||'').localeCompare(a.releaseDate||'')||a.title.localeCompare(b.title));
}

const zysonTracks:Record<string,string[]> = {
 'tangerine-dreams':['Chrome Halo (Frequency I)','Where I Been (Spoken Word)','Blue Haze','Velvet Moon (feat. Lysandra Noir)','Temporary Heaven','Venom Therapy','Emerald Prayer','Solar Static (Frequency II)','Electric Palms','Orbit','AQUASONIC (Aqua Donia) (feat. Turkz & Lysandra Noir) [Radio Edit]','Tangerine Dreams (feat. Turkz)','Skrrt (feat. Mar Rick & Lysandra Noir)','Nova Lagos','Luxury Frequency','Velvet Channel (Frequency III)'],
 'soul-in-the-cold':['Søul In The Cøld','Cøld Ink Wårm Shēēts','Gøldēn Høur','B-Łøw 34º','Cøld Sēåt Cønfēssıøn','Cıtırınē Mırågē','Fådē Sløw','Dēår DåD','Båd Alıgnmēnt','Bødyrınē','MøønWåvē','CøllårBønē'],
};
const titleKey=(s:string)=>slugify(s.replace(/\s*\(feat\..*?\)/gi,'').replace(/[[\](){}]/g,' '));
export const verifiedSingles=applePublic.slice(3).map(([id,artist,title,date,href])=>
 album('single-'+id,title,appleArtistSlug[artist],artist==='Mar Rick'?'Marrick':artist,date,href,'Official Apple Music release',{type:'Single'}));
const storeArtistTracks=applePublic.slice(1).flatMap(([id,artist,title,date,_,tracks])=>tracks.map((t):CMSSong=>{
 const releaseSlug=id==='1853144282'?'tangerine-dreams':id==='1856818725'?'soul-in-the-cold':'single-'+id;
 return {id:'apple-'+id+'-'+t[0],slug:releaseSlug+'-'+t[0],releaseSlug,releaseName:title,title:t[1],artistSlug:appleArtistSlug[artist],artistName:artist==='Mar Rick'?'Marrick':artist,trackNumber:t[0],coverArtUrl:appleArtwork[id],appleMusicUrl:t[2],dspLinks:{appleMusic:t[2]},duration:formatTime(t[3]),...(t[4]?{isExplicit:true}:{}),status:'published',isVisible:true,createdAt:date,updatedAt:date};
}));
export const publicVerifiedSongs=()=>[...bobSongs,...storeArtistTracks];
const zysonLookup=new Map(Object.entries(zysonTracks).flatMap(([album,tracks])=>tracks.map((title,i)=>[titleKey(title),{album,title,trackNumber:i+1}] as const)));
export const knownAlbumTracks=(slug:string):CMSSong[]=>{
 const album=knownRelease(slug);
 return album && zysonTracks[slug] ? zysonTracks[slug].map((title,i)=>({
 id:'verified-'+slug+'-'+(i+1),slug:slug+'-'+(i+1),title,trackNumber:i+1,artistSlug:'zyson',artistName:'Zyson',
 releaseSlug:slug,releaseName:album.title,status:'published',isVisible:true,createdAt:album.releaseDate,updatedAt:album.releaseDate,
 })) : [];
};
export function zysonCatalogTrack(title:string){
 return zysonLookup.get(titleKey(title)) ?? (titleKey(title)==='aquasonic-aqua-donia' ? zysonLookup.get(titleKey('AQUASONIC (Aqua Donia) (feat. Turkz & Lysandra Noir) [Radio Edit]')) : undefined);
}
