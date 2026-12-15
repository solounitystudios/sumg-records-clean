// No network or database dependency: deterministic FFmpeg input selection.
export function buildRenderArgs(visualPath:string,audioPath:string,outputPath:string,mode:"clip"|"waveform"):string[]{
 const geometry="scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=24";
 const input=mode==="clip"?["-stream_loop","-1","-i",visualPath]:["-loop","1","-framerate","24","-i",visualPath];
 const mapping=mode==="clip"?["-map","0:v:0","-map","1:a:0","-vf",geometry]:["-filter_complex_threads","2","-filter_complex",`[0:v]${geometry}[bg];[1:a]showwaves=s=1440x120:mode=line:rate=24:colors=0x83B7E0,format=rgba[wave];[bg][wave]overlay=(W-w)/2:H-h-64:shortest=1[v]`,"-map","[v]","-map","1:a:0"];
 return ["-nostdin","-hide_banner","-loglevel","error","-y",...input,"-i",audioPath,...mapping,"-c:v","libx264","-preset","fast","-crf","22","-pix_fmt","yuv420p","-threads","2","-c:a","aac","-b:a","192k","-ar","48000","-shortest","-movflags","+faststart",outputPath];
}
