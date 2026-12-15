"use server";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { parseNoteInput, verifiedNoteRecording } from "@/lib/catalog/editorial-notes-input";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function saveLinerNote(form:FormData){
 await requireAdmin();
 const input=parseNoteInput(form);
 if(!input||process.env.SUMG_LINER_NOTES_ENABLED!=="true")redirect("/admin/liner-notes?result=invalid");
 const song=verifiedNoteRecording(input.slug,input.id)!;
 const sb=await createClient();
 const result=input.intent==="unpublish"
  ?await sb.from("sumg_liner_notes").delete().eq("recording_slug",input.slug).eq("recording_id",input.id).eq("state","published").select("recording_slug")
  :await sb.from("sumg_liner_notes").upsert({recording_slug:input.slug,recording_id:input.id,state:input.intent,title:input.title,body:input.body,updated_at:new Date().toISOString()},{onConflict:"recording_slug,state"}).select("recording_slug");
 if(result.error||!result.data?.length)redirect("/admin/liner-notes?track="+encodeURIComponent(input.slug)+"&result=error");
 revalidatePath("/songs/"+song.slug);
 if(song.releaseSlug)revalidatePath("/releases/"+song.releaseSlug);
 revalidatePath("/admin/liner-notes");
 redirect("/admin/liner-notes?track="+encodeURIComponent(input.slug)+"&result="+input.intent);
}
