/* Portfolio behaviour: cards that carry you into a page and back, cards that open into a sheet, folds that open in place, diagrams that open
   over the page to zoom and drag.
   Works with Material's instant navigation (document$). No dependencies. */
(function () {
  'use strict';
  if (window.__portfolioReady) return;
  window.__portfolioReady = true;

  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var EASE = 'cubic-bezier(0.22, 0.8, 0.24, 1)';

  /* ------------------------------------------------------------------
     1. Moving between pages. A clicked card grows into the page it
        opens; going back, the page shrinks into its card again.
     ------------------------------------------------------------------ */
  var morph = null, leaveTimer = 0, prevUrl = cleanUrl(location.href), firstArrival = true;

  // On a project the words move inside the paper of the scroll, everywhere else the page itself moves.
  function paper() { return document.querySelector('.scroll__paper'); }
  function readAt() { var p = paper(); return p ? p.scrollTop : window.scrollY; }
  function moveTo(y) { var p = paper(); if (p) { p.scrollTop = y; window.scrollTo(0, 0); } else window.scrollTo(0, y); }
  // a wheel turned beside the paper moves it too
  window.addEventListener('wheel', function (e) {
    var p = paper();
    if (!p || e.ctrlKey || e.defaultPrevented || p.contains(e.target) || !(e.target.closest && e.target.closest('.md-main'))) return;
    p.scrollTop += e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
  }, { passive: true });

  function cleanUrl(href) {
    var u = new URL(href, location.href);
    return u.origin + u.pathname.replace(/index\.html$/, '');
  }
  function contentRect() {
    var el = document.querySelector('.md-content__inner') || document.querySelector('.md-content');
    var r = el ? el.getBoundingClientRect() : { left: 0, width: window.innerWidth, top: 0 };
    var header = document.querySelector('.md-header');
    var tabs = document.querySelector('.md-tabs');
    var topEdge = (header ? header.getBoundingClientRect().bottom : 0);
    if (tabs) topEdge = Math.max(topEdge, tabs.getBoundingClientRect().bottom);
    var y = Math.max(r.top, topEdge + 8);
    return { left: r.left, top: y, width: r.width, height: Math.max(120, window.innerHeight - y - 8) };
  }
  function box(r) {
    return { transform: 'translate(' + r.left + 'px,' + r.top + 'px)', width: r.width + 'px', height: r.height + 'px' };
  }
  function dropMorph() { if (morph) { morph.remove(); morph = null; } }
  function settle() {
    clearTimeout(leaveTimer);
    root.classList.remove('is-leaving');
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    if (a.origin !== location.origin) return;
    if (cleanUrl(a.href) === cleanUrl(location.href)) return;          // a jump inside this page
    if (/\.[a-z0-9]+$/i.test(a.pathname) && !/\.html$/i.test(a.pathname)) return; // a file
    if (!document.querySelector('.md-content')) return;

    leftAt[cleanUrl(location.href)] = readAt();
    if (a.closest('.sheet3d') && !(window.__river && window.__river.behind(a.pathname.split('/').filter(Boolean).pop(), true))) showPlace(a);
    // the cross on a project goes back to the very spot on the river it was opened from
    popped = a.classList.contains('scroll__x') && leftAt[cleanUrl(a.href)] !== undefined; aimed = a.hash; going = cleanUrl(a.href);
    closeSheet(true);
    if (a.classList.contains('card') && !reduce.matches) {
      dropMorph();
      var from = a.getBoundingClientRect();
      morph = document.createElement('div');
      morph.className = 'morph';
      document.body.appendChild(morph);
      var f = box(from), t = box(contentRect());
      f.opacity = 0.9; t.opacity = 1;
      morph.animate([f, t], { duration: 420, easing: EASE, fill: 'forwards' });
    }
    // From tab to tab of one project only the sheet changes, and the tab that was picked is lit at once.
    var flip = !!a.closest('.file__tabs, .file__next');
    root.classList.toggle('is-flipping', flip);
    var row = document.querySelector('.file__row');
    rowAt = flip && row ? row.scrollLeft : null;
    if (flip) document.querySelectorAll('.file__tabs a').forEach(function (t) {
      if (t.href === a.href) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
    });
    root.classList.add('is-leaving');
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(function () { settle(); dropMorph(); }, 2400);
  }, true);

  // While a page is fetched the theme can note the place of the old page for the new one, so a project opened
  // half-way down and Back lost its card on the long first page. The place left behind is kept here instead.
  // The section to land on is read from the link that was clicked: the theme also writes its own into the address.
  var leftAt = {}, popped = false, aimed = '', going = '';
  function landRight(here) {
    var y = popped ? leftAt[here] : 0;
    var target = !popped && aimed.length > 1 ? document.getElementById(decodeURIComponent(aimed.slice(1))) : null;
    popped = false; aimed = going = '';
    if (y === undefined) return;
    function land() {
      if (cleanUrl(location.href) !== here) return;
      if (target && target.isConnected) target.scrollIntoView(); else moveTo(y);
    }
    land();
    setTimeout(land, 60);
  }
  window.addEventListener('popstate', function () {
    popped = going !== cleanUrl(location.href);                    // the theme's own jump to a section also lands here
    closeSheet(true);
    root.classList.add('is-leaving');
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(settle, 1200);
  });

  // The tabs of a project stay in one row. The open one is brought to the middle, sliding on from where the row
  // stood on the tab before, and the row fades on a side that has more.
  var rowAt = null;
  function setUpFileRow() {
    var row = document.querySelector('.file__row'), open = row && row.querySelector('[aria-current]');
    if (!open) { rowAt = null; return; }
    function edges() {
      row.classList.toggle('has-left', row.scrollLeft > 2);
      row.classList.toggle('has-right', row.scrollLeft + row.clientWidth < row.scrollWidth - 2);
    }
    function middle(smooth) {
      var a = open.getBoundingClientRect(), b = row.getBoundingClientRect();
      row.scrollTo({ left: row.scrollLeft + a.left - b.left - (b.width - a.width) / 2, behavior: smooth ? 'smooth' : 'auto' });
    }
    row.addEventListener('scroll', edges, { passive: true });
    new ResizeObserver(edges).observe(row);
    if (rowAt !== null) row.scrollLeft = rowAt;
    middle(rowAt !== null && !reduce.matches);
    rowAt = null;
    edges();
  }

  // The name in the header goes to the first page (the theme only links the logo, which is hidden).
  function linkName() {
    var name = document.querySelector('.md-header__title .md-header__topic .md-ellipsis');
    var logo = document.querySelector('.md-header a.md-logo');
    if (!name || !logo) return;
    var a = name.querySelector('a.md-header__home');
    if (!a) {
      a = document.createElement('a');
      a.className = 'md-header__home';
      a.textContent = name.textContent.trim();
      name.textContent = '';
      name.appendChild(a);
    }
    a.href = logo.href;
  }

  // The lines of "Table of contents" come in one after another, with the page (order read by the stylesheet).
  function orderToc() {
    var lines = document.querySelectorAll('.md-sidebar--secondary .md-nav--secondary .md-nav__list .md-nav__link');
    for (var i = 0; i < lines.length; i++) lines[i].style.setProperty('--i', i);
  }

  // Phone: a table wider than the screen reads as one block per row, each cell under its column's name
  // The names
  // come from the header row; the layout itself is in portfolio.css, under 600 px.
  function labelTables() {
    var tables = document.querySelectorAll('.md-content table');
    for (var t = 0; t < tables.length; t++) {
      var table = tables[t], heads = table.querySelectorAll('thead th');
      if (!heads.length || (table.querySelector('img.ex') && !table.closest('.stackpics'))) continue;   // a table of pictures keeps its columns, unless it sits in .stackpics
      var names = [];
      for (var h = 0; h < heads.length; h++) names.push(heads[h].textContent.replace(/\s+/g, ' ').trim());
      if (table.classList.contains('matrix')) continue;
      table.setAttribute('data-stack', '');
      var rows = table.querySelectorAll('tbody tr');
      for (var r = 0; r < rows.length; r++) {
        var cells = rows[r].children;
        if (cells.length !== names.length) continue;                 // a group row or a merged cell
        for (var c = 0; c < cells.length; c++) {
          cells[c].setAttribute('data-label', names[c]);
          if (!cells[c].textContent.trim() && !cells[c].querySelector('img, svg')) cells[c].setAttribute('data-empty', '');
        }
      }
    }
  }
  // ---------- Game page: one person per tab, that person's skills as short silent clips ----------
  // <div class="moves" data-src="data.json" data-clips="folder/" data-faces="sheet.png">: nothing is fetched until it comes near the screen,
  // and then only the clip that is shown. data: [{ id, name, job, moves: [[file, name, what it does, the custom], ...] }]
  function setUpMoves() {
    document.querySelectorAll('.md-content .moves[data-src]').forEach(function (box) {
      if (box.dataset.ready) return;
      box.dataset.ready = '1';
      var clips = box.dataset.clips, near = false, wanted = '', people = [], who = 0, kept = [];
      var tabs = document.createElement('div'), pane = document.createElement('div');
      tabs.className = 'moves__who'; tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'People');
      pane.className = 'moves__pane'; pane.id = 'moves-pane'; pane.setAttribute('role', 'tabpanel');
      pane.innerHTML = '<div class="moves__stage"></div><div class="moves__side"><p class="moves__job"></p><div class="moves__list"></div><div class="moves__say" aria-live="polite"></div></div>';
      var stage = pane.querySelector('.moves__stage'), job = pane.querySelector('.moves__job'), list = pane.querySelector('.moves__list'), say = pane.querySelector('.moves__say');

      // the new clip lies over the old one until it can be shown, so the picture never goes black in between
      function show(file, label) {
        if (!near || (wanted === file && stage.children.length)) return;                 // the same button twice: the clip is there or on its way
        wanted = file;
        var v = document.createElement('video');
        v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.controls = reduce.matches;
        v.setAttribute('aria-label', label); v.width = 640; v.height = 360;
        v.addEventListener('loadeddata', function () {
          if (wanted !== file || !v.isConnected) { v.remove(); return; }
          [].slice.call(stage.children).forEach(function (o) { if (o !== v) o.remove(); });
          v.classList.add('is-on');
          if (!reduce.matches) { var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); }
        });
        v.src = clips + file + '.mp4';
        stage.appendChild(v);
      }
      function pick(m) {
        var one = people[who], mv = one.moves[m];
        kept[who] = m;
        [].forEach.call(list.children, function (b, i) { b.setAttribute('aria-pressed', i === m ? 'true' : 'false'); });
        say.innerHTML = '<p></p><p class="moves__tale"></p>';
        say.children[0].textContent = mv[2]; say.children[1].textContent = mv[3] || '';
        show(mv[0], one.name + ': ' + mv[1]);
      }
      function open(n, focus) {
        who = n;
        [].forEach.call(tabs.children, function (b, i) { b.setAttribute('aria-selected', i === n ? 'true' : 'false'); b.tabIndex = i === n ? 0 : -1; });
        if (focus) tabs.children[n].focus();
        pane.setAttribute('aria-labelledby', 'moves-' + people[n].id);
        job.innerHTML = '<b></b> <span></span>'; job.children[0].textContent = people[n].name; job.children[1].textContent = people[n].job;
        list.textContent = '';
        people[n].moves.forEach(function (mv, i) {
          var b = document.createElement('button');
          b.type = 'button'; b.textContent = mv[1];
          b.addEventListener('click', function () { pick(i); });
          list.appendChild(b);
        });
        pick(kept[n] || 0);
      }
      tabs.addEventListener('keydown', function (e) {
        var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], n = people.length;
        if (e.key === 'Home') open(0, true); else if (e.key === 'End') open(n - 1, true); else if (k) open((who + k + n) % n, true); else return;
        e.preventDefault();
      });

      function begin() {
        fetch(box.dataset.src).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (data) {
          people = data;
          people.forEach(function (p, i) {
            var b = document.createElement('button'), f = document.createElement('i');
            b.type = 'button'; b.id = 'moves-' + p.id; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'moves-pane');
            f.style.backgroundImage = 'url("' + box.dataset.faces + '")'; f.style.backgroundPosition = (100 * i / (people.length - 1)) + '% 0'; f.style.backgroundSize = (100 * people.length) + '% 100%';
            b.appendChild(f); b.appendChild(document.createTextNode(p.name));
            b.addEventListener('click', function () { open(i); });
            tabs.appendChild(b);
          });
          box.textContent = ''; box.classList.add('is-open'); box.appendChild(tabs); box.appendChild(pane);
          open(0);
        }).catch(function () { box.textContent = 'The clips could not be loaded.'; });
      }
      if (!window.IntersectionObserver) { near = true; begin(); return; }
      new IntersectionObserver(function (seen, me) { if (seen.some(function (s) { return s.isIntersecting; })) { me.disconnect(); near = true; begin(); } }, { rootMargin: '400px 0px' }).observe(box);
      // out of sight it rests
      new IntersectionObserver(function (seen) {
        var on = seen[seen.length - 1].isIntersecting, v = stage.querySelector('video.is-on');
        if (v && !reduce.matches) { if (on) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
      }).observe(stage);
    });
  }

  // A table with filter buttons above it: <div class="tfilter" data-cols="Area,Priority"> before a table.
  // One row of buttons per named column; a row shows when it matches every pick.
  function setUpTableFilters() {
    document.querySelectorAll('.md-content .tfilter[data-cols]').forEach(function (box) {
      if (box.dataset.ready) return;
      var next = box.nextElementSibling, table = next && (next.matches('table') ? next : next.querySelector('table'));
      if (!table) return;
      box.dataset.ready = '1';
      var heads = [].map.call(table.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); });
      var rows = [].slice.call(table.querySelectorAll('tbody tr'));
      var picks = {}, count = document.createElement('span');
      count.className = 'tfilter__n';
      function apply() {
        var shown = 0;
        rows.forEach(function (r) {
          var ok = Object.keys(picks).every(function (c) { return picks[c] === null || r.children[c].textContent.trim() === picks[c]; });
          r.hidden = !ok; if (ok) shown++;
        });
        count.textContent = shown === rows.length ? 'All ' + rows.length + ' shown' : shown + ' of ' + rows.length + ' shown';
      }
      box.dataset.cols.split(',').forEach(function (name) {
        var c = heads.indexOf(name.trim()); if (c < 0) return;
        picks[c] = null;
        var seen = [];
        rows.forEach(function (r) { var v = r.children[c].textContent.trim(); if (seen.indexOf(v) < 0) seen.push(v); });
        var group = document.createElement('div');
        group.className = 'tfilter__group';
        group.setAttribute('role', 'group'); group.setAttribute('aria-label', name.trim());
        var label = document.createElement('span'); label.className = 'tfilter__label'; label.textContent = name.trim();
        group.appendChild(label);
        [null].concat(seen).forEach(function (v) {
          var b = document.createElement('button');
          b.type = 'button'; b.textContent = v === null ? 'All' : v;
          b.setAttribute('aria-pressed', String(v === null));
          b.addEventListener('click', function () {
            picks[c] = v;
            group.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
            apply();
          });
          group.appendChild(b);
        });
        box.appendChild(group);
      });
      box.appendChild(count);
      apply();
    });
  }

  /* Buttons to pages this reader has opened before are shown darker. The list of opened pages stays in this browser. */
  function seenPages() {
    var clean = function (path) { return path.replace(/index\.html$/, ''); };
    var seen = [];
    try { seen = JSON.parse(localStorage.getItem('seenPages')) || []; } catch (e) {}
    if (!Array.isArray(seen)) seen = [];
    var here = clean(location.pathname);
    if (seen.indexOf(here) < 0) {
      seen.push(here);
      try { localStorage.setItem('seenPages', JSON.stringify(seen)); } catch (e) {}
    }
    document.querySelectorAll('.others a, .links-row .btn:not(.btn--solid):not([download])').forEach(function (a) {
      if (clean(a.pathname) === here && a.hash) return;            // a jump inside this page
      a.classList.toggle('is-seen', a.origin === location.origin && seen.indexOf(clean(a.pathname)) >= 0);
    });
  }

  // A project hangs as a scroll in front of its place on the river. The picture of the place lives on the body, so it
  // stays while the tabs change; the scroll drops only when the project is opened, not from tab to tab or on Back.
  var place = null, self = (document.currentScript || {}).src || '';
  // the picture gives way to the living river, once the page itself is ready and the browser can draw it
  function liveRiver() {
    if (window.__river || root.dataset.river || !self || reduce.matches || (navigator.connection && navigator.connection.saveData)) return;
    if (!window.WebGL2RenderingContext) return;
    root.dataset.river = 'behind';
    setTimeout(function () { var s = document.createElement('script'); s.src = self.replace(/portfolio\.js/, 'river3d.js'); document.head.appendChild(s); }, 1600);
  }
  // from the river the place is put up while the page is still on its way, so no empty paper shows in between
  function showPlace(a) {
    var name = a.pathname.split('/').filter(Boolean).pop();
    var pic = document.createElement('picture'), wide = document.createElement('source'), img = new Image();
    var src = new URL('images/river/places/' + name, location.origin + location.pathname).href;
    pic.className = 'place is-new';
    wide.media = '(min-width: 60em)';
    wide.srcset = src + '-wide.webp';
    img.alt = '';
    img.onerror = function () { pic.remove(); if (place && place.el === pic) place = null; };
    img.src = src + '.webp';
    pic.append(wide, img);
    if (place) place.el.remove();
    document.body.appendChild(pic);
    place = { key: img.src, el: pic };
  }
  // the cross: the scroll rolls up into its upper rod first, then the page changes and the river draws back to show all the projects of the group
  var rolled = false;
  window.addEventListener('click', function (e) {
    var x = e.target.closest && e.target.closest('.scroll__x'), p = paper();
    if (!x || !p || rolled || reduce.matches || !p.animate || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (x.dataset.shut) return; x.dataset.shut = '1'; x.style.visibility = 'hidden';
    if (window.fetch) fetch(x.href).catch(function () {});               // the first page is on its way meanwhile
    // the paper is only covered from below while the lower rod runs up, so nothing in it is laid out again. Both are set by the same hand: as 2 animations they drift apart
    var box = p.parentNode, foot = p.nextElementSibling, tall = p.offsetHeight, t0 = performance.now();
    (function roll(now) {
      var u = Math.min(1, Math.max(0, (now - t0) / 460)), y = Math.round(tall * u * u * (3 - 2 * u));
      p.style.clipPath = 'inset(0 -2rem ' + y + 'px -2rem)';
      if (foot && foot.classList.contains('scroll__rod')) foot.style.transform = 'translateY(-' + y + 'px)';
      if (u < 1) requestAnimationFrame(roll);
    })(t0);
    setTimeout(function () { box.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-4.5rem)', opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' }); }, 480);
    setTimeout(function () { if (!x.isConnected) return; rolled = true; x.click(); rolled = false; }, 690);
  }, true);
  function hangScroll() {
    var next = document.querySelector('.file > .place');
    var key = next && next.querySelector('img').src;
    root.classList.toggle('is-still', popped || root.classList.contains('is-flipping') || aimed.length > 1 || (firstArrival && location.hash.length > 1));
    var p = paper();
    var back = p && p.querySelector('.file__river');
    if (back) {
      var x = document.createElement('a');
      x.className = 'scroll__x';
      x.href = back.href;
      x.textContent = '\u00d7';
      x.setAttribute('aria-label', 'Close and go back to the river');
      p.parentNode.appendChild(x);
    }
    if (p) {                                                       // the keys that scroll work at once
      var name = p.querySelector('.file__name, h1');
      p.tabIndex = 0;
      p.setAttribute('role', 'region');
      p.setAttribute('aria-label', name ? name.textContent.trim() : 'Project');
      if (!location.hash) {
        p.classList.add('is-quiet');                               // no ring until the reader comes back to it by keyboard
        p.focus({ preventScroll: true });
        p.addEventListener('blur', function () { p.classList.remove('is-quiet'); }, { once: true });
      }
    }
    if (next) liveRiver();
    if (place && place.key === key) { next.remove(); return; }
    var old = place;
    place = null;
    if (next) {
      next.classList.add('is-new');
      document.body.appendChild(next);
      place = { key: key, el: next };
    }
    if (old) setTimeout(function () { old.el.remove(); }, next ? 500 : 0);
  }

  function arrive() {
    hangScroll();
    seenPages();
    settle();
    linkName();
    orderToc();
    labelTables();
    closeZoom();
    wrapFolds();
    setUpSections();
    setUpFileRow();
    setUpTableFilters();
    setUpMoves();
    openFoldForHash();
    // The theme can carry the section of the page just left (#projects) over to the address of the new one.
    setTimeout(function () {
      if (location.hash.length > 1 && !document.getElementById(decodeURIComponent(location.hash.slice(1)))) history.replaceState(history.state, '', location.pathname + location.search);
    }, 700);
    var here = cleanUrl(location.href), came = prevUrl;
    prevUrl = here;
    if (firstArrival) { firstArrival = false; return; }
    if (came !== here) landRight(here);
    if (reduce.matches) { dropMorph(); return; }

    if (morph) {                              // arrived through a card: let the page show through
      var m = morph; morph = null;
      var out = m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, delay: 60, easing: 'ease-out', fill: 'forwards' });
      out.onfinish = function () { m.remove(); };
      return;
    }
    if (came === here) return;
    // came back to a page that holds the card of the page just left: fold it back in
    requestAnimationFrame(function () {
      var cards = document.querySelectorAll('.md-content a.card[href]');
      for (var i = 0; i < cards.length; i++) {
        if (cleanUrl(cards[i].href) !== came) continue;
        var to = cards[i].getBoundingClientRect();
        if (to.bottom < 0 || to.top > window.innerHeight) return;
        var back = document.createElement('div');
        back.className = 'morph';
        document.body.appendChild(back);
        var f = box(contentRect()), t = box(to);
        f.opacity = 0.85; t.opacity = 0;
        var anim = back.animate([f, t], { duration: 460, easing: EASE, fill: 'forwards' });
        anim.onfinish = function () { back.remove(); };
        return;
      }
    });
  }

  /* ------------------------------------------------------------------
     2. Sheets: a card with more to say opens from where it sits and
        goes back there when closed.
     ------------------------------------------------------------------ */
  var sheet = null, veil = null, opener = null, sheetId = 0;

  function sheetFrames(card) {
    var c = card.getBoundingClientRect(), s = sheet.getBoundingClientRect();
    var dx = (c.left + c.width / 2) - (s.left + s.width / 2);
    var dy = (c.top + c.height / 2) - (s.top + s.height / 2);
    var ix = Math.max(0, (s.width - c.width) / 2), iy = Math.max(0, (s.height - c.height) / 2);
    return [
      { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))', clipPath: 'inset(' + iy + 'px ' + ix + 'px round 6px)', opacity: 0.6 },
      { transform: 'translate(-50%, -50%)', clipPath: 'inset(0px 0px round 8px)', opacity: 1 }
    ];
  }

  function openSheet(card) {
    var detail = card.querySelector('.card__detail');
    if (!detail) return;
    closeSheet(true);
    opener = card;
    var title = card.querySelector('.card__title');
    var text = card.querySelector('.card__text');
    var id = 'sheet-title-' + (++sheetId);

    veil = document.createElement('div');
    veil.className = 'sheet-veil';
    sheet = document.createElement('div');
    sheet.className = 'sheet md-typeset';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', id);
    sheet.innerHTML =
      '<div class="sheet__head"><div><div class="sheet__title" id="' + id + '"></div><div class="sheet__sub"></div></div>' +
      '<button class="sheet__close" type="button">Close</button></div><div class="sheet__body"></div>';
    sheet.querySelector('.sheet__title').textContent = title ? title.textContent : '';
    sheet.querySelector('.sheet__sub').textContent = text ? text.textContent : '';
    sheet.querySelector('.sheet__body').innerHTML = detail.innerHTML;
    document.body.appendChild(veil);
    document.body.appendChild(sheet);

    veil.addEventListener('click', function () { closeSheet(false); });
    sheet.querySelector('.sheet__close').addEventListener('click', function () { closeSheet(false); });
    card.setAttribute('aria-expanded', 'true');

    if (!reduce.matches) {
      sheet.animate(sheetFrames(card), { duration: 440, easing: EASE });
      card.style.opacity = '0';
    }
    requestAnimationFrame(function () { if (veil) veil.classList.add('is-open'); });
    sheet.querySelector('.sheet__close').focus({ preventScroll: true });
  }

  function closeSheet(now) {
    if (!sheet) return;
    var s = sheet, v = veil, card = opener;
    sheet = null; veil = null; opener = null;
    function done() {
      s.remove(); v.remove();
      if (card) { card.style.opacity = ''; card.setAttribute('aria-expanded', 'false'); }
    }
    v.classList.remove('is-open');
    if (now || reduce.matches || !card || !document.body.contains(card)) { done(); return; }
    sheet = s;                                   // measure against the live sheet
    var frames = sheetFrames(card).reverse();
    sheet = null;
    frames[1].opacity = 0.2;
    var anim = s.animate(frames, { duration: 340, easing: EASE, fill: 'forwards' });
    anim.onfinish = function () { done(); card.focus({ preventScroll: true }); };
  }

  document.addEventListener('click', function (e) {
    var card = e.target.closest ? e.target.closest('.card--open') : null;
    if (card && !e.target.closest('a[href]')) openSheet(card);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheet) { closeSheet(false); return; }
    if (sheet && e.key === 'Tab') {              // keep focus inside the open sheet
      var items = sheet.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])');
      if (!items.length) return;
      var first = items[0], lastItem = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastItem.focus(); }
      else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); first.focus(); }
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('card--open')) {
      e.preventDefault();
      openSheet(e.target);
    }
  });

  /* ------------------------------------------------------------------
     3. Folds: <details class="fold"> opens and closes with its height.
     ------------------------------------------------------------------ */
  function wrapFolds() {
    var folds = document.querySelectorAll('details.fold');
    for (var i = 0; i < folds.length; i++) {
      var d = folds[i];
      if (d.querySelector(':scope > .fold__body')) continue;
      var body = document.createElement('div');
      body.className = 'fold__body';
      var kids = Array.prototype.slice.call(d.childNodes);
      for (var k = 0; k < kids.length; k++) {
        if (kids[k].nodeType === 1 && kids[k].tagName === 'SUMMARY') continue;
        body.appendChild(kids[k]);
      }
      d.appendChild(body);
    }
    var cards = document.querySelectorAll('.card--open');
    for (var c = 0; c < cards.length; c++) {
      cards[c].setAttribute('tabindex', '0');
      cards[c].setAttribute('role', 'button');
      cards[c].setAttribute('aria-expanded', 'false');
    }
  }
  function openFoldForHash() {
    if (!location.hash || location.hash.length < 2) return;
    var target;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (err) { return; }
    var d = target && target.closest ? target.closest('details.fold') : null;
    if (d && !d.open) { d.open = true; target.scrollIntoView(); }
  }
  window.addEventListener('hashchange', openFoldForHash);

  // A link to a place on the same page scrolls there, so the reader sees where it went.
  // The target is measured on every frame: a fold that opens or a picture that loads on the way moves it.
  var glide = 0;
  function stopGlide() { if (glide) { cancelAnimationFrame(glide); glide = 0; } }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (t) {
    window.addEventListener(t, stopGlide, { passive: true });      // the reader takes over
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('.md-content a[href*="#"], .md-tabs a, .md-nav--primary a, .md-header__home') : null;
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || reduce.matches) return;
    if (cleanUrl(a.href) !== cleanUrl(location.href)) return;
    var top = a.hash.length < 2 && !!document.getElementById('about');   // About me and the name: the top of the long page
    if (a.hash.length < 2 && !top) return;
    var target;
    try { target = document.getElementById(top ? 'about' : decodeURIComponent(a.hash.slice(1))); } catch (err) { return; }
    if (!target || target.matches('input')) return;                // tab labels keep their own behaviour
    e.preventDefault();
    e.stopPropagation();
    stopGlide();
    var drawer = document.getElementById('__drawer');
    if (drawer) drawer.checked = false;                            // phone: the menu closes, so the page shows
    var fold = target.closest('details.fold');
    if (fold) fold.open = true;
    var from = readAt(), start = 0, box = paper();
    function goal() {
      if (top) return 0;
      var place = window.__placeTop ? window.__placeTop(target) : null; if (place !== null) return place;      // on the river: the middle of its place
      var margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      var max = box ? box.scrollHeight - box.clientHeight : root.scrollHeight - window.innerHeight;
      var top0 = box ? box.getBoundingClientRect().top + box.clientTop : 0;
      return Math.max(0, Math.min(max, target.getBoundingClientRect().top - top0 + readAt() - margin));
    }
    var time = Math.min(1400, 600 + Math.abs(goal() - from) * 0.25);
    function step(now) {
      if (!start) start = now;
      var p = Math.min(1, (now - start) / time);
      var eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      moveTo(from + (goal() - from) * eased);
      if (p < 1) { glide = requestAnimationFrame(step); return; }
      glide = 0;
      // The address follows without a hashchange: Material answers that by loading the page again, which shuts open folds.
      if (location.hash !== a.hash) history.replaceState(history.state, '', a.hash || location.pathname);
      if (top || target.classList.contains('part') || target.matches('[data-at]')) return;        // a whole section needs no mark
      var mark = fold === target ? target.querySelector('summary') : target;
      mark.animate([{ backgroundColor: 'rgba(171, 50, 29, 0.28)' }, { backgroundColor: 'rgba(171, 50, 29, 0)' }], { duration: 1400, easing: 'ease-out' });
    }
    glide = requestAnimationFrame(step);
  }, true);

  // The first page holds About me, Skills and Projects one under the other: the tab of the section being read is lit.
  var tabs = null;
  function setUpSections() {
    tabs = null;
    var one = !!document.getElementById('about') && !!document.getElementById('projects');
    root.classList.toggle('one-page', one);
    if (!one) return;
    tabs = [];
    document.querySelectorAll('.md-tabs__link').forEach(function (a) {
      var section = document.getElementById(a.hash.slice(1) || 'about');
      var menu = [].filter.call(document.querySelectorAll('.md-nav--primary a.md-nav__link'), function (m) {
        return m.href === a.href && !m.closest('.md-nav--secondary');
      });
      if (section) tabs.push({ item: a.parentElement, link: a, section: section, menu: menu });
    });
    lightTab();
  }
  function lightTab() {
    if (!tabs || !tabs.length) return;
    var line = window.innerHeight * 0.4, at = 0;                   // a section counts once its top passes this line
    for (var i = 1; i < tabs.length; i++) if (tabs[i].section.getBoundingClientRect().top <= line) at = i;
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2) at = tabs.length - 1;
    if (tabs.at === at) return; tabs.at = at;                      // nothing to change on most steps of a scroll
    tabs.forEach(function (t, i) {
      t.item.classList.toggle('md-tabs__item--active', i === at);
      if (i === at) t.link.setAttribute('aria-current', 'true'); else t.link.removeAttribute('aria-current');
      t.menu.forEach(function (m) { m.classList.toggle('md-nav__link--active', i === at); });
    });
  }
  window.addEventListener('scroll', lightTab, { passive: true });
  window.addEventListener('resize', lightTab);

  document.addEventListener('click', function (e) {
    var summary = e.target.closest ? e.target.closest('details.fold > summary') : null;
    if (!summary) return;
    var d = summary.parentElement, body = d.querySelector(':scope > .fold__body');
    if (!body || reduce.matches) return;        // the browser's own toggle
    e.preventDefault();
    if (d._anim) d._anim.cancel();
    var h;
    body.style.overflow = 'hidden';
    if (!d.open) {
      d.open = true;
      h = body.offsetHeight;
      d._anim = body.animate(
        [{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }],
        { duration: Math.min(560, 240 + h * 0.3), easing: EASE });
      d._anim.onfinish = function () { body.style.overflow = ''; d._anim = null; };
    } else {
      h = body.offsetHeight;
      d._anim = body.animate(
        [{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
        { duration: Math.min(420, 200 + h * 0.2), easing: EASE });
      d._anim.onfinish = function () { d.open = false; body.style.overflow = ''; d._anim = null; };
    }
  });

  /* ------------------------------------------------------------------
     4. Diagrams open in place. A link that wraps a picture of a diagram
        (href to .svg / .png / .jpg) opens it over the page instead of
        leaving it: zoom with the buttons, the wheel, a pinch or a double
        tap; drag to look around; Esc, Close or a click on the dark
        background closes it. Without JavaScript the link still opens
        the picture on its own.
     ------------------------------------------------------------------ */
  var IMAGE_LINK = /\.(svg|png|jpe?g|webp|gif)$/i;
  var zoom = null;

  function zoomLink(target) {
    var a = target.closest ? target.closest('.md-typeset a[href]') : null;
    if (!a || a.hasAttribute('download') || !IMAGE_LINK.test(a.pathname)) return null;
    return a.querySelector('img') ? a : null;
  }

  function openZoom(a) {
    closeZoom();
    closeSheet(true);
    var thumb = a.querySelector('img');
    var z = zoom = {
      link: a, scale: 1, fit: 1, x: 0, y: 0, w: 0, h: 0,
      pointers: {}, moved: false, pinch: null, lastTap: 0
    };
    z.el = document.createElement('div');
    z.el.className = 'zoom';
    z.el.setAttribute('role', 'dialog');
    z.el.setAttribute('aria-modal', 'true');
    z.el.setAttribute('aria-label', thumb.alt || 'Diagram');
    z.el.innerHTML =
      '<div class="zoom__bar"><span class="zoom__title"></span>' +
      '<span class="zoom__tools"><button type="button" data-z="out" aria-label="Zoom out">&minus;</button>' +
      '<span class="zoom__pct" aria-live="polite"></span>' +
      '<button type="button" data-z="in" aria-label="Zoom in">+</button>' +
      '<button type="button" data-z="fit">Fit</button>' +
      '<button type="button" data-z="close" class="zoom__close">Close</button></span></div>' +
      '<div class="zoom__stage"><img alt="" draggable="false"></div>' +
      '<p class="zoom__hint">Drag to move. Pinch, scroll or double-tap to zoom.</p>';
    z.el.querySelector('.zoom__title').textContent = thumb.alt || '';
    z.stage = z.el.querySelector('.zoom__stage');
    z.img = z.el.querySelector('.zoom__stage img');
    z.pct = z.el.querySelector('.zoom__pct');
    z.img.alt = thumb.alt || '';
    root.classList.add('zoom-open');
    document.body.appendChild(z.el);

    function ready() {
      if (zoom !== z) return;
      // an SVG without a drawn size reports 0: fall back to its box on the page
      z.w = z.img.naturalWidth || thumb.naturalWidth || thumb.getBoundingClientRect().width || 1000;
      z.h = z.img.naturalHeight || thumb.naturalHeight || thumb.getBoundingClientRect().height || 700;
      fitZoom();
      z.el.classList.add('is-ready');
    }
    z.img.addEventListener('load', ready);
    z.img.addEventListener('error', function () { if (zoom === z) { closeZoom(); location.href = a.href; } });
    z.img.src = a.href;
    if (z.img.complete && z.img.naturalWidth) ready();

    z.stage.addEventListener('pointerdown', zoomDown);
    z.stage.addEventListener('pointermove', zoomMove);
    z.stage.addEventListener('pointerup', zoomUp);
    z.stage.addEventListener('pointercancel', zoomUp);
    z.stage.addEventListener('wheel', zoomWheel, { passive: false });
    z.stage.addEventListener('dblclick', function (e) { zoomToggle(e.clientX, e.clientY); });
    z.el.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-z]');
      if (b) {
        var r = z.stage.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var k = b.getAttribute('data-z');
        if (k === 'in') zoomBy(1.4, cx, cy);
        else if (k === 'out') zoomBy(1 / 1.4, cx, cy);
        else if (k === 'fit') fitZoom();
        else closeZoom();
        return;
      }
      // a click on the dark background, not on the picture and not the end of a drag, closes it
      if ((e.target === z.stage || e.target === z.el) && !z.moved) closeZoom();
    });
    if (!reduce.matches) z.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
    z.el.querySelector('.zoom__close').focus({ preventScroll: true });
  }

  function closeZoom() {
    if (!zoom) return;
    var z = zoom;
    zoom = null;
    root.classList.remove('zoom-open');
    z.el.remove();
    if (document.body.contains(z.link)) z.link.focus({ preventScroll: true });
  }

  function zoomLimits() {
    var z = zoom;
    return { min: Math.min(z.fit, 1) * 0.5, max: Math.max(4, z.fit * 4) };
  }

  function placeZoom() {
    var z = zoom;
    var r = z.stage.getBoundingClientRect(), w = z.w * z.scale, h = z.h * z.scale;
    // keep part of the picture on screen; centre it on an axis where it fits
    if (w <= r.width) z.x = (r.width - w) / 2;
    else z.x = Math.min(0, Math.max(r.width - w, z.x));
    if (h <= r.height) z.y = (r.height - h) / 2;
    else z.y = Math.min(0, Math.max(r.height - h, z.y));
    // size, not a scale transform, so an SVG redraws sharp at every zoom
    z.img.style.width = w + 'px';
    z.img.style.height = h + 'px';
    z.img.style.transform = 'translate(' + z.x + 'px,' + z.y + 'px)';
    z.pct.textContent = Math.round(z.scale * 100) + '%';
  }

  function fitZoom() {
    var z = zoom;
    if (!z || !z.w) return;
    var r = z.stage.getBoundingClientRect();
    z.fit = Math.min(r.width / z.w, r.height / z.h, 2);
    z.scale = z.fit;
    placeZoom();
  }

  // zoom about a point on the screen, so what is under the finger stays under it
  function zoomBy(f, cx, cy) {
    var z = zoom;
    if (!z || !z.w) return;
    var lim = zoomLimits(), next = Math.min(lim.max, Math.max(lim.min, z.scale * f));
    var r = z.stage.getBoundingClientRect(), px = cx - r.left, py = cy - r.top;
    z.x = px - (px - z.x) * next / z.scale;
    z.y = py - (py - z.y) * next / z.scale;
    z.scale = next;
    placeZoom();
  }

  function zoomToggle(cx, cy) {
    var z = zoom;
    if (!z) return;
    if (z.scale > z.fit * 1.2) fitZoom();
    else zoomBy(Math.max(2, 1 / z.fit) * z.fit / z.scale, cx, cy);
  }

  function zoomWheel(e) {
    e.preventDefault();
    zoomBy(Math.pow(1.0018, -e.deltaY * (e.deltaMode === 1 ? 16 : 1)), e.clientX, e.clientY);
  }

  function pinchInfo(z) {
    var ids = Object.keys(z.pointers);
    if (ids.length < 2) return null;
    var a = z.pointers[ids[0]], b = z.pointers[ids[1]];
    return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }

  function zoomDown(e) {
    var z = zoom;
    if (!z || (e.pointerType === 'mouse' && e.button !== 0)) return;
    try { z.stage.setPointerCapture(e.pointerId); } catch (err) { /* a pointer the browser no longer tracks */ }
    z.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    z.moved = false;
    z.start = { x: e.clientX, y: e.clientY };
    z.pinch = pinchInfo(z);
    if (e.pointerType !== 'mouse' && !z.pinch) {     // a double tap zooms, like a double click
      var now = Date.now();
      if (now - z.lastTap < 300) { zoomToggle(e.clientX, e.clientY); z.lastTap = 0; z.moved = true; }
      else z.lastTap = now;
    }
    z.stage.classList.add('is-dragging');
  }

  function zoomMove(e) {
    var z = zoom;
    if (!z || !z.pointers[e.pointerId]) return;
    var p = z.pointers[e.pointerId], dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (Math.abs(e.clientX - z.start.x) + Math.abs(e.clientY - z.start.y) > 6) z.moved = true;
    var now = pinchInfo(z);
    if (now && z.pinch) {
      z.x += now.x - z.pinch.x; z.y += now.y - z.pinch.y;
      zoomBy(now.d / z.pinch.d, now.x, now.y);
      z.pinch = now;
      return;
    }
    z.x += dx; z.y += dy;
    placeZoom();
  }

  function zoomUp(e) {
    var z = zoom;
    if (!z) return;
    delete z.pointers[e.pointerId];
    z.pinch = pinchInfo(z);
    if (!Object.keys(z.pointers).length) z.stage.classList.remove('is-dragging');
  }

  // runs before Material's instant navigation and the page-change animation
  window.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = zoomLink(e.target);
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    openZoom(a);
  }, true);

  document.addEventListener('keydown', function (e) {
    if (!zoom) {
      var x = e.key === 'Escape' && !e.defaultPrevented && document.querySelector('.scroll__x');
      var busy = document.querySelector('#__search:checked, #__drawer:checked') || /^(INPUT|TEXTAREA|VIDEO)$/.test(document.activeElement.tagName);
      if (x && !busy) x.click();
      return;
    }
    var r = zoom.stage.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeZoom(); }
    else if (e.key === '+' || e.key === '=') zoomBy(1.4, cx, cy);
    else if (e.key === '-' || e.key === '_') zoomBy(1 / 1.4, cx, cy);
    else if (e.key === '0') fitZoom();
    else if (/^Arrow/.test(e.key)) {
      e.preventDefault();
      zoom.x += e.key === 'ArrowLeft' ? 80 : e.key === 'ArrowRight' ? -80 : 0;
      zoom.y += e.key === 'ArrowUp' ? 80 : e.key === 'ArrowDown' ? -80 : 0;
      placeZoom();
    } else if (e.key === 'Tab') {                // keep focus on the buttons while it is open
      var items = zoom.el.querySelectorAll('button');
      var first = items[0], lastItem = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastItem.focus(); }
      else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); first.focus(); }
      else if (!zoom.el.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
  }, true);

  window.addEventListener('resize', function () { if (zoom) fitZoom(); });
  window.addEventListener('popstate', closeZoom);

  /* ------------------------------------------------------------------ */
  if (window.document$ && typeof window.document$.subscribe === 'function') {
    window.document$.subscribe(arrive);
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', arrive);
  } else {
    arrive();
  }
})();
