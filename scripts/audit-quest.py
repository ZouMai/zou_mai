#!/usr/bin/env python3
"""Inventaire statique, sans requêtes réseau ni données élèves (Python 3)."""
import argparse
from collections import Counter
import csv
from html.parser import HTMLParser
from functools import lru_cache
import importlib.util
import os
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location('raccordement', ROOT / 'raccorder-suivi.py')
policy = importlib.util.module_from_spec(spec)
spec.loader.exec_module(policy)

PASSIVE = set('''index.html apropos.html offline.html projets.html ressources.html jeux.html
maths-cm2.html maths-lecons-cm2.html cp-experimentation.html class-echecs.html
zoo-echecs.html back_to_school_sonorise.html ecole-et-cinema.html
musique-cest-de-leau-enfantastiques.html ressources/anglais/bd.html
ressources/anglais/index.html'''.split())
TEACHER = set('''changer-code-enseignant.html g2-projection-enseignant.html
nombres-romains-enseignant.html tables-suivi-enseignant.html statistiques.html
ressources/enseignants/mysteres-du-monde/japon-decouverte.html
ressources/mysteresdumonde/mongolie-classe.html'''.split())
OPEN = set('''echecs/index.html zou-echecs-partie.html zoonimator.html zoonimator-vocal.html
marine-verlaine.html zoublocs.html'''.split())
PROTOTYPES = set('''resolution-problemes-labo-test.html zoonimator-test.html
zoonimator-v2-prototype.html zoonimator3/index.html'''.split())
SCORES = re.compile(r'\bzoumaiTrack(?:Result|Perfect)\s*(?:\?\.)?\s*\(')
ARCADE = re.compile(r'''\brequest\(\s*['"]arcadeBattleRecord['"]''')
PUBLIC = re.compile(r'\bZoumaiScores(?:\?\.)?\.?(?:save|render|init)\b')
IMPORT = re.compile(r'''(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)['"]((?:\.\.?/)[^'"\n]+)['"]''')

class HTML(HTMLParser):
    def __init__(self, content):
        super().__init__()
        self.local_scripts, self.frames, self.inline = [], [], []
        self.read_inline = False
        self.feed(content)
    def handle_starttag(self, tag, attribs):
        a = dict(attribs)
        if tag == 'script':
            self.read_inline = not a.get('src') and a.get('type', '').lower() in ('','module','text/javascript','application/javascript')
            if a.get('src'):
                self.local_scripts.append(a['src'])
        if tag == 'iframe' and a.get('src'):
            self.frames.append(a['src'])
    def handle_data(self, data):
        if self.read_inline:
            self.inline.append(data)
    def handle_endtag(self, tag):
        if tag == 'script':
            self.read_inline = False

def resolve(origin, url):
    u = urlsplit(url)
    if u.scheme or u.netloc or not u.path:
        return None
    if u.path.startswith('/zou_mai/'):
        p = ROOT / unquote(u.path[len('/zou_mai/'):])
    elif u.path.startswith('/'):
        return None
    else:
        p = (ROOT / origin).parent / unquote(u.path)
    p = p.resolve()
    return p.relative_to(ROOT) if p.is_relative_to(ROOT) else None

@lru_cache(maxsize=None)
def read(path, revision):
    if revision:
        return subprocess.check_output(['git','show',f'{revision}:{path}'],cwd=ROOT).decode('utf-8-sig','replace')
    return (ROOT / path).read_text(encoding='utf-8-sig', errors='replace')

def category(name):
    if re.search(r'(?:^|/)index \(\d+\)\.html$',name):
        return 'Archives'
    if name in TEACHER:
        return 'Support enseignant / administration'
    if name.startswith('rased-'):
        return 'RASED distinct'
    if name in PROTOTYPES:
        return 'Prototype / test'
    if name == 'espace-eleve.html':
        return 'Espace élève'
    if name in PASSIVE or re.search(r'/bd/index\.html$',name):
        return 'Consultation / navigation'
    if name in OPEN:
        return 'Pratique libre / sans barème commun'
    return 'Activité élève'

