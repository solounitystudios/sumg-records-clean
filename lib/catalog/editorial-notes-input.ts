import { publicVerifiedSongs } from "./verified";
export function verifiedNoteRecording(slug:string,id:string){
 return publicVerifiedSongs().find(s=>s.slug===slug&&s.id===id);
}
export function parseNoteInput(form:FormData){
 const value=(key:string)=>{const v=form.get(key);return typeof v==="string"?v.trim():"";};
 const slug=value("recording_slug"),id=value("recording_id"),intent=value("intent"),title=value("title"),body=value("body");
 if(!verifiedNoteRecording(slug,id))return null;
 if(intent!=="draft"&&intent!=="published"&&intent!=="unpublish")return null;
 if(intent!=="unpublish"&&(!title||title.length>120||!body||body.length>5000))return null;
 if(intent==="published"&&value("approve")!=="yes")return null;
 return {slug,id,intent,title,body};
}
