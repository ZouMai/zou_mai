"""Verifie les vrais résultats des activités sans requête réseau ni compte élève."""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
def main(browser, width):
    context = browser.new_context(viewport={"width": width, "height": 850},
                                  is_mobile=width<500, has_touch=width<500)
    context.route("https://**", lambda route: route.abort())
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    def goto(filename, suffix=''):
        page.goto((root / filename).as_uri()+suffix)
        page.evaluate("() => { window.results=[];window.zoumaiTrackResult=(...data)=>window.results.push(data); }")
    def recorded():
        return page.evaluate("window.results")
    def submit(selector):
        item=page.locator(selector)
        (item.tap if width<500 else item.click)()
    # Read the displayed score of a full real series.
    goto('jeu-fractions-m3.html')
    submit('#start')
    for _ in range(12):
        submit('#choices button:first-child')
        submit('#next')
    displayed, total = map(int,re.findall(r'\d+',page.locator('#endTitle').inner_text()))
    assert recorded() == [['M3 Fractions premières',displayed,total,{'errors':total-displayed}]], (recorded(),displayed,total,errors)
    page.locator('#next').evaluate('(n)=>n.click()')
    assert len(recorded())==1

    # Incorrect first answer then successful correction: never double-score.
    goto('jeu-fraction-drapeaux.html')
    submit('button[data-level=simple]')
    assert 'France' in page.locator('#country').inner_text()
    page.locator('#num').fill('1')
    page.locator('#den').fill('2')
    submit('#form button')
    page.locator('#den').fill('3')
    submit('#form button')
    assert 'Exact' in page.locator('#feedback').inner_text()
    assert recorded() == [['M3 Fractions des drapeaux',0,1,{'errors':1}]]

    # Two pre-existing support/barème mismatches are corrected and playable.
    submit('button[data-level=inter]')
    for _ in range(20):
        if 'Bahamas' in page.locator('#country').inner_text():
            break
        submit('#next')
    assert 'bord droit' in page.locator('#question').inner_text()
    page.locator('#num').fill('1')
    page.locator('#den').fill('3')
    submit('#form button')
    assert recorded()[-1]==['M3 Fractions des drapeaux',1,1,{'errors':0}]

    # Validate the first three figures; the third really has two perpendicular pairs.
    goto('m4-perpendiculaires.html')
    for index in range(3):
        for name in ['(AB)','(CD)']+(['(EF)','(GH)'] if index==2 else []):
            page.get_by_role('button',name=name,exact=True).click()
        page.get_by_role('button',name='Vérifier mes paires').click()
        assert 'Bravo' in page.locator('#feedback').inner_text()
        submit('#next')
    assert recorded()==[['M4 Perpendiculaires Mission '+str(i),1,1,{'errors':0}] for i in [1,2,3]]

    # Validate genuine geometry, preserving that first submitted pair was incomplete.
    goto('m4-perpendiculaires.html')
    submit('[data-mode="1"]')
    for name in ['(AB)','(CD)','Vérifier mes paires','(EF)','(GH)','Vérifier mes paires']:
        item=page.get_by_role('button',name=name,exact=True)
        (item.tap if width<500 else item.click)()
    assert 'Bravo' in page.locator('#feedback').inner_text()
    assert recorded() == [['M4 Perpendiculaires Mission 4',0,1,{'errors':1}]]
    page.get_by_role('button',name='Vérifier mes paires').click()
    assert len(recorded())==1

    # Skipped series contributes no result; fully attempted series records first checks.
    goto('m5-fractions-interactives.html')
    for _ in range(8):
        submit('#next')
    assert recorded()==[]
    page.get_by_role('button',name='4. Plus grand que 1 ?').click()
    for i in range(8):
        numerator, denominator=map(int,re.findall(r'\d+',page.locator('#prompt').inner_text())[:2])
        label='Inférieure à 1' if numerator<denominator else 'Égale à 1' if numerator==denominator else 'Supérieure à 1'
        if i==0:
            page.locator('#answers button').filter(has_not_text=label).first.click()
        page.get_by_role('button',name=label,exact=True).click()
        submit('#next')
    assert recorded() == [['M5 Fractions Atelier 4',7,8,{'errors':1}]]

    for filename,tag in [('jeu-mental-cm2.html','Calcul mental'),('jeu-nombres-cm2.html','Sens du nombre')]:
        goto(filename)
        submit('#start')
        for _ in range(20):
            if page.locator('#response').count():
                page.locator('#response').fill('12')
            else:
                page.locator('#answer label').first.click()
            submit('#validate')
            submit('#next')
        displayed, total = map(int,page.locator('#final').inner_text().split('/'))
        assert recorded() == [[tag,displayed,total,{'errors':total-displayed}]]
        page.locator('#next').evaluate('(n)=>n.click()')
        assert len(recorded())==1

    goto('atelier-maths-cm2.html','?m=9#defi')
    page.get_by_role('button',name='Commencer le défi').click()
    for i in range(5):
        input=page.get_by_role('textbox',name='Ta réponse')
        if input.count():
            input.fill('0')
            page.get_by_role('button',name='Valider',exact=True).click()
        else:
            page.locator('#stage .bites button:first-child').click()
        page.locator('#stage .panel button').filter(has_text=re.compile('Continuer|Voir mon score')).first.evaluate('''n=>{if(!n.hidden)n.click()}''')
        page.wait_for_timeout(560)
    displayed,total=map(int,re.findall(r'\d+',page.get_by_role('heading',name=re.compile('Résultat :')).inner_text()))
    assert recorded()==[['Mathématiques M9 Mini-defi',displayed,total,{'errors':total-displayed}]]
    assert not errors, errors
    context.close()

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
    for width in [390,1280]:
        main(browser,width)
        print(f'{width}px : sept pages, résultats dédupliqués et parcours incomplets exclus')
    browser.close()
