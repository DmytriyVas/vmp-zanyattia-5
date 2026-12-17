# Requires Python Playwright. Run: python tests/visual-smoke.py
# Optional: define CHROMIUM_BIN if using a separately installed browser.
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
 for w,h in [(320,568),(390,844),(640,360),(844,390),(1366,768)]:
  page=b.new_page(viewport={'width':w,'height':h},is_mobile=w<=844,has_touch=w<=844,reduced_motion='reduce')
  errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
  def open_at(name):
   page.goto((root/name).as_uri())
   assert page.locator('.state-band').count()==1
  def press(css,n=0):page.locator(css).nth(n).click()
  def current(label,tone=None,art=None):
   assert label in page.locator('.state-label').inner_text(),(label,page.locator('.state-label').inner_text())
   assert page.locator('.state-icon svg path').get_attribute('d')
   if tone: assert page.locator('.state-band').get_attribute('data-tone')==tone
   if art:
    assert page.locator('.state-panel').get_attribute('data-frame')==art
    src=root/'assets/states'/f'{art}.webp'
    if src.exists(): page.wait_for_function("(art)=>document.querySelector('.state-panel img').currentSrc.endsWith(art+'.webp')", arg=art)
   return page.locator('.state-icon svg path').get_attribute('d')
  def fit(test):
   s=page.evaluate("()=>({overflow:document.documentElement.scrollWidth>innerWidth,min:Math.min(...[...document.querySelectorAll('button,summary')].filter(x=>x.offsetWidth).map(c=>c.offsetHeight)), image:Math.round(document.querySelector('.state-panel').getBoundingClientRect().height)})")
   assert not(s['overflow']) and s['min']>=44 and s['image']>90, (test,w,h,s)
   for icon in page.locator('.choices .letter').all():
    assert icon.locator('svg path').count()==1 and icon.get_attribute('aria-hidden')=='true'
  open_at('index.html')
  fit('pfa menu')
  press('.primary'); current('Перший контакт')
  press('.answer',0);withdraw=current('заперечує', 'pause','pfa-withdraw');fit('pfa withdrawal')
  press('.answer',0);assert current('погодилася','neutral','pfa-listen')!=withdraw
  press('.primary');press('.answer',0);current('сестрою','neutral','pfa-phone')
  press('.primary')
  for i in [1,2]:press('.answer',i);press('.primary')
  current('завершена','after','debrief')
  press('.primary');press('.answer',0);press('.primary');press('.answer',2);current('адресу','neutral','pfa-space')
  open_at('bls.html')
  press('.quiet')
  current('у вестибюлі');fit('bls safety')
  press('.choice',0);current('зупинено','pause');assert page.locator('a[href="visual-guide.html"]').is_visible()
  press('.primary')
  press('.choice',1);current('Підійшли','neutral','bls-check')
  press('.choice',1);current('Реакції немає','neutral','bls-check')
  press('.choice',0);regular=current('рівномірно')
  press('.choice',2);assert current('дихання змінилося'.capitalize(),'changed')!=regular
  press('.choice',1);current('ще несуть','neutral','bls-contact')
  press('.choice',0);current('АЗД уже поруч','neutral','bls-aed');fit('bls aed')
  assert 'розряд' not in page.locator('.state-label').inner_text().lower()
  press('.choice',1);current('не рекомендовано');assert page.locator('.state-schematic').is_visible()
  press('.choice',1);current('Бригада підходить','neutral','bls-handoff')
  press('.choice',1);current('перебрала','after')
  open_at('march-training.html')
  current('один постраждалий')
  press('.primary');current('промокає','neutral','march-bleed')
  fit('march bleed')
  press('.choice',1);current('відповідає','after','march-controlled');press('.primary')
  press('.choice',0);current('важко вдихати','after');press('.primary')
  press('.choice',1);current('важче після','after');press('.primary')
  for i in [1,1,1,1]:press('.choice',i);press('.primary')
  current('перебрала','after','march-warm')
  press('.primary');current('свіжої крові','neutral','march-controlled')
  assert not page.locator('.rulebar').count() and not page.locator('.reference-link').count()
  for i in [1,0,1,1]:press('.choice',i)
  current('поновилася','changed','march-rebleed');fit('march rebleed')
  press('.choice',0);current('зупинено','pause')
  assert page.locator('a[href="visual-guide.html"]').is_visible()
  assert not errors,errors
  print(w,h,'PFA character, BLS breathing and AED, MARCH condition and loop, SVG buttons/assessments, sizing OK',flush=True)
  page.close()
 # no media / missing-state paths
 page=b.new_page(viewport={'width':320,'height':568})
 page.route('**/assets/states/*.webp',lambda route:route.abort())
 page.goto((root/'index.html').as_uri())
 page.locator('.primary').press('Enter');page.locator('.answer').first.press('Enter')
 page.wait_for_function("()=>document.getElementById('art').currentSrc.endsWith('assets/scene.webp')")
 assert page.locator('.state-label').is_visible()
 assert page.locator('.answer').count()==3
 print('Keyboard and original scene fallback passed',flush=True)
 b.close()
