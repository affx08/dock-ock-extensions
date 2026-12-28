#!/usr/bin/env node
// Builds everything the marketplace serves, into dist/:
//   index.json                     what the app reads
//   packages/<id>-<version>.dockext  what it installs
//   files/<id>/…                   icons and screenshots
//   index.html, docs/…             the website
// Needs Qt's qsb tool for docks with a shader. Set QSB to its path if it isn't found.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { marked } from "marked";
import { check, describe, rules } from "./check.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const at = (...p) => path.join(root, ...p);
const dist = process.env.DIST || at("dist");
const site = JSON.parse(fs.readFileSync(at("site/site.json"), "utf8"));
const read = p => fs.readFileSync(p, "utf8");
const write = (p, data) => { fs.mkdirSync(path.dirname(path.join(dist, p)), { recursive: true }); fs.writeFileSync(path.join(dist, p), data) };
const escape = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const filesIn = dir => fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => path.relative(dir, path.join(e.parentPath, e.name))).sort();

// A plain zip. The same files always give the same bytes, so an unchanged extension keeps its checksum.
function zip(files) {
    const parts = [], directory = [];
    let offset = 0;
    for (const [name, data] of files) {
        const packed = zlib.deflateRawSync(data, { level: 9 }), n = Buffer.from(name), head = Buffer.alloc(26);
        head.writeUInt16LE(20, 0); head.writeUInt16LE(0x800, 2); head.writeUInt16LE(8, 4);   // version, UTF-8 names, deflate
        head.writeUInt16LE(0, 6); head.writeUInt16LE(0x21, 8);                               // 1 January 1980
        head.writeUInt32LE(zlib.crc32(data), 10); head.writeUInt32LE(packed.length, 14); head.writeUInt32LE(data.length, 18); head.writeUInt16LE(n.length, 22);
        parts.push(Buffer.from("PK\x03\x04"), head, n, packed);
        const more = Buffer.alloc(14);
        more.writeUInt32LE((0o100644 << 16) >>> 0, 6); more.writeUInt32LE(offset, 10);
        directory.push(Buffer.from("PK\x01\x02"), Buffer.from([20, 3]), head, more, n);   // made on Unix, so the mode counts
        offset += 30 + n.length + packed.length;
    }
    const dir = Buffer.concat(directory), end = Buffer.alloc(18);
    end.writeUInt16LE(files.length, 4); end.writeUInt16LE(files.length, 6); end.writeUInt32LE(dir.length, 8); end.writeUInt32LE(offset, 12);
    return Buffer.concat([...parts, dir, Buffer.from("PK\x05\x06"), end]);
}

function compileShader(source, out) {
    // What --qt6 stands for; the qsb in Ubuntu 24.04 doesn't know that option yet.
    const tools = [process.env.QSB, "qsb", "/usr/lib/qt6/bin/qsb", "/usr/lib64/qt6/bin/qsb"].filter(Boolean);
    for (const tool of tools)
        try { return execFileSync(tool, ["--glsl", "100 es,120,150", "--hlsl", "50", "--msl", "12", "-o", out, source], { stdio: ["ignore", "ignore", "pipe"] }) }
        catch (e) { if (e.code !== "ENOENT") throw new Error(`${source}: ${e.stderr}`) }
    throw new Error("Docks with a shader need Qt's qsb tool (Ubuntu: qt6-shader-baker)");
}

function lastChange(dir) {
    try { return execFileSync("git", ["log", "-1", "--format=%cI", "--", dir], { cwd: root, encoding: "utf8" }).trim().slice(0, 10) } catch { return "" }
}

fs.rmSync(dist, { recursive: true, force: true });

// ---- extensions -----------------------------------------------------------------------------------------
const extensions = [];
for (const id of fs.readdirSync(at("extensions")).sort()) {
    const dir = at("extensions", id), { manifest, notes } = check(dir), wrong = notes.filter(n => n.error);
    if (wrong.length || manifest.id !== id) throw new Error(`${id}: ${wrong.map(describe).join("; ") || "the folder's name isn't the id"}`);
    const files = filesIn(dir).filter(f => !f.endsWith(".qsb")).map(f => [f, fs.readFileSync(path.join(dir, f))]);
    for (const dock of manifest.docks ?? []) {
        if (!dock.style.shader) continue;
        const tmp = fs.mkdtempSync(path.join(root, ".qsb-"));
        try {
            compileShader(path.join(dir, dock.style.shader), path.join(tmp, "out.qsb"));
            files.push([dock.style.shader + ".qsb", fs.readFileSync(path.join(tmp, "out.qsb"))]);
        } finally { fs.rmSync(tmp, { recursive: true }) }
    }
    const pack = zip(files), name = `packages/${id}-${manifest.version}.dockext`;
    write(name, pack);
    // The checksum in the name lets browsers keep a picture for good.
    const publish = f => {
        const data = fs.readFileSync(path.join(dir, f)), hash = crypto.createHash("sha256").update(data).digest("hex").slice(0, 10);
        const out = `files/${id}/${path.basename(f, path.extname(f)).replace(/[^\w-]+/g, "-")}-${hash}${path.extname(f).toLowerCase()}`;
        write(out, data);
        return out;
    };
    extensions.push({
        ...manifest, permissions: manifest.permissions ?? [], icon: publish(manifest.icon), screenshots: (manifest.screenshots ?? []).map(publish),
        package: name, sha256: crypto.createHash("sha256").update(pack).digest("hex"), size: pack.length, updated: lastChange(dir)
    });
}
write("index.json", JSON.stringify({ version: 1, extensions, withdrawn: JSON.parse(read(at("withdrawn.json"))) }));

