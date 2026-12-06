"""Put the per-slide notes panel beside the slide viewer of a built chapter page (used by static.py and for
patching built pages). Notes live in chN/slides/notes.js; see slidenotes.js."""
import os
G = os.path.dirname(__file__)
FRAME = '<div class="slide-frame"><img id="slideImg" alt="" src="slides/s-01.jpg"></div>'
MARK = 'id="slideNotes"'


def slidenotes(html):
    if MARK in html:
        return html
    assert html.count(FRAME) == 1, 'slide frame markup not found exactly once'
    html = html.replace(FRAME, '<div class="slide-split">' + FRAME +
                        '<aside class="slide-notes" id="slideNotes" aria-live="polite"></aside></div>', 1)
    html = html.replace('</style>', open(G + '/slidenotes.css', encoding='utf-8').read() + '</style>', 1)
    tail = '<script src="slides/notes.js"></script><script>' + open(G + '/slidenotes.js', encoding='utf-8').read() + '</script>\n'
    i = html.rfind('</html>')
    return html[:i] + tail + html[i:] if i >= 0 else html + tail
