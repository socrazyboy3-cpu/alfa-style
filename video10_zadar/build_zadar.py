#!/usr/bin/env python3
import json, subprocess, math
from pathlib import Path
BASE=Path.home()/"workspace/alfa_style"; PROJ=BASE/"video10_zadar"
STILLS=[PROJ/f"stills/0{i}_{n}.webp" for i,n in [(1,"hook"),(2,"pipes"),(3,"waves"),(4,"sunset")]]
def run(cmd): print("+"," ".join(map(str,cmd))[:220],flush=True); subprocess.run(cmd,check=True)
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)]))
def ts(t):
    h=int(t//3600); m=int(t%3600//60); s=t%60; return f"{h}:{m:02d}:{s:05.2f}"

# camera moves: (z_expr_template, x, y) ; F=frames in segment, on=frame index
MOVES=[
 ("1+0.22*on/{F}","in_w/2-(in_w/zoom/2)","in_h*0.55-(in_h/zoom/2)"),                    # push centre-low
 ("1.10+0.16*on/{F}","(in_w-in_w/zoom)*on/{F}","in_h*0.45-(in_h/zoom/2)"),              # pan right + push
 ("1.30-0.24*on/{F}","in_w/2-(in_w/zoom/2)","in_h/2-(in_h/zoom/2)"),                   # pull back reveal
 ("1.10+0.16*on/{F}","(in_w-in_w/zoom)*(1-on/{F})","in_h*0.60-(in_h/zoom/2)"),          # pan left + push
 ("1+0.24*on/{F}","in_w*(0.35+0.30*on/{F})-(in_w/zoom/2)","in_h*(0.65-0.25*on/{F})-(in_h/zoom/2)"), # arc diag up-right
 ("1.25-0.18*on/{F}","in_w*(0.65-0.30*on/{F})-(in_w/zoom/2)","in_h*(0.35+0.25*on/{F})-(in_h/zoom/2)"), # arc diag down-left pull
]

def build(cut, outname):
    lines=json.loads((PROJ/cut/"data/lines.json").read_text())["lines"]
    audio=PROJ/cut/"data/narration.wav"; total=dur(audio)
    # segments ~2.5s
    n=max(8,round(total/2.5)); seg=total/n
    # still by story fraction; last seg: IG sunset(3), YT hook(0) loop callback
    def still_for(i):
        f=i/n
        if i==n-1: return 3 if cut=="ig" else 0
        if f<0.24: return 0
        if f<0.42: return 1
        if f<0.66: return 2
        if f<0.80: return 1 if i%2 else 2
        return 3
    clipdir=PROJ/cut/"clips"; clipdir.mkdir(exist_ok=True)
    clips=[]
    for i in range(n):
        d=seg if i<n-1 else total-seg*(n-1)
        frames=max(30,int(round(d*30))); F=frames-1
        z,x,y=[e.format(F=F) for e in MOVES[i%len(MOVES)]]
        out=clipdir/f"seg{i:02d}.mp4"; clips.append(out)
        vf=(f"scale=1620:2880:flags=lanczos,zoompan=z='{z}':x='{x}':y='{y}':d={frames}:s=1080x1920:fps=30,"
            f"eq=saturation=1.35:contrast=1.12:brightness=-0.02,vignette=PI/5,format=yuv420p")
        run(["ffmpeg","-y","-v","error","-loop","1","-i",str(STILLS[still_for(i)]),"-vf",vf,
             "-frames:v",str(frames),"-c:v","libx264","-preset","veryfast","-crf","19",str(out)])
    # captions ASS
    KEY={"zadar's","sea","organ","waves","croatia","marble","adriatic","sing","thirty-five","pipes","music","chords","storm","sunset","ocean","electricity","whisper","roaring","roars","whispers"}
    events=[]
    for L in lines:
        words=L["text"].split(); chunks=[words[i:i+5] for i in range(0,len(words),5)]
        tot=sum(len(" ".join(c)) for c in chunks); t=L["start"]; dd=L["end"]-L["start"]
        for c in chunks:
            d=dd*len(" ".join(c))/tot
            txt=" ".join((r"{\c&H00E6FF&}"+w+r"{\c&HFFFFFF&}") if w.strip(".,?").lower() in KEY else w for w in c)
            events.append((t,t+d,"Caption",txt)); t+=d
    # overlays from line timings (frame-1 keyword first)
    ov=[(0,lines[0]["end"],"ZADAR SEA ORGAN"),
        (lines[1]["start"],lines[1]["end"],"ZADAR, CROATIA"),
        (lines[2]["start"],lines[2]["end"],"35 PIPES  •  2005"),
        (lines[4]["start"],lines[4]["end"],"WAVES PUSH THE AIR")]
    if cut=="ig":
        ov.append((lines[6]["start"],lines[7]["start"],"SUNSET ON THE STEPS"))
    else:
        ov.append((lines[6]["start"],total,"ZADAR SEA ORGAN"))
    for a,b,t in ov: events.append((a,b,"Overlay",t))
    ass=("[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 0\n\n[V4+ Styles]\n"
         "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
         "Style: Caption,DejaVu Sans,68,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,5,1,2,60,60,330,1\n"
         "Style: Overlay,DejaVu Sans,80,&H0000FFFF,&H0000FFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,6,1,8,40,40,110,1\n\n"
         "[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n")
    for a,b,st,txt in sorted(events): ass+=f"Dialogue: 0,{ts(a)},{ts(b)},{st},,0,0,0,,{txt}\n"
    (PROJ/cut/"captions.ass").write_text(ass)
    concat=PROJ/cut/"concat.txt"; concat.write_text("".join(f"file '{c}'\n" for c in clips))
    out=BASE/"code/out"/outname
    run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",str(concat),"-i",str(audio),
         "-vf",f"subtitles={PROJ/cut}/captions.ass,fps=30,format=yuv420p",
         "-map","0:v","-map","1:a","-af",f"apad=whole_dur={total:.3f},loudnorm=I=-16:TP=-1.5:LRA=11",
         "-t",f"{total:.3f}","-c:v","libx264","-preset","medium","-crf","19","-pix_fmt","yuv420p",
         "-c:a","aac","-b:a","160k","-movflags","+faststart",str(out)])
    print("DONE",cut,total,out,out.stat().st_size)
    return total

ig=build("ig","10_zadar_sea_organ.mp4")
yt=build("yt","10_zadar_sea_organ_youtube.mp4")

# cover: hook still + 4-word title
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
im=Image.open(STILLS[0]).convert("RGB").resize((1080,1920))
im=ImageEnhance.Color(im).enhance(1.35); im=ImageEnhance.Contrast(im).enhance(1.12)
d=ImageDraw.Draw(im,"RGBA"); d.rectangle([0,1180,1080,1620],fill=(0,0,0,165))
font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",118)
for j,line in enumerate(["OCEAN PLAYS","THE ORGAN"]):
    w=d.textlength(line,font=font); d.text(((1080-w)/2,1240+j*150),line,font=font,fill=(255,230,0),stroke_width=4,stroke_fill=(0,0,0))
im.save(BASE/"code/out/10_zadar_cover.jpg",quality=92)
print("COVER done",ig,yt)
