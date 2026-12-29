"""Live shop export -> src/data/catalogue.json + pages.json.  usage: catalogue.py <folder with all.json, var_N.json, brands*.json, pages.json>"""
import json,re,html,sys,collections,os
L=sys.argv[1]; HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J=lambda f:json.load(open(f'{L}/{f}'))
IMG=json.load(open(f'{HERE}/src/data/images.json'))
def txt(h):
    h=re.sub(r'(?s)<(script|style).*?</\1>','',h); h=re.sub(r'<(br|/p|/li|/h\d|/div|/tr)[^>]*>','\n',h)
    h=html.unescape(re.sub(r'<[^>]+>','',h)).replace('\xa0',' ')
    return re.sub(r'\n\s*\n+','\n',re.sub(r'[ \t]+',' ',h)).strip()
brands={b['slug']:txt(b['name']) for b in J('brands.json')+J('brands2.json')}
P=J('all.json'); V=collections.defaultdict(list)
for i in(1,2,3):
    for v in J(f'var_{i}.json'): V[v['parent']].append(v)
ALIAS={'corvette':'chevrolet','camaro':'chevrolet','f sport':'lexus','mustang':'ford','subaru sti':'subaru'}
def makes(p,n):
    low=' '+re.sub(r'[^a-z0-9]+',' ',n.lower())+' '; api=[b['slug'] for b in p['brands']]
    has=lambda s:' '+re.sub(r'[^a-z0-9]+',' ',brands[s].lower())+' ' in low
    hit=[b for b in api if has(b)]
    if hit: return hit
    if api: return api
    for s in sorted(brands,key=lambda s:-len(s)):
        if low.startswith(' '+re.sub(r'[^a-z0-9]+',' ',brands[s].lower())+' '): return [s]
    return [v for k,v in ALIAS.items() if low.startswith(' '+k)][:1]
STYLE={('tire-valve-caps','1999'):'hex',('tire-valve-caps','2299'):'ringed',('tire-valve-caps','2399'):'knurled',('tire-valve-caps','2499'):'silver',('tire-valve-caps','2699'):'chrome',
 ('keychains','3699'):'carbon-metal',('keychains','3299'):'carbon',('keychains','2599'):'braided',('keychains','2499'):'strap',('keychains','2299'):'metal',('keychains','1799'):'metal'}
COL=['black','white','red','blue','silver','chrome','gold','green','grey','orange','yellow','pink']
FIX=[(r'^It comes with (a )?set of (\d) caps.*|^.*comes with a set of (\d) caps.*',lambda m:('In the pack',f'{m[2] or m[3]} caps')),
 (r'^.*(made (with|of)|made with) alumini?um alloy.*',lambda m:('Material','Aluminum alloy')),(r'^.*made (with|of) alumini?um\.?$',lambda m:('Material','Aluminum')),
 (r'^internal rubber o-?rings?.*',lambda m:('Seal','Rubber O-ring inside, helps stop air leaks')),(r'^.*fits? (on )?all cars? .*universal size.*',lambda m:('Fits','Universal size, fits all cars')),
 (r'^20% larger logo.*',lambda m:('Badge','Logo 20% larger than our other caps')),(r'^.*easy (installation|to install).*$',lambda m:('Fitting','Easy to install')),
 (r'^easy install, universal fit$',lambda m:('Fits','Universal fit, easy to install')),(r'^high quality license plate bolts ?\( ?(\d) bolts included.*',lambda m:('In the pack',f'{m[1]} bolts')),
 (r'^real carbon fiber.*',lambda m:('Tag','Real carbon fiber, not ABS plastic')),(r'^100% real leather$',lambda m:('Leather','100% real leather')),
 (r'^auto led light when opening$',lambda m:('Light','LED turns on when you open the lid')),(r'^perfect fit in cup holder$',lambda m:('Fits','Car cup holder')),
 (r'^high[- ]temperature resistance$',lambda m:('Heat','High temperature resistant')),(r'^.*easy to clean and wash$',lambda m:('Cleaning','Easy to clean and wash')),
 (r'^only fit in the united states and canada$',lambda m:('Fits','Standard US and Canadian plates only')),(r'^.*100% real carbon fiber$',lambda m:('Material','100% real carbon fiber')),
 (r'^built-in sponge.*',lambda m:('Inside','Sponge lining, so the glasses do not scratch')),(r'^one-handed operation.*',lambda m:('Use','Opens with one hand'))]
