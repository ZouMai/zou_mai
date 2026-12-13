"""Generate and exhaustively validate the Laser Zoum campaign (no production data)."""
import random,itertools,json,collections
from pathlib import Path
R=random.Random(434617)
DIR=((1,0),(0,1),(-1,0),(0,-1))
TURN=((3,2,1,0),(1,0,3,2))
CFG=[
 ('Rebonds',5,4,0,1,False,2,3,5),
 ('Détours',5,6,0,1,False,3,4,7),
 ('Deux faisceaux',6,7,0,2,False,4,5,8),
 ('Séparer la lumière',6,8,1,1,False,5,6,9),
 ('Fusionner les couleurs',7,9,0,2,True,6,7,10),
 ('Le casse-tête de Zoum',7,12,1,2,True,7,9,12)
]
def trace(n,S,M,W,T,mask):
 sources={s[0] for s in S}; q=collections.deque((p,d,c) for p,d,c in S)
 seen=set(); received={}; light={}; hist=set(); used=set()
 while q:
  p,d,c=q.popleft()
  x,y=p%n,p//n;dx,dy=DIR[d]; x+=dx;y+=dy
  if not(0<=x<n and 0<=y<n):continue
  k=y*n+x; state=(k,d,c)
  if state in seen or k in W or k in sources:continue
  seen.add(state); light[k]=light.get(k,0)|c
  if k in T:received[k]=received.get(k,0)|c;continue
  if k in M:
   j,split=M[k]; used.add(j)
   if split:q.append((k,d,c))
   d=TURN[(mask>>j)&1][d]
  q.append((k,d,c))
 return received,light,used

def candidate(ch,idx):
 name,n,mc,splits,sc,fusion,low,high,minlit=CFG[ch]
 # Gradual complexity within each chapter; diversify source direction, not just symmetry.
 places=R.sample(range(n*n),mc+sc)
 M={p:(j,j<splits) for j,p in enumerate(places[:mc])}
 mk=R.randrange(1<<mc)
 S=[(p,R.randrange(4),1<<j) for j,p in enumerate(places[mc:])]
 unused=list(set(range(n*n))-set(places));W=set(R.sample(unused,2 if ch in (1,2,3) else 3 if ch>=4 else 0))
 _,light,_=trace(n,S,M,W,{},mk)
 cells=set(light)-set(M)
 if len(light)<minlit or not cells:return
 T={}
 if fusion:
  mix=[k for k in cells if light[k]==3]
  if not mix:return
  T[R.choice(sorted(mix))]=3
  if ch==5:
   other=[k for k in cells if light[k] in (1,2)]
   if not other:return
   T[R.choice(sorted(other))]=0
 elif ch in (2,3):
  c1=sorted(k for k in cells if light[k]==1);c2=sorted(k for k in cells if light[k]==(2 if ch==2 else 1))
  if not c1 or not c2:return
  a,b=R.choice(c1),R.choice(c2)
  if a==b:return
  T={a:1,b:2 if ch==2 else 1}
 else:T[R.choice(sorted(cells))]=1
 actual,L,used=trace(n,S,M,W,T,mk)
 if 0 in T.values(): T={k:c or actual.get(k,0) for k,c in T.items()}
 if actual!=T or 0 in T.values() or len(L)<minlit:return
 if splits and 0 not in used:return
 active=[p for p,(j,_) in M.items() if j in used];inactive=[p for p in M if p not in active]
 if len(active)<(4 if ch==0 and idx>=3 else low+1):return
 if ch==5 and idx>=3 and len(active)<(9 if idx<5 else 10):return
 # Keep every traversed mirror adjustable, and one optional frozen landmark. Drop unreachable noise.
 fixed=R.choice(inactive) if inactive and ch in (1,2,5) else None
 pieces=[(p,M[p][1],False,(mk>>M[p][0])&1) for p in active]
 if fixed is not None:pieces.append((fixed,False,True,(mk>>M[fixed][0])&1))
 M={p:(j,sp) for j,(p,sp,_,_) in enumerate(pieces)}
 sol=sum(o<<j for j,(_,_,_,o) in enumerate(pieces)); K=len(active)
 # Mark a crystal only when it actually eliminates an otherwise valid configuration.
 bad=[];near=[];wins=[]; hazards=collections.Counter()
 fixedbits=sol&~((1<<K)-1)
 for b in range(1<<K):
  rx,ll,_=trace(n,S,M,W,T,b|fixedbits)
  if rx==T:wins.append((b|fixedbits,ll))
  elif len(T)>1 and any(rx.get(k)==v for k,v in T.items()):
   near.append(b);hazards.update(set(ll)-set(L)-set(W)-set(M)-set(T)-{p for p,_,_ in S})
 crystals=[]
 if len(wins)!=1:
  if ch!=5 or len(wins)>4:return
  options=set.intersection(*(set(ll)-set(L)-set(W)-set(M)-set(T)-{p for p,_,_ in S} for b,ll in wins if b!=sol))
  if not options:return
  crystals=[R.choice(sorted(options))]
 if len(T)>1 and not near:return
 if wins[0][0]!=sol and not any(b==sol for b,_ in wins):return
 if ch==5 and idx<3 and crystals:return # introduce one mechanic at a time
 if ch==5 and idx>=3 and not crystals:
  if not hazards:return
  crystals=[hazards.most_common(1)[0][0]]
 start_delta=min(K-1,max(low,min(high,low+idx//2)))
 if ch==0: start_delta=min(K-1,2+idx//3)
 flips=R.sample(range(K),start_delta)
 start=sol^sum(1<<j for j in flips)
 if start==sol:return
 _,_,u0=trace(n,S,M,W,T,start)
 # First attempt should reach a mirror; sources are not stuck before pupils can act.
 if not u0:return
 metrics={'flips':start_delta,'active':K,'lit':len(L),'near':len(near),'tested':1<<K}
 layout=sorted([*T,*W,*[p for p,_,_ in S],*M])
 level={'n':n,'s':S,'m':pieces,'w':sorted(W),'t':T,'danger':crystals,'start':start,'sol':sol,'chapter':ch,'measure':metrics}
 return level

if __name__=='__main__':
 result=[]; sigs=set()
 for ch,count in enumerate([6,6,6,6,6,6]):
  for k in range(count):
   for j in range(1800000):
    v=candidate(ch,k)
    if not v:continue
    if ch==5 and k>=3 and not v['danger']:continue
    sig=str([v[x] for x in ('n','s','m','w','t')])
    if sig in sigs:continue
    sigs.add(sig);v['id']='lz-%02d'%(len(result)+1);result.append(v)
    print(v['id'], j, v['measure'],v['danger'],flush=True)
    break
   else:raise SystemExit(f'No valid puzzle in chapter {ch+1}, position {k+1}')
 Path('levels.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
