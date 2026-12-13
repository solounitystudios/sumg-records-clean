import { createHash } from "node:crypto";

const aliases = {
  report: ["reporting date", "report date"], month: ["sale month", "sales month"], store: ["store", "stores"],
  artist: ["artist", "artists", "primary artist"], title: ["title", "song title"], isrc: ["isrc"],
  upc: ["upc"], units: ["quantity"], earnings: ["earnings (usd)"]
} as const;
function rowsOf(text:string) {
  const out:string[][] = [];
  let row:string[] = [], cell="", quoted=false, close=false;
  const delim = text.split(/\r\n|\n|\r/,1)[0]?.includes("\t") ? "\t" : ",";
  function field(){ row.push(cell); cell=""; close=false; }
  function line(){ field(); if(row.some(x=>x.trim()))out.push(row);row=[]; }
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){
      if(c==='"'&&text[i+1]==='"'){cell+='"';i++;}
      else if(c==='"'){quoted=false;close=true;}
      else cell+=c;
    }else if(c===delim){field();}
    else if(c==="\r"||c==="\n"){line();if(c==="\r"&&text[i+1]==="\n")i++;}
    else if(c==='"'&&!cell&&!close){quoted=true;}
    else if(c==='"'||close){throw new Error("Malformed quoted field.");}
    else cell+=c;
  }
  if(quoted)throw new Error("Unclosed quoted field.");
  if(cell||row.length||close)line();
  return out;
}
function decimal(raw:string) {
  const m=/^(-?)(\d{1,10})(?:\.(\d{1,9}))?$/.exec(raw);
  if(!m)return null;
  const n=BigInt(m[2])*BigInt("1000000000")+BigInt((m[3]??"").padEnd(9,"0"));
  return m[1] ? -n : n;
}
function showDecimal(x:bigint) {
  const s=(x<0?-x:x).toString().padStart(10,"0");
  return (x<0?"-":"")+s.slice(0,-9)+"."+s.slice(-9).replace(/0+$/,"").padEnd(2,"0");
}
const monthPattern=/^\d{4}-(?:0[1-9]|1[0-2])$/;
function parseMonth(v:string) {
  if(monthPattern.test(v))return v;
  const us=/^(0?[1-9]|1[0-2])\/(\d{4})$/.exec(v);
  return us ? us[2]+"-"+us[1].padStart(2,"0") : null;
}
function reportDate(v:string) {
  const iso=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  const slash=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v);
  const key=iso?v:slash?slash[3]+"-"+slash[1].padStart(2,"0")+"-"+slash[2].padStart(2,"0"):"";
  const t=Date.parse(key);
  return key&&Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===key ? key : null;
}
export function previewBankFile(bytes:Uint8Array) {
  if(!bytes.length||bytes.length>2_000_000)throw new Error("Use a nonempty CSV or TSV under 2 MB for this preview.");
  const raw=new TextDecoder("utf-8",{fatal:true}).decode(bytes).replace(/^\uFEFF/,"");
  const [head,...data]=rowsOf(raw);
  const names=head?.map(h=>h.trim().toLowerCase())??[];
  if(!names.length||new Set(names).size!==names.length||data.length>20000)throw new Error("Missing, duplicate or unsupported headers or too many rows.");
  const indices=Object.fromEntries(Object.entries(aliases).map(([k,alt])=>[k,names.findIndex(h=>(alt as readonly string[]).includes(h))]));
  if(Object.values(indices).some(x=>x<0))throw new Error("This does not match the supported Bank Detail layout. Use an official detail export or have its columns reviewed.");
  let units=BigInt(0),earned=BigInt(0),invalid=0,duplicates=0,withoutRecording=0;
  const lows=new Set<string>(), days=new Set<string>(), identities=new Set<string>(), seen=new Set<string>();
  for(const row of data){
    if(row.length!==names.length){invalid++;continue;}
    const get=(k:keyof typeof aliases)=>row[indices[k]].trim();
    const sales=parseMonth(get("month")),report=reportDate(get("report")),value=decimal(get("earnings")),q=get("units");
    const isrc=get("isrc").toUpperCase(),upc=get("upc");
    if(!sales||!report||value===null||! /^-?\d{1,12}$/.test(q)||!get("store")||!get("artist")||!get("title")||(isrc&&!/^[A-Z]{2}[A-Z0-9]{3}\d{7}$/.test(isrc))||(upc&&!/^\d{12,14}$/.test(upc))) { invalid++;continue;}
    const rowKey=JSON.stringify(row.map(v=>v.trim()));
    if(seen.has(rowKey)){duplicates++;continue;} // exact repeats are held, not silently consolidated
    seen.add(rowKey);
    lows.add(sales);days.add(report);
    if(isrc)identities.add(isrc);else withoutRecording++;
    units+=BigInt(q);earned+=value;
  }
  const periods=[...lows].sort(),reports=[...days].sort();
  const aggregateOk=data.length>0&&!invalid&&!duplicates;
  return {
    fingerprint:createHash("sha256").update(bytes).digest("hex"),
    rows:data.length,invalid,duplicates,withoutRecording,exactRecordingIds:identities.size,
    firstSalesMonth:periods[0]??null,lastSalesMonth:periods.at(-1)??null,
    latestReportingDate:reports.at(-1)??null,
    reportedUnits:aggregateOk?units.toString():null,reportedEarningsUsd:aggregateOk?showDecimal(earned):null
  };
}
