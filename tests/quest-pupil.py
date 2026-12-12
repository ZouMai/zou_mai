"""Contrôles de navigation, seuls les écrans vides sont rendus. Aucun appel vers le serveur."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
    for width in [320,390,1280]:
        context=browser.new_context(viewport={'width':width,'height':900},
            has_touch=width<500,is_mobile=width<500)
        page=context.new_page()
        page.route('https://**',lambda route:route.abort())
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto((ROOT/'espace-eleve.html').as_uri())
        assert page.locator('#login').is_visible() and not page.locator('#progress').is_visible()
        assert page.evaluate('ZoumaiQuest.evaluate({}).paths.length')==8
        assert page.evaluate('ZoumaiQuest.evaluate({}).earned.length')==0
        page.evaluate("""() => {
          document.getElementById('dojoPreview').hidden=true;
          document.getElementById('login').hidden=true;
          document.getElementById('loginHeading').hidden=true;
          document.getElementById('progress').hidden=false;
          document.body.classList.add('dojo-connected');
          ZoumaiQuest.render({});
        }""")
        assert page.locator('#questPaths details').count()==8
        page.locator('.quest-nav a[href="#quest"]').click()
        page.locator('#quest-path-math summary').click()
        assert page.get_by_text('À la conquête des tables').is_visible()
        assert page.locator('#quest-path-math a[href="tables-multiplication.html"]').first.is_visible()
        page.locator('.quest-nav a[href="#questVestiaire"]').click()
        assert page.get_by_role('heading',name='Mon vestiaire').is_visible()
        assert page.locator('#questVestiaire button:enabled').count()==0
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
        assert not errors, errors
        page.evaluate('ZoumaiQuest.clear()')
        assert page.locator('#questPaths').inner_text() == ''
        context.close()
    browser.close()
print('Espace élève : navigation et état vide vérifiés à 320, 390 et 1280 px.')
