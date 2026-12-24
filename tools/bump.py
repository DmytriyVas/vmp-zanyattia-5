# Запускати перед кожним комітом: оновлює версію збірки (автооновлення застарілих копій у браузерах).
import re,time
v=str(int(time.time()))
open('p441/version.json','w').write('{"v":"%s"}'%v)
h=open('p441/index.html').read()
h=re.sub(r'const BUILD="\d+"','const BUILD="%s"'%v,h)
h=re.sub(r'\.(js|css)\?v=\d+',lambda m:'.%s?v=%s'%(m.group(1),v[-6:]),h)
open('p441/index.html','w').write(h)
g=open('p441/game.js').read();g=re.sub(r"scenarios.json\?v=\d+","scenarios.json?v=%s"%v[-6:],g);open('p441/game.js','w').write(g)
print(v)
