import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { CMSSong } from "../types";
import { verifiedNoteRecording } from "./editorial-notes-input";
export async function publishedEditorialNote(song:Pick<CMSSong,"id"|"slug">){
 if(process.env.SUMG_LINER_NOTES_ENABLED!=="true"||!verifiedNoteRecording(song.slug,song.id))return null;
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return null;
 try{
  const {data,error}=await createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}).from("sumg_liner_notes").select("title,body").eq("recording_slug",song.slug).eq("recording_id",song.id).eq("state","published").maybeSingle();
  if(error||!data)return null;
  return {title:String(data.title),body:String(data.body)};
 }catch{return null;}
}
