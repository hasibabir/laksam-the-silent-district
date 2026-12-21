from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy.ndimage import gaussian_filter
P=Path(__file__).resolve().parents[1]/'assets'; P.mkdir(exist_ok=True)
N=512; R=np.random.default_rng(217); Y,X=np.mgrid[:N,:N]; A=[]; B=[]; names=[]
def noise(k):
    a=Image.fromarray(R.integers(0,256,(k,k),dtype=np.uint8)).resize((N,N),Image.Resampling.BICUBIC)
    return np.asarray(a,dtype=np.float32)/255-.5
co=noise(7); mid=noise(29); fine=noise(137); grain=R.normal(0,.14,(N,N)); tiny=noise(256)
def add(name,base,height,variation,rough=.8,extra=None):
    color=np.array(base,dtype=float)+np.asarray(variation)[...,None]
    if extra is not None: color=color+extra
    color=np.broadcast_to(color,(N,N,3)).clip(0,255).astype('uint8')
    h=np.broadcast_to(height,(N,N)); dx=(np.roll(h,-1,1)-np.roll(h,1,1))*2.5;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*2.5
    norm=np.stack([-dx,-dy,np.ones_like(dx)],axis=-1);norm/=np.linalg.norm(norm,axis=-1,keepdims=True)
    normal=((norm*.5+.5)*255).clip(0,255).astype('uint8')
    a=Image.fromarray(color);b=Image.fromarray(normal);a.save(P/(name+'_color.jpg'),quality=93);b.save(P/(name+'_normal.jpg'),quality=94)
    A.append(a); B.append(b); names.append(name)
# Material colours are deliberately near-neutral, with details physically sized in shader.
add('painted_render',[203,199,189],mid*.15+tiny*.1,co*25+mid*14+tiny*7+grain*8)
# Grass blades and bare soil, layered clusters
veg=co*.8+mid*.9; add('grass_and_soil',[104,119,86],fine*.6+tiny*.3,veg*53+fine*28+grain*20,extra=np.stack([veg*12,veg*20,veg*3],-1))
# Weathered plaster, water streaks, pores and chips
streak=noise(14); streak=gaussian_filter(streak,(19,1.1),mode='wrap'); pits=np.maximum(0,noise(110)-.25)*3; st=np.maximum(0,co+mid*.4-.1)
add('weathered_concrete',[191,188,180],mid*.12+fine*.22-pits*.5,co*32+mid*24+grain*11-pits*35-streak*90-st*35)
# Asphalt aggregate, fine road cracks, repaired patches
stones=noise(190); ag=(stones>0.12)*18-(stones<-.20)*14
crack=np.zeros((N,N),np.uint8); im=Image.fromarray(crack); d=ImageDraw.Draw(im)
for i in range(9):
 x,y=map(int,R.integers(0,N,2)); pts=[(x,y)]
 for j in range(12): x+=int(R.integers(-16,17));y+=int(R.integers(3,18));pts.append((x,y))
 d.line(pts,fill=int(R.integers(80,200)),width=int(R.integers(1,3)))
