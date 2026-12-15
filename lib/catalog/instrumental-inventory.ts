export type InstrumentalAsset = {id:string;filename:string;mime_type:string;producer_slug:string|null;status:string;size_bytes:number|null};
export const instrumentalPriority = ["nightwire","deadzone310"] as const;
export function scanInstrumentalInventory(assets:InstrumentalAsset[],inboxIds:ReadonlySet<string>, previousUploads:ReadonlySet<string>=new Set(), existingJobs:ReadonlySet<string>=new Set()){
 return assets.filter(a=>a.mime_type.toLowerCase().startsWith("audio/")).map(a=>({
  ...a, previouslyUploaded:previousUploads.has(a.id), existingJob:existingJobs.has(a.id), inInbox:inboxIds.has(a.id), priority:instrumentalPriority.some(p=>p===a.producer_slug),
  review:previousUploads.has(a.id)?"Previously uploaded — do not duplicate":existingJobs.has(a.id)?"Existing job — reconcile first":a.status==="archived"||a.status==="broken"?"Asset unavailable":!a.producer_slug?"Assign producer":!a.size_bytes?"Verify source file":"Review audio and rights",
  distributionReady:false as const,
 }));
}
