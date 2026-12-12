"""Parcours réellement joués dans Chromium; aucun compte ni réseau Supabase."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
def choices(page, selector, text):
    page.locator(selector).get_by_text(text, exact=True).first.click()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
    for width in (390, 1280):
        ctx = browser.new_context(viewport={'width': width, 'height': 850}, has_touch=width<500)
        ctx.route('http*/**',lambda route:route.abort())
        ctx.add_init_script('''
          window.questOut=[]; const set=window.setTimeout.bind(window);
          window.setTimeout=(fn,ms,...a)=>set(fn,Math.min(ms,40),...a);
        ''')
        page = ctx.new_page()
        page.set_default_timeout(5500)
        errors=[]
        page.on('pageerror', lambda e:errors.append(str(e)))
        page.on('dialog', lambda d:d.dismiss())
        def open(name):
            print(f"{width}px · {name}", flush=True)
            page.goto((root/name).as_uri())
            page.evaluate("() => {window.zoumaiTrackResult=(...data)=>window.questOut.push(data)}")
        def snapshots():
            return page.evaluate('questOut')
        def check(name, points, total, n=1):
            got=snapshots()
            assert len(got)==n and got[-1]==[name,points,total,{'errors':total-points}],got
            assert not errors,errors

        open('g2-noms-adjectifs.html')
        page.locator('#tab-adj').click()
        total=page.evaluate('adjectives.length')
        for i in range(total):
            page.wait_for_function('(i)=>ai===i',arg=i)
            if page.locator('.perfect-pop button').is_visible(): page.locator('.perfect-pop button').click()
            idx=page.evaluate('adjectives[ai].right')
            page.locator('#a-choices button').nth(idx if i else (idx+1)%4).click()
        check('G2 Adjectifs',total-1,total)

        open('g3-sujet-verbe.html')
        page.locator('[data-mode="1"]').click()
        total=page.evaluate('data[mode].length')
        assert not snapshots()
        for i in range(total):
            idx=page.evaluate('data[mode][index].parts.findIndex(p=>p[1]==="gs")')
            if i==0: page.locator('#question .token').nth((idx+1)%3).click()
            page.locator('#question .token').nth(idx).click()
            if i==0: assert not snapshots()
            page.locator('#next').click()
        check('G3 Sujet inversé',total-1,total)

        open('g4-enrichir-groupe-nominal.html')
        total=page.evaluate('levels[0].items.length')
        for i in range(total):
            idx=page.evaluate('levels[0].items[index].target')
            if i==0: page.locator('#sentence .wordbutton').nth(1-idx).click()
            page.locator('#sentence .wordbutton').nth(idx).click()
            page.locator('#next').click()
        check('G4 Groupe nominal niveau 1',total-1,total)

        open('o1-pluriel-noms-adjectifs.html')
        total=page.evaluate('deck.length')
        for i in range(total):
            page.wait_for_function('(n)=>i===n',arg=i)
            word=page.evaluate('deck[i][i ? 1 : 2]')
            choices(page,'#choices',word)
        page.wait_for_function('questOut.length===1')
        check('O1 Pluriel des noms et adjectifs',total-1,total)

        open('o2-nombres-en-lettres.html')
        total=page.evaluate('deck.length')
        for i in range(total):
            page.wait_for_function('(n)=>i===n',arg=i)
            page.locator('#inp').fill(page.evaluate('i ? deck[i][1] : "ne sais pas"'))
            page.locator('#inp').press('Enter')
        page.wait_for_function('questOut.length===1')
        check('O2 Nombres en lettres',total-1,total)

        open('o3-s-ou-ss.html')
        total=page.evaluate('deck.length')
        for i in range(total):
            page.wait_for_function('(n)=>i===n',arg=i)
            choices(page,'.choices',page.evaluate('i ? deck[i][1] : deck[i][1]==="s"?"ss":"s"').upper())
        page.wait_for_function('questOut.length===1')
        check('O3 S ou SS',total-1,total)

        open('o4-verbe-se-conjugue.html')
        total=page.evaluate('deck.length')
        for i in range(total):
            page.wait_for_function('(n)=>idx===n',arg=i)
            if i==0:
                wrong=page.evaluate('deck[idx][5].find(t=>t!==deck[idx][4])')
                choices(page,'#choices',wrong)
            choices(page,'#choices',page.evaluate('deck[idx][4]'))
            choices(page,'#choices',page.evaluate('deck[idx][2].toUpperCase()'))
        page.wait_for_function('questOut.length===1')
        check('O4 Accorder le verbe niveau 1',total-1,total)

        open('o5-a-on-ont.html')
        for i in range(12):
            answer=page.evaluate('deck[index][1]')
            if i==0: choices(page,'#choices',next(x for x in ('a','à','on','ont') if x!=answer))
            choices(page,'#choices',answer)
            page.locator('#next').click()
        check('O5 Homophones',11,12)
        page.locator('#review').click()
        choices(page,'#choices',page.evaluate('deck[index][1]'))
        page.locator('#next').click()
        check('O5 Homophones reprise',1,1,2)

        open('o8-pluriels-al-ail.html')
        total=page.evaluate('words.length')
        for i in range(total):
            answer=page.evaluate('words[n][1]')
            if i==0: answer=next(x for x in page.locator('#options button').all_text_contents() if x!=answer)
            choices(page,'#options',answer)
            page.locator('#next').click()
        check('O8 Pluriels AL et AIL',total-1,total)

        open('o10-mots-invariables.html')
        page.locator('#play').click()
        total=page.evaluate('lessons[chapter].length')
        for i in range(total):
            answer=page.evaluate(r'lessons[chapter][index][0].match(/\[([^\]]+)\]/)[1]')
            if i==0: choices(page,'#activity',next(x for x in page.locator('#activity .options button').all_text_contents() if x!=answer))
            choices(page,'#activity',answer)
            page.locator('#next').click()
        check('O10 Mots qui ne changent pas',total-1,total)

        open('histoire-periodes.html')
        def h1():
            page.evaluate("""() => {
              labels.forEach((b,i)=>{
                if (b.hidden)return;
                b.click(); targets.find(t=>t.dataset.target===b.dataset.target).click();
              })
            }""")
        total=page.evaluate('required')
        page.evaluate("labels[0].click();targets.find(t=>t.dataset.target!==labels[0].dataset.target).click();labels[0].click()")
        h1()
        check('Histoire H1 Grandes périodes',total-1,total)
        page.locator('#reset').click()
        page.locator('#show').click()
        h1()
        check('Histoire H1 Grandes périodes',total-1,total)

        open('histoire-1815-1848-royaute.html')
        page.locator('#checkCloze').click()
        assert not snapshots()
        for i,right in enumerate(page.evaluate('data.map(x=>x[2])')):
            if i==0: right=(right+1)%3
            page.locator('#quiz .q').nth(i).locator('button').nth(right).click()
        check('Histoire H2 Retour du roi Quiz',4,5)
        for select in page.locator('.cloze select').all():
            select.select_option(label=select.get_attribute('data-a'))
        page.locator('#checkCloze').click()
        page.locator('#checkCloze').click()
        check('Histoire H2 Texte à trous',5,5,2)
        page.evaluate('''() => {
          document.querySelectorAll('.draglabel').forEach((label,i)=>{
            label.click();
            if(i===0)document.querySelector('.dropzone:not([data-accept="'+label.dataset.key+'"])').click();
            document.querySelector('.dropzone[data-accept="'+label.dataset.key+'"]').click();
          });
        }''')
        check('Histoire H2 Portraits du roi',8,9,3)

        open('histoire-1848-1875-second-empire-republiques.html')
        page.locator('#checkCloze').click()
        assert not snapshots()
        for i,right in enumerate(page.evaluate('questions.map(x=>x[2])')):
            if i==0: right=(right+1)%3
            page.locator('#quiz .question').nth(i).locator('button').nth(right).click()
        check('Histoire H3 Empires et Républiques Quiz',6,7)
        for select in page.locator('.cloze select').all():
            select.select_option(value=select.get_attribute('data-answer'))
        page.locator('#checkCloze').click()
        page.locator('#checkCloze').click()
        check('Histoire H3 Texte à trous',5,5,2)
        ctx.close()
        print(f'{width}px: 13 pages, scores observés, aucun envoi réseau')
    browser.close()
