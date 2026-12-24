"""Renders target.svg to PNG and compiles it to target.mind (feature points) in a real browser."""
import subprocess,base64,pathlib,sys
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent
subprocess.run(['npx','esbuild',str(R/'tools/compiler-entry.js'),'--bundle','--external:util','--format=iife','--outfile=/tmp/compiler.js','--log-level=error'],check=True,cwd=R)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1000,'height':1000})
    pg.on('pageerror',lambda e:print('ERR',e))
    pg.set_content('<style>body{margin:0}svg{display:block}</style>'+(R/'src/target.svg').read_text()); pg.screenshot(path=str(R/'src/target.png'))
    pg.goto('about:blank'); pg.set_default_timeout(280000)
    pg.add_script_tag(path='/tmp/compiler.js')
    s=base64.b64encode((R/'src/target.png').read_bytes()).decode()
    r=pg.evaluate('s=>compileTarget(s)',s)
    (R/'src/target.mind').write_bytes(base64.b64decode(r['data'])); print('points per scale',r['points'],'bytes',len(r['data'])*3//4)
