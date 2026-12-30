"""Project pages that open short. The Markdown keeps every word; this only decides what is seen first:
the place of the project on the river, one sentence, the numbers, one diagram. The rest is a list to open.

In the front matter of a page:  gist: 3 short lines for the 3 summary boxes  ·  short: the answer in one sentence."""

import re
from html import escape
from html.parser import HTMLParser
from pathlib import Path

from mkdocs.plugins import CombinedEvent, event_priority
from mkdocs.utils import get_relative_url

VOID = {"img", "br", "hr", "input", "source", "meta", "link", "path", "wbr", "use", "circle", "rect", "line"}
SHORE = {"uph-transit": "case-studies", "insurance": "case-studies", "underwriting": "case-studies",
         "policy-services": "case-studies", "claims": "case-studies", "five-beats": "hobby",
         "call-the-seasons-home": "hobby", "paws-and-clauses": "hobby", "banh-mi-shop": "hobby"}
PLACE = {"underwriting": "insurance", "policy-services": "insurance", "claims": "insurance"}


class _Cut(HTMLParser):
    """Cuts a piece of HTML into its outermost elements, each as (tag, class, source)."""

    def __init__(self, html):
        super().__init__(convert_charrefs=False)
        self.html, self.depth, self.start, self.out = html, 0, 0, []
        self.lines = [0] + [m.end() for m in re.finditer("\n", html)]
        self.feed(html)

    def _at(self):
        line, col = self.getpos()
        return self.lines[line - 1] + col

    def handle_starttag(self, tag, attrs):
        if self.depth == 0:
            self.start, self.head = self._at(), (tag, dict(attrs).get("class") or "")
        if tag in VOID:
            if self.depth == 0:
                self._close(self.start + len(self.get_starttag_text()))
        else:
            self.depth += 1

    def handle_startendtag(self, tag, attrs):
        if self.depth == 0:
            self.start, self.head = self._at(), (tag, dict(attrs).get("class") or "")
            self._close(self.start + len(self.get_starttag_text()))

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        self.depth -= 1
        if self.depth == 0:
            self._close(self.html.index(">", self._at()) + 1)

    def _close(self, end):
        self.out.append((*self.head, self.html[self.start:end]))


def _key(page):
    parts = page.file.src_uri.split("/")
    return parts[1] if len(parts) > 2 and parts[0] == "projects" and page.parent else None


def _gist(html, lines):
    """The 3 summary boxes: a short line each, the full text one tap away."""
    boxes = _Cut(html[html.index(">") + 1:html.rindex("</div>")]).out
    if len(boxes) != len(lines):
        raise ValueError(f"gist needs {len(boxes)} lines, found {len(lines)}")
    row = ""
    for (_, _, box), line in zip(boxes, lines):
        inner = box[box.index(">") + 1:box.rindex("</div>")]
        label, text = re.match(r'\s*(<span class="label">.*?</span>)(.*)', inner, re.S).groups()
        row += (f'<details class="gist"><summary>{label}<strong>{escape(line, quote=False)}</strong></summary>'
                f"<p>{text.strip()}</p></details>")
    return f'<div class="gists">{row}</div>'


def _count(nodes):
    html = "".join(n[2] for n in nodes)
    tabs = len(re.findall(r"<label for=", html))
    if tabs:
        return f"{tabs} diagrams" if re.search(r'class="[^"]*\bflow\b', html) else f"{tabs} steps"
    if re.search(r'class="[^"]*\bflow\b', html):
        return "diagram"
    steps = html.count("chain__n")
    if steps:
        return f"{steps} steps"
    rows = len(re.findall(r"<tr>", html.partition("<tbody>")[2]))
    if rows:
        return f"{rows} rows"
    pictures = html.count("<figure")
    return f"{pictures} screens" if pictures else ""


def _is_fold(node):
    return node[0] == "details" and "fold" in node[1].split()


def _part(head, nodes, is_open):
    count = _count(nodes)
    number = f' <span class="fold__n">{count}</span>' if count else ""
    return (f'<details class="fold part"{" open" if is_open else ""}><summary>{head}'
            f'{number}</summary>'
            f'{"".join(n[2] for n in nodes)}</details>')


