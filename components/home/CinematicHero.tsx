"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Release = { slug: string; title: string; artistName: string; type: string; coverArtUrl?: string };
type Props = { releases: Release[]; artistCount: number; producerCount: number; brandCount: number };
const accents = ["#e6be77", "#a8bacd", "#c79083", "#b7c9a0"];

function SignalField({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
    if (!gl) return;
    const vertex = gl.createShader(gl.VERTEX_SHADER);
    const fragment = gl.createShader(gl.FRAGMENT_SHADER);
    const program = gl.createProgram();
    const buffer = gl.createBuffer();
    if (!vertex || !fragment || !program || !buffer) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      if (program) gl.deleteProgram(program);
      if (buffer) gl.deleteBuffer(buffer);
      return;
    }
    const dispose = () => {
      gl.deleteBuffer(buffer); gl.deleteProgram(program);
      gl.deleteShader(vertex); gl.deleteShader(fragment);
    };
    gl.shaderSource(vertex, "attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}");
    gl.compileShader(vertex);
    gl.shaderSource(fragment, `precision mediump float;
      uniform vec2 resolution; uniform float time;
      void main(){
        vec2 p=(gl_FragCoord.xy-resolution*.5)/max(resolution.y,1.);
        float r=length(p); float a=atan(p.y,p.x);
        float wave=sin(r*85.-time*.7+sin(a*5.+time*.18)*1.5);
        float rings=pow(max(wave,0.),12.)*.22;
        float glow=exp(-abs(r-.36)*9.)*.18;
        float fade=1.-smoothstep(.13,.82,r);
        gl_FragColor=vec4(.78,.57,.28,(rings+glow)*fade);
      }`);
    gl.compileShader(fragment);
    if (!gl.getShaderParameter(vertex, gl.COMPILE_STATUS) || !gl.getShaderParameter(fragment, gl.COMPILE_STATUS)) { dispose(); return; }
    gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { dispose(); return; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program,"p");
    if (pos < 0) { dispose(); return; }
    gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    const res = gl.getUniformLocation(program,"resolution");
    const time = gl.getUniformLocation(program,"time");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, visible = true, lost = false;
    function draw(t: number) {
      if (lost) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(canvas!.clientWidth*dpr));
      const h = Math.max(1, Math.round(canvas!.clientHeight*dpr));
      if (canvas!.width !== w || canvas!.height !== h) { canvas!.width=w; canvas!.height=h; }
      gl!.viewport(0,0,w,h); gl!.uniform2f(res,w,h); gl!.uniform1f(time,t);
      gl!.drawArrays(gl!.TRIANGLES,0,6);
    }
    function tick(t: number) { draw(t/1000); frame=requestAnimationFrame(tick); }
    function sync() {
      cancelAnimationFrame(frame); frame=0;
      if (lost) return;
      draw(0);
      if (active && visible && !document.hidden && !motion.matches) frame=requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; sync(); });
    observer.observe(canvas);
    const resize = new ResizeObserver(()=>draw(0)); resize.observe(canvas);
    const contextLost = () => { lost=true; cancelAnimationFrame(frame); };
    canvas.addEventListener("webglcontextlost",contextLost);
    document.addEventListener("visibilitychange",sync); motion.addEventListener("change",sync); sync();
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); resize.disconnect();
      canvas.removeEventListener("webglcontextlost",contextLost);
      document.removeEventListener("visibilitychange",sync); motion.removeEventListener("change",sync);
      dispose();
    };
  },[active]);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-80" />;
}

