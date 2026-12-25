import re, os, subprocess, json, time
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

host, root, key = (os.environ[k] for k in ('HOST','ROOT','KEY'))
base = 'https://' + host + '/'
before = os.environ.get('BEFORE')
files = set(subprocess.check_output(['git','diff','--name-only',before,'HEAD'],text=True).splitlines()) if before and before.strip('0') else set()
initial = not before or root + key + '.txt' in files
def urls(data):
    return {n.text for n in ET.fromstring(data).findall('.//{*}loc')}
pages = urls(Path(root+'sitemap.xml').read_bytes())
targets = {}
for url in sorted(pages):
    if not url.startswith(base): continue
    path = root + urlsplit(url).path[1:] + ('index.html' if url.endswith('/') else '')
    if initial or path in files:
        targets[url] = path
if not targets:
    print('Sem mudanças de páginas neste domínio.')
    exit()
def body(data):
    html = data.decode('utf8')
    html = re.sub(r'<meta name="google-site-verification"[^>]*>|<script[^>]*cloudflareinsights[^>]*>.*?</script>', '', html, flags=re.S)
    return html.strip()
def get(url):
    with urlopen(url, timeout=15) as res:
        if res.url != url: raise ValueError(res.url)
        return res.read()
location = base + key + '.txt'
for attempt in range(18):
    try:
        assert get(location).decode().strip() == key
        assert set(targets) <= urls(get(base+'sitemap.xml'))
        if not initial:
            for url,path in targets.items():
                assert body(get(url)) == body(Path(path).read_bytes()), url
        break
    except Exception as exc:
        print('Aguardando publicação',repr(exc),flush=True)
        if attempt == 17: raise
        time.sleep(15)
payload = dict(host=host,key=key,keyLocation=location,urlList=list(targets))
req = Request('https://api.indexnow.org/indexnow',data=json.dumps(payload).encode(),headers={'Content-Type':'application/json; charset=utf-8'})
with urlopen(req,timeout=30) as res:
    print(host,len(targets),'URLs',res.status, list(targets))
    assert res.status in (200,202)
