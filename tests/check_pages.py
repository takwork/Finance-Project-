"""Validate the expanded site with Python 3.9+ from any folder."""
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
from datetime import date
from xml.etree import ElementTree
import json
import os
import re

ROOT = Path(__file__).resolve().parents[1]
GA_ID = 'G-XWRTSPM39R'
GA_LOADER = 'https://www.googletagmanager.com/gtag/js'
required = ['index.html','trump-accounts/index.html','custodial-accounts/index.html',
            'mortgage-calculator/index.html','learn/save-budget.html',
            'learn/invest-compound.html','glossary.html']
refs = []
destinations = set()


def check_url(file, path):
    if path.startswith(('data:', 'https://', 'mailto:')):
        assert 'chatgpt.site' not in path, 'Preview link in ' + str(file)
        return
    u = urlsplit(path)
    target = (ROOT if u.path.startswith('/') else file.parent) / unquote(u.path).lstrip('/') if u.path else file
    target = target.resolve()
    if target.is_dir():
        target /= 'index.html'
    assert ROOT in target.parents and target.is_file(), (file, path)
    if u.fragment:
        refs.append((target, unquote(u.fragment)))
    if file == ROOT / 'index.html':
        destinations.add(target.relative_to(ROOT).as_posix())


class Check(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.file = file
        self.ids = set()
        self.scope = ''
        self.metadata = {}
        self.ga_loaders = []
        self.ga_configs = []
        self.in_footer = False
        self.disclosures = 0
        self.in_script = False
        self.dialogs = self.tiles = self.questions = 0
        html = file.read_text(encoding='utf8')
        self.feed(html)
        self.close()
        assert self.ga_loaders == [f'{GA_LOADER}?id={GA_ID}'], (file, 'GA4 loader', self.ga_loaders)
        assert self.ga_configs == [GA_ID], (file, 'GA4 config', self.ga_configs)
        assert self.disclosures == 1, (file, 'Missing or duplicate footer analytics link')
        assert not any(x in html for x in ['Preview phone', 'Option B, tiles','Test phone widths'])

    def handle_data(self, data):
        if self.in_script:
            self.ga_configs.extend(re.findall(r"""gtag\(\s*['"]config['"]\s*,\s*['"]([^'"]+)['"]""", data))

    def handle_endtag(self, tag):
        if tag == 'template':
            self.scope = ''
        if tag == 'footer':
            self.in_footer = False
        if tag == 'script':
            self.in_script = False

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if tag == 'template' and 'shadowrootmode' in data:
            # IDs and references resolve separately in each shadow tree.
            self.scope = data['id'] + '/'
        if tag == 'footer':
            self.in_footer = True
        if self.in_footer and tag == 'a':
            link = urlsplit(data.get('href', ''))
            if not link.netloc and link.fragment == 'analytics':
                if (self.file.parent / link.path).resolve() == ROOT / 'about.html':
                    self.disclosures += 1
        if tag == 'script':
            self.in_script = True
            if data.get('src', '').startswith(GA_LOADER):
                self.ga_loaders.append(data['src'])
        if tag == 'meta' and 'content' in data:
            key = data.get('property') or data.get('name')
            if key:
                assert key not in self.metadata, (self.file, key)
                self.metadata[key] = data['content']
        if tag == 'link' and data.get('rel') == 'canonical':
            assert 'canonical' not in self.metadata, self.file
            self.metadata['canonical'] = data['href']
        if 'id' in data:
            assert self.scope + data['id'] not in self.ids, (self.file, data['id'])
            self.ids.add(self.scope + data['id'])
        if tag == 'dialog':
            self.dialogs += 1
        if 'data-open' in data:
            refs.append((self.file, 'sheet-' + data['data-open']))
            if data.get('class') != 'inline':
                self.tiles += 1
        if tag == 'details' and 'question' in data.get('class', '').split():
            self.questions += 1
        for key in ['for', 'aria-labelledby', 'aria-controls', 'aria-describedby']:
            refs.extend((self.file, self.scope + item) for item in data.get(key, '').split())
        for key in ['src', 'href']:
            if key in data:
                check_url(self.file, data[key])


def public_files(pattern):
    # Discover new routes without descending into private or development files.
    excluded = {'artifacts', 'scripts', 'tests', 'skills', 'node_modules', '__pycache__'}
    for directory, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if not d.startswith('.') and d not in excluded]
        for name in files:
            path = Path(directory) / name
            if not name.startswith('.') and path.match(pattern):
                yield path

pages = {p: Check(p) for p in public_files('*.html')}
base = 'https://highschool-finance.com/'
urls = {p: base + p.relative_to(ROOT).as_posix().removesuffix('index.html') for p in pages}
sitemap = ElementTree.parse(ROOT / 'sitemap.xml')
entries = sitemap.findall('{*}url')
assert sorted(entry.findtext('{*}loc') for entry in entries) == sorted(urls.values())
for entry in entries:
    assert date.fromisoformat(entry.findtext('{*}lastmod')) <= date.today()

titles = set()
descriptions = set()
for file, page in pages.items():
    meta = page.metadata
    html = file.read_text(encoding='utf8')
    assert meta['canonical'] == meta['og:url'] == urls[file], file
    assert meta['description'] == meta['og:description'] and meta['description'], file
    assert meta['og:image'] == base + 'og-image.png' and (ROOT / 'og-image.png').is_file()
    assert meta['twitter:card'] == 'summary_large_image', file
    assert unescape(re.search(r'<title>(.*?)</title>', html)[1]) == meta['og:title'], file
    titles.add(meta['og:title'])
    descriptions.add(meta['description'])
    schema = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)[1])
    assert schema['url'] == urls[file], file
    if urls[file] != base:
        trail = schema['breadcrumb']['itemListElement']
        assert trail[0]['item'] == base and trail[-1]['item'] == urls[file], file
        for pos, item in enumerate(trail, 1):
            assert item['position'] == pos and item['item'] in urls.values(), file
assert len(titles) == len(descriptions) == len(pages)
assert all((ROOT/n) in pages for n in required)
assert set(required[1:]) <= destinations
assert 'href="mortgage-calculator/"' in (ROOT / 'tools.html').read_text()
assert not any(d.startswith('archive/') for d in destinations)
for css in public_files('*.css'):
    for path in re.findall(r"""url\(['"]?([^'")]+)""", css.read_text(encoding='utf8')):
        check_url(css, path)
for path, anchor in refs:
    assert anchor in pages[path].ids or anchor == 'drawer', (path, anchor)
for font in public_files('*.ttf'):
    assert (font.parent / 'OFL.txt').is_file()
for name in required[1:3]:
    page = pages[ROOT / name]
    assert (page.tiles, page.dialogs, page.questions) == (4, 4, 10)
    assert {'expand', 'questions'} <= page.ids
assert {'birthday', 'last'} <= pages[ROOT / required[1]].ids
assert {'interest','dividends','gains','sheet-tax','when','sale'} <= pages[ROOT / required[2]].ids
loan = pages[ROOT / required[3]]
assert {'price', 'down', 'rate', 'compare', 'download', 'schedule'} <= loan.ids
assert loan.dialogs == 4
assert {'home-tab', 'car-tab', 'refinance-tab', 'refinance-template/editor', 'refinance-template/movie'} <= loan.ids
print('Checked',len(pages),'pages, local assets, link targets and control IDs.')
