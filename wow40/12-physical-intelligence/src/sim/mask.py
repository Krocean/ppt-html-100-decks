# second mould: figures drawn as strokes, so that every notch stays open under cloth. 64 px/unit, 16 x 9 units
import numpy as np
from PIL import Image, ImageDraw
SS=3; PX=64*SS; W,H=16*PX,9*PX
im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im)
def P(x,y): return ((x+8)*PX,(4.5-y)*PX)
def stroke(pts,w):
    q=[P(*p) for p in pts]; r=w*PX/2
    d.line(q,fill=255,width=int(w*PX),joint='curve')
    for x,y in q: d.ellipse((x-r,y-r,x+r,y+r),fill=255)
def arc(cx,cy,rx,ry,a0,a1,n=60,e=2.5):  # superellipse, as square as the face of the titles
    o=[]
    for i in range(n+1):
        a=np.radians(a0+(a1-a0)*i/n); c,s=np.cos(a),np.sin(a); o.append((cx+rx*np.sign(c)*abs(c)**(2/e),cy+ry*np.sign(s)*abs(s)**(2/e)))
    return o
T=.80; top,bot=2.75,-2.75
# 6
cx,rx=-5.35,1.42
stroke(arc(cx,-1.02,rx,1.73,0,360),T)
stroke(arc(cx+.1,.35,rx+.1,2.4,180,62),T); stroke([(cx-rx,.35),(cx-rx,-1.0)],T)
# colon: two round studs
for y in (1.05,-1.35):
    x0,y0=P(-2.32,y); r=.52*PX; d.ellipse((x0-r,y0-r,x0+r,y0+r),fill=255)
# 5
cx,rx=.55,1.5
stroke([(cx+1.35,top),(cx-1.3,top),(cx-1.3,.55)],T)
stroke([(cx-1.3,.55)]+arc(cx-.05,-1.05,rx,1.7,95,-128),T)
# 3 : long arms above and below, a short one between, the mouth wide open
cx=5.15
stroke(arc(cx-.1,1.475,1.42,1.275,152,-90),T)
stroke(arc(cx-.05,-1.275,1.62,1.475,90,-150),T)
stroke([(cx-.35,.2),(cx,.2)],T)
im=im.resize((1024,576),Image.LANCZOS); im.save('mask.png'); open('mask.raw','wb').write(np.array(im).tobytes())
