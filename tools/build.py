"""Build index.html: inline Lucide icon paths, project logos and the JS sources into one self-contained page."""
import json, pathlib, base64
root = pathlib.Path(__file__).resolve().parent.parent
src = root / 'src'
icons = json.loads((src / 'icons.json').read_text())
# logos as <image> data URIs, keyed logo-<name>
for f in sorted((src / 'logos').glob('*')):
    mime = 'image/svg+xml' if f.suffix == '.svg' else 'image/png'
    uri = f'data:{mime};base64,' + base64.b64encode(f.read_bytes()).decode()
    icons['logo-' + f.stem] = f'<image href="{uri}" x="0" y="0" width="24" height="24" preserveAspectRatio="xMidYMid meet"/>'
deck = (src / 'deck.html').read_text()
slides = '\n'.join((src / f).read_text() for f in sorted(p.name for p in src.glob('slides*.js')))
engine = (src / 'i18n.js').read_text().replace('__ZH__', (src / 'zh.json').read_text()) + '\n' + (src / 'engine.js').read_text()
deck = (deck.replace('__ICONS__', json.dumps(icons)).replace('__ENGINE__', engine)
            .replace('__SLIDES__', slides + '\n// __ISO__').replace('__BOOT__', (src / 'boot.js').read_text()))
(root / 'index.html').write_text(deck)
print('wrote index.html', len(deck))
# iso.html: a four-slide preview of the same deck in an isometric stack style
iso = deck.replace('// __ISO__', (src / 'iso' / 'iso.js').read_text()).replace('--bg1:#EEF6FC;--bg2:#D9EAF6', '--bg1:#F4F1EA;--bg2:#E7E1D6')
(root / 'iso.html').write_text(iso)
print('wrote iso.html', len(iso))
