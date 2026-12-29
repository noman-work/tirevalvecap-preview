"""Uses the shop like a customer, at 1 width. usage: actions.py <chrome> <width>"""
import sys,os
from playwright.sync_api import sync_playwright
X,W=sys.argv[1],int(sys.argv[2]); B='file://'+os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'preview').replace(' ','%20')+'/'
ok=bad=0
def T(n,c):
    global ok,bad
    if c: ok+=1
    else: bad+=1; print(W,'FAIL',n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=X); g=b.new_context(viewport={'width':W,'height':850},has_touch=W<800).new_page(); g.set_default_timeout(5000)
    g.on('pageerror',lambda e:T('script error '+str(e),False))
    go=lambda u:g.goto(B+u+('index.html' if u.endswith('/') or not u else '')); t=lambda s:g.locator(s).first.inner_text(); n=lambda s:g.locator(s).count(); num=lambda s:int(''.join(c for c in t(s).split(' ')[0] if c.isdigit()))
    # home dial
    go(''); T('8 spots',n('.spot')==8); h0=g.locator('.spot').first.get_attribute('href')
    g.click('[data-step="1"]'); T('next make',t('.dial span')=='Range Rover' and g.locator('.spot').first.get_attribute('href')!=h0); T('plate follows',t('.top [data-plate]')=='Range Rover')
    T('board full',n('.spot.none')==0); g.click('[data-step="-1"]'); T('back',t('.dial span')=='Porsche'); g.click('.dial'); T('dial click',t('.dial span')=='Range Rover')
    g.focus('.dial'); g.keyboard.press('ArrowLeft'); T('dial key',t('.dial span')=='Porsche')
    d=g.locator('.dial').bounding_box(); cx,cy=d['x']+d['width']/2,d['y']+d['height']/2; r=d['width']*.4
    g.mouse.move(cx+r,cy); g.mouse.down(); g.mouse.move(cx+r*.92,cy+r*.38); g.mouse.move(cx+r*.7,cy+r*.7,steps=3); g.mouse.up(); T('dial drag',t('.dial span')!='Porsche')
    g.select_option('#make','abt'); T('small make',n('.spot.none')==6); g.select_option('#make','tesla'); T('select make','16 Tesla' in t('[data-shopmake]')); g.wait_for_timeout(300)
    T('images load after change',g.evaluate("[...document.querySelectorAll('.spot img')].every(i=>i.naturalWidth)"))
    s0=g.locator('[data-freshpic] img').get_attribute('src'); g.locator('[data-swatch] input').first.check(force=True); T('freshener color',g.locator('[data-freshpic] img').get_attribute('src')!=s0)
    g.click('[data-shopmake]'); T('make page','/brand/tesla/' in g.url and t('h1')=='Tesla')
    # header
    go('about-us/')
    if W<=1020: g.click('.burger'); T('menu',g.locator('#menu').is_visible()); g.locator('#menu a').first.click(); T('menu link','tire-valve-caps' in g.url)
    else: g.click('.drop summary'); T('parts menu',g.locator('.parts').is_visible()); g.locator('.parts a').nth(3).click(); T('parts link','keychains' in g.url)
    T('make kept','Tesla only' in t('[data-mine]')); g.click('[data-mine] button'); T('make cleared',not g.locator('[data-mine]').is_visible() and t('.top [data-plate]')=='Pick your make')
    g.click('.top [data-plate]'); g.fill('#mk-q','jag'); T('make search',n('.makes-list button')==1); g.click('.makes-list button'); T('make set','Jaguar' in t('[data-mine]')); g.click('.top [data-plate]'); g.click('#makes [data-close]'); T('dialog closes',not g.locator('#makes').is_visible())
    # search
    g.fill('#q','porsche keychain'); T('suggest',n('.hints a')>=5); g.press('#q','Enter'); T('results','porsche keychain' in t('h1')); 
    go('shop/'); g.evaluate("localStorage.clear()"); go('shop/index.html?s=zzzz'); T('no result text',n('.empty')==1); g.click('.empty [data-reset]'); T('reset search',num('[data-total]')==900)
    # filters
    T('900',num('[data-total]')==900); g.click('[data-more]'); T('more',n('.tile')==48)
    op=lambda:W<=1020 and g.click('[data-filteropen]'); cl=lambda:W<=1020 and g.click('[data-filterclose]')
    op(); g.check('[name=cat][value=keychains]'); cl(); T('part filter',num('[data-total]')==239); op(); g.locator('[name=color][value=red]').check(force=True); cl(); k=num('[data-total]'); T('color filter',0<k<239)
    op(); g.check('[name=price][value="3500-99999"]'); cl(); T('price filter',num('[data-total]')==34); op(); g.click('.filters [data-reset]'); cl(); T('clear',num('[data-total]')==900)
    g.select_option('#sort','low'); T('sort low',t('.tile .price')=='$17.99'); g.select_option('#sort','high'); T('sort high','62.99' in t('.tile .price')); g.select_option('#sort','az'); T('sort az',t('.tile h3')<'B')
    for c,s,k in(('tire-valve-caps','silver',10),('keychains','braided',32),('led-ashtray','small',12)):
        go(f'product-category/{c}/'); g.locator(f'[data-stylelink={s}]').click(); T('style '+s,num('[data-total]')==k); go(f'product-category/{c}/index.html?style={s}'); T('style url '+s,num('[data-total]')==k)
    # product
    go('product/porsche-car-seat-headrest-hooks-hanger/'); a=g.locator('.stage img').get_attribute('src'); g.locator('input[value="Double Hook"]').check(force=True); g.locator('input[value="Grey"]').check(force=True); g.locator('input[value="2 pcs"]').check(force=True)
    T('option price',t('[data-price]')=='$47.99'); T('option photo',g.locator('.stage img').get_attribute('src')!=a); T('color name',t('[data-colorname]')=='Grey')
    for i in range(n('.thumbs button')): g.locator('.thumbs button').nth(i).click(); g.wait_for_timeout(60); T(f'thumb {i}',g.locator('.thumbs button').nth(i).get_attribute('aria-pressed')=='true' and g.evaluate("document.querySelector('.stage img').naturalWidth>0"))
    g.click('[data-q="1"]'); g.click('.addrow .btn'); T('count',t('[data-cartcount]')=='2'); g.click('.buy [data-wish]'); T('wish text','Saved' in t('.buy [data-wish]'))
    go('product/porsche-carbon-fiber-with-red-leather-keychain/'); T('color sibling',n('a.pick')>=1); g.locator('a.pick').first.click(); T('sibling opens','black' in g.url)
    go('product/porsche-chrome-tire-valve-caps-extra-spare-cap-total-5-caps/'); g.click('text=Bundle this and save 10%'); T('bundle from product',g.locator('.slot select').first.evaluate("e=>e.selectedOptions[0].text")=='Porsche Chrome Valve Caps')
    # bundle
    go('bundle-frame-valve-caps-bolts/'); T('3 slots',n('.slot')==3); T('sum',t('.total .big >> nth=1')=='$99.42'); g.select_option('[data-opt="0"]','1'); T('2 frames',t('.total .big >> nth=1')=='$144.47')
    g.select_option('#combo','key2'); T('combo change',n('.slot')==2); g.click('[data-addbundle]'); T('bundle in cart',t('[data-cartcount]')=='3')
    # cart
    go('cart/'); T('starts at top',g.evaluate('scrollY')==0); T('lines',n('.line-item')==2); T('savings',n('.summary dt:has-text("Bundle savings")')==1); tot=t('.summary .big >> nth=1'); g.click('[data-cq="1"] >> nth=0'); T('qty up',t('.summary .big >> nth=1')!=tot); g.click('[data-cq="-1"] >> nth=0'); T('qty down',t('.summary .big >> nth=1')==tot)
    g.locator('[data-cn]').first.fill('5'); g.locator('[data-cn]').first.press('Tab'); T('qty typed',t('.line-item .lp')=='$239.95')
    g.click('[data-rm="0"]'); T('remove',n('.line-item')==1); g.click('.toast button'); T('undo',n('.line-item')==2)
    # checkout
    g.click('text=Go to checkout'); g.click('text=Place demo order'); T('errors shown',g.locator('.err:visible').count()==7); g.fill('#email','abc')
    for i,v in(('country','United States'),('first','Test'),('last','Buyer'),('address','1 Test St'),('city','Austin'),('zip','78701')): g.fill('#'+i,v)
    g.click('text=Place demo order'); T('bad email',g.locator('.err:visible').count()==1); g.fill('#email','test@example.com'); g.click('text=Place demo order'); g.wait_for_url('**/thank-you-transaction-result/**'); T('order shown',n('[data-order] dt')==3); T('cart empty',t('[data-cartcount]')=='')
    go('checkout/'); T('empty checkout',n('.empty')==1)
    # wishlist, forms, tiles
    go('wishlist/'); T('wish item',n('.tile')==1); g.click('.tile .heart'); T('wish empty',n('.empty')==1)
    go('brand/kia/'); g.locator('[data-add]').first.click(); T('quick add',t('[data-cartcount]')=='1'); g.click('.toast a'); T('view cart','/cart/' in g.url)
    go('contact-us/'); g.click('.form .btn'); T('contact errors',g.locator('.err:visible').count()==3); g.fill('#name','A'); g.fill('#email','a@b.co'); g.fill('#message','Hi'); g.click('.form .btn'); T('contact ok',n('.ok')==1)
    go('my-account/'); g.click('[data-form=register] .btn'); T('register check',g.locator('.err:visible').count()==1); g.fill('#remail','a@b.co'); g.click('[data-form=register] .btn'); T('register note',n('.ok')==1)
    go('faqs/'); g.locator('summary:visible').nth(1 if W<=1020 else 2).click(); T('faq',g.locator('.qa details[open]').count()==2)
    go('shop-products/'); g.wait_for_url('**/shop/**'); T('old address moves on',True)
    # frames for a make without frames
    go('product-category/license-plate-frames/index.html?make=kia'); T('none note','do not make' in t('[data-mine]') and num('[data-total]')==17)
    # finger size of controls
    for u in('','shop/','product/porsche-car-seat-headrest-hooks-hanger/','cart/'):
        go(u); s=g.evaluate("[...document.querySelectorAll('button,select,.btn,input:not([type=checkbox]):not([type=radio])')].filter(e=>e.offsetParent&&(e.getBoundingClientRect().height<40||e.getBoundingClientRect().width<40)).map(e=>e.className||e.outerHTML.slice(0,60))"); T('small targets '+u+str(s[:4]),not s)
    b.close()
print('width',W,ok,'passed,',bad,'failed')
