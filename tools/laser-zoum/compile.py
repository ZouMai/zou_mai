"""Insert the generated campaign into the browser template."""
from pathlib import Path
import json
here=Path(__file__).resolve().parent
levels=json.loads((here/'levels.json').read_text())
assert len(levels)==36
levels.extend(json.loads((here/"bonus.json").read_text()))
pack=[{k:v for k,v in x.items() if k!='measure'} for x in levels]
src=(here/'game.html').read_text()
assert src.count('__PACK__')==1
Path('laser-lab.html').write_text(src.replace('__PACK__',json.dumps(pack,separators=(',',':'))))
