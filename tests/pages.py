"""Opens every built page at 1 width: script errors, broken images, sideways scroll. usage: pages.py <chrome> <width> [part parts]"""
import sys,os,asyncio
from playwright.async_api import async_playwright
X,W=sys.argv[1],int(sys.argv[2]); a,b=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>3 else (0,1)
R=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'preview'); P=sorted(os.path.join(d,'index.html') for d,_,f in os.walk(R) if 'index.html' in f)[a::b]
J="""()=>{const w=innerWidth,o=document.documentElement.scrollWidth>w?[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>w+1&&e.offsetWidth).slice(0,3).map(e=>e.tagName+'.'+e.className).join():'';
const im=[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src).slice(0,3).join();return [o,im]}"""
async def main():
    bad=0
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path=X); q=asyncio.Queue(); [q.put_nowait(x) for x in P]
        async def work():
            nonlocal bad
            c=await br.new_context(viewport={'width':W,'height':850}); g=await c.new_page(); err=[]; g.on('pageerror',lambda e:err.append(str(e)[:120])); g.on('requestfailed',lambda r:err.append('FAILED '+r.url[-70:]) if 'ERR_ABORTED' not in (r.failure or '') else None)
            while not q.empty():
                f=q.get_nowait(); err.clear(); await g.goto('file://'+f.replace(' ','%20')); o,im=await g.evaluate(J)
                if o or im or err: bad+=1; print(W,os.path.relpath(f,R),o,im,err[:2])
        await asyncio.gather(*[work() for _ in range(5)]); await br.close()
    print('width',W,len(P),'pages opened,',bad,'with problems')
asyncio.run(main())
