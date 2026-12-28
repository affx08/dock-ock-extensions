// Builds the website: landing page, marketplace, playground and guides. Called by build.mjs.
import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { rules } from "./check.mjs";

const escape = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const json = v => JSON.stringify(v).replace(/</g, "\\u003c");
const plain = html => html.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const slug = s => plain(s).toLowerCase().replace(/[^\w]+/g, "-").replace(/^-|-$/g, "");
const list = v => v.map(x => `\`${x}\``).join(", ");
const table = (head, rows) => `| ${head.join(" | ")} |\n| ${head.map(() => "---").join(" | ")} |\n${rows.map(r => `| ${r.join(" | ")} |`).join("\n")}`;

// ---- code, coloured ------------------------------------------------------------------------------------------
const words = {
    qml: "import|as|property|readonly|required|signal|function|component|default|alias|const|let|var|if|else|for|while|return|new|true|false|null|undefined|typeof|bool|int|real|string|date|color",
    glsl: "layout|uniform|in|out|void|return|if|else|for|const|float|vec2|vec3|vec4|mat4|int|location|binding|std140"
};
words.js = words.qml; words.json = "true|false|null"; words.sh = "sudo";
export function colour(code, lang) {
    if (!words[lang]) return escape(code);
    const comment = lang === "sh" ? /#.*/ : lang === "json" ? /(?!)/ : /\/\/.*|\/\*[\s\S]*?\*\//;
    const token = new RegExp(`(?<c>${comment.source})|(?<s>"(?:[^"\\\\\\n]|\\\\.)*"|\`[^\`]*\`)|(?<k>\\b(?:${words[lang]})\\b(?!\\s*:))|(?<n>(?<![\\w#])-?\\d+(?:\\.\\d+)?\\b)|(?<t>\\b(?:[A-Z]\\w*)(?=[\\s.{]))|(?<p>\\b[\\w.]+(?=\\s*:(?!:)))`, "g");
    let out = "", last = 0;
    for (const m of code.matchAll(token)) {
        const kind = Object.entries(m.groups).find(([, v]) => v !== undefined)[0];
        const key = kind === "s" && lang === "json" && /^\s*:/.test(code.slice(m.index + m[0].length)) ? "p" : kind;
        out += escape(code.slice(last, m.index)) + `<span class="t-${key}">${escape(m[0])}</span>`;
        last = m.index + m[0].length;
    }
    return out + escape(code.slice(last));
}
const figure = (code, lang, title) => `<figure class="code${code.includes("\n") ? "" : " line"}">${title ? `<figcaption>${escape(title)}</figcaption>` : ""}<pre tabindex="0"><code>${colour(code, lang)}</code></pre><button type="button" data-copy="">Copy</button></figure>\n`;

