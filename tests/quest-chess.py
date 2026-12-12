"""Desktop and touch checks with actual puzzle moves; no pupil or public requests."""
import os
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args): pass
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=root))
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
    executable = os.environ.get('CHROMIUM')
    browser = pw.chromium.launch(**({'executable_path': executable} if executable else {}))
    for width in (390, 1280):
        page = browser.new_page(viewport={'width': width, 'height': 850}, has_touch=width < 400)
        def local_only(route):
            address=route.request.url
            if address.startswith(url):
                return route.continue_()
            if address.startswith('https://cdn.jsdelivr.net/npm/chess.js@1.4.0/') or address == 'https://esm.sh/chess.js@1.4.0':
                return route.fulfill(path=root/'chess.mjs', content_type='text/javascript',
                    headers={'access-control-allow-origin':'*'})
            route.abort()
        page.route('http*/**', local_only)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        def load(name):
            page.goto(url+name+'.html')
            page.evaluate("() => {window.questOut=[];window.zoumaiTrackResult=(...args)=>{window.questOut.push(args)};}")
        def square(s):
            target = page.locator('#board').get_by_role('button', name=re.compile('^'+s+r'( |$)'))
            (target.tap if width < 400 else target.click)()
        def out(): return page.evaluate('window.questOut')
        load('class-echecs-p1-s1')
        square('b1')
        assert out()==[], out()
        for s in 'h1 a8 a1 d4 f6 b2 g7 c5 e3 h8 a5 f1 c7 g2 b6 e8 d1 h4 f5 c3'.split():
            square(s)
        assert out()==[['Échecs Séance 1 Repérer les cases',1,1]], out()
        square('h1')
        assert len(out())==1
        load('apprendre-echecs')
        square('a1'); square('a4')
        assert out()==[], out()
        square('a1'); square('a5')
        assert out()==[['Échecs Apprendre 1',0,1,{'errors':1}]], out()
        page.locator('#reset').click()
        page.locator('#hint').click()
        square('a1'); square('a5')
        assert len(out())==1, out()
        load('class-echecs-exercices')
        assert out()==[], out()
        square('e2'); square('e4')
        assert out()==[['Échecs Exercices 1',1,1]], out()
        load('class-echecs-atelier-pieces')
        page.locator('#overlay-btn').click()
        square('a1'); square('a5')
        assert out()==[['Échecs Atelier des pièces 1',1,1]], out()
        load('bases-echecs')
        page.goto(url+'bases-echecs.html#rook/1')
        page.wait_for_selector('#board [data-square="e2"]')
        assert out()==[], out()
        for cell in ('e2','e7'):
            target=page.locator(f'#board [data-square="{cell}"]')
            (target.tap if width < 400 else target.click)()
        assert out()==[['Échecs Dojo rook 1',3,3]], out()
        for name in [f'class-echecs-p1-s{i}' for i in range(2, 11)]+['zou-echecs','zou-echecs-seance9-parcours1']:
            load(name)
            assert out()==[], out()
        assert not errors, (width, errors)
        page.close()
    browser.close()
server.shutdown()
print('Échecs : 5 résolutions sur ordinateur/tactile, 11 pages supplémentaires chargées, aucun appel extérieur.')