export function CinematicHero({ releases, artistCount, producerCount, brandCount }: Props) {
  const [index,setIndex] = useState(0);
  const [motion,setMotion] = useState(true);
  const selected = releases[index];
  const accent = accents[index % accents.length];
  const move = (delta: number) => setIndex(i => (i+delta+releases.length)%releases.length);
  return (
    <section aria-labelledby="sumg-hero-title" className="relative isolate overflow-hidden border-b border-white/10 bg-[#090909] pt-28 pb-12 lg:pt-36">
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={{background:"radial-gradient(ellipse at 76% 42%,#302419 0%,#11100e 28%,#090909 66%)"}} />
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:px-10">
        <div>
          <p className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[.25em] text-[#e6be77]"><span className="h-px w-10 bg-[#e6be77]" /> Independent record label</p>
          <h1 id="sumg-hero-title" className="text-[clamp(3.4rem,8vw,7.5rem)] font-black leading-[.88] tracking-[-.07em] text-white">Sound.<br/><span className="text-[#e6be77]">Vision.</span><br/>Culture.</h1>
          <p className="mt-7 max-w-md text-base leading-relaxed text-white/70">Discover the artists, records and creative worlds behind SUMG. Explore the catalog, find your next favorite release and get closer to the sound.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/vault" className="inline-flex min-h-12 items-center bg-[#e6be77] px-6 text-sm font-bold text-black hover:bg-[#f5d69f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Explore the Vault ↗</Link>
            <Link href="/artists" className="inline-flex min-h-12 items-center border border-white/30 px-6 text-sm font-semibold text-white hover:border-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Meet the artists</Link>
          </div>
          <dl className="mt-10 grid max-w-sm grid-cols-3 gap-3 border-t border-white/15 pt-6">
            {[[artistCount,"Artists"],[producerCount,"Producers"],[brandCount,"Brand worlds"]].map(([value,label])=><div key={label}><dt className="text-xs text-white/65">{label}</dt><dd className="mt-1 text-3xl font-bold tabular-nums text-white">{value}</dd></div>)}
          </dl>
        </div>
        <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-black/35 p-4 sm:p-6" style={{boxShadow:"0 20px 70px #0008"}}>
          <div className="relative z-10 flex items-center justify-between gap-4">
            <span className="text-xs font-semibold uppercase tracking-[.2em] text-[#e6be77]">The listening room</span>
            <button type="button" onClick={()=>setMotion(v=>!v)} aria-pressed={!motion} className="min-h-11 rounded-full border border-white/20 px-3 text-xs text-white/85 focus-visible:outline-2 focus-visible:outline-white">{motion?"Pause motion":"Enable motion"}</button>
          </div>
          <div className="relative mx-auto flex aspect-square max-h-[420px] w-full items-center justify-center overflow-hidden">
            <SignalField active={motion}/>
            <svg viewBox="0 0 400 400" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" fill="none">
              <circle cx="200" cy="200" r="175" stroke={accent} strokeOpacity=".3" strokeDasharray="2 9"/>
              <circle cx="200" cy="200" r="158" stroke="white" strokeOpacity=".12"/>
              {Array.from({length:16},(_,i)=><circle key={i} cx="200" cy="200" r={80+i*4.5} stroke={accent} strokeOpacity={i%3===0?.25:.09}/>)}
              <path d="M200 9v18 M200 373v18 M9 200h18 M373 200h18" stroke={accent} strokeOpacity=".7"/>
            </svg>
            <div className="relative flex aspect-square w-[62%] items-center justify-center rounded-full border border-white/15 bg-[repeating-radial-gradient(circle,#101010_0px,#101010_3px,#242424_4px,#101010_5px)] shadow-2xl">
              <div className="absolute inset-[10%] rounded-full border border-white/10"/>
              <div className="relative flex aspect-square w-[62%] items-center justify-center overflow-hidden rounded-full border-2 bg-[#16130f]" style={{borderColor:accent}}>
                {selected?.coverArtUrl ? <div role="img" aria-label={selected.title+" cover art"} className="absolute inset-0 bg-cover bg-center" style={{backgroundImage:"url("+JSON.stringify(selected.coverArtUrl)+")"}}/> : <span className="text-center text-2xl font-black tracking-tighter text-[#e6be77] sm:text-4xl">SUMG</span>}
                <span aria-hidden="true" className="absolute h-3 w-3 rounded-full border border-white/30 bg-black"/>
              </div>
            </div>
          </div>
          {selected ? <div className="relative z-10">
            <div className="flex items-center justify-between gap-3 border-t border-white/15 pt-4">
              <div className="min-w-0" aria-live="polite">
                <p className="text-xs text-white/60">{selected.type} · {index+1} / {releases.length}</p>
                <h2 className="mt-1 break-words text-xl font-bold text-white sm:text-2xl">{selected.title}</h2>
                <p className="mt-1 text-sm text-white/70">{selected.artistName}</p>
              </div>
              {releases.length>1 && <div className="flex shrink-0 gap-2">
                <button type="button" aria-label="Previous release" onClick={()=>move(-1)} className="h-12 w-12 rounded-full border border-white/25 text-xl text-white hover:border-[#e6be77] focus-visible:outline-2 focus-visible:outline-white">←</button>
                <button type="button" aria-label="Next release" onClick={()=>move(1)} className="h-12 w-12 rounded-full border border-white/25 text-xl text-white hover:border-[#e6be77] focus-visible:outline-2 focus-visible:outline-white">→</button>
              </div>}
            </div>
            <Link href={"/releases/"+encodeURIComponent(selected.slug)} className="mt-5 flex min-h-12 items-center justify-between rounded-xl border border-[#e6be77]/50 px-4 text-sm font-semibold text-[#e6be77] hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-white">View release & listening links <span aria-hidden="true">↗</span></Link>
          </div> : <p className="relative z-10 border-t border-white/15 pt-4 text-sm text-white/65">Explore the catalog as published releases become available.</p>}
          <p className="mt-3 text-xs text-white/55">Visual artwork experience · no audio playing</p>
        </div>
      </div>
    </section>
  );
}