def _sections(nodes, open_first):
    """Every section becomes one row of a list; the first one with a diagram starts open, above the list."""
    out, i, opened, first = [], 0, not open_first, None
    while i < len(nodes):
        tag, cls, src = nodes[i]
        if tag not in ("h2", "h3"):
            out.append(src)
            i += 1
            continue
        if 'id="the-detail"' in src:        # only there for the outline of the page: in its place it would cut the list in two
            out.insert(len(out) if first is None else first, src)
            first = None if first is None else first + 1
            i += 1
            continue
        if first is None and "in-short" not in src:
            first = len(out)
        j = i + 1
        while j < len(nodes) and nodes[j][0] not in ("h2", "h3") and nodes[j][1] not in ("links-row", "file__next"):
            j += 1
        body = nodes[i + 1:j]
        text = [n for n in body if not _is_fold(n)]
        folds = [n[2] for n in body if _is_fold(n)]
        joined = "".join(n[2] for n in text)
        if 'id="download"' in src:
            out.append(src.replace("<h2", '<h2 class="file__own"', 1))
            links = j < len(nodes) and nodes[j][1] == "links-row"
            if links:
                out.append(nodes[j][2])
                j += 1
            if text:
                out.append(f'<details class="more"><summary>What is inside</summary>{joined}</details>')
        elif "file__own" in cls or 'id="in-short"' in src or not text or 'class="moves"' in joined or (not open_first and 'class="modes' in joined):
            out += [src, *(n[2] for n in body)]
        else:
            show = not opened and "diagram" in _count(text)
            # how to read a diagram comes after it, and the open one before the list
            if text[0][0] == "p" and "diagram" in _count(text):
                text = text[1:] + [("details", "more", f'<details class="more"><summary>How to read it</summary>{text[0][2]}</details>')]
            if show:
                opened = True
                out.insert(first, _part(src, text, True))
                out += folds
            else:
                out += [_part(src, text, False), *folds]
        i = j
    return out


def shorten(html, page):
    key = _key(page)
    if not key:
        return html
    overview = page.file.src_uri.endswith("/index.md")
    nodes = [n for n in _Cut(html).out if n[1] not in ("level", "others")]      # the tabs say both
    if page.meta.get("gist"):
        nodes = [(t, c, _gist(s, page.meta["gist"])) if c == "summary3" else
                 (t, c, re.sub(r'<div class="summary3">.*?</div>\s*</div>', lambda m: _gist(m.group(0), page.meta["gist"]), s, flags=re.S))
                 if c == "beside" else (t, c, s) for t, c, s in nodes]
    if page.meta.get("short"):
        at = next(i for i, n in enumerate(nodes) if 'id="in-short"' in n[2]) + 1
        end = at
        while nodes[end][0] == "p":
            end += 1
        full = "".join(n[2] for n in nodes[at:end])
        nodes[at:end] = [("p", "answer", f'<p class="answer">{escape(page.meta["short"], quote=False)}</p>'),
                         ("details", "more", f'<details class="more"><summary>More</summary>{full}</details>')]
    # beside a number only its first words are needed on a phone
    nodes = [(t, c, re.sub(r'(<div class="fact__label">[^<,:;]*)([,:;][^<]*)</div>', r'\1<span class="fact__rest">\2</span></div>', s))
             if c == "facts" else (t, c, s) for t, c, s in nodes]
    # the group of a picture goes with it, for the row a phone shows
    def groups(src):
        def one(m):
            return m.group(0).replace("<figure", f'<figure data-group="{escape(re.sub("<.*?>", "", m.group(1)))}"')
        return re.sub(r'<div class="modes__group"><span class="label">(.*?)</span>.*?(?=<div class="modes__group">|\Z)', one, src, flags=re.S)
    nodes = [(t, c, groups(s) if c.startswith("modes") else s) for t, c, s in nodes]
    pictures = overview and any(n[1].startswith("modes") for n in nodes)
    return "\n".join(_sections(nodes, not pictures))


def place(page, up):
    """The project's place on the river, behind the page."""
    key = _key(page)
    key = PLACE.get(key, key)
    if not key or not (Path(__file__).parent.parent / f"docs/images/river/places/{key}.webp").exists():
        return ""
    src = f"{up}images/river/places/{key}"
    return (f'<picture class="place"><source media="(min-width: 60em)" srcset="{src}-wide.webp">'
            f'<img src="{src}.webp" alt="" decoding="sync"></picture>')


def river(page, up):
    key = _key(page)
    return f'<a class="file__river" href="{up}#{SHORE.get(key, "self-projects")}">Back to the river</a>' if key else ""


# after the search has read the page as it was written, before project_tabs.py puts it in its file
@event_priority(-90)
def _shorten(context, page, config, nav):
    if page.file.src_uri != "projects/index.md":
        page.content = shorten(page.content, page)
    return context


@event_priority(-110)
def _place(context, page, config, nav):
    if not _key(page):
        return context
    up = get_relative_url("", page.url).rstrip("/") + "/"
    top, back = place(page, up), river(page, up)
    if page.content.startswith('<div class="file">'):
        inner = page.content[len('<div class="file">'):page.content.rindex("</div>")].replace('<p class="file__next">', f'<p class="file__next">{back}', 1)
    else:
        inner = f'<div class="file__body">{page.content}<p class="file__next">{back}</p></div>'
    # the page hangs in front of the river as a scroll: a rod, the paper, a rod
    page.content = f'<div class="file">{top}<div class="scroll"><div class="scroll__rod"></div><div class="scroll__paper">{inner}</div><div class="scroll__rod"></div></div></div>'
    return context


on_page_context = CombinedEvent(_shorten, _place)