SKIP=re.compile(r'^(=+|#\d|good choice|cool |easy opening|free worldwide|if you need|we got full|brand new|high[- ]quality|durable|corrosion|check out|genuine leather and|high-end|this |the |custom|license plate frames|rang rover)|shop now',re.I)
KEYN={'usage':'Goes on','package included':'In the pack','size':'Size','logo size':'Logo size','length with ring':'Length','total length':'Length','color':'Color','material':'Material'}
def facts(cat,d):
    out=[]; seen=set()
    def add(k,v):
        if k not in seen: seen.add(k); out.append([k,v])
    for ln in d.split('\n'):
        ln=re.sub(r'\s+',' ',ln).strip(' .')
        for r,f in FIX:
            m=re.match(r,ln,re.I)
            if m: add(*f(m)); break
        else:
            m=re.match(r'^(Material|Size|Logo Size|Color|Weight|Width|Length|Length With Ring|Total length|Usage|Package Included) ?: ?(.{2,120})$',ln,re.I)
            if ln.startswith('Length:') and 'Width' in ln: a=re.match(r'Length: ?(.+?), ?Width ?(.+)',ln); add('Size',f'{a[1]} long, {a[2]} wide'.replace('Inch','in'))
            elif m: add(KEYN.get(m[1].lower(),m[1].capitalize()),re.sub(r'\s*\(Approx\.?\)?',' (approx.)',m[2].replace('Screw driver','screwdriver').replace('Screw Driver','screwdriver').replace('ScrewDriver','screwdriver')).replace(' – Cigarette Ashtray','').replace(' – Car Cigarette Ashtray',''))
    if cat=='keychains' and '8.2 cm in length' in d: out=[['Material','Carbon fiber, metal and leather'],['Size','8.2 cm long, 3.0 cm wide'],['Weight','About 30 g']]
    if cat=='keychains' and '8.5 cm long' in d: out=[['Material','Zinc alloy'],['Size','8.5 cm long, 2.5 cm wide']]
    if cat=='keychains' and 'Total length: 5 inches' in d: out=[['Material','Leather and chrome metal, laser etched logo'],['Length','5 in with ring, 4 in without'],['Width','0.78 in']]
    if cat=='car-air-freshener': out=[['Material','Napa leather'],['Colors','Blue, red, milky white and orange'],['In the pack','Clip and 3 scented refills'],['Scents','Eau & Sauvage, Gabrielle or Oud Wood'],['Fits','Clips to an air vent']]
    if cat=='headrest-hooks': out=[['Goes on','The posts of a car seat headrest'],['Fits','Most vehicles, no tools needed'],['Holds','Bags, purses, groceries, backpacks and totes']]
    clean={'Key Chain + Key Ring + screwdriver':'Keychain, key ring and screwdriver','Key Chain + Key Ring + Screwdriver':'Keychain, key ring and screwdriver','Key Chain + screwdriver':'Keychain and screwdriver','The Leather Key Chain + Screwdriver':'Keychain and screwdriver','Aluminum Alloy Metal':'Aluminum alloy','Aluminum Alloy':'Aluminum alloy','Alcantara leather With Red Stitches & Aluminum Alloy':'Alcantara leather with red stitches, aluminum alloy','Alloy Metal & 100% Leather':'Alloy metal and 100% leather','Car Sun Visor':'Car sun visor','Leather with Chrome-Coated Metal':'Leather with chrome-coated metal','Braided Genuine Leather & Stainless Steel Metal':'Braided genuine leather and stainless steel','5.3 Inch Included the Key Ring':'5.3 in including the key ring','Zinc Alloy':'Zinc alloy','Chrome Plating':'Chrome plated','Chrome Plating Metal':'Chrome plated metal','100% Metal':'100% metal'}
    r=[]
    for k,v in out:
        v=v.replace('  ',' ').strip(); v=clean.get(v,v)
        if v.lower().startswith(('leather keychain +','custom key chains')): v='Keychain, key ring and screwdriver'
        v=re.sub(r'^3\.4″ ?Without Ring 2\.5″','3.4 in with ring, 2.5 in without',v); v=re.sub(r'^0\.6″$','0.6 in',v); v=re.sub(r'(\d)(mm|cm|g)\b',r'\1 \2',v); v=re.sub(r'\( ?Include the ring ?\)','including the ring',v); v=re.sub(r'\( ?See Picture Above ?\)','',v).strip()
        v=re.sub(r'(?<=[\dm]) ?[x×*] ?(?=\d)',' × ',v) if k in('Size','Logo size') else v
        v=re.sub(r'\s+–.*$|\s+–$','',v).replace('With Red Stitches and Aluminum Alloy','with red stitches, aluminum alloy').replace('Alloy Metal & 100% Leather','Alloy metal and 100% leather')
        r.append([{'Tag':'Carbon fiber'}.get(k,k),v.replace('Real carbon fiber, not ABS plastic','Carbon fiber, not ABS plastic')])
    return r
