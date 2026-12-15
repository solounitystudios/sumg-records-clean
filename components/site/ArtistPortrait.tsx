"use client";
import {useState} from "react";

export function ArtistPortrait({image,name,accent="#e6be77",thumbnail=false}:{image?:string;name:string;accent?:string;thumbnail?:boolean}){
 const [failed,setFailed]=useState("");
 const usable=!!image&&failed!==image;
 return <div className={thumbnail?"relative h-full w-full overflow-hidden bg-[#201814]":"relative mx-auto aspect-[4/5] w-full max-w-[32rem] overflow-hidden"} style={{background:thumbnail?undefined:"radial-gradient(ellipse at center,"+accent+"30,#110e0e 72%)"}}>
  {usable?(
   // eslint-disable-next-line @next/next/no-img-element
   <img src={image} alt={thumbnail?"":name+" portrait"} decoding="async" onError={()=>setFailed(image!)} className={"absolute inset-0 h-full w-full "+(thumbnail?"object-cover object-[50%_12%]":"object-contain object-top")}/>
  ):<div className="absolute inset-0 grid place-items-center p-3 text-center" style={{color:accent}}><div><p className={thumbnail?"text-sm font-bold":"break-words text-3xl font-black tracking-tight sm:text-5xl"}>{thumbnail?name.charAt(0):name}</p>{!thumbnail&&<p className="mt-3 text-xs uppercase tracking-widest text-white/75">SUMG / Artist identity</p>}</div></div>}
 </div>;
}
