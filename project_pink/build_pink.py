#!/usr/bin/env python3
import json, subprocess, os
from pathlib import Path
BASE = Path.home()/"workspace/alfa_style"
STILLS = {
 "split": BASE/"video5_stills/media-generation-photorealistic-vertical-9-16-a-0-acdff5bb-7495-4888-92f4-8c7ef9ab8931.webp",
 "pink":  BASE/"video5_stills/media-generation-photorealistic-vertical-9-16-p-0-9599ae7b-ebba-4b24-af20-26bef0f20c99.webp",
 "storm": BASE/"video5_stills/media-generation-photorealistic-vertical-9-16-p-0-3837971a-e760-4a8d-a7ab-d785c3332ab6.webp",
 "grey":  BASE/"video5_stills/media-generation-photorealistic-vertical-9-16-p-0-8ad54634-c56f-4046-b0df-ebb71a0b7283.webp",
}
CLIPS = BASE/"video5_clips"; CLIPS.mkdir(exist_ok=True)
def run(cmd): print("+"," ".join(map(str,cmd))[:200],flush=True); subprocess.run(cmd,check=True)

# 5 clips x 10s, dynamic camera (zoompan on 1.5x upscale), 1080x1920 30fps
# zoom exprs: z, x, y in zoompan vars (in_w,in_h,on)
moves = {
 1: ("split", "1+0.20*on/299", "in_w/2-(in_w/zoom/2)", "in_h/2-(in_h/zoom/2)"),          # push into split line
 2: ("pink",  "1+0.22*on/299", "in_w*0.30-(in_w/zoom/2)*(0.6)", "in_h*0.62-(in_h/zoom/2)"), # push toward scientist
 3: ("storm", "1+0.18*on/299", "(in_w-in_w/zoom)*on/299", "in_h*0.45-(in_h/zoom/2)"),   # track right into storm
 4: ("grey",  "1+0.20*on/299", "in_w*0.72-(in_w/zoom/2)", "in_h*0.55-(in_h/zoom/2)"),   # push toward scientist/probe
 5: ("split", "1.28-0.28*on/299", "in_w/2-(in_w/zoom/2)", "in_h*0.55-(in_h/zoom/2)"),   # callback pull-back reveal
}
for n,(key,z,x,y) in moves.items():
    out = CLIPS/f"clip{n}_{key}.mp4"
    if out.exists(): continue
    vf = f"scale=1620:2880,zoompan=z='{z}':x='{x}':y='{y}':d=300:s=1080x1920:fps=30,eq=saturation=1.25:contrast=1.08,format=yuv420p"
    run(["ffmpeg","-y","-v","error","-loop","1","-i",str(STILLS[key]),"-vf",vf,"-t","10","-c:v","libx264","-preset","medium","-crf","18",str(out)])

# ---- captions: 5-word chunks, timing proportional within each spoken line ----
lines = json.loads((BASE/"project_pink/data/lines.json").read_text())["lines"]
KEY = {"pink","storm","colour","alive","microbes","saltier","diluted","grey-blue","evaporation","downpour","vanished","grey"}
def ts(t):
    h=int(t//3600); m=int(t%3600//60); s=t%60
    return f"{h}:{m:02d}:{s:05.2f}"
events=[]
for L in lines:
    words=L["text"].split(); chunks=[words[i:i+5] for i in range(0,len(words),5)]
    total=sum(len(" ".join(c)) for c in chunks); t=L["start"]; dur=L["end"]-L["start"]
    for c in chunks:
        d=dur*len(" ".join(c))/total
        txt=" ".join((r"{\c&H00E6FF&}"+w+r"{\c&HFFFFFF&}") if w.strip(".,?").lower() in KEY else w for w in c)
        events.append((t,t+d,"Caption",txt)); t+=d
overlays=[(0.3,3.56,"PINK  →  GREY"),(3.81,8.28,"200 YEARS PINK"),(8.53,12.11,"2022 STORM"),
          (12.36,13.58,"THE COLOUR WAS ALIVE"),(13.83,19.89,"8x SALTIER THAN THE OCEAN"),
          (20.14,26.09,"RAIN DILUTED THE SALT"),(26.34,31.51,"5–10 YEARS TO RETURN"),
          (31.76,34.28,"ONE STORM RESETS THE CLOCK"),(34.53,43.6,"THE LAKE LOST ITS PINK")]
for a,b,t in overlays: events.append((a,b,"Overlay",t))
ass = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,Noto Sans,66,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,4,1,2,60,60,340,1
Style: Overlay,Noto Sans,74,&H0000FFFF,&H0000FFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,5,1,8,40,40,120,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
for a,b,st,txt in sorted(events):
    ass+=f"Dialogue: 0,{ts(a)},{ts(b)},{st},,0,0,0,,{txt}\n"
(BASE/"project_pink/captions.ass").write_text(ass)

# ---- edit segments: (clip, clip_start, out_start, out_end, punch_scale, crop_x_frac, crop_y_frac)
# new angle/punch every line or ~3s; payoff (200 years / storm) inside 9s
segs=[
 (1,0.0, 0.0,3.81, 1.00,0.5,0.5),
 (1,3.8, 3.81,8.53, 1.14,0.42,0.45),
 (3,0.0, 8.53,12.36, 1.00,0.5,0.45),
 (2,0.0, 12.36,16.2, 1.00,0.5,0.5),
 (2,3.9, 16.2,20.14, 1.15,0.35,0.6),
 (3,4.0, 20.14,23.2, 1.12,0.6,0.5),
 (3,7.0, 23.2,26.34, 1.22,0.5,0.55),
 (4,0.0, 26.34,29.5, 1.00,0.5,0.5),
 (4,3.2, 29.5,31.76, 1.14,0.7,0.55),
 (3,1.5, 31.76,34.53, 1.18,0.4,0.4),
 (5,0.0, 34.53,37.5, 1.10,0.5,0.5),
 (5,3.0, 37.5,43.6, 1.00,0.5,0.5),
]
inputs=[]; filt=[]
for i,(clip,cs,os_,oe,punch,cx,cy) in enumerate(segs):
    inputs += ["-i",str(CLIPS/f"clip{clip}_{moves[clip][0]}.mp4")]
    d=oe-os_; w=int(1080*punch)//2*2; h=int(1920*punch)//2*2
    filt.append(f"[{i}:v]trim=start={cs}:duration={d:.2f},setpts=PTS-STARTPTS,scale={w}:{h},"
                f"crop=1080:1920:(in_w-1080)*{cx}:(in_h-1920)*{cy},fps=30,format=yuv420p[v{i}]")
filt.append("".join(f"[v{i}]" for i in range(len(segs)))+f"concat=n={len(segs)}:v=1:a=0[cat]")
filt.append(f"[cat]eq=saturation=1.12:contrast=1.05,vignette=PI/5,subtitles={BASE}/project_pink/captions.ass[vout]")
out = BASE/"code/out/08_pink_lake.mp4"
run(["ffmpeg","-y","-v","error",*inputs,"-i",str(BASE/"project_pink/data/narration.wav"),
     "-filter_complex",";".join(filt),"-map","[vout]","-map",f"{len(segs)}:a",
     "-af","apad=whole_dur=43.6,loudnorm=I=-16:TP=-1.5:LRA=11",
     "-t","43.6","-c:v","libx264","-preset","medium","-crf","19","-pix_fmt","yuv420p",
     "-c:a","aac","-b:a","160k","-movflags","+faststart",str(out)])
print("DONE",out, out.stat().st_size)
