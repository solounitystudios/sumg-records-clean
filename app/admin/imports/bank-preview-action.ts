"use server";
import { requireAdmin } from "@/lib/auth";
import { previewBankFile } from "@/lib/catalog/bank-statement-preview";
export type BankPreviewState = { data?: ReturnType<typeof previewBankFile>; error?: string };
export async function previewOfficialBankFile(_prior: BankPreviewState, data:FormData):Promise<BankPreviewState>{
  await requireAdmin();
  const f=data.get("bankFile");
  if(!(f instanceof File)||! /\.(csv|tsv)$/i.test(f.name)||f.size<1||f.size>2_000_000){
    return {error:"Choose one official CSV or TSV file under 2 MB. If it came in a ZIP, unpack it first."};
  }
  try { return {data:previewBankFile(new Uint8Array(await f.arrayBuffer()))}; }
  catch { return {error:"Could not preview safely. Check the official detail report layout, encoding and file size. No rows were saved."}; }
}
