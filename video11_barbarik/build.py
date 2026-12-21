#!/usr/bin/env python3
import json, subprocess, pathlib, textwrap, re
BASE = pathlib.Path.home()/"workspace/alfa_style/video11_barbarik"
OUT = pathlib.Path.home()/"workspace/alfa_style/code/out"
STILLS = [BASE/"stills/01_barbarik_three_arrows.webp",
          BASE/"stills/02_krishna_brahmin_tree.webp",
          BASE/"stills/03_arrow_marking_leaves.webp",
          BASE/"stills/04_head_hill_watching.webp"]
# line index -> still index (IG 13 lines, YT 12 lines; same story beats)
IG_MAP = [0,0,0,0,0,0,0,1,2,1,3,3,3]
YT_MAP = [0,0,0,0,0,0,0,1,2,1,3,3]

def ass_time(t):
    h=int(t//3600); m=int(t%3600//60); s=t%60
    return f"{h}:{m:02d}:{s:05.2f}"

KEYWORDS = ["Barbarik","three arrows","every leaf","guru dakshina","Kurukshetra","Krishna"]
def highlight(text):
    out=text
    for k in sorted(KEYWORDS,key=len,reverse=True):
        out=re.sub(rf"\b({re.escape(k)})\b", r"{\\c&H00D7FF&}\1{\\c&HFFFFFF&}", out, flags=re.I)
    return out

def make_ass(lines, total, path, leaf_line_idx, arrows_line_idx):
    header=f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,DejaVu Sans,66,&H00FFFFFF,&H000000FF,&H00000000,&H90000000,-1,0,0,0,100,100,0,0,1,7,3,2,60,60,300,1
Style: Over,DejaVu Sans,96,&H0000D7FF,&H000000FF,&H00000000,&H90000000,-1,0,0,0,100,100,0,0,1,9,4,8,40,40,170,1
Style: OverW,DejaVu Sans,84,&H00FFFFFF,&H000000FF,&H00000000,&H90000000,-1,0,0,0,100,100,0,0,1,9,4,8,40,40,170,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev=[]
    # keyword on-screen frame 1
    ev.append(f"Dialogue: 1,{ass_time(0)},{ass_time(min(2.6,lines[0]['end']))},Over,,0,0,0,,BARBARIK")
    for i,l in enumerate(lines):
        txt=l['text'].replace("Barbarik:","Barbarik —")
        wrapped="\\N".join(textwrap.wrap(txt,width=24))
        ev.append(f"Dialogue: 0,{ass_time(l['start'])},{ass_time(l['end']+0.12)},Cap,,0,0,0,,{highlight(wrapped)}")
    a=lines[arrows_line_idx]
    ev.append(f"Dialogue: 1,{ass_time(a['start'])},{ass_time(a['end']+0.4)},Over,,0,0,0,,3 ARROWS")
    lf=lines[leaf_line_idx]
    ev.append(f"Dialogue: 1,{ass_time(lf['start'])},{ass_time(lf['end']+0.4)},OverW,,0,0,0,,EVERY LEAF\\NMARKED")
    path.write_text(header+"\n".join(ev)+"\n")

def build(proj, mapping, outfile, loop=False):
    data=json.loads((BASE/proj/"data/lines.json").read_text())
    lines=data['lines']; total=data['duration']
    print(proj,"duration",total)
    for l in lines: print(f"  {l['start']:.2f}-{l['end']:.2f} {l['text']}")
    ass=BASE/proj/"captions.ass"
    make_ass(lines,total,ass,leaf_line_idx=8,arrows_line_idx=2)
    # segments: one per line, split >3.2s, cover 0..total
    segs=[]  # (start,end,still)
    bounds=[0.0]+[l['start'] for l in lines[1:]]+[total]
    # segment i spans bounds[i]..bounds[i+1] approx (lead+gap included)
    for i,l in enumerate(lines):
        s=0.0 if i==0 else l['start']-0.08
        e=total if i==len(lines)-1 else lines[i+1]['start']-0.08
        if loop and i==len(lines)-1:
            # CTA on still4, then loop back to still1 during outro
            segs.append((s,l['end']+0.15,mapping[i]))
            segs.append((l['end']+0.15,total,0))
        else:
            segs.append((s,e,mapping[i]))
    # split long segs into <=2.8s camera moves
    final=[]
    for s,e,st in segs:
        d=e-s; import math; n=max(1,math.ceil(d/2.9))
        for k in range(n):
            final.append((s+d*k/n, s+d*(k+1)/n, st))
    print(proj,"camera segments",len(final),[round(e-s,2) for s,e,_ in final])
    inputs=[]; filters=[]
    for idx,(s,e,st) in enumerate(final):
        inputs += ["-i",str(STILLS[st])]
        frames=max(2,int(round((e-s)*30)))
        zoom_in = idx%2==0
        z = f"1+0.20*on/{frames}" if zoom_in else f"1.20-0.20*on/{frames}"
        fx=[0.5,0.32,0.68,0.5,0.38,0.62][idx%6]
        fy=[0.42,0.30,0.55,0.38,0.60,0.32][idx%6]
        filters.append(
            f"[{idx}:v]scale=1620:2880:flags=lanczos,"
            f"zoompan=z='{z}':x='(iw-iw/zoom)*{fx}':y='(ih-ih/zoom)*{fy}':d={frames}:s=1080x1920:fps=30,"
            f"eq=saturation=1.35:contrast=1.12:brightness=-0.02,vignette=0.45,setsar=1[v{idx}]")
    concat="".join(f"[v{i}]" for i in range(len(final)))+f"concat=n={len(final)}:v=1:a=0[cat]"
    filters.append(concat)
    filters.append(f"[cat]ass={ass}[vout]")
    cmd=["ffmpeg","-y",*inputs,"-i",str(BASE/proj/"data/narration.wav"),
         "-filter_complex",";".join(filters),
         "-map","[vout]","-map",f"{len(final)}:a",
         "-c:v","libx264","-preset","veryfast","-crf","19","-pix_fmt","yuv420p","-r","30",
         "-c:a","aac","-b:a","160k","-ar","48000","-shortest","-movflags","+faststart",str(outfile)]
    print(" ".join(cmd[:12]),"...")
    subprocess.run(cmd,check=True)
    print("wrote",outfile)

if __name__=="__main__":
    build("ig",IG_MAP,OUT/"11_barbarik.mp4",loop=False)
    build("yt",YT_MAP,OUT/"11_barbarik_youtube.mp4",loop=True)
    # cover via PIL
    from PIL import Image, ImageDraw, ImageFont, ImageEnhance
    im=Image.open(STILLS[0]).convert("RGB").resize((1080,1920))
    im=ImageEnhance.Color(im).enhance(1.35); im=ImageEnhance.Contrast(im).enhance(1.12)
    d=ImageDraw.Draw(im,"RGBA")
    d.rectangle([0,0,1080,430],fill=(0,0,0,140))
    fb="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    def center(text,y,size,fill):
        f=ImageFont.truetype(fb,size); w=d.textlength(text,font=f)
        d.text(((1080-w)/2,y),text,font=f,fill=fill,stroke_width=6,stroke_fill=(0,0,0))
    center("BARBARIK",70,150,(255,215,0))
    center("KRISHNA FEARED HIM",260,70,(255,255,255))
    im.save(OUT/"11_barbarik_cover.jpg",quality=92)
    print("cover wrote")