SHORT=[r'\s*[–-]\s*(plus )?(free )?(extra )?(spare )?(extra )?cap( total 5 caps)?$',r'\s*total 5 caps$',r'\s*[–-]?\s*total 5 caps$',r'\s*–\s*buy one get one free$',r'\bcar seat headrest hooks hanger$',r'\s*vent clip with 4 color of choice$']
def short(n):
    for r in SHORT[:4]: n=re.sub(r,'',n,flags=re.I)
    n=re.sub(r'tire( air)? valve( stem)? caps?|tire caps','Valve Caps',n,flags=re.I); n=re.sub(r'(Car )?Seat Headrest Hooks Hanger','Headrest Hook',n); n=re.sub(r'(Car )?Leather Air freshener Vent Clip With 4 Color of Choice','Leather Air Freshener',n)
    n=re.sub(r'Black Laser Engraved Portable Led Ashtray \( (\w+) \)',r'Engraved LED Ashtray, \1',n); n=re.sub(r'Led Portable Cigarette Ashtray','LED Ashtray',n); n=re.sub('Laser Engraved on Black','Black Laser Engraved',n)
    n=re.sub(r'Key Chain','Keychain',n); n=n.replace('Tire Valve C – Plus Free Extra Capaps','Valve Caps').replace('MINI Copper','MINI Cooper').replace('Corvetter','Corvette').replace('Mclaren','McLaren').replace(' – 1 Pcs',', 1 pc').replace('Bling Bling Diamond Style ','')
    n=re.sub(r'\s*[–-]+\s*(Extra|Spare).*$','',n)
    return re.sub(r'\s+',' ',n).strip(' –-')
