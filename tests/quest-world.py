"""Quest event verification in real browser interactions, never against pupil APIs."""
import os
from collections import deque
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
english = 'ressources/anglais/'
world = 'ressources/mysteresdumonde/'


def open_page(browser, filename, width):
    page = browser.new_page(viewport={'width': width, 'height': 850}, has_touch=width < 400)
    page.route('http*/**', lambda route: route.abort())
    page.goto((root / filename).as_uri(), wait_until='domcontentloaded')
    page.evaluate("""() => {
      window.questObserved = [];
      window.zoumaiTrackResult = (...args) => questObserved.push(args);
      // Public scoreboard is unrelated, and must not be written by this test.
      if(window.ZoumaiScores)window.ZoumaiScores={save(){},render(){}};
    }""")
    return page


def watch(page):
    return page.evaluate('questObserved')


def press(p, control):
    if p.viewport_size['width'] < 400:
        control.tap()
    else:
        control.click()


def commands(p, instructions):
    names = {
        'straight':'Straight on', 'left':'Turn left', 'right':'Turn right',
        'up':'Go up the stairs', 'down':'Go down the stairs', 'open':'Open the door',
    }
    for action in instructions:
        press(p, p.locator('#controls button').filter(has_text=names[action]))
    press(p, p.locator('#play'))
    p.wait_for_function('!busy', timeout=20000)


def india(p):
    for i, index in enumerate([0,1,0,2,1]):
        press(p, p.locator('#quiz div').nth(i).locator('button').nth(index))
        assert watch(p) == ([] if i < 4 else [['Mystères du monde Inde', 4, 5, {'errors':1}]])
    for button in p.locator('#surpriseQuiz div > button:first-of-type').all():
        press(p, button)
    assert len(watch(p)) == 1


def airport(p):
    press(p,p.locator('.gameBtn').first)
    for i in range(5):
        buttons = p.locator('button.choice')
        expected = p.evaluate('current')
        right = buttons.get_by_text(expected, exact=True)
        wrong = buttons.filter(has_not_text=expected).first
        press(p, wrong if i == 0 else right)
        if i == 0: # Fixing a first wrong answer must not give an extra point.
            press(p, right)
        assert not watch(p)
        press(p,p.locator('button.next'))
    assert watch(p) == [['Anglais Airport Classique 1',4,5,{'errors':1}]]
    press(p,p.locator('button.next'))
    press(p,p.locator('.gameBtn').first)
    for _ in range(5):
        press(p,p.locator('button.next'))
    assert len(watch(p)) == 1


def flashcards(p):
    press(p,p.locator('#catalog button').first)
    count=p.evaluate('total()')
    lesson_id=p.evaluate('lesson.id')
    for _ in range(count):
        assert not watch(p)
        press(p,p.locator('#footer button'))
    for i in range(count):
        expected=p.evaluate('new URL(lesson.items[i].src,location.href).href')
        pictures=p.locator('#response button.choice img').evaluate_all('(imgs)=>imgs.map(i=>i.src)')
        button=p.locator('#response button.choice').nth(pictures.index(expected))
        press(p,button)
        assert not watch(p)
        press(p,p.locator('#footer button'))
    for i in range(count):
        expected=p.evaluate('lesson.items[i].en')
        p.get_by_role('textbox',name='Écris le mot anglais').fill('zzzz' if i == 0 else expected)
        press(p,p.get_by_role('button',name='Vérifier'))
        assert not watch(p)
        press(p,p.locator('#footer button'))
    assert watch(p) == [[f'Anglais Flashcards {lesson_id}',count*2-1,count*2,{'errors':1}]]


def ghost_v2(p):
    commands(p,['down'])
    assert not watch(p)
    commands(p,p.evaluate('steps'))
    assert p.locator('#reward').is_visible()
    assert watch(p) == [['Anglais Ghost Castle Parcours',7,8,{'errors':1}]]
    press(p,p.locator('#again'))
    assert not p.locator('#reward').is_visible()
    assert len(watch(p)) == 1


def ghost_2026(p):
    expected=p.evaluate('program.map(s=>s.cmd)')
    commands(p,['down'])
    assert not watch(p)
    commands(p,expected)
    assert p.locator('#reward').is_visible()
    assert watch(p) == [['Anglais Ghost Castle Carte 1',len(expected)-1,len(expected),{'errors':1}]]
    press(p,p.locator('#again'))
    expected=p.evaluate('program.map(s=>s.cmd)')
    commands(p,expected)
    assert watch(p)[-1] == ['Anglais Ghost Castle Carte 2',len(expected),len(expected),{'errors':0}]


def route(pos, goal):
    positions = deque([(tuple(pos[k] for k in ('x','y','z','d')), [])])
    seen=set()
    while positions:
        state, steps = positions.popleft()
        if state in seen:
            continue
        seen.add(state)
        x,y,z,d=state
        if [x,y,z] == goal:
            return steps
        dx,dy = [(0,-1),(1,0),(0,1),(-1,0)][d]
        positions.append(((x,y,z,(d+1)%4),steps+['right']))
        positions.append(((x,y,z,(d+3)%4),steps+['left']))
        if 0<=x+dx<3 and 0<=y+dy<3:
            positions.append(((x+dx,y+dy,z,d),steps+['straight']))
        if x==y==1:
            if z<2:
                positions.append(((x,y,z+1,d),steps+['up']))
            if z>0:
                positions.append(((x,y,z-1,d),steps+['down']))
    raise AssertionError('No valid route')


def ghost_classic(p):
    commands(p,['up'])
    assert not watch(p)
    for i in range(4):
        path=route(p.evaluate('position'),p.evaluate('levels[level].goal'))
        commands(p,path+(['open'] if i==3 else []))
        if i<3:
            assert p.evaluate('level')==i+1
            assert not watch(p)
    assert p.locator('#treasure').is_visible()
    assert watch(p) == [['Anglais Ghost Castle Classique',1,1,{'errors':1}]]
    press(p,p.locator('#treasureNext'))
    assert p.evaluate('level')==0
    assert len(watch(p)) == 1


with sync_playwright() as pw:
    executable = os.environ.get('CHROMIUM')
    browser = pw.chromium.launch(**({'executable_path': executable} if executable else {}))
    for width in (390, 1280):
        for file, test in (
            (world+'inde.html',india),
            (english+'at-the-airport/jeux.html',airport),
            (english+'jeux.html',flashcards),
            (english+'ghost-castle-v2.html',ghost_v2),
            (english+'zoomy-treasure-2026.html',ghost_2026),
            (english+'ghost-castle.html',ghost_classic),
        ):
            p=open_page(browser,file,width)
            test(p)
            assert p.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2')
            p.close()
            print(f'{width}px : {file} OK', flush=True)
    browser.close()
