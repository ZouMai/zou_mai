"""Raccordement idempotent des pages pédagogiques au suivi élève."""
from pathlib import Path
import re, os, subprocess, argparse
ROOT=Path(__file__).resolve().parent
def excluded(p):
    s=p.as_posix().lower()
    return (any(part.startswith('.') for part in p.parts)
            or s.startswith(('ressources/enseignants/','supabase/','tests/','zoonimator3/'))
            or re.search(r'enseignant|statistiques|prototype|(?:^|[-/])test(?:[-.]|$)|index \(\d+\)|offline\.html|(?:^|/)apropos\.html|(?:^|/)rased-',s))
def transform(p, data):
    if re.search(rb'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*site-tracking\.js(?:\?[^"\']*)?["\']',data,re.I):
        return data
    src=os.path.relpath(ROOT/'site-tracking.js', (ROOT/p).parent).replace(os.sep,'/')
    tag=('<script src="'+src+'" defer data-zm-student-only></script>').encode()
    for pattern in (rb'</body\s*>',rb'</html\s*>'):
        matches=list(re.finditer(pattern,data,re.I))
        if matches:
            i=matches[-1].start()
            return data[:i]+tag+data[i:]
    return data+b'\n'+tag+b'\n'
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    paths=[Path(os.fsdecode(x)) for x in subprocess.check_output(['git','ls-files','-z','--','*.html'],cwd=ROOT).split(b'\0') if x]
    changed=[]; skipped=[]; already=[]
    for p in paths:
        if excluded(p):
            skipped.append(p);continue
        f=ROOT/p; data=f.read_bytes(); new=transform(p,data)
        if new==data: already.append(p);continue
        changed.append(p)
        if not args.check: f.write_bytes(new)
    print(f'{len(paths)} pages HTML : {len(already)} déjà raccordées, {len(changed)} à raccorder, {len(skipped)} exclues.')
    for p in changed: print('Raccordement:',p)
    for p in skipped: print('Exclusion:',p)
    if args.check and changed: raise SystemExit(1)
if __name__=='__main__': main()