// ---- website ------------------------------------------------------------------------------------------------
const table = (head, rows) => `| ${head.join(" | ")} |\n| ${head.map(() => "---").join(" | ")} |\n${rows.map(r => `| ${r.join(" | ")} |`).join("\n")}`;
const names = JSON.parse(read(at("docs/dock-words.json")));
const words = l => l.map(v => `\`${v}\``).join(", ");
// Lists that the checker enforces come from rules.json, so the docs can't disagree with it.
const fill = {
    repo: site.repo, apiVersion: rules.apiVersion, categories: rules.categories.join(", "), fileTypes: rules.fileTypes.join(", "),
    imports: words(rules.imports.filter(i => !["QtQuick", "DockOck.Api"].includes(i))),
    "limits.megabytes": rules.limits.totalBytes / 1048576,
    ...Object.fromEntries(Object.entries(rules.limits).map(([k, v]) => ["limits." + k, v])),
    permissions: table(["Permission", "What it allows"], Object.entries(rules.permissions).map(([k, p]) => [`\`${k}${p.takesHost ? ":<site>" : ""}\``, p.takesHost ? "Connect to the sites you name" : p.detail])),
    dockChoices: Object.entries(names.choices).map(([key, c]) => `### ${key}\n\n${c.about}\n\n${table(["Value", "What it looks like"], rules.dock[key].map((v, i) => [`\`${v}\`${i ? "" : " (normal)"}`, c.values[v] ?? missing(key + "." + v)]))}`).join("\n\n"),
    dockNumbers: table(["Setting", "From", "To", "What it does"], Object.entries(rules.dock.numbers).map(([k, [a, b]]) => [`\`${k}\``, a, b, names.numbers[k] ?? missing(k)])),
    dockSizes: table(["Setting", "From", "To", "What it does"], Object.entries(rules.dock.size).map(([k, [a, b]]) => [`\`${k}\``, a, b, names.size[k] ?? missing(k)]))
};
function missing(what) { throw new Error("docs/dock-words.json doesn't describe " + what) }

const slug = s => s.toLowerCase().replace(/<[^>]+>|&\w+;/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "");
marked.use({ renderer: {
    heading({ tokens, depth }) { const html = this.parser.parseInline(tokens); return `<h${depth} id="${slug(html)}">${html}</h${depth}>\n` },
    table(token) { const row = (cells, tag) => `<tr>${cells.map(c => `<${tag}>${this.parser.parseInline(c.tokens)}</${tag}>`).join("")}</tr>`; return `<div class="table"><table><thead>${row(token.header, "th")}</thead><tbody>${token.rows.map(r => row(r, "td")).join("")}</tbody></table></div>\n` },
    link({ href, tokens }) { return `<a href="${escape(href.replace(/^([\w-]+)\.md(#.*)?$/, "$1.html$2"))}">${this.parser.parseInline(tokens)}</a>` }
} });

const layout = read(at("site/layout.html"));
const page = (file, { title, description, body, kind }) => {
    const up = "../".repeat(file.split("/").length - 1);
    write(file, layout.replace(/\{\{(\w+)\}\}/g, (_, k) => ({ title: escape(title), description: escape(description), body, kind, up, repo: site.repo, issues: site.repo + "/issues", download: site.download ? `<a class="get" href="${escape(site.download)}">Get Dock-Ock</a>` : "" })[k] ?? ""));
};
const guides = site.docs.flatMap(g => g.pages);
for (const name of guides) {
    const text = read(at("docs", name + ".md")).replace(/\{\{([\w.]+)\}\}/g, (all, k) => fill[k] ?? missing(all));
    for (const [, link] of text.matchAll(/\]\(([\w-]+)\.md/g)) if (!guides.includes(link)) throw new Error(`${name}.md links to ${link}.md, which isn't there`);
    const title = /^# (.+)$/m.exec(text)[1], i = guides.indexOf(name), titleOf = n => /^# (.+)$/m.exec(read(at("docs", n + ".md")))[1];
    const nav = site.docs.map(g => `<p>${escape(g.title)}</p><ul>${g.pages.map(p => `<li><a href="${p}.html"${p === name ? ' aria-current="page"' : ""}>${escape(titleOf(p))}</a></li>`).join("")}</ul>`).join("");
    const next = guides[i + 1] ? `<a class="next" href="${guides[i + 1]}.html"><small>Next</small>${escape(titleOf(guides[i + 1]))}</a>` : "";
    page(`docs/${name}.html`, { title: `${title} · Dock-Ock`, description: `${title}: how to make widgets and docks for Dock-Ock`, kind: "docs", body: `<nav class="side" aria-label="Guides"><details open><summary>Guides</summary>${nav}</details></nav><script>if (matchMedia("(max-width: 60rem)").matches) document.querySelector(".side details").open = false</script><article>${marked.parse(text)}${next}</article>` });
}
write("docs/index.html", read(path.join(dist, "docs", guides[0] + ".html")));

const included = JSON.parse(read(at("site/included.json")));
page("index.html", { title: "Dock-Ock Marketplace", description: "Widgets and docks for Dock-Ock, the dock for KDE Plasma that you can make your own", kind: "store", body: read(at("site/store.html")).replace("{{included}}", included.map(i => `<li><b>${escape(i.name)}</b> ${escape(i.description)}</li>`).join("")) });
write("404.html", read(path.join(dist, "index.html")).replace(/<main[\s\S]*<\/main>/, '<main class="lost"><h1>This page isn’t here</h1><p><a href="./">Go to the marketplace</a></p></main>'));
for (const f of filesIn(at("site/static"))) write(f, fs.readFileSync(at("site/static", f)));
write("rules.json", read(at("rules.json")));
console.log(`${extensions.length} extensions, ${guides.length} guides → ${path.relative(process.cwd(), dist) || "."}`);
