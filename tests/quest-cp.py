"""Contrôle des vrais gestes dans les activités CP, réseau bloqué, aucun compte ni microphone."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
    for width in [390,1280]:
        context=browser.new_context(viewport={'width':width,'height':800},has_touch=width<500,is_mobile=width<500)
        page=context.new_page()
        page.route('http*/**',lambda route:route.abort())
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        def open_page(name):
            page.goto((ROOT/(name+'.html')).as_uri())
            page.evaluate("() => {window.cpTestResult=[];window.zoumaiTrackResult=(...args)=>window.cpTestResult.push(args)}")
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
            assert page.evaluate('window.cpTestResult.length')==0
        def click(locator):
            (locator.tap if width<500 else locator.click)()
        def out():
            return page.evaluate("window.cpTestResult")
        open_page('cp-encodage')
        correct=page.evaluate('current.w')
        page.locator('#answer').fill('zz')
        click(page.locator('#check'))
        page.locator('#answer').fill(correct)
        click(page.locator('#check'))
        assert out()==[['Lecture CP Encodage Mode 1',0,1,{'errors':1}]],out()
        open_page('cp-jentends-je-choisis')
        click(page.locator('#choices button').get_by_text('ON',exact=True))
        click(page.locator('#choices button').get_by_text('OU',exact=True))
        assert out()==[['Lecture CP Écoute Niveau 1',0,1,{'errors':1}]],out()
        open_page('cp-laboratoire-sons')
        click(page.locator('.tile').get_by_text('R',exact=True))
        click(page.locator('.tile').get_by_text('CH',exact=True))
        assert out()==[['Lecture CP Laboratoire Atelier 1',0,1,{'errors':1}]],out()
        click(page.locator('.game').nth(5))
        click(page.locator('.tile').get_by_text('CH',exact=True))
        click(page.locator('.tile').get_by_text('OU',exact=True))
        click(page.locator('#read'))
        assert len(out())==1,out()
        open_page('cp-apprendre-encodage')
        click(page.locator('#go'))
        assert not out()
        click(page.locator('#choices button').get_by_text('CH',exact=True))
        click(page.locator('#tiles button').get_by_text('CH',exact=True))
        click(page.locator('#tiles button').get_by_text('A',exact=True))
        page.locator('#ans').fill('CH')
        click(page.locator('#valid'))
        for i,k in enumerate('CHA'):
            page.locator('.letter-slot').nth(i).fill(k)
        click(page.locator('#valid'))
        page.wait_for_function('window.cpTestResult.length===1')
        assert out()==[['Lecture CP Encodage accompagné',4,4,{'errors':0}]],out()
        assert not errors,errors
        print(f'{width}px : quatre activités CP, premier essai, pas de score sur simple visite ou jeu libre.')
        context.close()
    browser.close()