cr=np.asarray(im)/255.; add('asphalt_aggregate',[105,106,104],stones*.48-cr*.6,co*24+mid*13+ag+grain*17-cr*39)
# Pond ripples
water=np.sin(2*np.pi*(Y/42+co*.6))+np.sin(2*np.pi*(X/72+Y/57+mid*.25));add('water_ripples',[91,115,124],water*.12,water*7+mid*9)
# oxidized steel
rust=np.maximum(0,co+mid*.45-.08); add('oxidized_metal',[160,164,160],fine*.12+rust*.3,co*19+fine*13-rust*55,extra=np.stack([rust*55,rust*11,-rust*20],-1))
# tree bark (vertical ridges)
ridge=np.sin(X*2*np.pi/23+gaussian_filter(mid,(8,1))*7);add('tree_bark',[119,99,76],ridge*.27+fine*.16,ridge*22+mid*38+grain*13)
# leaf canopy with leaf-like clusters and highlights
leaf=noise(52); veins=np.maximum(0,np.sin((X+Y)*.24+mid*13))*.12; add('leaf_canopy',[119,146,94],leaf*.45+veins+tiny*.12,co*38+leaf*56+fine*23,extra=np.stack([leaf*10,leaf*25,leaf*5],-1))
# staggered brick courses
row=(Y//64); bx=(X+(row%2)*64)%128; by=Y%64; mortar=(np.minimum(bx,128-bx)<4)|(np.minimum(by,64-by)<3); edge=np.minimum(np.minimum(bx,128-bx),np.minimum(by,64-by)); height=np.minimum(edge/6,1)*.65+fine*.13; brick=np.zeros((N,N));
for i in range(8):
 for j in range(5): brick[(row==i)&(((X+(i%2)*64)//128)==j)]=R.uniform(-24,24)
base=np.where(mortar[...,None],np.array([148,146,133]),np.array([157,99,76]));add('red_clay_brick',base,height,brick+co*19+fine*18+grain*11)
# glass irregular dirt and run marks
add('dirty_glass',[89,104,112],fine*.025,co*15+streak*19+tiny*5)
# rolling metal shop shutters
slat=np.sin(Y*2*np.pi/22); slat_h=np.maximum(0,slat)**.6; add('corrugated_shutter',[151,151,140],slat_h*.42+fine*.08,slat*21+mid*20+grain*8-rust*38,extra=np.stack([rust*24,-rust*6,-rust*13],-1))
# pavement pavers / concrete slabs
edge=np.minimum(np.minimum(X%128,128-X%128),np.minimum(Y%128,128-Y%128)); mortar=edge<3; base=np.where(mortar[...,None],np.array([91,91,84]),np.array([177,171,155]));add('concrete_paving',base,np.minimum(edge/5,1)*.4+fine*.14,co*24+fine*22+grain*10)
# corrugated roof tin
slat=np.sin(X*2*np.pi/24);add('corrugated_roof',[142,145,140],slat*.35+fine*.08,slat*23+co*19+mid*17-rust*45,extra=np.stack([rust*33,-rust*4,-rust*18],-1))
add('compacted_earth',[147,126,96],mid*.3+fine*.26,co*35+mid*27+fine*19+grain*17)
# plaster moss / concrete grime
moss=np.maximum(0,co+mid*.65);add('damp_mossy_render',[181,178,157],fine*.23+mid*.13,co*23+fine*18-moss*78,extra=np.stack([-moss*18,moss*18,-moss*17],-1))
add('timber',[148,124,92],ridge*.13+fine*.12,ridge*12+mid*22+grain*8)
# Landmarks and generic shop signage, artistic recreations. UV-mapped with custom geometry.
font='/usr/share/fonts/truetype/noto/NotoSansBengali-Bold.ttf'; en='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
for name,bn,eng,bg,fg in [('mosque_sign','বাগান বাড়ি মসজিদ','BAGAN BARI MOSJID','#234c3d','#f0e6c8'),('school_sign','লাকসাম শিশু নিকেতন','LAKSAM SHISHU NIKETAN','#244b65','#f0e5c9'),('store_sign','কামরুল স্টোর','KAMRUL STORE','#755a3d','#ede2c2'),('cake_sign','এ-ওয়ান ফুড','A-ONE FOOD','#57372c','#f3d9a1'),('quarantine_sign','প্রবেশ নিষেধ','ROAD CLOSED','#b5a04a','#181b19'),('generic_shop','মুদির দোকান','GENERAL STORE','#40534d','#ece4cf')]:
 im=Image.new('RGB',(N,N),bg);d=ImageDraw.Draw(im);d.rectangle((12,12,N-12,N-12),outline=fg,width=5)
 for label,ft,yy in [(bn,font,104),(eng,en,310)]:
  size=66 if ft==font else 37
  while size>15 and d.textbbox((0,0),label,font=ImageFont.truetype(ft,size))[2]>N-45:size-=1
  f=ImageFont.truetype(ft,size);d.text((N/2,yy),label,font=f,fill=fg,anchor='mm')
 im.save(P/(name+'_color.jpg'),quality=94); A.append(im);B.append(Image.new('RGB',(N,N),(128,128,255)));names.append(name)
# Atlas with padded tiles, mipmapping for distance.
for imgs,filename in [(A,'albedo_atlas.jpg'),(B,'normal_atlas.jpg')]:
 atlas=Image.new('RGB',(4096,2048));
 for i,im in enumerate(imgs):
  # tile edges remain continuous with periodic image padding
  a=np.asarray(im.resize((496,496),Image.Resampling.LANCZOS)); padded=np.pad(a,((8,8),(8,8),(0,0)),mode='wrap');atlas.paste(Image.fromarray(padded),(i%8*512,i//8*512))
 atlas.save(P/filename,quality=95,subsampling=0)
(P/'material_list.txt').write_text('\n'.join(f'{i}: {name}' for i,name in enumerate(names)))
