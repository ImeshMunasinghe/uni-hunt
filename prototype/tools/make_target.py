"""Draws the tracking image. Lots of corners, high contrast, no repeats = good tracking."""
import random, math, sys
random.seed(11)
W=H=1000
INK,TEAL,MINT,CORAL,SUN,PALE='#10283a','#14707a','#7fcfb4','#ee5a43','#f8c537','#eaf4f0'
o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="{MINT}"/>']
def poly(p,f,extra=''): o.append(f'<polygon points="{" ".join(f"{x:.0f},{y:.0f}" for x,y in p)}" fill="{f}" {extra}/>')
def rect(x,y,w,h,f,r=0,extra=''): o.append(f'<g transform="rotate({r} {x+w/2:.0f} {y+h/2:.0f})"><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{f}" {extra}/></g>')
# lake + land patches
poly([(0,0),(330,0),(290,90),(340,170),(250,260),(130,235),(0,310)],TEAL)
for i in range(9):
    x,y=random.randint(15,215),random.randint(20,205); o.append(f'<path d="M{x} {y}q12 -13 24 0t24 0" fill="none" stroke="{PALE}" stroke-width="6"/>')
poly([(1000,640),(860,700),(800,820),(690,880),(720,1000),(1000,1000)],SUN)
# roads
for d,w in [("M-20 420 C200 330 330 480 520 400 S830 260 1020 330",46),("M430 -20 C470 200 380 380 470 560 S640 800 560 1020",46),("M-20 760 C160 700 300 800 500 660",34),("M520 640 C700 560 850 620 1020 520",34)]:
    o.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w+12}"/><path d="{d}" fill="none" stroke="{PALE}" stroke-width="{w}"/>')
# buildings with unique windows
B=[(530,60,150,120,-6,CORAL),(735,50,190,110,5,PALE),(560,215,120,105,4,TEAL),(790,190,100,70,-9,SUN),(60,480,170,130,7,PALE),(275,500,120,150,-5,CORAL),(60,850,130,100,-4,TEAL),(245,830,190,110,6,SUN),(660,400,130,110,-7,INK),(850,400,110,90,8,CORAL),(760,880,150,85,-5,TEAL),(320,60,80,120,3,SUN)]
for x,y,w,h,r,c in B:
    o.append(f'<g transform="rotate({r} {x+w/2} {y+h/2})"><rect x="{x+12}" y="{y+12}" width="{w}" height="{h}" fill="{INK}"/><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}" stroke="{INK}" stroke-width="7"/>')
    n=INK if c!=INK else SUN
    for wx in range(x+16,x+w-22,29):
        for wy in range(y+16,y+h-20,30):
            if random.random()<.68: o.append(f'<rect x="{wx}" y="{wy}" width="{random.choice([10,16])}" height="{random.choice([11,18])}" fill="{n}"/>')
    o.append('</g>')
# trees
for x,y in [(480,130),(700,240),(945,235),(35,370),(210,345),(330,300),(385,330),(560,520),(620,590),(700,560),(930,585),(180,665),(30,690),(420,745),(640,760),(650,690),(760,740),(500,900),(660,960),(940,760),(870,790),(210,970),(20,820),(960,20)]:
    s=random.randint(19,31); a=random.random()
    poly([(x+s*math.cos(a+k*2.094),y+s*math.sin(a+k*2.094)) for k in range(3)],random.choice([INK,TEAL,CORAL]),f'stroke="{INK}" stroke-width="5"')
# route + X
o.append(f'<path d="M140 590 C230 720 330 690 430 610 S560 470 600 470" fill="none" stroke="{CORAL}" stroke-width="13" stroke-dasharray="30 17"/>')
o.append(f'<g transform="translate(815 640) rotate(12)"><path d="M-42 -42L42 42M42 -42L-42 42" stroke="{INK}" stroke-width="40"/><path d="M-42 -42L42 42M42 -42L-42 42" stroke="{CORAL}" stroke-width="22"/></g>')
# compass
o.append(f'<g transform="translate(905 905) rotate(17)"><circle r="68" fill="{PALE}" stroke="{INK}" stroke-width="9"/><polygon points="0,-60 15,0 0,60 -15,0" fill="{INK}"/><polygon points="0,-60 15,0 -15,0" fill="{CORAL}"/><polygon points="-42,0 0,-8 42,0 0,8" fill="{INK}"/></g>')
o.append(f'<rect x="8" y="8" width="984" height="984" fill="none" stroke="{INK}" stroke-width="16"/></svg>')
open(sys.argv[1],'w').write(''.join(o))
