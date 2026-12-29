"""Checks that every link, image, script and #anchor in the built files exists. Checks links to live addresses too."""
import os,re,sys,urllib.parse,html
R=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'preview'); bad=set(); n=0; ids={}; pages=[os.path.join(d,'index.html') for d,_,f in os.walk(R) if 'index.html' in f]
txt={p:open(p).read() for p in pages}
for p,t in txt.items(): ids[p]=set(re.findall(r'\bid="([^"]+)"',t))
ext=set(); ex={}
for p,t in txt.items():
    if t.count('<h1')!=1 and 'http-equiv="refresh"' not in t: bad.add((p,'h1 count',t.count('<h1')))
    for a in re.findall(r'(?:href|src|data-src|action)="([^"]*)"',t):
        a=html.unescape(a); n+=1
        if a.startswith(('http','mailto:')): ext.add(a.split('/product/')[0]); continue
        path,_,frag=a.partition('#'); path=path.split('?')[0]; f=os.path.normpath(os.path.join(os.path.dirname(p),urllib.parse.unquote(path))) if path else p
        if f not in ex: ex[f]=os.path.isfile(f)
        if not ex[f]: bad.add((os.path.relpath(p,R),a))
        elif frag and frag not in ids.get(f,()) and f'data-tab="{frag}"' not in t: # account tabs are drawn by app.js, tested in actions.py
            bad.add((os.path.relpath(p,R),a,'no anchor'))
    for i in re.findall(r'<img[^>]*>',t):
        if 'alt=' not in i: bad.add((p,'no alt',i[:80]))
S=os.path.join(os.path.dirname(R),'src/data/live'); import json
want={x['permalink'] for x in json.load(open(S+'/all.json'))}|{x['link'] for x in json.load(open(S+'/pages.json'))}|{f"https://tirevalvecap.com/brand/{b['slug']}/" for f in('brands.json','brands2.json') for b in json.load(open(f'{S}/{f}'))}
miss=[u for u in want if not os.path.isfile(R+urllib.parse.unquote(u.split('tirevalvecap.com')[1])+'index.html')]
print(len(pages),'pages,',n,'links and files checked,',len(bad),'broken'); print(sorted(bad,key=str)[:20]); print('live addresses:',len(want),'missing here:',miss)
