# UI smoke with browser-side mock API. Run from repository root.
import json, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
ids=['website','db','media','admin','google','payos','webhook','aff','backup','shop','studio','bodymap']
history=[]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='public'))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1365,'height':900})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 def mock(route):
  path=route.request.url.split('/api/')[1]
  if path=='session': out={'role':'admin'}
  elif path=='admin/dashboard': out={'content':0,'products':0,'aff':0,'members':0,'orders':0,'paid':0,'revenue':0,'visits':[],'bindings':{'db':True}}
  elif path=='admin/health':
   if route.request.method=='GET': out={'services':ids,'history':history}
   else:
    service=route.request.post_data_json['service']
    checks=[{'id':i,'status':('warning' if i=='aff' else 'untested' if i=='webhook' else 'ok'),'detail':'Kết quả kiểm tra mô phỏng','action':'Kiểm tra cấu hình' if i=='aff' else '', 'ms':12} for i in (ids if service=='all' else [service])]
    out={'at':'2026-12-29T03:00:00.000Z','checks':checks,'durationMs':18,'saved':True};history.insert(0,out)
  else: out={}
  route.fulfill(status=200,content_type='application/json',body=json.dumps(out))
 page.route('**/api/**',mock)
 page.goto(base+'/admin.html')
 page.get_by_role('heading',name='Tổng quan').wait_for()
 page.get_by_role('button',name='Website Health',exact=True).click()
 page.get_by_role('heading',name='Website Health',exact=True).wait_for()
 assert page.locator('.health-service').count()==12
 page.get_by_role('button',name='Kiểm tra toàn bộ').click()
 page.get_by_text('Hoàn tất 12 phép kiểm tra',exact=False).wait_for()
 assert page.locator('.health-service .health-badge.ok').count()==10
 page.locator('.health-card.warning').click()
 assert page.locator('.health-service').count()==1
 page.locator('.health-service').get_by_role('button',name='Kiểm tra',exact=True).click()
 page.get_by_text('Hoàn tất 1 phép kiểm tra',exact=False).wait_for()
 page.get_by_role('button',name='Tất cả (12)').click()
 assert page.locator('.health-service').count()==12
 assert page.locator('.health-history details').count()==2
 page.locator('.health-history summary').first.click()
 assert page.locator('.health-history details').first.get_attribute('open') is not None
 page.screenshot(path='/tmp/moc-health-desktop.png',full_page=True)
 page.set_viewport_size({'width':390,'height':844})
 assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
 page.screenshot(path='/tmp/moc-health-mobile.png',full_page=True)
 assert not errors,errors
 print('PASS: dashboard desktop/mobile, all/individual checks, filters, history, no JS errors.')
 b.close()
server.shutdown()
