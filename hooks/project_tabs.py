"""A project with more than one page opens like a file with tabs: its name on top, one tab per page (Overview, then
one per role), and the page itself as the sheet under the tabs. The pages keep their own addresses, so old links and
the search still land on the right tab. Built from the menu in mkdocs.yml: a page added there gets its tab by itself."""

import re
from html import escape

from mkdocs.plugins import event_priority
from mkdocs.utils import get_relative_url


def _file(page):
    """The pages of this page's project, overview first; none when the project has only one page."""
    section = page.parent
    if section is None or not page.file.src_uri.startswith("projects/"):
        return []
    pages = [p for p in section.children if p.is_page]
    return pages if len(pages) > 1 and page in pages and pages[0].is_index and section.parent else []


def on_page_markdown(markdown, page, config, files):
    if _file(page):
        hide = page.meta.setdefault("hide", [])
        if "toc" not in hide:
            hide.append("toc")
    return markdown


# last, so that the search has already read the page as it was written
@event_priority(-100)
def on_page_context(context, page, config, nav):
    pages = _file(page)
    if not pages:
        return context
    html = page.content
    project = escape(page.parent.title)
    first = page is pages[0]
    link = lambda p: escape(get_relative_url(p.url, page.url))
    name = lambda p: "Overview" if p is pages[0] else escape(p.title)

    title = re.search(r"<h1[^>]*>.*?</h1>", html, re.S)
    html = re.sub(r"<h1[^>]*>.*?</h1>", "", html, count=1, flags=re.S)
    html = re.sub(r'<p class="crumb">.*?</p>', "", html, count=1, flags=re.S)
    html = re.sub(r'<div class="others">.*?</div>', "", html, count=1, flags=re.S)

    # the tab already says where the reader is: the level lines go, and 2 headings that name no content are only heard
    html = re.sub(r'<p class="level">.*?</p>', "", html, flags=re.S)
    html = re.sub(r'<h2 id="(in-short|the-detail)"', r'<h2 class="file__own" id="\1"', html)

    if first:
        head = title.group(0).replace("<h1", '<h1 class="file__name"', 1)
        own = ""
    else:
        head = f'<p class="file__name"><a href="{link(pages[0])}">{project}</a></p>'
        own = title.group(0).replace("<h1", '<h1 class="file__own"', 1)
    here = ' aria-current="page"'
    tabs = "".join(f'<a href="{link(p)}"{here if p is page else ""}>{name(p)}</a>' for p in pages)
    after = pages[(pages.index(page) + 1) % len(pages)]
    label = "Back to" if after is pages[0] else "Next"
    page.content = (
        f'<div class="file">{head}'
        f'<nav class="file__tabs" aria-label="{project}"><div class="file__row">{tabs}</div></nav>'
        f'<div class="file__body">{own}{html}'
        f'<p class="file__next"><a href="{link(after)}"><span>{label}</span> {name(after)}</a></p>'
        f"</div></div>"
    )
    return context
