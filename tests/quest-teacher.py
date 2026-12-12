import os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
HTML=(ROOT/'tables-suivi-enseignant.html').as_uri()
CHROME=os.environ.get('CHROMIUM')
with sync_playwright() as pw:
    chrome=pw.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
    for width in [320,390,1280]:
        context=chrome.new_context(viewport={'width':width,'height':750},
                                   has_touch=width<500,is_mobile=width<500)
        page=context.new_page()
        outward=[]
        page.route('http*/**',lambda route:(outward.append(route.request.url),route.abort()))
        errors=[]
        page.on('pageerror', lambda e:errors.append(str(e)))
        page.goto(HTML)
        assert page.locator('#login').is_visible() and not page.locator('#dashboard').is_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert page.evaluate('typeof ZoumaiQuestTeacher.renderClass === "function"')
        assert page.evaluate('typeof ZoumaiQuestTeacher.renderStudent === "function"')
        # Reveal static teacher layout locally, without creating an identity, credentials or result data.
        page.evaluate("""() => {
          document.querySelector('#login').hidden=true;
          document.querySelector('#dashboard').hidden=false;
          ZoumaiQuestTeacher.renderClass(document.querySelector('#senseiQuestClass'), []);
          document.querySelector('#siteStudents').append(ZoumaiQuestTeacher.renderStudent(null));
        }""")
        page.locator('.sq-overview > summary').click()
        assert 'Aucun compte élève actif.' in page.locator('#senseiQuestClass').inner_text()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.locator('[data-tab=students]').click()
        assert page.locator('#senseiStudents').is_visible()
        page.locator('.sq-student > summary').click()
        assert page.locator('.sq-student p').inner_text()=='Suivi par parcours indisponible.'
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.locator('[data-tab=resources]').click()
        assert page.locator('#senseiResources').is_visible()
        page.locator('[data-tab=class]').click()
        assert page.locator('#senseiQuestClass').is_visible()
        page.locator('#logout').click()
        assert page.locator('#login').is_visible() and not page.locator('#dashboard').is_visible()
        assert not errors,errors
        assert not outward,outward
        print(f'{width}px: login, gated dashboard, class Quest empty view, no pupil view, tabs, no overflow, logout; zero remote calls')
        context.close()
    chrome.close()