qt=lambda k,x:{'1':'1 pc','2':'2 pcs'}[x[0]] if k=='Quantity' else x
out=[]; fixes=[]
for p in P:
    n=txt(p['name']); cat=p['categories'][0]['slug'] if p['categories'] else 'license-plate-frames'; pr=p['prices']['price']; low=n.lower()
    st=STYLE.get((cat,pr)); 
    if cat=='tire-valve-caps' and('skull' in low and 'aluminium' in low or 'rhinestone' in low): st='special'
    if cat=='keychains' and pr=='1999': st='loop' if 'leather' in low else 'metal'
    if cat=='keychains' and pr=='2499' and 'leather' not in low: st='metal'
    if cat=='led-ashtray': st='small' if '( small )' in low else 'large' if '( large )' in low else 'lid'
    col=[c for c in COL if re.search(rf'\b{c}\b',low.replace('gray','grey').replace('black rhino','').replace('goldwing',''))]
    if cat in('led-ashtray','sunglasses-clip-holder') or st in('strap','loop'): col=['black']
    if cat=='car-air-freshener': col=['blue','red','white','orange']
    if cat=='headrest-hooks': col=['black','grey']
    mk=makes(p,n); api=[b['slug'] for b in p['brands']]
    if sorted(mk)!=sorted(api): fixes.append([n,api,mk])
    im=IMG[p['slug']]; vs=[]
    for v in V[p['id']]:
        o=dict(x.split(': ') for x in v['variation'].split(', ')); o={k:qt(k,x) for k,x in o.items()}; vs.append({'o':o,'price':int(v['prices']['price']),'sku':v['sku'] if v['sku']!=p['sku'] else '','cut':im['vars'].get(v['variation'])})
    vs.sort(key=lambda v:(v['price'],list(v['o'].values())))
    d=txt(p['description']+'\n'+p['short_description'])
    out.append({'id':p['id'],'slug':p['slug'],'name':n,'short':short(n),'cat':cat,'live_cat':[c['slug'] for c in p['categories']],'makes':mk,'price':int(pr),'max':max([v['price'] for v in vs] or [int(pr)]),'style':st,'colors':col,'sku':p['sku'],'stock':p['is_in_stock'],'photos':im['photos'],'cut':im['cut'],'options':[[a['name'],[qt(a['name'],t['name']) for t in a['terms']]] for a in p['attributes']],'vars':vs,'facts':facts(cat,d),'has_text':bool(d),'bogo':'buy one get one' in low})
# colour families: the same item in another colour is its own product on the live shop
fam=collections.defaultdict(list)
for p in out:
    if p['vars'] : continue
    k=(p['cat'],p['style'],tuple(p['makes']),re.sub(r'\b(black|white|red|blue|silver|grey|gray|gold|green|orange|small|large)\b','',re.sub(r'[^a-z0-9]+',' ',p['short'].lower())).split().__str__())
    fam[k].append(p['slug'])
sib={s:v for v in fam.values() if 1<len(v)<=6 for s in v}
for p in out: p['family']=sib.get(p['slug'],[])
pages={}
for x in J('pages.json'):
    h=x['content']['rendered']; h=re.sub(r'\[et_pb_toggle title=”(.*?)”.*?\]',r'<h3>\1</h3><p>',h,flags=re.S); h=re.sub(r'\[/?(et_pb|contact-form|ti_|wpec)[^\]]*\]','\n',h)
    h=re.sub(r'(?s)<(script|style).*?</\1>','',h)
    h=re.sub(r'<(/?)(h[1-6]|p|ul|ol|li|strong|b|em|br|table|tr|td|th|tbody|thead)\b[^>]*>',r'«\1\2»',h); h=re.sub(r'<a [^>]*href="(http[^"]+)"[^>]*>(.*?)</a>',r'\2',h,flags=re.S); h=re.sub(r'<[^>]+>','',h); h=h.replace('«','<').replace('»','>')
    pages[x['slug']]={'title':txt(x['title']['rendered']),'modified':x['modified'][:10],'html':re.sub(r'\s*\n\s*','\n',h).strip()}
json.dump({'brands':brands,'products':out},open(f'{HERE}/src/data/catalogue.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(pages,open(f'{HERE}/src/data/pages.json','w'),ensure_ascii=False,indent=1)
json.dump(fixes,open(f'{HERE}/src/data/make-fixes.json','w'),ensure_ascii=False,indent=1)
print(len(out),'products;',len(brands),'makes; make fixes',len(fixes),'; families',len({tuple(v) for v in sib.values()}))
