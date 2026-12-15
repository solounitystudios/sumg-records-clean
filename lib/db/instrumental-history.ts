import "server-only";
import { supabase } from "./supabase";

type Pack = {id:string;asset_id:string|null};
type Job = {id:string;asset_id:string|null;dna_pack_id:string|null;status:string;yt_video_id:string|null};

export async function getInstrumentalHistory(assetIds:readonly string[]){
 const existingJobs=new Set<string>(),previousUploads=new Set<string>();
 const ids=[...new Set(assetIds)];
 const chunks=(values:string[])=>Array.from({length:Math.ceil(values.length/100)},(_,i)=>values.slice(i*100,i*100+100));
 for(const batch of chunks(ids)){
  const packs=await supabase.from("dna_packs").select("id,asset_id",{count:"exact"}).in("asset_id",batch).limit(1000);
  if(packs.error||packs.count===null||packs.count>(packs.data?.length??0))throw new Error("Incomplete source pack history");
  const packMap=new Map((packs.data as Pack[]??[]).map(p=>[p.id,p.asset_id]));
  const matching=new Set(batch);
  const collect=(rows:Job[])=>{
   for(const job of rows){
    const sourceIds=[job.asset_id,job.dna_pack_id?packMap.get(job.dna_pack_id):null];
    for(const id of sourceIds){
     if(!id||!matching.has(id))continue;
     if(job.yt_video_id||job.status==="uploaded")previousUploads.add(id);
     if(job.yt_video_id||job.status!=="cancelled")existingJobs.add(id);
    }
   }
  };
  const direct=await supabase.from("yt_upload_jobs").select("id,asset_id,dna_pack_id,status,yt_video_id",{count:"exact"}).in("asset_id",batch).limit(1000);
  if(direct.error||direct.count===null||direct.count>(direct.data?.length??0))throw new Error("Incomplete direct job history");
  collect((direct.data??[]) as Job[]);
  for(const packIds of chunks([...packMap.keys()])){
   const linked=await supabase.from("yt_upload_jobs").select("id,asset_id,dna_pack_id,status,yt_video_id",{count:"exact"}).in("dna_pack_id",packIds).limit(1000);
   if(linked.error||linked.count===null||linked.count>(linked.data?.length??0))throw new Error("Incomplete linked job history");
   collect((linked.data??[]) as Job[]);
  }
 }
 return {existingJobs,previousUploads};
}
