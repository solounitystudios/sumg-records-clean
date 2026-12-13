import { createHash } from "node:crypto";

const aliases = {
  report: ["reporting date", "report date"], month: ["sale month", "sales month"], store: ["store", "stores"],
  artist: ["artist", "artists", "primary artist"], title: ["title", "song title"], isrc: ["isrc"],
  upc: ["upc"], units: ["quantity"], earnings: ["earnings (usd)"],
  inserted: ["date inserted"], country: ["country of sale"], source: ["source type"],
  share: ["team percentage"], withheld: ["songwriter royalties withheld (usd)"], recoup: ["recoup (usd)"]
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
const decimalPlaces = 18;
const scale = BigInt("1000000000000000000");
function decimal(raw:string) {
  const m=/^(-?)(\d{1,10})(?:\.(\d{1,18}))?$/.exec(raw);
  if(!m)return null;
  const n=BigInt(m[2])*scale+BigInt((m[3]??"").padEnd(decimalPlaces,"0"));
  return m[1] ? -n : n;
}
function showDecimal(x:bigint) {
  const s=(x<0?-x:x).toString().padStart(decimalPlaces+1,"0");
  return (x<0?"-":"")+s.slice(0,-decimalPlaces)+"."+s.slice(-decimalPlaces).replace(/0+$/,"").padEnd(2,"0");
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
const required = ["report", "month", "store", "artist", "title", "isrc", "upc", "units", "earnings"] as const;
type Group = { rows:number; units:bigint; earned:bigint };
type Dimension = "saleMonth" | "store" | "country" | "sourceType";
const dimensionLimit = 250;

function addDimension(groups:Map<string,Group>, name:string, units:bigint, earned:bigint) {
  const existing = groups.get(name);
  if (existing) {
    existing.rows++;
    existing.units += units;
    existing.earned += earned;
    return;
  }
  if (groups.size >= dimensionLimit) throw new Error("Too many unique groups for an interactive preview.");
  groups.set(name, {rows:1, units, earned});
}

export function previewBankFile(bytes:Uint8Array) {
  if(!bytes.length||bytes.length>2_000_000)throw new Error("Use a nonempty CSV or TSV under 2 MB for this preview.");
  const raw=new TextDecoder("utf-8",{fatal:true}).decode(bytes).replace(/^﻿/,"");
  const [head,...data]=rowsOf(raw);
  const names=head?.map(h=>h.trim().toLowerCase())??[];
  if(!names.length||new Set(names).size!==names.length||names.some(h=>!h)||data.length>20000)throw new Error("Missing, duplicate or unsupported headers or too many rows.");
  const indices=Object.fromEntries(Object.entries(aliases).map(([k,alt])=>{
    const matches=names.flatMap((h,i)=>(alt as readonly string[]).includes(h)?[i]:[]);
    if (matches.length>1) throw new Error("Ambiguous Bank Detail columns.");
    return [k,matches[0]??-1];
  }));
  if(required.some(key=>indices[key]<0))throw new Error("This does not match the supported Bank Detail layout. Use an official detail export or have its columns reviewed.");
  let units=BigInt(0),earned=BigInt(0),invalid=0,duplicates=0,withoutRecording=0,withoutRelease=0;
  const days=new Set<string>(), insertedDates=new Set<string>(), identities=new Set<string>(), releases=new Set<string>(), seen=new Set<string>();
  let withheldTotal=BigInt(0),recoupTotal=BigInt(0),withheldRows=0,recoupRows=0;
  const groups:Record<Dimension,Map<string,Group>>={saleMonth:new Map(),store:new Map(),country:new Map(),sourceType:new Map()};
  for(const row of data){
    if(row.length!==names.length){invalid++;continue;}
    const get=(k:keyof typeof aliases)=>indices[k]<0?"":row[indices[k]].trim();
    const sales=parseMonth(get("month")),report=reportDate(get("report")),value=decimal(get("earnings")),q=get("units");
    const isrc=get("isrc").toUpperCase(),upc=get("upc"),store=get("store"),source=get("source"),country=get("country").toUpperCase();
    const inserted=get("inserted"),insertedOn=inserted?reportDate(inserted):null;
    const withheldRaw=get("withheld"),recoupRaw=get("recoup"),shareRaw=get("share");
    const withheld=withheldRaw?decimal(withheldRaw):null,recoup=recoupRaw?decimal(recoupRaw):null;
    const share=shareRaw?decimal(shareRaw):null;
    if(!sales||!report||value===null||! /^-?\d{1,12}$/.test(q)||!store||store.length>120||!get("artist")||!get("title")||
       (isrc&&!/^[A-Z]{2}[A-Z0-9]{3}\d{7}$/.test(isrc))||(upc&&!/^\d{12,14}$/.test(upc))||
       (inserted&&!insertedOn)||(country&&!/^[A-Z]{2}$/.test(country))||source.length>120||
       (withheldRaw&&withheld===null)||(recoupRaw&&recoup===null)||(shareRaw&&(share===null||share<BigInt(0)||share>BigInt(100)*scale))) {invalid++;continue;}
    const rowKey=JSON.stringify(row.map(v=>v.trim()));
    if(seen.has(rowKey)){duplicates++;continue;} // exact repeats are held, not silently consolidated
    seen.add(rowKey);
    if(insertedOn)insertedDates.add(insertedOn);
    days.add(report);
    if(isrc)identities.add(isrc);else withoutRecording++;
    if(upc)releases.add(upc);else withoutRelease++;
    const quantity=BigInt(q);
    units+=quantity;earned+=value;
    if(withheld!==null){withheldTotal+=withheld;withheldRows++;}
    if(recoup!==null){recoupTotal+=recoup;recoupRows++;}
    addDimension(groups.saleMonth,sales,quantity,value);
    addDimension(groups.store,store,quantity,value);
    if(indices.country>=0)addDimension(groups.country,country||"Not supplied",quantity,value);
    if(indices.source>=0)addDimension(groups.sourceType,source||"Not supplied",quantity,value);
  }
  const periods=[...groups.saleMonth.keys()].sort(), reports=[...days].sort(), inserts=[...insertedDates].sort();
  const aggregateOk=data.length>0&&!invalid&&!duplicates;
  const summarize=(key:Dimension)=>!aggregateOk?[]:[...groups[key]].sort(([a],[b])=>a.localeCompare(b))
    .map(([label,group])=>({label,rows:group.rows,units:group.units.toString(),reportedEarningsUsd:showDecimal(group.earned)}));
  return {
    fingerprint:createHash("sha256").update(bytes).digest("hex"),
    rows:data.length,invalid,duplicates,withoutRecording,exactRecordingIds:identities.size,withoutRelease,exactReleaseIds:releases.size,
    firstSalesMonth:aggregateOk?periods[0]??null:null,lastSalesMonth:aggregateOk?periods.at(-1)??null:null,
    firstReportingDate:aggregateOk?reports[0]??null:null,latestReportingDate:aggregateOk?reports.at(-1)??null:null,
    firstInsertedDate:aggregateOk?inserts[0]??null:null,lastInsertedDate:aggregateOk?inserts.at(-1)??null:null,
    reportedUnits:aggregateOk?units.toString():null,reportedEarningsUsd:aggregateOk?showDecimal(earned):null,
    reportedWithheldUsd:aggregateOk&&withheldRows===data.length?showDecimal(withheldTotal):null,
    reportedRecoupUsd:aggregateOk&&recoupRows===data.length?showDecimal(recoupTotal):null,
    withheldRows,recoupRows,
    breakdowns:{saleMonth:summarize("saleMonth"),store:summarize("store"),country:summarize("country"),sourceType:summarize("sourceType")},
  };
}
