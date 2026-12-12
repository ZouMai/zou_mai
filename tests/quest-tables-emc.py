"""Parcours réellement joués dans Chromium; les résultats attendus restent en mémoire."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    chrome=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
    for width in [390,1280]:
        context=chrome.new_context(viewport={'width':width,'height':750},has_touch=width<500,is_mobile=width<500)
        page=context.new_page()
        page.route('http*/**',lambda route:route.abort())
        def goto(path):
            page.goto((ROOT/path).as_uri())
            page.evaluate("() => { window.captured=[]; window.zoumaiTrackResult=(...result)=>{captured.push(result);}; }")
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
        def press(locator):
            loc=page.locator(locator) if isinstance(locator,str) else locator
            (loc.tap if width<500 else loc.click)()
        def verify(name, score, total):
            action=page.evaluate('captured')
            assert len(action)==1 and action[0][0].startswith(name),action
            assert action[0][1:]==[score,total,{'errors':total-score}],action
        goto('emc-symboles-republique.html')
        total=page.evaluate('quiz.length')
        for i in range(total):
            choices=page.locator('#quizBody .choice')
            right=page.evaluate('quiz[qi][2]')
            press(choices.nth(right if i else (right+1)%choices.count()))
            press('#quizBody #next')
        verify('EMC Symboles',total-1,total)
        goto('emc-messages-clairs.html')
        total=int(page.locator('#qProgress').inner_text().split('/')[-1])
        for i in range(total):
            press('#qClear')
            press('#qAccuse') # pas de deuxième essai dans le bilan
            press('#qNext')
        report=page.evaluate('captured')
        assert len(report)==1 and report[0][0]=='EMC Reconnaître un message clair' and report[0][2]==total
        goto('zoumots.html')
        press('[data-tab=train]')
        n=page.evaluate('targets.length')
        for i in range(n):
            key=page.evaluate('words()[selected][1]')
            press(page.locator('button.choice').filter(has_text=key+' · ').first)
        verify('G Natures des mots',n,n)
        goto('defi-tables.html')
        press('#start')
        n=page.evaluate('items.length')
        for i in range(n):
            page.wait_for_function(f'index==={i} && !locked')
            answer=page.evaluate('String(items[index].answer)')
            if not i:
                press(page.locator('#choices button').filter(has_not_text=answer).first)
            else:
                press(page.locator('#choices button').filter(has_text=__import__('re').compile('^'+answer+'$')).first)
        page.wait_for_function('captured.length === 1')
        verify('Tables Défi',n-1,n)
        print(f'{width}px : citoyenneté, natures des mots, défi tables')
        context.close()
    chrome.close()
