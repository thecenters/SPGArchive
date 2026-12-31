/* AGENTS: hand-made, do not remove. Every saved page loads this file.
   It swaps the archive notices for one old-style notice strip, marks links that lead nowhere,
   and tells the desktop (index.html) which page is open. */
(function () {
  var alone = window.parent === window, inDesktop = false;
  var DEAD = /^#(broken|external|download)-/;
  var ICON = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13"><path fill="#fff" stroke="#555" d="M1.5.5h6l3 3v9h-9z"/><path fill="none" stroke="#555" d="M7.5.5v3h3"/><path stroke="#c00000" stroke-width="2" d="M5 6l6 6M11 6l-6 6"/></svg>');

  /* Search engines should list the home page and the wiki, not the saved pages */
  if (location.href.indexOf((document.currentScript && document.currentScript.src || "?").replace(/archive-page\.js.*$/, "") + "wiki/") && document.head) {
    var robots = document.createElement("meta"); robots.name = "robots"; robots.content = "noindex";
    document.head.appendChild(robots);
  }

  function each(rest) { return 'a[href^="#broken-"]' + rest + ',a[href^="#external-"]' + rest + ',a[href^="#download-"]' + rest; }
  var PIC = ":has(img,object,embed)", TEXT = ":not(:empty):not(:has(img,object,embed,table,div))";
  var style = document.createElement("style");
  style.setAttribute("data-spg", "");
  style.appendChild(document.createTextNode(
    ":where(html){color-scheme:only light}" + /* old pages expect light buttons and boxes */
    "#spg-archive-notice,#timemachine_notice{display:none!important}" +
    each("") + ',area[href^="#broken-"],area[href^="#external-"],area[href^="#download-"]{cursor:help!important}' +
    each("") + "{text-decoration:line-through!important}" +
    each(TEXT) + "{color:#555!important;background:#ece9d8 url(\"" + ICON + "\") 3px 50% no-repeat!important;border:1px solid #5f8fdc!important;border-radius:3px!important;padding:0 5px 0 19px!important;-webkit-box-decoration-break:clone;box-decoration-break:clone;text-shadow:none!important}" +
    each(TEXT + " *") + "{color:inherit!important;background:none!important}" +
    each(TEXT + ":hover") + "{background-color:#ffffe1!important;border-color:#0a3fb0!important}" +
    each(TEXT + "[data-spg-quiet]") + "{color:inherit!important;background:url(\"" + ICON + "\") 2px 50%/10px 10px no-repeat!important;border:1px solid #5f8fdc!important;border-radius:2px!important;padding:0 3px 0 14px!important;text-decoration:none!important}" + /* boards where nearly every link is dead: the small icon and outline, no grey */
    each("[data-spg-mix]") + "{background:url(\"" + ICON + "\") 2px 50%/10px 10px no-repeat!important;border:1px solid #5f8fdc!important;border-radius:2px!important;padding:0 3px 0 14px!important}" + /* a picture and words in one link */
    each(TEXT + "[data-spg-blank]") + "{background:none!important;border:0!important;padding:0!important}" +
    each(PIC + ":not([data-spg-mix]) img") + "{outline:1px solid #5f8fdc!important;outline-offset:-1px}" +
    each(PIC + " img:not([data-spg-banner])") + "{filter:grayscale(1);opacity:.55}" + /* no cross here: it made good pictures look broken */
    'img[src$="missing-image.gif"]{object-fit:none!important;object-position:-9999px 0!important}img[data-spg-gone]{outline:1px dashed #8888;outline-offset:-1px}'));
  (document.head || document.documentElement).appendChild(style);

  var FONT = "font:12px/1.4 Tahoma,Verdana,sans-serif;color:#000;text-align:left;";
  function box(css, html) {
    var host = document.createElement("div");
    host.style.cssText = "all:initial;display:block";
    host.attachShadow({ mode: "open" }).innerHTML = "<style>" + css + "</style>" + html;
    return host;
  }

  /* Tooltip for dead links */
  var tip = null, tipFor = null, here = "";
  function find(e) {
    var t = e.target;
    while (t && t.nodeType === 1) {
      if (/^(a|area)$/i.test(t.tagName)) return DEAD.test(t.getAttribute("href") || "") ? t : null;
      t = t.parentNode;
    }
    return null;
  }
  function words(a) {
    if (/^#download-/.test(a.getAttribute("href"))) return ["Not included online", "Game files and other downloads are not part of this website.", ""];
    var was = (a.getAttribute("data-original-href") || "").replace(/^https?:\/\/web\.archive\.org\/web\/\w+\//, "").replace(/^(https?:\/\/[^\/:]+):80(?=\/|$)/, "$1");
    if (/^(mailto|aim|irc|ymsgr|icq|msnim):/i.test(was) || /^#external-mailto/.test(a.getAttribute("href"))) return ["Contact link", "Old email and chat links are switched off here.", ""];
    var gone = /^#broken/.test(a.getAttribute("href")), out = was.match(/^#external-(.+)/);
    if (out) {
      was = "http://" + out[1];
      gone = here.indexOf(out[1].replace(/^www\./, "").split("/")[0]) >= 0;
    } else if (/^(#|javascript:)/i.test(was)) was = "";
    if (/^https?:\/\/timemachine\./.test(was)) { was = ""; gone = true; }
    return gone ? ["Missing page", "This page is missing from our archive.", was] : ["Outside link", "This went to another website that isn\u2019t part of our archive.", was];
  }
  function show(a, e) {
    if (tipFor === a || !document.body || /^frameset$/i.test(document.body.tagName)) return;
    if (!tip) {
      tip = box("#t{" + FONT + "position:fixed;z-index:2147483647;left:0;top:0;width:270px;max-width:calc(100vw - 8px);box-sizing:border-box;padding:8px 10px;background:#ffffe1;border:1px solid #000;border-radius:7px;box-shadow:3px 3px 6px #0006;pointer-events:none}" +
        "#h{display:flex;align-items:center;gap:6px;font-weight:bold}#m{padding:4px 0 0 19px;font-size:13px}" +
        "#w{margin:4px 0 0 19px;color:#555;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
        '<div id="t" role="tooltip"><div id="h"><img alt="" src="' + ICON + '"><span id="n"></span></div><div id="m"></div><div id="w"></div></div>');
      document.body.appendChild(tip);
    }
    tipFor = a;
    if (a.title) { a.setAttribute("data-title", a.title); a.removeAttribute("title"); }
    var q = function (id) { return tip.shadowRoot.getElementById(id); }, w = words(a), t = q("t");
    q("n").textContent = w[0];
    q("m").textContent = w[1];
    q("w").textContent = w[2];
    q("w").style.display = w[2] ? "" : "none";
    tip.style.display = "block";
    var r = a.getClientRects()[0], x = r && r.width && !/^area$/i.test(a.tagName) ? r.left : e.clientX || 0, top = r && r.width && !/^area$/i.test(a.tagName) ? r.top : e.clientY || 0;
    var y = r && r.width && !/^area$/i.test(a.tagName) ? r.bottom + 5 : top + 18, high = document.documentElement.clientHeight && window.innerHeight;
    if (y + t.offsetHeight > high) y = Math.max(2, top - t.offsetHeight - 5);
    t.style.left = Math.max(2, Math.min(x, window.innerWidth - t.offsetWidth - 20)) + "px";
    t.style.top = y + "px";
  }
  function hide() { if (tip) tip.style.display = "none"; tipFor = null; }
  document.addEventListener("mouseover", function (e) { var a = find(e); if (a) show(a, e); else hide(); }, true);
  document.addEventListener("focusin", function (e) { var a = find(e); if (a) show(a, e); }, true);
  document.addEventListener("mouseout", function (e) { if (!e.relatedTarget) hide(); }, true);
  window.addEventListener("scroll", hide, true);
  document.addEventListener("click", function (e) {
    var a = find(e);
    if (a) { e.preventDefault(); e.stopPropagation(); show(a, e); }
  }, true);

  /* Dead links must never open a window: not by middle-click, by an old pop-up script, or by a form */
  var SITE = (document.currentScript && document.currentScript.src || "").replace(/archive-page\.js.*$/, ""), mouse = {}, realOpen = window.open;
  /* Links with a picture and words get the icon too; links with nothing in them get none */
  function sort() {
    Array.prototype.forEach.call(document.querySelectorAll("a[href]"), function (a) {
      if (!DEAD.test(a.getAttribute("href"))) return;
      var says = /\S/.test(a.textContent), pic = a.querySelector("img,object,embed");
      /* A line break at either end of a link would leave an empty box on the other line */
      if (says && !pic) Array.prototype.forEach.call(a.querySelectorAll("br"), function (b) {
        var r = document.createRange(), t = document.createRange();
        r.selectNodeContents(a); r.setEndBefore(b); t.selectNodeContents(a); t.setStartAfter(b);
        if (!/\S/.test(r.toString())) a.parentNode.insertBefore(b, a);
        else if (!/\S/.test(t.toString())) a.parentNode.insertBefore(b, a.nextSibling);
      });
      /* A site's own banner is worth seeing in color, even when its link is dead. Small buttons turn grey. */
      Array.prototype.forEach.call(a.querySelectorAll("img"), function (i) {
        function wide() { if (i.offsetWidth >= 200) i.setAttribute("data-spg-banner", ""); }
        if (i.complete) wide(); else i.addEventListener("load", wide);
      });
      if (says && pic) a.setAttribute("data-spg-mix", ""); else if (!says && !pic) a.setAttribute("data-spg-blank", "");
    });
  }
  /* Forums: most of their links went to log-in and posting pages, so those get a small icon and a blue outline without the grey box */
  var BOARD = /^((nomad-south-park-games|south-park-x\/_Unrelated|smiley-town-arcade|wormmasters-chamber|spgamesx)\/forum|spgmb|spg-trading-market|beef-cake-forum|south-park-games-portal\/other-copies\/spgames\.southparkx\.net\/cgi-bin|spg-archives\/forum\/(ugmnetworks\.com|later-look-2006)|spg-archives(-tk)?\/(?!forum\/rebuilt-2006\/)(.*\/)?forums)\//;
  function forum() {
    if (!SITE || location.href.indexOf(SITE) !== 0 || !BOARD.test(location.href.slice(SITE.length))) return;
    Array.prototype.forEach.call(document.querySelectorAll("a[href]"), function (a) { if (DEAD.test(a.getAttribute("href"))) a.setAttribute("data-spg-quiet", ""); });
  }
  /* Both controls in the old network bar assigned top.location, even inside the desktop. */
  function networkMenu() {
    var menu = document.querySelector('select#sites[name="sites"]');
    if (!menu || !/top\.location/.test(menu.getAttribute("onchange") || "")) return;
    var go = menu.nextElementSibling;
    menu.removeAttribute("onchange");
    if (go && go.matches('input[type="button"][onclick*="top.location"]')) go.removeAttribute("onclick");
    else go = null;

    var date = location.pathname.match(/south-park-games\/(?:lists\/designs\/design-\d+_|lists\/all-versions\/)?(2008|2009|2010|2011)[\/-]/);
    /* Undated copies can be matched to the two wiki addresses in the archive. */
    var year = date ? date[1] : menu.querySelector('option[value*="wiki.south-park-games.com"]') ? "2008" : "2009";
    var games = "south-park-games/" + year + "/";
    var pages = {
      "south-park-games.com": games + "index.html",
      "spgmb.com": games + "forum/index.html",
      "spgtv.org": games + "spgtv.html",
      "spgarchive.com": "spg-archive-portal/2008/index.html",
      "timemachine.south-park-games.com": "",
      "wiki.south-park-games.com": "spg-wiki-old/2008/index__title-Main_Page.php.html",
      "spgwiki.com": "spg-wiki-old/2009/index.html"
    };
    Array.prototype.forEach.call(menu.options, function (option) {
      var host = option.value.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "").toLowerCase();
      var path = Object.prototype.hasOwnProperty.call(pages, host) && pages[host];
      option.setAttribute("data-original-href", option.value);
      option.value = path ? SITE + path : "";
      if (!path) {
        option.disabled = true;
        option.textContent = option.textContent.trim() + " (not saved)";
      } else if (host === "timemachine.south-park-games.com") option.textContent = "Browse by year";
      else if (host === "spgarchive.com") option.textContent = "SPG Archive";
    });
    function visit() {
      if (!menu.value) return;
      if (inDesktop) window.parent.postMessage({ spgNavigate: menu.value }, "*");
      else location.href = menu.value;
    }
    menu.addEventListener("change", visit);
    if (go) go.addEventListener("click", visit);
  }
  /* "Jump to" menus: data-spg-to on a choice holds the saved page it leads to */
  function jump(menu) { var o = menu && menu.options && menu.options[menu.selectedIndex], to = o && o.getAttribute("data-spg-to"); if (to) location.href = to; return !!to; }
  document.addEventListener("change", function (e) { if (/^select$/i.test(e.target.tagName) && jump(e.target)) e.stopPropagation(); }, true);
  function retire() {
    Array.prototype.forEach.call(document.querySelectorAll("a[href]:not([data-spg-live]),area[href]"), function (a) {
      var h = a.getAttribute("href").trim(), web = /^(https?:)?\/\//i.test(h) || /^www\./i.test(h) || /^(?!javascript:|file:|data:|blob:|about:)[a-z][a-z0-9+.-]*:/i.test(h);
      /* Some copies were saved with the address of a dead link emptied to "#" */
      if (h === "#" && !a.onclick && !a.id && !/\btop\b|^\W*$/i.test(a.textContent + (a.querySelector("img") ? "x" : "")) && (a.target || !a.className)) { a.setAttribute("href", "#broken-page"); return; }
      if (!web && !/^[\/\\]/.test(h) || /^(https?:)?\/\/([\w-]+\.)*archive\.org(\/|$)/i.test(h) || SITE && h.indexOf(SITE) === 0) return;
      if (!a.getAttribute("data-original-href")) a.setAttribute("data-original-href", h);
      a.setAttribute("href", web ? "#external-link" : "#broken-page");
    });
  }
  document.addEventListener("auxclick", function (e) {
    var a = e.button === 1 && find(e);
    if (a) { e.preventDefault(); e.stopPropagation(); show(a, e); }
  }, true);
  document.addEventListener("mousedown", function (e) { mouse = { clientX: e.clientX, clientY: e.clientY }; }, true);
  document.addEventListener("submit", function (e) {
    var to = (e.target.getAttribute("action") || "").trim(), menu = e.target.querySelector("option[data-spg-to]");
    if (menu && jump(menu.closest("select"))) { e.preventDefault(); e.stopPropagation(); return; }
    if (!DEAD.test(to) && !/^((https?:)?\/\/|\/|mailto:)/i.test(to)) return;
    e.preventDefault(); e.stopPropagation();
    say(to);
  }, true);
  function say(was) {
    var a = document.createElement("a");
    a.setAttribute("href", /^(https?:)?\/\//i.test(was) ? "#external-link" : "#broken-page");
    a.setAttribute("data-original-href", DEAD.test(was) ? "" : was);
    setTimeout(function () { show(a, mouse); }, 0);
  }
  window.open = function (url, name, how) {
    var u = String(url == null ? "" : url), full = "";
    try { full = u && new URL(u, document.baseURI).href; } catch (x) { full = "bad"; }
    if (!u || u === "about:blank" || !DEAD.test(u) && SITE && full.indexOf(SITE) === 0 && !/\.(php|cgi|asp|pl|cfm|jsp)$/i.test(full.split(/[?#]/)[0])) return realOpen.apply(window, arguments);
    say(u);
    var no = function () {};
    return { closed: true, focus: no, blur: no, close: no, moveTo: no, resizeTo: no, location: {}, document: { open: no, write: no, writeln: no, close: no } };
  };

  /* Frames. Old Internet Explorer let <frame target="..."> say where a menu's links open; browsers now ignore it,
     and block pages opened from disk from reaching the frame next to them. So a page asks its frameset to do it. */
  var inside = null, desk = (document.currentScript && document.currentScript.src || "").replace(/archive-page\.js.*$/, "index.html");
  function frames() { return Array.prototype.slice.call(document.querySelectorAll("frame,iframe")); }
  /* A framed site keeps its menu when a link opens in the other pane.
     Record only panes that have left their original page. */
  var panes = new URLSearchParams(), restoring = {};
  function localPage(url) {
    if (!SITE || typeof url !== "string" || url.indexOf(SITE) !== 0) return false;
    try { return new URL(url).href === url && /\.s?html?$/i.test(url.split(/[?#]/)[0]); }
    catch (err) { return false; }
  }
  function restorePanes() {
    var requested = new URLSearchParams(location.hash.indexOf("#spg:") === 0 ? location.hash.slice(5) : "");
    frames().forEach(function (f, i) {
      if (!requested.has(i) && !panes.has(i)) return;
      var url = requested.has(i) ? SITE + requested.get(i) : f.src;
      if (!localPage(url)) return;
      restoring[i] = url;
      if (url === f.src) panes.delete(i); else panes.set(i, url.slice(SITE.length));
      f.contentWindow.location.replace(url);
    });
  }
  function paneArrived(f, url) {
    if (!localPage(url) || !window.SPG_TELL) return;
    var i = frames().indexOf(f);
    if (restoring[i] && restoring[i] !== url) return;
    delete restoring[i];
    if (url === f.src && !panes.has(i)) return;
    if (url === f.src) panes.delete(i); else panes.set(i, url.slice(SITE.length));
    window.SPG_TELL();
  }
  function named(name) {
    var f = frames(), same = function (x) { return (x.getAttribute("name") || "") === name; }, near = function (x) { return (x.getAttribute("name") || "").toLowerCase() === name.toLowerCase(); };
    return f.filter(same)[0] || f.filter(near)[0];
  }
  function openIn(name, url) {
    var f = name.charAt(0) !== "_" && named(name);
    if (f) f.contentWindow.location.href = url;
    else if (inside && name !== "_here") window.parent.postMessage({ spgOpen: name === "_parent" ? "_here" : name, url: url }, "*");
    else location.href = url;
  }
  function page(a) { return !!SITE && a.href.indexOf(SITE) === 0 && /\.s?html?$/i.test(a.href.split(/[?#]/)[0]); }
  function known(name) { return !!named(name) || !!inside && inside.names.indexOf(name.toLowerCase()) >= 0; }
  window.addEventListener("message", function (e) {
    var d = e.data;
    if (!d || typeof d !== "object") return;
    if (d.spgDo && e.source === window.parent && !alone) {
      if (asked.frame) asked.frame.contentWindow.postMessage(d, "*");
      else if (d.spgDo === "reload") location.reload();
      else if (d.spgDo === "open" && asked.link) asked.link.click();
      return;
    }
    if (d.spgDesktop && e.source === window.parent && !alone) { inDesktop = true; return; }
    if (d.spgFrames && e.source === window.parent && !alone) { inside = { names: d.spgFrames, target: d.target || "", desk: d.desk }; return; }
    var from = frames().filter(function (f) { return f.contentWindow === e.source; })[0];
    if (!from) return;
    if (d.spgMenu && typeof d.spgMenu === "object" && inWindow()) {
      var at = from.getBoundingClientRect();
      asked = { frame: from };
      window.parent.postMessage({ spgMenu: { x: d.spgMenu.x + at.left, y: d.spgMenu.y + at.top, link: d.spgMenu.link, text: d.spgMenu.text } }, "*");
      return;
    }
    if (d.spgPage && !alone) paneArrived(from, d.spgPage);
    else if (d.spgHello) e.source.postMessage({ spgFrames: frames().map(function (f) { return (f.getAttribute("name") || "").toLowerCase(); }).filter(Boolean).concat(inside ? inside.names : []), target: from.getAttribute("target") || "", desk: inWindow() }, "*");
    else if (typeof d.spgOpen === "string" && /^(https?|file):/i.test(d.url)) openIn(d.spgOpen, d.url);
  });
  if (!alone) window.parent.postMessage({ spgHello: 1 }, "*");
  /* Right-click on a page shown on the desktop: the desktop draws the menu. A page opened by itself, and text boxes, keep the browser's own. */
  var asked = {};
  function inWindow() { return inDesktop || !!(inside && inside.desk); }
  window.addEventListener("contextmenu", function (e) {
    if (!inWindow() || e.target.closest && e.target.closest("textarea, input:not([type=image]):not([type=button]):not([type=submit])")) return;
    var a = e.target.closest && e.target.closest("a[href], area[href]"), dead = !a || /^#(broken|external)-/.test(a.getAttribute("href")) || !/^(https?|file):/i.test(a.href);
    e.preventDefault();
    asked = { link: dead ? null : a };
    window.parent.postMessage({ spgMenu: { x: e.clientX, y: e.clientY, link: dead ? "" : a.href, text: String(getSelection()).trim().slice(0, 20000) } }, "*");
  });
  window.addEventListener("click", function (e) {
    var a = e.target;
    while (a && !(a.nodeType === 1 && /^(a|area)$/i.test(a.tagName) && a.getAttribute("href"))) a = a.parentNode;
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
    var base = document.querySelector("base[target]"), to = a.getAttribute("target") || base && base.getAttribute("target") || inside && inside.target || "";
    if (/^#/.test(a.getAttribute("href")) && to.charAt(0) === "_" && to !== "_self") { e.preventDefault(); if (a.hash) location.hash = a.hash; return; } /* never a second window of the same page */
    if (/^#/.test(a.getAttribute("href")) || !/^(https?|file):/i.test(a.href) || a.href.split("#")[0] === desk) return;
    if (inDesktop && localPage(a.href) && !a.hasAttribute("download") && (!to || !known(to)) && !a.search) {
      e.preventDefault();
      window.parent.postMessage({ spgNavigate: a.href }, "*");
      return;
    }
    if (/^_(top|parent)$/i.test(to)) { if (alone) return; to = to.toLowerCase(); }
    else if (!to || to === "_self") return;
    else if (to.charAt(0) === "_" || !known(to)) { if (!page(a)) return; to = inside ? "_parent" : "_here"; }
    e.preventDefault();
    openIn(to, a.href);
  });

  /* "Archived copy of southparkx.net, 2004. [SPG Archive home]" becomes a site and a date */
  function source() {
    var n = document.getElementById("spg-archive-notice"), a = n && n.getElementsByTagName("a")[0];
    var m = n && n.textContent.match(/Archived copy of\s+([\s\S]*?)\.?\s*(?:\[|$)/);
    if (!m) return { site: "", when: "", home: "" };
    var d = m[1].match(/(?:19|20)\d\d(?: to (?:19|20)\d\d)?(?=\D*$)/), host = m[1].match(/[\w~-]+(?:\.[\w~-]+)+(?:\/[\w.~\/-]*)?/);
    if (host && /^timemachine\./.test(host[0])) return { site: document.title.trim() || "an old South Park fan site", when: d ? d[0] : "", home: a ? a.href : "" };
    return { site: host ? host[0].replace(/\/$/, "") : m[1], when: d ? d[0] : "", home: a ? a.href : "" };
  }
  /* Only stand in for missing SPG Archives pictures. The saved map supplies
     the links for this particular copy, even when two copies look alike. */
  function spgaMenu() {
    if (!SITE || location.href.indexOf(SITE) !== 0 || !/^spg-archives(?:-tk)?\/(?!forum\/|other-copies\/)/.test(location.href.slice(SITE.length))) return;
    var img = document.querySelector('img[usemap="#Map"][src$="/_assets/missing-image.gif"]');
    var map = img && document.querySelector('map[name="Map"]');
    if (!map) return;
    var areas = Array.prototype.slice.call(map.areas), count = areas.length;
    var layout = img.getAttribute("width") + "x" + img.getAttribute("height") + "/" + count;
    if (!/^(97x400\/10|110x469\/(9|11)|719x250\/8)$/.test(layout)) return;

    var labels = ["Home", "To Come", "Archives", "Reviews"];
    if (count !== 9) labels.push("Forums", "Top Sites");
    labels.push("Requests", "Submit Review");
    if (count !== 10) labels.push("Services");
    labels.push("Contact", "About");
    if (count !== 8) areas.sort(function (a, b) { return a.coords.split(",")[1] - b.coords.split(",")[1]; });

    var css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = SITE + "_assets/spga-menu.css";
    document.head.appendChild(css);
    var menu = document.createElement("span");
    menu.id = "spga-menu";
    menu.className = "spga-" + count;
    menu.setAttribute("role", "navigation");
    menu.setAttribute("aria-label", "SPG Archives");
    menu.setAttribute("data-spg-recreated", "");
    menu.title = "Recreated from the original SPG Archives links. The menu picture is missing.";
    if (count === 8) {
      var heading = document.createElement("strong");
      heading.textContent = "The Spg Archives";
      menu.appendChild(heading);
    }
    areas.forEach(function (area, i) {
      var rect = area.coords.split(",").map(Number), a = document.createElement("a");
      var href = area.getAttribute("href");
      /* The site's news says Game Making was still under construction. */
      if (href === "#") href = "#broken-game-making";
      a.setAttribute("href", href);
      if (area.target) a.target = area.target;
      if (area.hasAttribute("data-original-href")) a.setAttribute("data-original-href", area.getAttribute("data-original-href"));
      if (DEAD.test(href)) a.setAttribute("data-spg-quiet", "");
      a.style.left = rect[0] + "px";
      a.style.top = rect[1] + "px";
      a.style.setProperty("--x", a.style.left);
      a.style.setProperty("--y", a.style.top);
      a.style.width = (rect[2] - rect[0]) + "px";
      a.style.height = (rect[3] - rect[1]) + "px";
      a.textContent = count === 8 ? area.alt || "SpgArchives.com" : labels[i];
      menu.appendChild(a);
      menu.appendChild(document.createTextNode(" "));
    });
    img.parentNode.replaceChild(menu, img);
  }
  /* Keep the native 61-pixel-radius Home link, including its saved destination. */
  function spgamesxHome() {
    if (!SITE || location.href.indexOf(SITE + "spgamesx/") !== 0) return;
    var img = document.querySelector('img[usemap="#FPMap0"][width="240"][height="180"][src$="/_assets/missing-image.gif"]');
    var home = img && document.querySelector('map[name="FPMap0"] area[shape="circle"]');
    if (!home || home.coords.replace(/\s/g, "") !== "80,80,61" || img.hasAttribute("data-spg-recreated")) return;
    img.removeAttribute("data-spg-gone");
    img.setAttribute("data-spg-recreated", "");
    img.title = "Recreated Home button. The original SPGamesX picture is missing.";
    home.alt = "SPGamesX home";
    home.title = img.title;
    img.style.background = 'url("' + SITE + 'spgamesx/shared/spgxlogo.gif") 16px 138px no-repeat';
    img.src = SITE + "_assets/spgamesx-home.svg";
  }
  /* Most copies of the SPG Archives forum were saved without the colored bars behind their titles, which left white words on white.
     One copy has them, so the pages use those. The South Park X forum ran the same software with the same standard bars. */
  function forumBars() {
    if (!SITE || !/^(spg-archives\/(?!forum\/(?:later-look|rebuilt)-2006)|spg-archives-tk\/|south-park-x\/_Unrelated\/forum\/forum\.southparkx\.net)/.test(location.href.indexOf(SITE) ? "" : location.href.slice(SITE.length)) || location.href.indexOf(SITE + "spg-archives/forum/more-topics/") === 0) return;
    Array.prototype.forEach.call(document.querySelectorAll("style"), function (x) {
      var css = x.textContent, now = css.replace(/style_images\/1\/css_pp_header\.gif/g, "style_images/1/tile_cat.gif").replace(/style_images\/1\/css_pp_tab_(off|shaded)\.gif/g, "style_images/1/tile_sub.gif").replace(/url\((['"]?)style_images\/1\/(tile_cat\.gif|tile_sub\.gif|tile_back\.gif|SPGAlogo\.jpg|css_img_quote\.gif|css_img_code\.gif)\1\)/g, "url(" + SITE + "spg-archives/forum/more-topics/forums/style_images/1/$2)");
      now = now.replace(/(\.maintitle\s*\{[^}]*)url\('style_images\/2\/tile_back\.gif'\)/g, "$1none; background-color: #9FBCE3");     /* black words on navy: this bar was not saved, so use the light blue of the bar below it */
      if (now !== css) x.textContent = now;
    });
  }
  /* Profiles on that forum named each messenger with a small icon only. None were saved, so the word the page gives for the icon stands in. */
  function messengers() {
    if (!SITE || !/^spg-archives(?:-tk)?\/(?!forum\/(?:later-look|rebuilt)-2006)/.test(location.href.indexOf(SITE) ? "" : location.href.slice(SITE.length))) return;
    Array.prototype.forEach.call(document.querySelectorAll('td > img[src$="missing-image.gif"]:only-child, [id^="pp-entry-contact-wrap-"] > img'), function (x) {
      if (!/^(AIM|Yahoo|ICQ|MSN)$/.test(x.alt) || !x.parentNode.id && (x.parentNode.textContent.trim() || !x.parentNode.nextElementSibling)) return;
      var word = document.createElement("span");
      word.textContent = x.alt; word.title = "The icon that was here is missing from our archive."; word.style.whiteSpace = "nowrap";
      x.style.display = "none"; x.parentNode.insertBefore(word, x);
    });
  }
  function ready() {
    forumBars();
    messengers();
    networkMenu();
    /* A frame that was never saved would otherwise load this same page again, or stay blank */
    Array.prototype.forEach.call(document.querySelectorAll('frame[src^="#broken-"],frame[src^="#external-"],frame[src$="_assets/missing-image.gif"]'), function (f) {
      f.src = desk.replace(/index\.html$/, "_assets/missing-frame.html");
    });
    Array.prototype.forEach.call(document.querySelectorAll('iframe[src^="#"]'), function (f) { f.src = "about:blank"; });
    retire(); sort(); forum(); spgaMenu(); spgamesxHome();
    /* The stand-in for a missing picture must not cover the page's own colors when it was a background */
    var GONE = "missing-image.gif";
    Array.prototype.forEach.call(document.querySelectorAll('img[src^="#broken-"],img[src^="#external-"]'), function (x) { x.src = desk.replace(/index\.html$/, "_assets/" + GONE); });
    Array.prototype.forEach.call(document.querySelectorAll('img[src$="' + GONE + '"]'), function (x) { /* an empty outline, but not around spacers */
      if (x.offsetWidth < 60 || x.offsetHeight < 24) return;
      x.setAttribute("data-spg-gone", "");
      if (!x.title) x.title = "This picture is missing from our archive.";
    });
    Array.prototype.forEach.call(document.querySelectorAll('[background*="' + GONE + '"]'), function (x) { x.removeAttribute("background"); });
    Array.prototype.forEach.call(document.querySelectorAll('[style*="' + GONE + '"]'), function (x) { if (x.style.backgroundImage.indexOf(GONE) >= 0) x.style.backgroundImage = "none"; });
    Array.prototype.forEach.call(document.styleSheets, function (sheet) {
      try { Array.prototype.forEach.call(sheet.cssRules, function (r) { if (r.style && r.style.backgroundImage.indexOf(GONE) >= 0) r.style.backgroundImage = "none"; }); } catch (x) { /* separate style files opened from disk */ }
    });
    var s = source();
    here = s.site;
    window.SPG_TELL = function () {
      if (alone) return;
      var url = location.href.split("#spg:")[0];
      if (panes.toString()) url = url.split("#")[0] + "#spg:" + panes;
      window.parent.postMessage({ spgPage: url, title: document.title, when: s.when }, "*");
    };
    if (!alone) {
      restorePanes();
      window.addEventListener("hashchange", function () { restorePanes(); window.SPG_TELL(); });
      window.addEventListener("pageshow", function (e) { if (e.persisted) window.SPG_TELL(); });
    }
    window.SPG_TELL();
    if (!alone || !s.site || !document.body || /^frameset$/i.test(document.body.tagName)) return;
    var bar = box("#b{" + FONT + "font-size:14px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;box-sizing:border-box;padding:6px 10px;background:#ffffe1;border-bottom:1px solid #aca899}" +
      "#c{flex:1 1 260px}" +
      "a{flex:none;padding:4px 10px;color:#000;text-decoration:none;background:linear-gradient(#fff,#f3f2ec 45%,#d9d4c5);border:1px solid #003c74;border-radius:3px}a:hover{box-shadow:inset 0 0 0 2px #f8b636}",
      '<div id="b"><span id="c"><b>This is an archived copy</b> of <span id="u"></span><span id="d"></span>. It is not a live website, so some links and pictures are missing.</span><a>All saved sites</a></div>');
    var g = function (id) { return bar.shadowRoot.getElementById(id); };
    g("u").textContent = s.site;
    g("d").textContent = !s.when ? "" : s.when.indexOf(" to ") > 0 ? ", saved between " + s.when.replace(" to ", " and ") : ", saved in " + s.when;
    var link = bar.shadowRoot.querySelector("a");
    link.href = SITE + "index.html";
    bar.id = "spg-strip";
    oldWiki(bar);
    document.body.insertBefore(bar, document.body.firstChild);
  }
  /* The old wiki is out of date. The one notice on its pages says so and points to the new wiki. The desktop does the same in its own notice. */
  function oldWiki(bar) {
    if (!SITE || !document.body || !/^spg-wiki-old\//.test(location.href.indexOf(SITE) ? "" : location.href.slice(SITE.length))) return;
    var text = bar.shadowRoot.getElementById("c");
    text.innerHTML = "<b>Old wiki, no longer updated.</b> This is an archived copy of the SPG Wiki as members left it in 2008 and 2009. ";
    var all = document.getElementById("globalWrapper");     /* its logo and menu are placed from the top of the page */
    if (all) all.style.position = "relative";
  }
  /* A picture that will not load gets the same quiet outline instead of a torn icon */
  function lost(x) {
    if (!/^img$/i.test(x.tagName) || /missing-image\.gif$/.test(x.src)) return;
    x.src = desk.replace(/index\.html$/, "_assets/missing-image.gif");
    if (x.offsetWidth >= 60 && x.offsetHeight >= 24) { x.setAttribute("data-spg-gone", ""); if (!x.title) x.title = "This picture is missing from our archive."; }
    if (x.useMap === "#FPMap0") spgamesxHome();
  }
  window.addEventListener("error", function (e) { if (e.target && e.target.tagName) lost(e.target); }, true);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();

  /* The archive's own list pages are laid out by archive-lists.js */
  var base = (document.currentScript && document.currentScript.src || "").replace(/archive-page\.js.*$/, "");
  if (base && location.href.indexOf(base) === 0) {
    var listed = /^(nomad-south-park-games\/2001|south-park-x|south-park-x\/_Unrelated|south-park-games|beamer-games-online|spgamesx|nomad-south-park-games|spgmb\/2000-2002|nomad-south-park-games\/forum|junkmans-games\/other-copies\/themaxproject\.com|south-park-gaming-awards|south-park-x\/_Unrelated\/forum\/southparkx\.net|spgamesx\/forum)\/index\.html$|\/(?:lists|news-lists)\/(all-versions|news-history|designs|spgtv-history)\/index\.html$|(archive_index(_older)?|forum_index|forum-pages|firststar-pages)\.html$/;
    if (listed.test(location.href.split(/[?#]/)[0].slice(base.length))) {
      window.SPG_BASE = base;
      document.documentElement.style.visibility = "hidden";
      var unhide = function () { document.documentElement.style.visibility = ""; };
      setTimeout(unhide, 3000);
      document.addEventListener("DOMContentLoaded", function () {
        var js = document.createElement("script");
        js.src = base + "archive-lists.js";
        js.onerror = unhide;
        document.head.appendChild(js);
      });
    }
  }
})();
