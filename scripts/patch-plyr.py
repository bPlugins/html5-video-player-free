# Applies the bPlugins security patch to the official dist/plyr.polyfilled.min.js of Plyr (npm package "plyr").
# It is how public/js/plyr-v3.8.5.polyfilled.js was made; each change below is one readable replacement.
# usage: python scripts/patch-plyr.py node_modules/plyr/dist/plyr.polyfilled.min.js public/js/plyr-v3.8.5.polyfilled.js 3.8.5 2026-12-17
import re
import sys

src, dst, version, date = sys.argv[1:5]
s = open(src, encoding='utf-8').read()


def sub_once(pattern, repl, s, name):
    n = len(re.findall(pattern, s))
    if n != 1:
        raise SystemExit(f'{name}: expected 1 match, found {n}')
    return re.sub(pattern, repl, s)


# 1. Menu item labels: text when they contain "<".
s = sub_once(r'(l=[A-Za-z]{1,2}\("span"\);)l\.innerHTML=s,', r'\1(/</.test(s)?l.textContent=s:l.innerHTML=s),', s, 'menu item label')
# 2. Settings button value label.
s = sub_once(r'return;this\.elements\.settings\.buttons\[e\]\.querySelector\(`\.\$\{this\.config\.classNames\.menu\.value\}`\)\.innerHTML=([A-Za-z]{1,2})\.getLabel\.call\(this,e,n\);',
             r'return;((t,v)=>{/</.test(v)?t.textContent=v:t.innerHTML=v})(this.elements.settings.buttons[e].querySelector(`.${this.config.classNames.menu.value}`),\1.getLabel.call(this,e,n));', s, 'settings value label')
# 3. Settings submenu value.
s = sub_once(r'r\.innerHTML=e\[i\],', r'(/</.test(e[i])?r.textContent=e[i]:r.innerHTML=e[i]),', s, 'submenu value')
# 4. Vimeo caption cues: inert DOMParser, then escaped.
s = sub_once(re.escape('function(e){const t=document.createDocumentFragment(),i=document.createElement("div");return t.appendChild(i),i.innerHTML=e,t.firstChild.textContent}'),
             'function(e){const t=(new DOMParser).parseFromString(String(e),"text/html").body.textContent||"";return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}', s, 'vimeo cues')
# 5. Own reference in window.h5vpPlyr, give window.Plyr back.
s = re.sub(r'\n//# sourceMappingURL=[^\n]*\n?$', '\n', s)
if not s.startswith('"object"==typeof navigator'):
    raise SystemExit('unexpected start')
s = 'window.h5vpPlyrPrevious=window.Plyr;\n' + s.rstrip('\n') + '\nwindow.h5vpPlyr=window.Plyr;if(window.h5vpPlyrPrevious){window.Plyr=window.h5vpPlyrPrevious}try{delete window.h5vpPlyrPrevious}catch(e){window.h5vpPlyrPrevious=void 0}\n'

header = (f'/* bPlugins security patch ({date}) of the official dist/plyr.polyfilled.min.js of Plyr {version} (MIT, https://github.com/sampotts/plyr): '
          "menu labels that contain '<' (caption track names can come from an untrusted HLS/DASH manifest or block attribute) are written as text instead of HTML, "
          'and Vimeo caption cues are parsed with an inert DOMParser. The player keeps its own reference in window.h5vpPlyr and gives window.Plyr back to any Plyr '
          "that was already on the page (e.g. another plugin's), so two Plyr copies no longer replace each other. Everything else is upstream Plyr. */\n")
open(dst, 'w', encoding='utf-8', newline='\n').write(header + s)
print('ok', dst, len(header + s))