export function buildSite({ at, dist, read, write, zip, filesIn, extensions, site }) {
    const repo = site.repo, byId = Object.fromEntries(extensions.map(e => [e.id, e]));
    let pages = 0;
    const layout = read(at("site/layout.html"));
    const page = (file, { title, description, body, kind = "", name = "", scripts = [], up = "../".repeat(file.split("/").length - 1) }) => {
        const values = {
            title: escape(title), description: escape(description), body, kind, page: name, up, repo, url: site.url, issues: repo + "/issues",
            dock: '<div id="dock"></div>\n<button type="button" id="away"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="13" width="15" height="4.5" rx="1.6"/><path d="M6 4.5l4 4 4-4"/></svg><span>Hide dock</span></button>', scripts: scripts.map(s => `<script type="module" src="${up}${s}"></script>`).join("\n"),
            download: site.download ? `<a class="button" href="${escape(site.download)}">Get Dock-Ock</a>` : ""
        };
        write(file, layout.replace(/\{\{(\w+)\}\}/g, (_, k) => values[k] ?? ""));
        pages++;
    };
    const search = [];

    // ---- trying on a dock from the marketplace ----------------------------------------------------------------
    const tryOn = e => {
        const dock = e.docks?.[0];
        if (!dock) return null;
        const files = {};
        if (dock.style.shader) { files.shader = `files/${e.id}/${path.basename(dock.style.shader)}`; write(files.shader, fs.readFileSync(at("extensions", e.id, dock.style.shader))) }
        return { id: e.id, name: e.name, about: e.description, style: dock.style, ...files };
    };
    const wear = (e, text = "Try it on") => `<button type="button" class="wear" data-try="${escape(JSON.stringify(tryOn(e)))}">${text}</button>`;
    const card = (e, up, level = "h3") => `<li class="card" data-id="${e.id}"><div class="shot"${e.docks ? ` data-live="${escape(JSON.stringify(tryOn(e)))}"` : ""}>${e.docks ? "" : `<img src="${up}${e.screenshots[0]}" alt="" loading="lazy">`}</div><${level}><a href="${up}marketplace/${e.id}.html">${escape(e.name)}</a></${level}><p>${escape(e.description)}</p>${e.docks ? wear(e) : ""}</li>`;
    const asks = e => e.permissions.length ? Object.entries(rules.permissions).map(([key, p]) => {
        const mine = e.permissions.filter(x => x.split(":")[0] === key);
        return mine.length ? `<li><b>${escape(p.title)}</b><span>${escape(p.takesHost ? "Connects to " + mine.map(x => x.slice(key.length + 1)).map(h => h === "*" ? "any site you name" : h).join(" and ") : p.detail)}</span></li>` : "";
    }).join("") : "<li><b>Nothing</b><span>It draws itself and remembers its own settings</span></li>";
    const ruleset = `<script type="application/json" id="dock-rules">${json(rules.dock)}</script>`;
    const play = {
        short: `<div class="play short"><div class="controls"></div><div class="row"><button type="button" class="button pop" data-surprise>Surprise me</button><a class="button" href="playground/">Open the playground</a></div>${ruleset}</div>`,
        full: `<div class="split"><div class="bench"><div class="tabs scroll" role="tablist" aria-label="What to change"></div><div class="controls"></div></div>
<div class="result"><h2>Keep it</h2><p>This is your dock as text. Put it in an <a href="../docs/first-dock.html">extension</a> to use it in the app, or send somebody the link.</p><p data-light hidden>The moving light isn’t part of it. That’s a <a href="../docs/dock-shaders.html">file of its own</a>.</p><figure class="code"><figcaption>extension.json</figcaption><pre tabindex="0" aria-label="Your dock’s style"><code></code></pre><button type="button" data-copy="">Copy</button></figure><div class="row"><button type="button" class="button quiet" data-link>Copy a link to it</button></div></div>${ruleset}</div>`
    };

    // ---- landing page -------------------------------------------------------------------------------------------
    const sample = `import QtQuick
import DockOck.Api as Api

Api.Widget {
    id: widget
    property int glasses: Api.Storage.get("glasses", 0)
    tooltip: glasses + " glasses today"

    onClicked: {
        glasses += 1
        Api.Storage.set("glasses", glasses)
    }

    Api.Tile {
        anchors.fill: parent
        Api.Ring {
            anchors.fill: parent
            anchors.margins: widget.size * 0.1
            value: widget.glasses / 8
            color: Api.Theme.blue
        }
        Api.Label {
            anchors.centerIn: parent
            text: widget.glasses
            font.pixelSize: widget.size * 0.4
        }
    }
}`;
    const featured = extensions.filter(e => e.docks);
    const home = {
        play: play.short, sample: figure(sample, "qml", "Tile.qml"), asks: `<ul>${asks(byId["dockock.weather"])}</ul>`,
        shelf: `<ul class="cards">${featured.map(e => card(e, "")).join("")}</ul>`,
        get: (site.download ? `<a class="button" href="${escape(site.download)}">Get Dock-Ock</a> ` : "") + `<a class="button${site.download ? " quiet" : ""}" href="marketplace/">Browse the marketplace</a> <a class="button quiet" href="docs/">Read the guides</a>` + `<small>${site.download ? "Runs" : "You can’t download Dock-Ock yet. It runs"} on <a href="docs/questions.html#which-linux-does-it-run-on">any Linux distribution</a> with KDE Plasma 6 and Wayland.</small>`,
        "cmd-new": figure("dock-ock ext new water-count", "sh"), "cmd-dev": figure("dock-ock ext dev water-count", "sh"), "cmd-check": figure("dock-ock ext check water-count", "sh")
    };
    page("index.html", {
        title: "Dock-Ock, the dock that changes its skin", description: "A dock for KDE Plasma that you can make your own: pick its shape, what it’s made of and how it moves, and add widgets other people made.",
        name: "home", scripts: ["home.js", "play.js", "cards.js"],
        // The app's links to an extension look like #/its-id.
        body: `<script>if (location.hash.startsWith("#/")) location.replace("marketplace/" + encodeURIComponent(location.hash.slice(2)) + ".html")</script>\n` + read(at("site/home.html")).replace(/\{\{([\w-]+)\}\}/g, (all, k) => home[k] ?? missing(all))
    });
    const more = extensions.map(tryOn).filter(Boolean).map(d => { const c = v => typeof v === "object" ? v.light : v; return { ...d, colours: [c(d.style.color) ?? "#DDDDE4", c(d.style.indicatorColor ?? d.style.glow ?? d.style.border) ?? "#FFFFFF"].map(v => v.slice(0, 7)) } });
    page("playground/index.html", { title: "Playground · Dock-Ock", description: "Play with a working dock: change its shape, what it’s made of, how it moves and what’s in it.", name: "playground", scripts: ["picker.js", "play.js"], body: read(at("site/playground.html")).replace("{{play}}", play.full).replace("{{more}}", escape(JSON.stringify(more))) });
    search.push({ title: "Playground", page: "Playground", text: "Play with a working dock and build your own style", url: "playground/", first: true });

    // ---- marketplace -----------------------------------------------------------------------------------------------
    const included = JSON.parse(read(at("site/included.json"))), categories = rules.categories.filter(c => c !== "Docks" && extensions.some(e => e.category === c));
    const order = [...extensions].sort((a, b) => b.updated.localeCompare(a.updated) || !!b.widgets - !!a.widgets || a.name.localeCompare(b.name));
    page("marketplace/index.html", {
        title: "Marketplace · Dock-Ock", description: "Widgets and docks for Dock-Ock, each one looked at by a person before it’s listed.", name: "marketplace", scripts: ["market.js", "cards.js"],
        body: `<section class="band market"><header><div><h1>Marketplace</h1><p>Widgets and docks to add to yours. To install one, open Dock-Ock’s settings, choose Marketplace, and look for its name.</p></div></header>
<form class="filter" role="search"><input type="search" name="q" placeholder="Find a widget or a dock" aria-label="Find a widget or a dock" autocomplete="off">
<fieldset class="chips"><legend class="skip">Show</legend>${[["", "Everything"], ["widgets", "Widgets"], ["docks", "Docks"]].map(([v, t]) => `<label><input type="radio" name="kind" value="${v}"${v ? "" : " checked"}><span>${t}</span></label>`).join("")}</fieldset>
<select name="category" aria-label="Category"><option value="">All categories</option>${categories.map(c => `<option>${c}</option>`).join("")}</select></form>
<ul class="cards" id="grid">${order.map(e => card(e, "../", "h2")).join("")}</ul><p class="nothing" role="status" hidden></p>
<script type="application/json" id="extensions">${json(extensions.map(e => ({ id: e.id, words: [e.name, e.description, e.author.name, e.category, ...(e.widgets ?? []).map(w => w.name)].join(" ").toLowerCase(), widgets: !!e.widgets, docks: !!e.docks, category: e.category })))}</script>
<div class="invite"><div><h2>Something missing?</h2><p>Make it. A widget is a folder with a few small files, and the guides start from nothing.</p></div><a class="button" href="../docs/first-widget.html">Make your first widget</a></div>
<div class="included"><h2>Already in Dock-Ock</h2><ul>${included.map(i => `<li><b>${escape(i.name)}.</b> ${escape(i.description)}</li>`).join("")}</ul></div></section>`
    });
    search.push({ title: "Marketplace", page: "Marketplace", text: "Widgets and docks to add to yours", url: "marketplace/", first: true });
    const date = d => d ? new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
    for (const e of extensions) {
        const prefs = (e.widgets ?? []).flatMap(w => w.preferences ?? []), url = `marketplace/${e.id}.html`;
        const holds = [e.widgets && (e.widgets.length === 1 ? "Widget" : e.widgets.length + " widgets"), e.docks && (e.docks.length === 1 ? "Dock" : e.docks.length + " docks")].filter(Boolean).join(", ");
        page(url, {
            title: `${e.name} · Dock-Ock`, description: e.description, name: "marketplace", scripts: ["market.js"],
            body: `<section class="band ext"><a class="back" href="./">All extensions</a><div class="intro"><img src="../${e.icon}" width="112" height="112" alt=""><div><h1>${escape(e.name)}</h1><p>${escape(e.description)}</p></div></div>
<div class="cols"><div>${e.docks ? `<p>${wear(e, "Try it on this page").replace('class="wear"', 'class="button"')}</p><h2>In Dock-Ock</h2>` : ""}<div class="big">${e.screenshots.map(s => `<img src="../${s}" alt="${escape(e.name)} in a dock">`).join("")}</div>
${prefs.length ? `<h2>What you can change</h2><ul class="plain">${prefs.map(p => `<li><b>${escape(p.title)}</b>${p.options ? `<span>${escape(p.options.map(o => o.title).join(", "))}</span>` : ""}</li>`).join("")}</ul>` : ""}
<h2>What it may do</h2><ul class="plain">${asks(e)}</ul></div>
<aside><h2>Install it</h2><ol class="steps"><li>Open Dock-Ock’s settings</li><li>Choose <b>Marketplace</b></li><li>Find <b>${escape(e.name)}</b> and press <b>Install</b></li></ol>
<h2>About</h2><dl><dt>By</dt><dd>${escape(e.author.name)}</dd><dt>Kind</dt><dd>${holds}</dd><dt>Category</dt><dd>${escape(e.category)}</dd><dt>Version</dt><dd>${e.version}</dd><dt>Updated</dt><dd>${date(e.updated)}</dd><dt>License</dt><dd>${escape(e.license)}</dd><dt>Size</dt><dd>${Math.max(1, Math.round(e.size / 1024))} KB</dd></dl>
<h2>See more</h2><p><a href="${repo}/tree/main/extensions/${e.id}">Read its code</a></p><p><a href="${repo}/commits/main/extensions/${e.id}">Every change to it</a></p><p><a href="${repo}/issues/new?title=${encodeURIComponent(e.name + ": ")}">Report a problem</a></p></aside></div></section>`
        });
        search.push({ title: e.name, page: e.docks ? "Dock" : "Widget", text: e.description, url });
    }

    // ---- guides ------------------------------------------------------------------------------------------------------
    // Lists that the checker enforces come from rules.json, so the guides can't disagree with it.
    const names = JSON.parse(read(at("docs/dock-words.json")));
    const fill = {
        repo, apiVersion: rules.apiVersion, categories: rules.categories.join(", "), fileTypes: rules.fileTypes.join(", "),
        imports: list(rules.imports.filter(i => !["QtQuick", "DockOck.Api"].includes(i))), "limits.megabytes": rules.limits.totalBytes / 1048576, "size.icon": rules.dock.size.icon.join(" to "),
        ...Object.fromEntries(Object.entries(rules.limits).map(([k, v]) => ["limits." + k, v])),
        notyet: site.download ? "" : "**Dock-Ock can’t be downloaded yet.** Until it can, you can read these guides, [download the starter files](resources.md) and design a dock in the [playground](../playground/). To run a widget, you need the app.",
        canget: site.download ? `Yes. [Get Dock-Ock](${site.download}).` : "Not yet. The marketplace, these guides and the [playground](../playground/) are already open, so you can look around and try docks in your browser.",
        permissions: table(["Permission", "What it allows"], Object.entries(rules.permissions).map(([k, p]) => [`\`${k}${p.takesHost ? ":<site>" : ""}\``, p.takesHost ? "Connect to the sites you name" : p.detail])),
        codeRules: ["error", "warning"].map(level => `### ${level === "error" ? "Must fix" : "Advice"}\n\n${rules.code.filter(r => r.level === level).map(r => "- " + r.message.replace(/</g, "&lt;")).join("\n")}`).join("\n\n"),
        dockChoices: Object.entries(names.choices).map(([key, c]) => `### ${key}\n\n${c.about}\n\n${table(["Value", "What it looks like"], rules.dock[key].map((v, i) => [`\`${v}\`${i ? "" : " (normal)"}`, c.values[v] ?? missing(key + "." + v)]))}`).join("\n\n"),
        dockNumbers: table(["Setting", "From", "To", "What it does"], Object.entries(rules.dock.numbers).map(([k, [a, b]]) => [`\`${k}\``, a, b, names.numbers[k] ?? missing(k)])),
        dockSizes: table(["Setting", "From", "To", "What it does"], Object.entries(rules.dock.size).map(([k, [a, b]]) => [`\`${k}\``, a, b, names.size[k] ?? missing(k)]))
    };
    // {{code:file|first line|last line}} quotes a real extension or one in docs/examples, so an example can't fall behind its code.
    const quote = (file, from, to) => {
        const lines = read(at(fs.existsSync(at("extensions", file)) ? "extensions" : "docs/examples", file)).split("\n"), a = lines.findIndex(l => l.includes(from)), exact = /^[\s^\]})]*,?$/.test(to), end = to.replace("^", "");
        const b = lines.findIndex((l, i) => i >= a && (exact ? l === end : l.includes(to)));
        if (a < 0 || b < 0) throw new Error(`docs: “${a < 0 ? from : to}” isn't in ${file}`);
        const part = lines.slice(a, b + 1), indent = Math.min(...part.filter(l => l.trim()).map(l => l.search(/\S/)));
        return "```" + ({ js: "js", json: "json", frag: "glsl" }[file.split(".").pop()] ?? "qml") + " " + path.basename(file) + "\n" + part.map(l => l.slice(indent)).join("\n") + "\n```";
    };
    const guides = site.docs.flatMap(g => g.pages), source = {}, titles = {};
    for (const name of guides) {
        source[name] = read(at("docs", name + ".md")).replace(/\{\{code:([^|]+)\|([^|]+)\|(.*?)\}\}(?!\})/g, (_, f, a, b) => quote(f, a, b)).replace(/\{\{([\w.]+)\}\}/g, (all, k) => fill[k] ?? missing(all));
        titles[name] = /^# (.+)$/m.exec(source[name])[1];
    }
    for (const f of filesIn(at("docs")).filter(f => f.endsWith(".md"))) if (!guides.includes(f.slice(0, -3))) throw new Error(`docs/${f} isn't listed in site.json`);

    let toc = [], here = "";
    marked.use({ renderer: {
        heading({ tokens, depth }) {
            const html = this.parser.parseInline(tokens), id = slug(html);
            if (depth === 1) return `<h1>${html}</h1>\n`;
            toc.push({ id, html, depth });
            return `<h${depth} id="${id}">${html}<a class="hash" href="#${id}" aria-label="Link to this part">#</a></h${depth}>\n`;
        },
        table(token) { const names = token.header.map(c => plain(this.parser.parseInline(c.tokens))), row = (cells, tag) => `<tr>${cells.map((c, i) => `<${tag}${tag === "td" && i > 0 && cells.length > 2 ? ` data-name="${escape(names[i])}"` : ""}>${this.parser.parseInline(c.tokens)}</${tag}>`).join("")}</tr>`; return `<div class="table" tabindex="0"><table><thead>${row(token.header, "th")}</thead><tbody>${token.rows.map(r => row(r, "td")).join("")}</tbody></table></div>\n` },
        code({ text, lang = "" }) { const [kind, title] = lang.split(" "); return figure(text, kind, title) },
        image({ href, text }) {
            if (href.startsWith("pic:")) {
                const file = `guides/${href.slice(4)}.png`, png = fs.readFileSync(at("site/static", file));
                const [w, h] = [png.readUInt32BE(16) / 2, png.readUInt32BE(20) / 2];
                return `<img src="../${file}" width="${w}" height="${h}" alt="${escape(text)}"${w < 200 ? ' class="small"' : ""}>`;
            }
            const e = byId[href.slice(5)] ?? missing(href); return `<img src="../${e.screenshots[0]}" alt="${escape(text)}">`;
        },
        paragraph({ tokens }) { const html = this.parser.parseInline(tokens); return html.startsWith("<img") ? `<figure class="shotpic">${html}</figure>\n` : `<p>${html}</p>\n` },
        link({ href, tokens }) {
            const guide = /^([\w-]+)\.md(#.*)?$/.exec(href);
            if (guide && !guides.includes(guide[1])) throw new Error(`${here}.md links to ${guide[1]}.md, which isn't there`);
            return `<a href="${escape(guide ? guide[1] + ".html" + (guide[2] ?? "") : href)}">${this.parser.parseInline(tokens)}</a>`;
        }
    } });
    const links = text => `<ul class="links">${text.split(";").map(l => { const [name, about] = l.split("|"); return `<li><a href="${name}.html"><b>${escape(titles[name] ?? missing(name))}</b><span>${escape(about)}</span></a></li>` }).join("")}</ul>`;
    for (const [i, name] of guides.entries()) {
        here = name; toc = [];
        const html = marked.parse(source[name].replace(/\{\{links:([^}]+)\}\}/g, (_, t) => links(t)).replace(/\{\{try:([\w.-]+)\}\}/g, (_, id) => `<p><a href="../marketplace/${id}.html">Try ${escape(byId[id].name)} on</a> while you read.</p>`));
        if (html.includes("{{")) throw new Error(`${name}.md has something that wasn't filled in`);
        const group = site.docs.find(g => g.pages.includes(name)), description = plain((/<p>([\s\S]+?)<\/p>/.exec(html) ?? [])[1] ?? titles[name]).slice(0, 180);
        const nav = site.docs.map(g => `<p>${escape(g.title)}</p><ul>${g.pages.map(p => `<li><a href="${p}.html"${p === name ? ' aria-current="page"' : ""}>${escape(titles[p].replace("Example: ", ""))}</a></li>`).join("")}</ul>`).join("");
        const before = group.before && name !== group.before ? `<p class="before">New to this? Do <a href="${group.before}.html">${escape(titles[group.before])}</a> first.</p>` : "";
        const step = (n, word) => guides[n] ? `<a href="${guides[n]}.html"><small>${word}</small><b>${escape(titles[guides[n]])}</b></a>` : "";
        const contents = toc.length > 1 ? `<nav class="here" aria-label="On this page"><p>On this page</p>${toc.map(t => `<a href="#${t.id}"${t.depth > 2 ? ' class="sub"' : ""}>${t.html.replace(/<\/?a[^>]*>/g, "")}</a>`).join("")}</nav>` : "";
        const body = `<nav class="side" aria-label="Guides"><details open><summary>All guides</summary>${nav}</details></nav><script>if (matchMedia("(max-width: 64rem)").matches) document.querySelector(".side details").open = false</script>
<div class="sheet"><article>${html.replace("</h1>\n", "</h1>\n" + before)}<nav class="steps-nav" aria-label="More guides">${step(i - 1, "Before this")}${step(i + 1, "Next")}</nav><p class="edit">Something wrong or unclear? <a href="${repo}/edit/main/docs/${name}.md">Suggest a change to this page</a></p></article>${contents}</div>`;
        const options = { title: `${titles[name]} · Dock-Ock`, description, kind: "docs", name: "guides", scripts: ["docs.js"], body };
        page(`docs/${name}.html`, options);
        if (!i) page("docs/index.html", options);
        search.push({ title: titles[name], page: titles[name], text: description, url: `docs/${name}.html`, first: i < 3 });
        const parts = html.split(/<h[23] id="([^"]+)">/);
        for (let p = 1; p < parts.length; p += 2) search.push({ title: plain(parts[p + 1].split("<a class=\"hash\"")[0]), page: titles[name], text: plain(parts[p + 1].replace(/^[\s\S]*?<\/h[23]>/, "").replace(/<button[\s\S]*?<\/button>/g, " ").replace(/<\/(td|th|li|p)>/g, " ")).replace(/\s+/g, " ").trim().slice(0, 600), url: `docs/${name}.html#${parts[p]}` });
    }
    for (const [old, now] of [...Object.entries(site.moved).map(([a, b]) => [`docs/${a}.html`, b + ".html"]), ["builder/index.html", "../playground/"]]) write(old, `<!doctype html><meta charset="utf-8"><title>Moved</title><meta http-equiv="refresh" content="0; url=${now}"><link rel="canonical" href="${now}"><a href="${now}">This page has moved</a>`);
    write("search.json", JSON.stringify(search));

    // For language models: the list of pages, and all guides in one file.
    const text = name => source[name].replace(/\{\{links:([^}]+)\}\}/g, (_, t) => t.split(";").map(l => { const [n, about] = l.split("|"); return `- [${titles[n]}](${n}.md): ${about}` }).join("\n")).replace(/\{\{try:[^}]+\}\}\n*/g, "").replace(/!\[[^\]]*\]\((?:shot|pic):[^)]+\)\n*/g, "").replace(/\]\(([\w-]+)\.md/g, `](${site.url}docs/$1.html`);
    write("llms.txt", `# Dock-Ock\n\n> A dock for KDE Plasma 6. People make widgets in QML and dock styles in JSON, and share them in a marketplace.\n\nAll guides in one file: ${site.url}llms-full.txt\n\n${site.docs.map(g => `## ${g.title}\n\n${g.pages.map(p => `- [${titles[p]}](${site.url}docs/${p}.html)`).join("\n")}`).join("\n\n")}\n`);
    write("llms-full.txt", guides.map(text).join("\n\n---\n\n"));

    // ---- downloads and the rest ------------------------------------------------------------------------------------------
    for (const [kind, id, title] of [["widget", "my-widget", "My widget"], ["dock", "my-dock", "My dock"]]) {
        const dir = at("templates", kind);
        write(`downloads/${kind}-starter.zip`, zip([...filesIn(dir).map(f => [`${id}/${f}`, Buffer.from(read(path.join(dir, f)).replaceAll("{{slug}}", id).replaceAll("{{title}}", title))]), [`${id}/icon.png`, fs.readFileSync(at("templates/icon.png"))]]));
    }
    write("downloads/icon-template.svg", read(at("templates/icon-template.svg")));
    page("404.html", { title: "Page not found · Dock-Ock", description: "This page isn’t here", up: site.url, body: `<section class="lost"><h1>This page isn’t here</h1><p>It may have moved, or the address has a mistake in it.</p><p class="go"><a class="button" href="${site.url}">Go to the start</a> <a class="button quiet" href="${site.url}marketplace/">Browse the marketplace</a></p></section>` });
    for (const f of filesIn(at("site/static"))) write(f, fs.readFileSync(at("site/static", f)));
    write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["", "marketplace/", "playground/", ...extensions.map(e => `marketplace/${e.id}.html`), ...guides.map(g => `docs/${g}.html`)].map(u => `<url><loc>${site.url}${u}</loc></url>`).join("")}</urlset>\n`);
    return pages;
}
function missing(what) { throw new Error("The website needs something that isn't there: " + what) }
