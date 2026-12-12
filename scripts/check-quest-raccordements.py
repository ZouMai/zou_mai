#!/usr/bin/env python3
"""Exercise real activity handlers offline; intercept results in memory, never send a network record."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading, argparse
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--chromium', help='Optional path to chromium-headless-shell')
args=parser.parse_args()

class Quiet(SimpleHTTPRequestHandler):
 def log_message(self, *_): pass

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'

def check(p, name, score, maximum, errors):
 result=p.evaluate('window.questCalls')
 expected=[[name,score,maximum,{'errors':errors}]]
 assert result==expected,(result,expected)

def m8(p):
 p.goto(base+'/m8-perimetres.html#defi')
 p.locator('#start-difficile').click()
 for n,value in enumerate([22,24,18,'5,5',6,18,26,8,'5,5',4.5]):
  p.locator('#round-value').fill(str(value if n!=0 else 21))
  p.locator('#round-unit').select_option(['cm','cm','m','m','m','cm','m','cm','m','cm'][n])
  p.locator('#round-check').click()
  if n==0: p.locator('#round-next').click()
 p.locator('#round-result').wait_for()
 check(p,'M8 Périmètres Difficile',9,10,1)

def g6(p):
 p.goto(base+'/g6-complements-objet.html')
 p.locator('#nav button').nth(1).click()
 for _ in range(6):
  p.locator('#remove').click();p.locator('#next').click()
 assert p.evaluate('window.questCalls')==[], 'dedicated example is not assessment'
 p.locator('#nav button').nth(3).click()
 for i in range(6):
  p.locator('#choices button').get_by_text('COD' if i%2==0 else 'COI',exact=True).click()
  p.locator('#next').click()
 check(p,'G6 COD COI',6,6,0)

def g5(p):
 p.goto(base+'/g5-complements-circonstanciels.html')
 p.locator('nav button').nth(3).click()
 answers=p.evaluate('object.map(item=>item.answer)')
 for i,correct in enumerate(answers):
  if i==0: p.locator('#choices button').get_by_text('Objet' if correct=='Circonstanciel' else 'Circonstanciel',exact=True).click()
  p.locator('#choices button').get_by_text(correct,exact=True).click()
  p.locator('#next').click()
 check(p,'G5 Objet ou circonstance',len(answers)-1,len(answers),1)

def tables(p):
 p.goto(base+'/tables-multiplication.html')
 if p.locator('#playerName').is_visible():
  p.locator('#playerName').fill('Vérification')
  p.locator('#playerForm button[type=submit]').click()
 p.locator('#tables [data-table="2"]').click();p.locator('#start').click()
 p.locator('#counter').get_by_text('Calcul 1 / 20',exact=True).wait_for()
 first=p.locator('#question').inner_text();a,b=(int(v.strip()) for v in first.split(' = ')[0].split('×'))
 p.locator('#answer').fill('0');p.locator('#validate').click()
 p.locator('#answer').fill(str(a*b));p.locator('#validate').click()
 for k in range(2,21):
  p.locator('#counter').get_by_text('Calcul '+str(k)+' / 20',exact=True).wait_for()
  a,b=(int(v.strip()) for v in p.locator('#question').inner_text().split(' = ')[0].split('×'))
  p.locator('#answer').fill(str(a*b));p.locator('#validate').click()
 p.locator('#resultPanel .big').wait_for()
 check(p,'Tables multiplication',19,20,1)
 attempt=p.evaluate('window.tableCalls')
 assert len(attempt)==20 and attempt[0][2]==0 and all(a==2 and 1<=b<=10 and mode=='learn' for a,b,_,mode,duration in attempt)
 assert all(r==a*b for a,b,r,_,_ in attempt[1:])

def world(p):
 p.goto(base+'/ressources/mysteresdumonde/norvege.html#quiz')
 count=p.evaluate('questions.length')
 for k in range(count):
  i=p.evaluate('questions[k][2]')
  p.locator('#quiz .answers button').nth(i).click()
  p.locator('#quiz > button').click()
 check(p,'Mystères du monde Norvège',count,count,0)

def english(p):
 p.goto(base+'/ressources/anglais/drinks/jeux/index.html')
 p.locator('#nickname').fill('Vérification')
 p.locator('#profileForm button[type=submit]').click()
 p.locator('[data-mode="1"]').click()
 for k in range(5):
  target=p.evaluate('session.current.item.en')
  p.locator('#content .choices button').get_by_text(target,exact=True).click()
  p.locator('#next').click()
 check(p,'Anglais Drinks Jeu 2',5,5,0)

def lab(p):
 p.goto(base+'/labo-du-hasard.html#fete-foraine')
 cards=p.locator('.wheel-card')
 def frac(index, num, den):
  card=cards.nth(index)
  card.get_by_role('textbox',name='Numérateur de la probabilité').fill(str(num))
  card.get_by_role('textbox',name='Dénominateur de la probabilité').fill(str(den))
  card.get_by_role('button',name='Vérifier',exact=True).click()
 frac(0,2,8);frac(0,3,8);frac(1,5,8)
 p.get_by_role('button',name='Maï',exact=True).click()
 for _ in range(2): p.get_by_role('button',name='Retirer une part verte').click()
 p.get_by_role('button',name='Vérifier le réglage').click()
 p.get_by_role('button',name='Défi bonus',exact=True).click()
 frac(0,4,8);frac(1,5,12)
 p.get_by_role('button',name='Zoum',exact=True).click()
 check(p,'Labo du hasard Roues',6,7,1)

def history(p):
 p.goto(base+'/histoire-h4-lois-ecole.html')
 verify=p.locator('button[onclick="checkSelect(\'dates\',datesData)"]')
 verify.click()
 assert p.evaluate('window.questCalls')==[]
 correct=p.evaluate('datesData.map(entry=>entry[1])')
 for i,val in enumerate(correct):
  p.locator('#dates'+str(i)).select_option(correct[(i+1)%len(correct)] if i==0 else val)
 verify.click();verify.click()
 check(p,'Histoire H4 Dates',len(correct)-1,len(correct),1)

def geo(p):
 p.goto(base+'/geographie-g2-villes-massifs.html')
 p.locator('[data-theme="cities"]').click()
 p.locator('[data-mode="challenge"]').click()
 cities=p.evaluate('cities')
 for item in cities:
  p.locator('#names button').get_by_text(item['name'],exact=True).click()
  p.locator('#cityLayer [data-id="'+item['id']+'"]').dispatch_event('click')
 check(p,'Géo 2 Villes',len(cities),len(cities),0)

with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=args.chromium,args=['--no-sandbox'])
 for width,height,touch in [(1250,850,False),(390,820,True)]:
  context=browser.new_context(viewport={'width':width,'height':height},has_touch=touch,is_mobile=touch)
  context.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base+'/') and not route.request.url.endswith('/site-tracking.js') and 'zoumai-scores.js' not in route.request.url else route.abort())
  context.add_init_script('window.questCalls=[];window.tableCalls=[];window.zoumaiTrackResult=(...x)=>questCalls.push(x);window.zoumaiTrackTable=(...x)=>tableCalls.push(x);')
  page=context.new_page()
  page.set_default_timeout(5000)
  for test in (m8,g5,g6,english,world,lab,history,geo,tables):
   test(page)
   print(f'{width}px {test.__name__}: OK',flush=True)
  context.close()
 browser.close()
server.shutdown()
