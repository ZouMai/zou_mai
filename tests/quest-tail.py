"""Parcours réellement joués dans Chromium; aucune requête de production."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class Local(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass
    def handle(self):
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError):
            pass
with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=ROOT)) as http:
    Thread(target=http.serve_forever,daemon=True).start()
    origin='http://127.0.0.1:'+str(http.server_port)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        for width in [390,1280]:
            context=browser.new_context(viewport={'width':width,'height':800},
                                       has_touch=width<500,is_mobile=width<500)
            page=context.new_page()
            issues=[]
            page.on('pageerror',lambda error: issues.append(str(error)))
            page.route('http*/**',lambda route:route.continue_() if urlparse(route.request.url).netloc==urlparse(origin).netloc else route.abort())
            def go(path):
                page.goto(origin+'/'+path)
                page.evaluate('() => {window.out=[];window.zoumaiTrackResult=(...record)=>out.push(record)}')
                assert page.evaluate('out.length')==0
            def activate(locator):
                (locator.tap if width<500 else locator.click)()
            def out():
                return page.evaluate('out')
            go('hda-tapisserie-bayeux.html')
            result=page.get_by_role('button',name='Vérifier mes réponses')
            activate(result)
            assert not out()
            for idx,choice in enumerate('aac a'.replace(' ',''),1):
                activate(page.locator(f'input[name=q{idx}][value={choice}]'))
            activate(result)
            activate(result)
            assert out()==[['Art Oeuvres Bayeux Quiz',3,4,{'errors':1}]],out()
            go('arts-visuels-alienor-chasse-royale.html')
            for n in [0,0,2]:
                activate(page.locator('#observation .choices button').nth(n))
                activate(page.locator('#observation .next'))
            assert out()==[['Art Oeuvres Chasse royale Observation',2,3,{'errors':1}]],out()
            go('arts-visuels-point-de-fuite.html')
            page.wait_for_function("document.querySelector('#picture').naturalWidth > 0")
            def place(x,y):
                pic=page.locator('#picture')
                pic.scroll_into_view_if_needed()
                rect=pic.bounding_box()
                tx,ty=rect['x']+rect['width']*x,rect['y']+rect['height']*y
                (page.touchscreen.tap if width<500 else page.mouse.click)(tx,ty)
            place(.51,.57)
            assert out()==[['Art Oeuvres Perspective Scène 1',1,1,{'errors':0}]],out()
            activate(page.locator('[data-i="1"]'))
            page.wait_for_function("document.querySelector('#picture').naturalWidth > 0")
            activate(page.locator('#lens'))
            place(.42,.52)
            assert len(out())==1,out()
            go('laboratoire-defis.html')
            activate(page.get_by_role('button',name='Le code du coffre',exact=False))
            activate(page.locator('#check'))
            assert not out()
            for text in ['436','463']:
                page.locator('#answer').fill(text)
                activate(page.locator('#check'))
            assert out()==[['Problèmes Banque défi 1',0,1,{'errors':1}]],out()
            activate(page.locator('#next'))
            activate(page.locator('#solution summary'))
            page.locator('#answer').fill('180')
            activate(page.locator('#check'))
            assert len(out())==1,out()
            go('ressources/index.html')
            choices=page.evaluate("data.islande.map(q=>q.correct)")
            for i,correct in enumerate(choices):
                index=(correct+1)%3 if i==0 else correct
                activate(page.locator('#islande .quiz .answers button').nth(index))
                activate(page.locator('#islande .quiz .next'))
            assert out()==[['Mystères du monde islande',len(choices)-1,len(choices),{'errors':1}]],out()
            go('methode-lecture/index.html')
            activate(page.get_by_role('button',name='Le jeu des syllabes'))
            row=0
            while page.locator('.paw-game').is_visible():
                row+=1
                word=page.get_by_role('button',name='Écouter le mot :',exact=False).get_attribute('aria-label').split(': ',1)[1]
                count=page.evaluate("(word) => syllableCards.find(card=>card[0]===word)[2].length",word)
                if row==1:
                    activate(page.get_by_role('button',name='Poser une patte',exact=False))
                    activate(page.get_by_role('button',name='Vérifier',exact=False))
                for _ in range(count-int(row==1)):
                    activate(page.get_by_role('button',name='Poser une patte',exact=False))
                activate(page.get_by_role('button',name='Vérifier',exact=False))
                activate(page.locator('.paw-game .actions button'))
            assert out()==[['Lecture CP Compter les syllabes',row-1,row,{'errors':1}]],out()
            assert not issues,issues
            print(f'{width}px : six pages jouées, résultats exacts, aucune remontée pour visites/révélations.')
            context.close()
        browser.close()
    http.shutdown()
