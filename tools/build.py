#!/usr/bin/env python3
"""Monta o app: src/ -> index.html e sw.js na raiz (GitHub Pages serve a raiz).

Uso:
  python3 tools/build.py          monta
  python3 tools/build.py --check  só confere se index.html e sw.js estão em dia (usado no CI)

O modelo src/index.html tem dois marcadores: /*@CSS*/ (recebe src/css/*.css, em ordem de nome)
e //@JS (recebe src/js/*.js, em ordem de nome, dentro de um bloco só). A versão do app é um
código curto calculado do conteúdo; ela vai para APP_VERSION e para o nome do cache em sw.js,
então toda mudança publicada troca o cache e o app avisa "nova versão".
"""
import hashlib, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src"

def parts(folder, ext):
    return [p.read_text(encoding="utf-8") for p in sorted((SRC / folder).glob("*." + ext))]

def build():
    tpl = (SRC / "index.html").read_text(encoding="utf-8")
    css = "\n".join(parts("css", "css"))
    js = "\n".join(parts("js", "js"))
    ver = hashlib.sha1((tpl + css + js).encode()).hexdigest()[:8]
    assert tpl.count("/*@CSS*/") == 1 and tpl.count("//@JS") == 1, "marcadores ausentes no modelo"
    html = tpl.replace("/*@CSS*/", css).replace("//@JS", 'const APP_VERSION="' + ver + '";\n' + js)
    sw = (SRC / "sw.js").read_text(encoding="utf-8").replace("@VERSION", ver)
    return html, sw, ver

if __name__ == "__main__":
    html, sw, ver = build()
    out = {ROOT / "index.html": html, ROOT / "sw.js": sw}
    if "--check" in sys.argv:
        stale = [p.name for p, t in out.items() if not p.exists() or p.read_text(encoding="utf-8") != t]
        if stale:
            print("Desatualizado: " + ", ".join(stale) + ". Rode: python3 tools/build.py")
            sys.exit(1)
        print("Em dia (versão " + ver + ")")
    else:
        for p, t in out.items():
            p.write_text(t, encoding="utf-8")
        print("Montado: versão " + ver + ", " + str(len(html)) + " bytes")
