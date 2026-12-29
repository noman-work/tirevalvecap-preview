"""Turns the downloaded live photos into web images. Run once: images.py <scratch> <out> <part> <parts>
photo/<slug>-N.webp = the shop's own photo.  cut/<slug>.webp = the same photo with the background removed."""
import json,hashlib,sys,os
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
S,OUT,PART,PARTS=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
h=lambda u:hashlib.md5(u.encode()).hexdigest()
raw=lambda u:f'{S}/raw/{h(u)}.bin'
P=json.load(open(f'{S}/live/all.json')); V={}
for i in(1,2,3):
    for v in json.load(open(f'{S}/live/var_{i}.json')): V.setdefault(v['parent'],[]).append(v)
FORCE_KEY={'work-wheels','f1r-wheel'}
def key_white(im,frame):
    a=np.asarray(im.convert('RGB')).astype(int); white=a.min(2)>232
    lab,n=nd.label(white); H,W=white.shape; rm=np.zeros_like(white)
    ys,xs=np.where(~white); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max()
    border=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    for i,s in enumerate(nd.find_objects(lab),1):
        area=(lab[s]==i).sum(); cy=(s[0].start+s[0].stop)/2; cx=(s[1].start+s[1].stop)/2; rx=(cx-x0)/(x1-x0)
        if i in border or(frame and area>12 and(area>.012*W*H or cy<(y0+y1)/2 or rx<.26 or rx>.74)): rm[s]|=lab[s]==i
    rm=nd.binary_dilation(rm,iterations=1 if W<=1000 else 2)
    al=Image.fromarray(((~rm)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7))
    o=im.convert('RGBA'); o.putalpha(al); return o
def lifted(u,cat):
    f=f'{S}/cut/{h(u)}.png'
    if not os.path.exists(f): return None
    c=Image.open(f).convert('RGBA'); o=Image.open(raw(u)).convert('RGB')
    if c.size!=o.size: return c
    a=np.asarray(c).copy(); al=a[:,:,3]; hole,n=nd.label(al<200)
    brd=set(np.unique(np.r_[hole[0],hole[-1],hole[:,0],hole[:,-1]])); src=np.asarray(o); lim=al.size*(.0012 if cat in('keychains','headrest-hooks') else 1)
    for i,s in enumerate(nd.find_objects(hole),1):
        if i in brd: continue
        m=hole[s]==i
        if m.sum()<lim: m=nd.binary_dilation(np.pad(m,2),iterations=2)[2:-2,2:-2]; a[s][m]=np.dstack([src[s],np.full(m.shape,255)])[m]
    solid=a[:,:,3]>60; lab,n=nd.label(solid)          # drop loose specks and shadow crumbs
    if n>1:
        sz=nd.sum(solid,lab,range(1,n+1)); keep=np.isin(lab,1+np.where(sz>.03*sz.max())[0]); a[:,:,3]=np.where(solid&~keep,0,a[:,:,3])
    return Image.fromarray(a)
def save_cut(im,path):
    bb=im.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox()
    if not bb: return False
    im=im.crop(bb); im.thumbnail((640,640),Image.LANCZOS); im.save(path,'WEBP',quality=82,method=4); return True
def cut(u,cat,slug,path):
    if cat=='license-plate-frames': im=key_white(Image.open(raw(u)),True)
    elif any(slug.startswith(k) for k in FORCE_KEY): im=key_white(Image.open(raw(u)),False)
    else: im=lifted(u,cat)
    if im is None and cat=='headrest-hooks':        # same studio set-up on every hook: borrow the mask
        ref=next(q for q in P if q['slug'].startswith('toyota-car-seat')); m=Image.open(f"{S}/cut/{h(ref['images'][0]['src'])}.png").getchannel('A')
        o=Image.open(raw(u)).convert('RGBA'); o.putalpha(m.resize(o.size)); im=o
    return im is not None and save_cut(im,path)
man={}
for p in P[PART::PARTS]:
    s=p['slug']; cat=p['categories'][0]['slug'] if p['categories'] else 'none'
    if cat=='uncategorized' or(cat=='none' and 'frame' in s): cat='license-plate-frames' if 'frame' in s else cat
    r={'photos':[],'cut':None,'vars':{}}
    for i,im in enumerate(p['images'],1):
        o=Image.open(raw(im['src'])); o=o.convert('RGBA'); bg=Image.new('RGBA',o.size,'white'); bg.alpha_composite(o); o=bg.convert('RGB'); o.thumbnail((900,900),Image.LANCZOS)
        n=f'{s}-{i}.webp'; o.save(f'{OUT}/photo/{n}','WEBP',quality=76,method=4); r['photos'].append([n,*o.size])
    src=p['images'][0]['src'] if p['images'] else None
    for v in V.get(p['id'],[]):
        if not v['images'] or not os.path.exists(raw(v['images'][0]['src'])): continue
        u=v['images'][0]['src']; k=h(u)[:6]; n=f'{s}-{k}.webp'
        if n not in r['vars'].values() and not cut(u,cat,s,f'{OUT}/cut/{n}'): continue
        r['vars'][v['variation']]=n
        if cat=='license-plate-frames' and '1 P' in v['variation']: src=u
    if src and cut(src,cat,s,f'{OUT}/cut/{s}.webp'): r['cut']=[f'{s}.webp',*Image.open(f'{OUT}/cut/{s}.webp').size]
    man[s]=r
json.dump(man,open(f'{S}/man_{PART}.json','w'))
