import { exactCount } from "./metric-evidence";

type JsonObject = Record<string, unknown>;
export type Read<T> = {data: T[] | null; count: number | null; error?: unknown};
export type Song = {slug:string; title:string; release_slug:string|null; isrc:string|null; rights_metadata:unknown};
export type Release = {slug:string; title:string; upc:string|null; rights_metadata:unknown; distribution_record:unknown; provider_config:unknown};
type Count = {count:number|null; error?:unknown};

function record(value: unknown): JsonObject {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as JsonObject : {};
}
function field(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}
function allRows<T>(read: Read<T>) {
  const total=exactCount(read);
  return Array.isArray(read.data) && read.data.length === total ? read.data : null;
}
function groupStatuses(songs: Song[]|null, key: string, accepted: readonly string[]) {
  if (!songs) return null;
  const groups = new Map<string,number>();
  for(const song of songs) {
    const raw = field(record(song.rights_metadata)[key])?.toLowerCase();
    const label = !raw ? "Not recorded" : accepted.includes(raw) ? raw.replace(/_/g," ") : "Other locally recorded status";
    groups.set(label,(groups.get(label)??0)+1);
  }
  return [...groups].map(([label,count])=>({label,count}));
}
function releaseIdentity(release: Release) {
  const distribution=record(release.distribution_record), provider=record(release.provider_config);
  const stored=[release.upc,distribution.upc,provider.upc].map(field).filter((v):v is string=>v!==null);
  const upcs=[...new Set(stored)];
  return {
    title:release.title,slug:release.slug,
    upc:upcs.length===1&&/^\d{12,14}$/.test(upcs[0])?upcs[0]:null,
    upcState:!upcs.length?"Not recorded":upcs.length>1?"Conflicting local values":!/^\d{12,14}$/.test(upcs[0])?"Review format":"Locally recorded",
    distributor:field(distribution.distributor)??field(provider.distributor),
    submission:field(distribution.submissionStatus)??field(provider.submissionStatus),
  };
}
export function summarizeRightsEvidence(input:{
  songs:Read<Song>; releases:Read<Release>; publishingWorks:Count; publishingLinked:Count;
  catalogWorks:Count; catalogRecordings:Count; rightsRecords:Count;
}) {
  const songs=allRows(input.songs), releases=allRows(input.releases);
  const detected=songs?.map(s=>field(s.isrc)?.toUpperCase()??"").filter(v=>/^[A-Z]{2}[A-Z0-9]{3}\d{7}$/.test(v));
  const indexedReleases=releases?.map(releaseIdentity)??null;
  const slugs=new Set(releases?.map(r=>r.slug));
  return {
    songCount:exactCount(input.songs),releaseCount:exactCount(input.releases),
    validIsrcRows:detected?.length??null,distinctIsrcs:detected?new Set(detected).size:null,
    songLinks:songs&&releases?songs.filter(s=>s.release_slug&&slugs.has(s.release_slug)).length:null,
    upcRows:indexedReleases?.filter(r=>r.upc).length??null,
    upcConflicts:indexedReleases?.filter(r=>r.upcState==="Conflicting local values").length??null,
    rowsWithRights:songs?.filter(s=>Object.keys(record(s.rights_metadata)).length>0).length??null,
    writerRows:songs?.filter(s=>{const w=record(s.rights_metadata).songwriterCredits;return Array.isArray(w)&&w.length>0;}).length??null,
    composition:groupStatuses(songs,"compositionStatus",["registered","pending","draft","issue"]),
    soundExchange:groupStatuses(songs,"soundExchangeStatus",["registered","pending","not_registered","issue"]),
    publishingWorks:exactCount(input.publishingWorks), publishingLinked:exactCount(input.publishingLinked),
    catalogWorks:exactCount(input.catalogWorks),catalogRecordings:exactCount(input.catalogRecordings),
    rightsRecords:exactCount(input.rightsRecords),
    distributionRows:indexedReleases,
  };
}
