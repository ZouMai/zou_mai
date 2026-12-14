from generate import *
R.seed(59415)
def make(idx):
 n=7
 def step(p,d):
  x,y=p%n,p//n;dx,dy=DIR[d];x+=dx;y+=dy
  if 0<=x<n and 0<=y<n:return y*n+x
 p=R.randrange(49); d=R.randrange(4); S=[(p,d,1)]; used={p};M=[]
 def walk(p,d,length,split=False):
  for i in range(length+1):
   if R.random()<.30:
    p=step(p,d)
    if p is None or p in used:raise ValueError
    used.add(p)
   p=step(p,d)
   if p is None or p in used:raise ValueError
   used.add(p)
   if i==length:return p,d
   o=R.randrange(2);M.append([p,False,False,o]);d=TURN[o][d]
 try:
  y,d=walk(p,d,2);o=R.randrange(2);M.append([y,True,False,o])
  a,_=walk(y,d,2+idx//3)
  b,e=walk(y,TURN[o][d],2)
  f=R.choice([e,(e+1)%4,(e-1)%4])
  g,h=walk(b,f,3+idx//2);S.append((g,(h+2)%4,2))
 except ValueError:return
 T={a:1,b:3};free=sorted(set(range(49))-used)
 W=R.sample(free,4);mp={v[0]:(j,v[1]) for j,v in enumerate(M)}
 sol=sum(v[3]<<j for j,v in enumerate(M));N=len(M)
 if trace(n,S,mp,W,T,sol)[0]!=T:return
 if any(trace(n,S,mp,W,T,j)[0]==T for j in range(1<<N) if j!=sol):return
 pairs=R.sample(range(N),2*(1+idx//2))
 links=[pairs[j:j+2] for j in range(0,len(pairs),2)]
 def toggle(j):return (1<<j)+sum(1<<b for a,b in links if a==j)
 moves=R.sample([j for j in range(N) if j not in pairs[::2]],N-2-len(links))+pairs[::2]
 start=sol
 for j in moves:start^=toggle(j)
 if (start^sol).bit_count()<6:return
 return dict(n=n,s=S,m=M,t=T,w=W,danger=[],start=start,sol=sol,links=links,id='lz-'+str(idx+37),chapter=6)
out=[]
for idx in range(6):
 for j in range(2000000):
  v=make(idx)
  if v:out.append(v);print(idx,j,flush=True);break
 else:raise ValueError
Path('bonus.json').write_text(json.dumps(out,separators=(',',':')))
