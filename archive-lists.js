/* AGENTS: hand-made, do not remove. archive-page.js loads this on the list pages the archive adds itself
   (all-versions, news-history, designs, overviews). It rebuilds them from the plain <li> lists, so keep
   generating those lists as before and leave the wording and layout to this file. */
(function () {
  var MONTHS = "January February March April May June July August September October November December".split(" ");
  var base = window.SPG_BASE, path = decodeURIComponent(location.href.split(/[?#]/)[0].slice(base.length));
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var tidy = function (s) { return s.replace(/&amp;/g, "&").replace(/&#0?39;|&#x27;/g, "'").replace(/&#8211;/g, "\u2013").replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(n); }).replace(/\s+/g, " ").trim(); };
  var count = function (n, one, many) { return n.toLocaleString("en-US") + " " + (n === 1 ? one : many); };

  /* What each overview page is, in plain words: [heading, introduction] */
  var PLAIN = {
    "south-park-x/index.html": ["More from South Park X", "South Park X was a general South Park fan site that also hosted fan games. Its game pages are here. The rest of the site, from 2002 to 2012, is not included here."],
    "south-park-x/_Unrelated/index.html": ["South Park X: not about games", "Episodes, news, pictures, the forum and the shop. These pages are kept, but they have little to do with South Park fan games."],
    "south-park-x/_Unrelated/shared/refreshed/archive_index.html": ["South Park X, 2008 to 2012", "Pages from the last version of the site: episodes, reviews, clips and member profiles."],
    "south-park-x/_Unrelated/shared/archive_index_older.html": ["South Park X, 2001 to 2007", "Older galleries, downloads and forum pages."],
    "south-park-x/_Unrelated/spgames.southparkx.net/index.html": 0,
    "south-park-games/index.html": ["More from South Park Games", "Every year and section we have from south-park-games.com."],
    "beamer-games-online/index.html": ["More from Beamer Games Online", "Beamer moved a few times. These are the copies from each address."],
    "spgamesx/index.html": ["More from SPGamesX", "Every year and section we have from spgamesx.com."],
    "nomad-south-park-games/index.html": ["More from Nomad South Park Games", "Every year and section we have from the site."],
    "nomad-south-park-games/forum/forum-pages.html": ["Nomad's Forum: all saved pages", "The three forums saved from Nomad's board in August and October 2000. None of its topics were saved."],
    "nomad-south-park-games/forum/firststar-pages.html": ["FirstStar Interactive Forum: all saved pages", "Everything saved from this board in 2001, grouped by forum. Search for a topic, or open a forum to browse it as it was."],
    "spgmb/2000-2002/forum-pages.html": ["SPGMB: all saved pages", "Everything saved from the South Park Gaming Message Board, 2000 to 2002, grouped by forum. Search for a topic, or open a forum to browse it as it was."],
    "south-park-x/_Unrelated/forum/forum.southparkx.net/forum-pages.html": ["South Park X Board: all saved pages", "Everything saved from the South Park X forums, 2001 to 2005, grouped by forum. Search for a topic, or open a forum to browse it as it was."],
    "smiley-town-arcade/forum/forum-pages.html": ["Smiley Town Arcade Forum: all saved pages", "Everything saved from this forum, 2003 to 2005, grouped by board. Search for a topic, or open a board to browse it as it was."],
    "beef-cake-forum/2004-2005/forum-pages.html": ["Beef Cake Forum: all saved pages", "Everything saved from this forum in 2004."],
    "spg-archives/forum/later-look-2006/forum-pages.html": ["SPG Archives Forum: all saved pages", "Topics and forums from 2004 to 2007. The 2006 topics were rebuilt from the forum's own backup."],
    "spgmb/2000-2002/index.html": ["SPGMB on ezboard", "The first South Park Gaming Message Board, from 2000 and 2001. It began as SP Games UK Interactive. Search for a topic or browse by forum."],
    "nomad-south-park-games/forum/index.html": ["Nomad's Forum", "Nomad's South Park Games forum on ezboard, from 2000 and 2001. Search for a topic or browse by forum."],
    "south-park-x/_Unrelated/forum/forum.southparkx.net/forum_index.html": ["South Park X Forums", "Topics saved from forum.southparkx.net between 2002 and 2005."],
    "smiley-town-arcade/forum/forum_index.html": ["Smiley Town Arcade Forum", "Topics saved from the forum between 2003 and 2005."],
    "junkmans-games/other-copies/themaxproject.com/index.html": ["Junkman's game downloads", "Games and music from Junkman's page on themaxproject.com. Old downloads can trip virus checkers, so scan them before you run them."],
    "south-park-gaming-center/lists/news-history/index.html": ["Front page by date", "The South Park Gaming Center front page and old news, newest first."],
    "nomad-south-park-games/2001/index.html": ["Nomad South Park Games, 2001", "The front page from 2001 is missing, but these inner pages survived."],
    "krazykenny/index.html": ["The Krazy Kenny Show", "Only one page of this site has been found so far."],
    "south-park-gaming-awards/index.html": ["South Park Gaming Awards", "Winners, results and chat logs from the community's own awards."]
  };
  var WORDS = [[/^Yearly Snapshots$/i, "Years"], [/^(Subdomains, Board, and History|SPG TV, Wiki, and History)$/i, "Other parts of the site"], [/^News History$/i, "Front page by date"], [/^GeoCities News History$/i, "GeoCities front page by date"],
    [/All Versions$/i, "all saved pages"], [/^cjb\.net Frameset$/i, "Saved copies"], [/^Board Index Captures$/i, "Front page and profiles"], [/^Board Index History$/i, "Forum front page by date"], [/^Forums and Captured Topics$/i, "Topics by forum"], [/^Board & Forum Index Pages$/i, "Forums"],
    [/^Recovered Topic Threads$/i, "Topics"], [/^Boards & Categories$/i, "Forums"], [/^Threads & Topics$/i, "Topics"], [/^(Archived|Captured) (board )?pages$/i, "Saved pages"], [/^Game & File Downloads$/i, "Downloads"], [/ Overview$/i, ""],
    [/^Every distinct page version$/i, "All saved pages"], [/^fnomad\w*newsouthparkgamereleases\w*$/i, "New South Park game releases"], [/^fnomad\w*southparkgaming\w*$/i, "South Park gaming"], [/ :: www\.southparkx\.net$/i, ""], [/^MyForum :: /i, ""], [/^Wiki Subdomain$/i, "Wiki"], [/^Time Machine copy, 1999 Nomad$/i, "Front page, November 1999"], [/^Time Machine copy, 2000 Nomad$/i, "Front page, March 2000"], [/^2006 SPG Awards Home Page.*$/i, "2006 SPG Awards Home Page"], [/^Time Machine copy$/i, "second copy"], [/^SPG TV 2011 Portal.*$/i, "SPG TV page, 2011"], [/^SPG TV Archive$/i, "SPG TV"], [/^Refreshed southparkx\.net site, 2008 to 2012$/i, "Pages from 2008 to 2012"], [/^Older southparkx\.net site, 2001 to 2007:.*$/i, "Galleries, downloads and board, 2001 to 2007"], [/\s+-$/, ""]];
  /* Pages ezboard saved with nothing on them: its own error and button pages */
  var EMPTY = /^\s*(Subscribe|Unsubscribe|Topic Control|Topic \d+)\b(?!:)\s*([A-Z][a-z]{2} \d+, \d{4})?\s*$/;

  var CSS = "html{background:#fff}body{margin:0!important;padding:20px 24px 60px!important;background:#fff!important;color:#000!important;font:14px/1.45 Tahoma,Verdana,sans-serif!important;max-width:none!important}" +
    ".al *{box-sizing:border-box}.al{max-width:1040px;margin:0;text-align:left}.al h1{margin:0;font:bold 26px/1.15 'Franklin Gothic Medium','Trebuchet MS',Tahoma,sans-serif;color:#00309c;border:0;padding:0}.al .lead{margin:8px 0 16px;font-size:15px;max-width:68ch}" +
    ".al h2{margin:26px 0 6px;padding:0 0 4px;font:bold 17px Tahoma,Verdana,sans-serif;color:#215dc6;border:0;border-bottom:1px solid #b9cdf0}.al h3{margin:18px 0 4px;font:bold 14px Tahoma,Verdana,sans-serif;color:#000}" +
    ".al a{color:#0046d5}.al .bar{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:10px 12px;margin:0 0 6px;background:#ece9d8;border:1px solid #d0ccba;border-radius:4px}" +
    ".al input{flex:1 1 200px;max-width:320px;height:32px;padding:0 8px;font:16px Tahoma,Verdana,sans-serif;color:#000;background:#fff;border:1px solid #7f9db9;border-radius:0}" +
    ".al button,.al .chip{display:inline-block;min-height:28px;padding:4px 10px;font:14px/18px Tahoma,Verdana,sans-serif;color:#000;text-decoration:none;background:linear-gradient(#fff,#f3f2ec 45%,#d9d4c5);border:1px solid #7f9db9;border-radius:3px;cursor:pointer}" +
    ".al button[aria-pressed=true]{background:#316ac5;color:#fff;border-color:#003c74}.al .chip:hover,.al button:hover:not([aria-pressed=true]){box-shadow:inset 0 0 0 1px #f8b636}.al :focus-visible{outline:2px solid #316ac5;outline-offset:1px}" +
    ".al .row{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:4px 16px;align-items:start;padding:7px 0;border-bottom:1px solid #e4e1d8}.al .name{padding-top:4px;overflow-wrap:anywhere}.al .name small{display:block;color:#666;font-size:12px}" +
    ".al .days{display:flex;flex-wrap:wrap;gap:5px}.al .month{grid-template-columns:110px minmax(0,1fr)}.al .none{padding:20px 0;font-size:15px}" +
    ".al .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:18px;margin-top:12px}.al .card{display:block;padding:6px;color:#000;text-decoration:none;background:#f5f8ff;border:1px solid #b9cdf0;border-radius:4px}.al .card:hover{background:#dce7fa}" +
    ".al .shot{display:block;width:100%;aspect-ratio:4/3;overflow:hidden;background:#fff;border:1px solid #808080}.al .shot img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}.al .card b{display:block;margin-top:6px}" +
    ".al .badges{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start;padding-top:10px}.al .badges img{display:block;max-width:min(260px,100%);height:auto}.al ul{margin:4px 0 0;padding:0;list-style:none}.al li{padding:5px 0;border-bottom:1px solid #e4e1d8;overflow-wrap:anywhere}.al li small{color:#666;font-size:12px}.al ul.chips{display:flex;flex-wrap:wrap;gap:6px;padding-top:6px}.al ul.chips li{padding:0;border:0}" +
    ".al table{width:100%;border-collapse:collapse}.al td,.al th{padding:6px 8px;text-align:left;border-bottom:1px solid #e4e1d8}.al td code{overflow-wrap:anywhere}.al [hidden]{display:none!important}" +
    "@media(max-width:640px){body{padding:14px 12px 50px!important}.al .row{grid-template-columns:minmax(0,1fr)}.al .month{grid-template-columns:80px minmax(0,1fr)}.al .bar{position:static}.al button,.al .chip{min-height:38px;padding:9px 12px}.al .cards{grid-template-columns:1fr 1fr;gap:10px}}";

  function when(s) {
    var m = s.match(/(\d{4})-?(\d\d)-?(\d\d)(?:_(\d\d)(\d\d))?/);
    return m ? { y: +m[1], m: +m[2], d: +m[3], t: m[4] ? (+m[4] % 12 || 12) + ":" + m[5] + (+m[4] < 12 ? " am" : " pm") : "", key: m[0] } : null;
  }
  function long(d) { return MONTHS[d.m - 1] + " " + d.d + ", " + d.y; }
  function brief(d) { return MONTHS[d.m - 1].slice(0, 3) + " " + d.d + ", " + d.y; }
  function month(d) { return MONTHS[d.m - 1] + " " + d.y; }
  function range(a, b) { return month(a) === month(b) ? "in " + month(a) : "between " + month(a) + " and " + month(b); }

  function read() {
    var out = [];
    document.querySelectorAll("body li").forEach(function (li) {
      var a = li.querySelector("a[href]"), d = a && when(a.textContent);
      if (!d) return;
      var parts = li.textContent.replace(/\s+/g, " ").split(" \u00b7 "), url = li.querySelector("small");
      out.push({ a: a.getAttribute("href"), d: d, parts: parts.map(tidy), url: url ? url.textContent.replace(/[()]/g, "").trim() : "" });
    });
    return out.sort(function (x, y) { return x.d.key < y.d.key ? -1 : 1; });
  }
  /* Pages on a list of saved pages that have no exact date */
  function undated(list) {
    var out = [];
    document.querySelectorAll("body li").forEach(function (li) {
      var a = li.querySelector("a[href]"), href = a && a.getAttribute("href");
      if (!a || when(a.textContent) || list.some(function (e) { return e.a === href; })) return;
      var n = tidy(a.textContent).replace(/ ?@ ?www\.ezboard\.com/, "");
      if (/^[\w-]+(\.(s?html?|page))?$/i.test(n)) n = n.replace(/\.(s?html?|page)$/i, "").replace(/[-_]+/g, " ").trim();
      out.push({ a: href, name: n.charAt(0).toUpperCase() + n.slice(1) });
    });
    return out;
  }
  function start(title, lead, tools) {
    document.title = title;
    document.body.removeAttribute("class");
    var note = document.getElementById("spg-archive-notice"), el = document.createElement("div");
    el.className = "al";
    el.innerHTML = "<h1>" + esc(title) + "</h1><p class=lead>" + esc(lead) + "</p>" + (tools ? "<div class=bar>" + tools + "</div>" : "") + "<div id=al-out></div>";
    var strip = document.getElementById("spg-strip");
    document.body.textContent = "";
    if (strip) document.body.appendChild(strip);
    if (note) document.body.appendChild(note);
    document.body.appendChild(el);
    return el;
  }
  function yearButtons(list) {
    var ys = [];
    list.forEach(function (e) { if (ys.indexOf(e.d.y) < 0) ys.push(e.d.y); });
    return ys.length < 2 ? "" : '<button data-y="" aria-pressed="true">All years</button>' + ys.sort().map(function (y) { return '<button data-y="' + y + '" aria-pressed="false">' + y + "</button>"; }).join("");
  }
  function press(el, attr, value) { el.querySelectorAll("[" + attr + "]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute(attr) === value); }); }

  /* Every saved page, listed once with the dates it was saved */
  function pages() {
    var list = read(), extra = undated(list), seen = {}, groups = {}, bits = function (t) { return t.replace(/ - www\.ezboard\.com| ?-? ?@ ?(www\.)?ezboard\.com/g, "").split(/\s+[|\u2013]\s+|\s+-\s+|\s*->\s*|\s*\.*::\.*\s*/); };
    list.forEach(function (e) {
      var href = e.a.split("#")[0];
      e.file = /all-versions\//.test(path) ? decodeURIComponent(href.replace(/^(?:(?:\.\.\/)+(?:(?:shared|(?:19|20)\d\d(?:-(?:19|20)\d\d)?)\/)?|[^\/]+\/)/, "")) : e.url ? e.url.replace(/^https?:\/\/[^\/]+\//, "") : (e.parts[2] ? e.parts[1].replace(/^\//, "") : href);
      e.file = e.file.replace(/(\.(?:php|cgi|pl|asp|show\w+|threadControl|emailToFriend|\w*subscribe\w+|tellAFriend))\.html$/i, "$1");
      e.title = e.url && !/all-versions\//.test(path) ? e.parts[1].replace(/\s*\(?https?:.*$/, "") : e.parts.slice(2).join(" \u00b7 ");
      var once = {};
      bits(e.title).forEach(function (b) { if (b && !once[b]) { once[b] = 1; seen[b] = (seen[b] || 0) + 1; } });
    });
    function name(e) {
      var left = bits(e.title).filter(function (b) { return b && seen[b] <= Math.max(3, list.length * 0.12); }).join(": ").replace(/^[^:]{0,30}\.com?\s*:?\s*$/i, "");
      if (/^(index|default|home)\.\w+$/i.test(e.file) || !e.file || /^bspgamesukinteractive$/i.test(e.file.replace(/\.html$/, ""))) return "Front page";
      if (left) return left;
      var f = e.file, topic = f.match(/topicID-(\d+)/i);
      if (topic) return "Topic " + topic[1];
      var s = f.replace(/\/$/, "").split("/"), last = s.pop(), q = last.split(/__|\?/), stem = q[0].replace(/\.\w+$/, "");
      if (/^index$/i.test(stem)) stem = s.length ? s[s.length - 1] : "Front page";
      stem = stem.replace(/[-_+]+/g, " ").trim();
      var extra = (q[1] || "").replace(/\.\w+$/, "").replace(/[-_]+/g, " ").trim();
      return stem.charAt(0).toUpperCase() + stem.slice(1) + (extra ? " (" + extra + ")" : "");
    }
    /* Tells apart pages that share a name */
    function where(f) {
      if (!/^[fb]spgamesukinteractive/i.test(f)) return f;
      var t = f.match(/topicID-(\d+)/i), n = f.match(/(?:page|index)-(\d+)/i), k = f.match(/\.topic\.(\w+)$/), what = { emailToFriend: "email a friend", threadControl: "topic control", showAddReplyScreenFromWeb: "add a reply" };
      return [t && "Topic " + t[1], n && "page " + n[1], k && what[k[1]]].filter(Boolean).join(", ") || "Front page of this forum";
    }
    function section(f) {
      var ez = f.match(/^[fb]spgamesukinteractive([a-z0-9]*?)(?=__|\.|$)/i);
      if (ez) return ez[1] ? (/^frm/i.test(ez[1]) ? "Forum " + ez[1].slice(3) : ez[1].charAt(0).toUpperCase() + ez[1].slice(1)) : "Main pages";
      var s = f.split("/").slice(0, -1).filter(function (x) { return x !== "cgi-bin"; });
      if (!s[0]) return "Main pages";
      var n = /^\d{4}$/.test(s[0]) ? "Posts" : s[0].replace(/[-_]+/g, " ");
      return /^(rss|spgtv|faq)$/i.test(n) ? n.toUpperCase().replace("SPGTV", "SPG TV") : n.charAt(0).toUpperCase() + n.slice(1);
    }
    list.forEach(function (e) {
      var k = e.file.replace(/(^|\/)index\.\w+$/i, "$1index").toLowerCase(), n = name(e);
      var g = groups[k] = groups[k] || { names: {}, items: [], file: e.file, sec: section(e.file) };
      g.items.push(e);
      g.names[n] = (g.names[n] || 0) + 1;
    });
    var all = Object.keys(groups).map(function (k) {
      var g = groups[k];
      g.name = Object.keys(g.names).sort(function (a, b) { return g.names[b] - g.names[a]; })[0];
      g.bad = /\b(not found|forbidden|error|offline)\b|^40[34]\b/i.test(g.name) || /not_found|forbidden/.test(g.file) || EMPTY.test(g.name);
      return g;
    });
    var same = {};
    all.forEach(function (g) { var k = g.sec + g.name; same[k] = (same[k] || 0) + 1; });
    var bad = all.filter(function (g) { return g.bad; }).length;
    var el = start("All saved pages", count(all.length - bad + extra.length, "page", "pages") + " from this site" + (extra.length ? "." : ", saved " + range(list[0].d, list[list.length - 1].d) + ".") + (list.length ? " Pick a date to open the page as it was that day." : " Pick one to open it."),
      '<input type=search placeholder="Find a page" aria-label="Find a page">' + yearButtons(list) + (bad ? '<button id=al-bad aria-pressed="false">Show ' + count(bad, "empty or error page", "empty and error pages") + "</button>" : ""));
    var year = "", bads = false, box = el.querySelector("input");
    function draw() {
      var words = box.value.toLowerCase().split(/\s+/).filter(Boolean), secs = {};
      all.forEach(function (g) {
        if (g.bad && !bads) return;
        var text = (g.name + " " + g.sec + " " + g.file).toLowerCase();
        if (!words.every(function (w) { return text.indexOf(w) >= 0; })) return;
        var items = g.items.filter(function (e) { return !year || String(e.d.y) === year; });
        if (items.length) (secs[g.sec] = secs[g.sec] || []).push([g, items]);
      });
      var keys = Object.keys(secs).sort(function (a, b) { return a === "Main pages" ? -1 : b === "Main pages" ? 1 : a.localeCompare(b, "en", { numeric: true }); });
      el.querySelector("#al-out").innerHTML = keys.map(function (k) {
        var rows = secs[k].sort(function (a, b) { return (b[0].name === "Front page") - (a[0].name === "Front page") || a[0].name.localeCompare(b[0].name, "en", { numeric: true }); });
        return (keys.length > 1 ? "<h2>" + esc(k) + "</h2>" : "") + rows.map(function (r) {
          var g = r[0], used = {};
          r[1].forEach(function (e) { used[brief(e.d)] = (used[brief(e.d)] || 0) + 1; });
          return '<div class=row><div class=name>' + esc(g.name) + (same[g.sec + g.name] > 1 ? "<small>" + esc(where(g.file)) + "</small>" : "") + "</div><div class=days>" + r[1].map(function (e) {
            return '<a class=chip href="' + esc(e.a) + '">' + brief(e.d) + (used[brief(e.d)] > 1 && e.d.t ? ", " + e.d.t : "") + "</a>";
          }).join("") + "</div></div>";
        }).join("");
      }).join("");
      var loose = year ? [] : extra.filter(function (e) { return words.every(function (w) { return e.name.toLowerCase().indexOf(w) >= 0; }); });
      if (loose.length) el.querySelector("#al-out").innerHTML += (keys.length ? "<h2>More saved pages</h2>" : "") + "<ul>" + loose.map(function (e) { return '<li><a href="' + esc(e.a) + '">' + esc(e.name) + "</a></li>"; }).join("") + "</ul>";
      else if (!keys.length) el.querySelector("#al-out").innerHTML = "<p class=none>No page matches. Try a shorter word or another year.</p>";
    }
    box.oninput = draw;
    el.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.id === "al-bad") { bads = !bads; b.setAttribute("aria-pressed", bads); } else { year = b.getAttribute("data-y"); press(el, "data-y", year); }
      draw();
    });
    draw();
  }

  /* Front page by date: a calendar of months and days */
  function news() {
    var list = read(), hosts = [];
    list.forEach(function (e) { e.host = (e.url.match(/^https?:\/\/(?:www\.)?([^\/:]+)/) || [])[1] || ""; if (hosts.indexOf(e.host) < 0) hosts.push(e.host); });
    var el = start("Front page by date", "Pick a day to see the front page as it was then. We have " + count(list.length, "copy", "copies") + ", saved " + range(list[0].d, list[list.length - 1].d) + ".", yearButtons(list)), year = "";
    function draw() {
      el.querySelector("#al-out").innerHTML = hosts.map(function (h) {
        var out = hosts.length > 1 ? "<h2>" + esc(h) + "</h2>" : "", tag = hosts.length > 1 ? "h3" : "h2", y = 0, m = 0, any = false;
        var mine = list.filter(function (e) { return e.host === h && (!year || String(e.d.y) === year); });
        mine.forEach(function (e, i) {
          if (e.d.y !== y) { out += (any ? "</div></div>" : "") + "<" + tag + ">" + e.d.y + "</" + tag + ">"; y = e.d.y; m = 0; any = false; }
          if (e.d.m !== m) { out += (any ? "</div></div>" : "") + '<div class="row month"><div class=name>' + MONTHS[e.d.m - 1] + "</div><div class=days>"; m = e.d.m; any = true; }
          var twin = [mine[i - 1], mine[i + 1]].some(function (o) { return o && brief(o.d) === brief(e.d); });
          out += '<a class=chip href="' + esc(e.a) + '" aria-label="' + long(e.d) + '">' + e.d.d + (twin && e.d.t ? ", " + e.d.t : "") + "</a>";
        });
        return mine.length ? out + "</div></div>" : "";
      }).join("");
    }
    el.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { year = b.getAttribute("data-y"); press(el, "data-y", year); draw(); } });
    draw();
  }

  /* Designs: a picture of the front page each time its look changed */
  function designs() {
    var list = read(), dir = base + "images/designs/" + path.replace(/\/lists\/designs\/index\.html$/, "").replace(/\//g, "_") + "/";
    var el = start("Designs", list.length === 1 ? "The one look we have for this site." : "How the front page changed over time. Click a picture to open the site as it was.", yearButtons(list)), year = "";
    function draw() {
      var y = 0;
      el.querySelector("#al-out").innerHTML = list.filter(function (e) { return !year || String(e.d.y) === year; }).map(function (e) {
        var seen = e.parts[1].match(/(\d{8}) to (\d{8})/), end = seen && when(seen[2]), head = e.d.y !== y;
        var out = head ? (y ? "</div>" : "") + "<h2>" + e.d.y + "</h2><div class=cards>" : "";
        y = e.d.y;
        return out + '<a class=card href="' + esc(e.a) + '"><span class=shot><img loading=lazy alt="" src="' + esc(dir + e.a.split("/")[0]) + '.jpg" onerror="this.remove()"></span><b>' + brief(e.d) + (end && brief(end) !== brief(e.d) ? " to " + brief(end) : "") + "</b></a>";
      }).join("") + (y ? "</div>" : "");
    }
    el.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { year = b.getAttribute("data-y"); press(el, "data-y", year); draw(); } });
    draw();
  }

  /* Overview pages keep their lists, with plain wording and a search box when they are long */
  function plain(info) {
    var kids = [], names = {}, strip = /\s*\((?:[^()]*\b(?:files?|captures?|captured|versions?|HTML|topics|pages?|items|cache)\b[^()]*|(?!(?:19|20)\d\d\))\d+)\)/gi;
    document.querySelectorAll('a[href*="frm"]').forEach(function (a) { var m = a.getAttribute("href").match(/^forums\/([a-z0-9]+frm\d+)\.html/); if (m) names[m[1]] = tidy(a.textContent); });
    document.querySelectorAll("h2,h3,ul,ol,table,p,.badges").forEach(function (n) {
      if (n.closest("#spg-archive-notice") || n.parentNode.closest("ul,ol,table")) return;
      if (n.tagName === "P" && !n.querySelector("img")) return;
      kids.push(n);
    });
    kids.forEach(function (n) {
      n.querySelectorAll("code").forEach(function (c) { if (n.tagName !== "TABLE") c.remove(); });
      n.querySelectorAll("small").forEach(function (c) { if (/https?:/.test(c.textContent)) c.remove(); });
      var walk = document.createTreeWalker(n, 4), t;
      while ((t = walk.nextNode())) {
        var v = t.nodeValue.replace(strip, "").replace(/^, captured (\d{4}-\d\d-\d\d) from .*$/, function (m, d) { return ", " + brief(when(d)); }).replace(/ - www\.ezboard\.com| @ (www\.)?ezboard\.com/g, "").replace(/\s*->\s*/g, ": ").replace(/\((\d{4}-\d\d-\d\d)\)|^(\d{4}-\d\d-\d\d)$/g, function (m, a, b) { return brief(when(a || b)); }).replace(/^\s*\u00b7\s*$/, " ");
        WORDS.forEach(function (w) { if (w[0].test(v.trim())) v = v.trim().replace(w[0], w[1]); });
        v = v.replace(/^Forum: (?:frm(\d+)|([a-z]))/, function (m, a, b) { return a ? "Forum " + a : b.toUpperCase(); });
        if (names[v.trim()]) v = names[v.trim()];
        if (/^[a-z]/.test(v) && /^all saved pages$/.test(v)) v = "All saved pages";
        t.nodeValue = v;
      }
      if (n.tagName === "UL" && n.children.length && [].every.call(n.children, function (li) { return /^\s*(\d{4}|[A-Z][a-z]{2} \d+, \d{4})\s*$/.test(li.textContent); })) {
        n.className = "chips";
        n.querySelectorAll("a").forEach(function (a) { a.className = "chip"; });
      }
    });
    var dud = 0;
    kids.forEach(function (n) { n.querySelectorAll("li").forEach(function (li) { if (EMPTY.test(li.textContent)) { li.setAttribute("data-dud", ""); dud++; } }); });
    var many = kids.reduce(function (s, n) { return s + n.querySelectorAll("li,tbody tr").length; }, 0) > 25;
    var el = start(info[0], info[1], many ? '<input type=search placeholder="Search this list" aria-label="Search this list">' + (dud ? '<button id=al-bad aria-pressed="false">Show ' + count(dud, "empty page", "empty pages") + "</button>" : "") : ""), out = el.querySelector("#al-out");
    kids.forEach(function (n) { if (!(n.tagName === "UL" && !n.children.length)) out.appendChild(n); });
    out.querySelectorAll("h2,h3").forEach(function (h) { var nx = h.nextElementSibling; if (!nx || (nx.tagName === "H2" && h.tagName === "H2")) h.remove(); });
    if (many) {
      var none = document.createElement("p");
      none.className = "none"; none.hidden = true; none.textContent = "Nothing matches. Try a shorter word.";
      out.appendChild(none);
      var box = el.querySelector("input"), show = el.querySelector("#al-bad");
      var sift = function () {
        var words = box.value.toLowerCase().split(/\s+/).filter(Boolean), any = false;
        out.querySelectorAll("li,tbody tr").forEach(function (li) { var s = li.textContent.toLowerCase(); li.hidden = (li.hasAttribute("data-dud") && show.getAttribute("aria-pressed") !== "true") || !words.every(function (w) { return s.indexOf(w) >= 0; }); any = any || !li.hidden; });
        out.querySelectorAll("ul,ol").forEach(function (u) { var h = u.previousElementSibling, off = !u.querySelector("li:not([hidden])"); u.hidden = off; if (h && /^H[23]$/.test(h.tagName)) h.hidden = off; });
        none.hidden = any;
      };
      box.oninput = sift;
      if (show) show.onclick = function () { show.setAttribute("aria-pressed", show.getAttribute("aria-pressed") !== "true"); sift(); };
      sift();
    }
  }

  function run() {
    var kind = path.match(/(all-versions|news-history|designs|spgtv-history)\/index\.html$/);
    var style = document.createElement("style");
    style.textContent = CSS;
    var info = PLAIN[path];
    if (/^south-park-x\/_Unrelated\/forum\/southparkx\.net\/index\.html$|^spgamesx\/forum\/index\.html$/.test(path)) kind = [0, "all-versions"];
    var list = kind ? read() : [];
    if (kind && (list.length || kind[1] === "all-versions" && undated(list).length)) {
      document.querySelectorAll("style,link[rel=stylesheet]").forEach(function (s) { if (!s.hasAttribute("data-spg")) s.remove(); });
      document.head.appendChild(style);
      ({ "all-versions": pages, "spgtv-history": pages, "news-history": news, designs: designs })[kind[1]]();
    } else if (info) {
      document.querySelectorAll("style,link[rel=stylesheet]").forEach(function (s) { if (!s.hasAttribute("data-spg")) s.remove(); });
      document.head.appendChild(style);
      plain(info);
    }
  }
  try { run(); } finally { document.documentElement.style.visibility = ""; if (window.SPG_TELL) window.SPG_TELL(); }
})();