def inventory(revision):
    cmd = ['git','ls-tree','-r','--name-only','-z',revision] if revision else ['git','ls-files','-z']
    files = {Path(os.fsdecode(f)) for f in subprocess.check_output(cmd,cwd=ROOT).split(b'\0') if f}
    for path in sorted(f for f in files if f.suffix.lower() == '.html'):
        name = path.as_posix()
        doc = HTML(read(path,revision))
        launch = False
        missing, public, individual, arcade, dependencies, iframes = [], [], [], [], set(), []
        sources = [(name, '\n'.join(doc.inline))]
        queue = [(path, ref) for ref in doc.local_scripts]
        for ref in doc.frames:
            frame = resolve(path,ref)
            if frame:
                iframes.append(str(frame))
        # MJS can also be imported by inline <script type=module>.
        queue.extend((path,r) for r in IMPORT.findall(sources[0][1]))
        while queue:
            origin, ref = queue.pop()
            local = resolve(origin,ref)
            if not local or local in dependencies:
                continue
            dependencies.add(local)
            if (local not in files if revision else not (ROOT/local).is_file()):
                missing.append(str(local))
                continue
            if local.name == 'site-tracking.js':
                launch = True
                continue  # defining a recorder does not use it
            if local.name == 'zoumai-scores.js':
                continue # generic implementation does not prove a call
            if local.suffix not in ('.js','.mjs'):
                continue
            code = read(local,revision)
            sources.append((str(local),code))
            queue.extend((local,r) for r in IMPORT.findall(code))
        for source, code in sources:
            if SCORES.search(code):
                individual.append(source)
            if ARCADE.search(code):
                arcade.append(source)
            if PUBLIC.search(code):
                public.append(source)
        yield {
            'page':name, 'type':category(name), 'politique': 'hors injection' if policy.excluded(path) else 'éligible',
            'script': 'oui' if launch else 'non', 'session_visite':'oui' if launch and not re.search(r'(?:enseignant|statistiques)\.html$',name,re.I) else 'non',
            'source_resultat': '; '.join(individual), 'arcade_separee': '; '.join(arcade),
            'classement_public': '; '.join(public), 'script_local_introuvable': '; '.join(missing),
            'iframe_local': '; '.join(iframes),
        }

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--csv', action='store_true', help='inventaire détaillé sur stdout (séparateur ;)')
    parser.add_argument('--revision', help='audit figé sur un commit Git')
    args = parser.parse_args()
    revision = (subprocess.check_output(['git','rev-parse','--verify','--end-of-options',args.revision+'^{commit}'],cwd=ROOT)
        .decode('ascii').strip() if args.revision else None)
    rows = list(inventory(revision))
    if args.csv:
        w = csv.DictWriter(sys.stdout, rows[0], delimiter=';', lineterminator='\n')
        w.writeheader(); w.writerows(rows)
        return
    print(len(rows), 'pages HTML versionnées')
    print(Counter(r['type'] for r in rows))
    for label, fn in [
        ('Éligibles à l’injection',lambda r:r['politique']=='éligible'),
        ('Script chargé',lambda r:r['script']=='oui'),
        ('Visite individuelle possible',lambda r:r['session_visite']=='oui'),
        ('Code résultat individuel et script chargé',lambda r:r['source_resultat'] and r['session_visite']=='oui'),
        ('Code résultat individuel mais script absent',lambda r:r['source_resultat'] and r['session_visite']=='non'),
        ('API séparée Tables Battle',lambda r:r['arcade_separee']),
        ('Classement public (à ne pas confondre avec le suivi)',lambda r:r['classement_public']),
        ('Scripts locaux introuvables',lambda r:r['script_local_introuvable']),
    ]:
        found = [r for r in rows if fn(r)]
        print(f'{label} : {len(found)}')
        if 'absent' in label or 'introuvables' in label:
            for r in found:
                print(' ',r['page'],r['script_local_introuvable'])
    print('Activités avec un émetteur individuel (indice statique, pas preuve de sauvegarde) :')
    for r in rows:
        if r['type'] == 'Activité élève' and r['source_resultat']:
            print(' ',r['page'],r['source_resultat'])

if __name__ == '__main__':
    main()
