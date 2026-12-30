"""About me, Skills and Projects are one long page. The menu keeps its three entries: this points the last two
at their section on the first page, instead of at the small forwarding pages kept for old links."""

SECTIONS = {"skills.md": "./#skills", "projects/index.md": "./#projects"}


def on_nav(nav, config, files):
    for page in nav.pages:
        if page.file.src_uri in SECTIONS:
            page.file.url = SECTIONS[page.file.src_uri]
    return nav
