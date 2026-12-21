#!/usr/bin/env python3
import json, subprocess, math
from pathlib import Path
BASE = Path.home()/"workspace/alfa_style"
PROJ = BASE/"video12_forest_man"
STILLS = {1:PROJ/"stills/01_young_planter.webp",2:PROJ/"stills/02_hands_bamboo.webp",
          3:PROJ/"stills/03_forest_elephants.webp",4:PROJ/"stills/04_older_jadav.webp"}
FOCAL = {1:(0.50,0.60),2:(0.55,0.58),3:(0.42,0.55),4:(0.68,0.55)}
def run(cmd):
    print("+"," ".join(map(str,cmd))[:220],flush=True); subprocess.run(cmd,check=True)
def ts(t):
    return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"

KEY={"forest","jadav","payeng","central","park","teenager","dead","snakes","majuli,","assam.","bamboo","every","river.","decades,","roots","shade","wildlife","elephants,","tigers,","rhinos,","molai","fifty","hectares.","hectares,","padma","shri.","brahmaputra,"}

def make_ass(lines, overlays, path):
    events=[]
    for L in lines:
        words=L["text"].split(); chunks=[words[i:i+4] for i in range(0,len(words),4)]
        total=sum(len(" ".join(c)) for c in chunks); t=L["start"]; dur=L["end"]-L["start"]
        for c in chunks:
            d=dur*len(" ".join(c))/total
            txt=" ".join((r"{\c&H00E6FF&}"+w+r"{\c&HFFFFFF&}") if w.lower() in KEY else w for w in c)
            events.append((t,t+d,"Caption",txt)); t+=d
    for a,b,t in overlays: events.append((a,b,"Overlay",t))
    ass="""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,Noto Sans,68,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,4,1,2,60,60,330,1
Style: Overlay,Noto Sans,76,&H0000FFFF,&H0000FFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,5,1,8,40,40,110,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    for a,b,st,txt in sorted(events):
        ass+=f"Dialogue: 0,{ts(a)},{ts(b)},{st},,0,0,0,,{txt}\n"
    path.write_text(ass)

def build(name, still_seq, overlay_texts, out_name):
    data=json.loads((PROJ/name/"data/lines.json").read_text())
    lines=data["lines"]; total=data["duration"]
    # overlays: line0 split keyword -> payoff; rest per line; extend last to end
    overlays=[]
    for i,L in enumerate(lines):
        a=L["start"]; b=lines[i+1]["start"] if i+1<len(lines) else total
        if i==0:
            mid=a+(b-a)*0.52
            overlays.append((0.0,mid,"FOREST MAN JADAV PAYENG"))
            overlays.append((mid,b,"BIGGER THAN CENTRAL PARK"))
        else:
            overlays.append((a,b,overlay_texts[i]))
    ass=PROJ/name/"captions.ass"; make_ass(lines,overlays,ass)
    # segments: split timeline at line starts, chunks <=2.8s => new angle/move every 2-3s
    bounds=[0.0]+[L["start"] for L in lines[1:]]+[total]
    segs=[]  # (still, start, end)
    for i in range(len(lines)):
        a,b=bounds[i],bounds[i+1]; n=max(1,math.ceil((b-a)/2.8))
        for k in range(n):
            segs.append((still_seq[i], a+(b-a)*k/n, a+(b-a)*(k+1)/n))
    inputs=[]; filt=[]
    for i,(still,a,b) in enumerate(segs):
        inputs+=["-loop","1","-i",str(STILLS[still])]
        d=b-a; frames=max(2,round(d*30)); fx,fy=FOCAL[still]
        move=i%4
        if move==0:   z0,z1,dx,dy=1.02,1.22,0.0,-0.03      # push-in, tilt up
        elif move==1: z0,z1,dx,dy=1.18,1.30,0.07,0.0       # track right + push
        elif move==2: z0,z1,dx,dy=1.30,1.16,-0.06,0.03     # pull-back, drift left/down
        else:         z0,z1,dx,dy=1.10,1.28,-0.05,-0.04    # arc push toward subject
        # YT loop: final segment mirrors opening framing (still 1, push-in from 1.02)
        if name=="yt" and i==len(segs)-1: z0,z1,dx,dy=1.22,1.02,0.0,0.03
        z=f"{z0}+({z1-z0})*on/{frames-1}"
        x=f"min(max(in_w*({fx}+({dx})*on/{frames-1})-(in_w/zoom/2),0),in_w-in_w/zoom)"
        y=f"min(max(in_h*({fy}+({dy})*on/{frames-1})-(in_h/zoom/2),0),in_h-in_h/zoom)"
        filt.append(f"[{i}:v]trim=end_frame=1,setpts=PTS-STARTPTS,scale=1350:2400,zoompan=z='{z}':x='{x}':y='{y}':d={frames}:s=1080x1920:fps=30,"
                    f"trim=duration={d:.3f},setpts=PTS-STARTPTS,format=yuv420p[v{i}]")
    filt.append("".join(f"[v{i}]" for i in range(len(segs)))+f"concat=n={len(segs)}:v=1:a=0[cat]")
    filt.append(f"[cat]eq=saturation=1.35:contrast=1.12,vignette=PI/5,subtitles={ass}[vout]")
    out=BASE/"code/out"/out_name
    run(["ffmpeg","-y","-v","error",*inputs,"-i",str(PROJ/name/"data/narration.wav"),
         "-filter_complex",";".join(filt),"-map","[vout]","-map",f"{len(segs)}:a",
         "-af",f"apad=whole_dur={total:.3f},loudnorm=I=-16:TP=-1.5:LRA=11",
         "-t",f"{total:.3f}","-r","30","-c:v","libx264","-preset","superfast","-crf","20","-pix_fmt","yuv420p",
         "-c:a","aac","-b:a","160k","-movflags","+faststart",str(out)])
    print("DONE",out,out.stat().st_size,"dur",total,"segs",len(segs),flush=True)
    return out,total,len(segs)

ig_over=[None,"ONE TEENAGER. NO TEAM.","SINCE 1979","EVERY SINGLE DAY","ONE SAPLING VS A RIVER",
         "FOR DECADES","ROOTS HELD THE SOIL","WILDLIFE CAME BACK","ELEPHANTS + TIGERS + RHINOS",
         "550 HECTARES","ONE PERSON. ONE FOREST."]
yt_over=[None,"ONE TEENAGER. NO TEAM.","SINCE 1979","EVERY SINGLE DAY","ONE SAPLING VS A RIVER",
         "FOR DECADES","WILDLIFE CAME BACK","550 HECTARES","FOREST MAN JADAV PAYENG"]
build("ig",[1,1,1,2,2,2,3,3,3,4,4],ig_over,"12_forest_man.mp4")
build("yt",[1,1,1,2,2,2,3,4,1],yt_over,"12_forest_man_youtube.mp4")

# cover 1080x1920, 4 words
cover=BASE/"code/out/12_forest_man_cover.jpg"
font="/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"
vf=(f"scale=1080:1920,eq=saturation=1.35:contrast=1.12,vignette=PI/5,"
    f"drawbox=x=0:y=90:w=1080:h=330:color=black@0.45:t=fill,"
    f"drawtext=fontfile={font}:text='HE PLANTED':fontsize=118:fontcolor=white:borderw=4:bordercolor=black:x=(w-text_w)/2:y=130,"
    f"drawtext=fontfile={font}:text='A FOREST':fontsize=118:fontcolor=yellow:borderw=4:bordercolor=black:x=(w-text_w)/2:y=270")
run(["ffmpeg","-y","-v","error","-i",str(STILLS[4]),"-vf",vf,"-frames:v","1","-q:v","2",str(cover)])
print("COVER",cover,cover.stat().st_size)
