#!/usr/bin/env node
// Checks extensions against rules.json, with the same rules and wording as `dock-ock ext check`.
//   node tools/check.mjs [folder...]     (default: every folder in extensions/)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const rules = JSON.parse(fs.readFileSync(path.join(here, "../rules.json"), "utf8"));
const limits = rules.limits;

const isObject = v => v !== null && typeof v === "object" && !Array.isArray(v);
const object = v => isObject(v) ? v : {};
const list = v => Array.isArray(v) ? v : [];
const str = v => typeof v === "string" ? v : "";
const int = v => Number.isInteger(v) ? v : 0;
const matches = (rule, value) => new RegExp(rules[rule], "u").test(value);
const suffix = p => path.posix.basename(p).includes(".") ? p.slice(p.lastIndexOf(".") + 1) : "";
const isFile = p => { try { return fs.statSync(p).isFile() } catch { return false } };
const outside = p => path.posix.isAbsolute(p) || path.posix.normalize(p).startsWith("..");

// Removes comments but keeps line breaks and strings, so reported line numbers stay right.
function withoutComments(s) {
    let out = "", quote = "";
    for (let i = 0; i < s.length; i++) {
        const c = s[i], next = s[i + 1] ?? "";
        if (quote) {
            out += c;
            if (c === "\\" && next) { out += next; i++ }
            else if (c === quote || (c === "\n" && quote !== "`")) quote = "";
        } else if (c === "/" && next === "/") {
            while (i < s.length && s[i] !== "\n") i++;
            if (i < s.length) out += "\n";
        } else if (c === "/" && next === "*") {
            for (i += 2; i < s.length && !(s[i] === "*" && s[i + 1] === "/"); i++) if (s[i] === "\n") out += "\n";
            i++;
            out += " ";
        } else {
            if (c === '"' || c === "'" || c === "`") quote = c;
            out += c;
        }
    }
    return out;
}

export function checkDock(style, dir) {
    const rule = rules.dock, out = [];
    if (!isObject(style) || !Object.keys(style).length) return ["style is missing"];
    const number = (key, v, [from, to]) => { if (typeof v !== "number" || v < from || v > to) out.push(`${key} must be a number from ${from} to ${to}`) };
    const color = v => v === "accent" || matches("colorPattern", str(v));
    for (const key of Object.keys(style).sort()) {
        const v = style[key];
        if (Array.isArray(rule[key]) && key !== "colors" && key !== "files") {
            if (!rule[key].includes(v)) out.push(`${key} must be one of: ${rule[key].join(", ")}`);
        } else if (rule.colors.includes(key)) {
            if (!color(v) && !(isObject(v) && color(v.light) && color(v.dark)))
                out.push(`${key} must be a colour like #336699, "accent", or {"light": …, "dark": …}`);
        } else if (Object.hasOwn(rule.numbers, key)) {
            number(key, v, rule.numbers[key]);
        } else if (key === "size") {
            for (const n of Object.keys(object(v)).sort())
                if (Object.hasOwn(rule.size, n)) number("size." + n, v[n], rule.size[n]);
                else out.push(`size.${n} isn't known`);
        } else if (rule.files.includes(key)) {
            const p = str(v), types = key === "shader" ? ["frag"] : ["png", "webp", "jpg", "svg"];
            if (!p || outside(p) || !types.includes(suffix(p))) out.push(`${key} must be a ${types.join("/")} file in this folder`);
            else if (!isFile(path.join(dir, p))) out.push(`${key} doesn't exist: ${path.posix.normalize(p)}`);
        } else {
            out.push(`"${key}" isn't a known style setting`);
        }
    }
    return out;
}

/** @returns {{manifest: object, notes: {error: boolean, text: string, file: string, line: number}[]}} */
export function check(dir) {
    const notes = [], code = [], qmldirs = [];
    const note = (error, text, file = "", line = 0) => notes.push({ error, text, file, line });
    const wrong = text => note(true, text, "extension.json");

    const manifestPath = path.join(dir, "extension.json");
    if (!isFile(manifestPath) || fs.statSync(manifestPath).size > 256 * 1024) {
        note(true, "There is no extension.json in this folder");
        return { manifest: {}, notes };
    }
    let m;
    try { m = JSON.parse(fs.readFileSync(manifestPath, "utf8")) } catch (e) { m = e }
    if (!isObject(m) || m instanceof Error) {
        note(true, "This isn't valid JSON" + (m instanceof Error ? ": " + m.message : ""), "extension.json");
        return { manifest: {}, notes };
    }

    // ---- files
    let total = 0, count = 0;
    const walk = rel => {
        for (const entry of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
            const p = path.posix.join(rel, entry.name);
            if (entry.isSymbolicLink()) { note(true, "Links to other files aren't allowed", p); continue }
            if (entry.isDirectory()) {
                if (entry.name.startsWith(".")) note(true, "Hidden folders aren't allowed", p);
                walk(p);
                continue;
            }
            count++;
            if (entry.isFile()) total += fs.statSync(path.join(dir, p)).size;
            if (!entry.isFile() || (!rules.bareFiles.includes(entry.name) && !rules.fileTypes.includes(suffix(p).toLowerCase())))
                note(true, "This type of file isn't allowed. Allowed types: " + rules.fileTypes.join(", "), p);
            else if (["qml", "js"].includes(suffix(p))) code.push(p);
            if (entry.name === "qmldir") qmldirs.push(p);
            if (suffix(p) === "qsb" && !fs.existsSync(path.join(dir, p.slice(0, -4)))) note(true, "Compiled shaders need their source next to them (the .frag file)", p);
        }
    };
    walk("");
    if (count > limits.files) note(true, `There are ${count} files; the most allowed is ${limits.files}`);
    if (total > limits.totalBytes) note(true, `The folder is ${(total / 1048576).toFixed(1)} MB; the most allowed is ${limits.totalBytes / 1048576} MB`);

    // ---- extension.json
    const file = (v, what, types) => {
        const p = str(v);
        if (!p || outside(p)) return wrong(what + " must be a file in this folder"), false;
        if (!isFile(path.join(dir, p))) return wrong(`${what} doesn't exist: ${p}`), false;
        if (!types.includes(suffix(p).toLowerCase())) return wrong(`${what} must be one of these types: ${types.join(", ")}`), false;
        return true;
    };
    const text = (o, key, what, max = 0) => {
        const v = str(o[key]).trim();
        if (key in o && typeof o[key] !== "string") wrong(what + " must be text");
        else if (!v) wrong(what + " is missing");
        else if (max && v.length > max) wrong(`${what} is too long (${v.length} characters, the most is ${max})`);
    };
    if (!matches("idPattern", str(m.id))) wrong("id must look like yourname.widget-name, in lower case");
    if (!matches("versionPattern", str(m.version))) wrong("version must look like 1.0.0");
    if (int(m.apiVersion) < 1) wrong(`apiVersion is missing. Use ${rules.apiVersion}`);
    else if (m.apiVersion > rules.apiVersion) wrong("This needs a newer version of Dock-Ock");
    text(m, "name", "name", limits.name);
    text(m, "description", "description", limits.description);
    text(m, "license", "license");
    text(object(m.author), "name", "author.name", limits.name);
    if (!rules.categories.includes(m.category)) wrong("category must be one of: " + rules.categories.join(", "));
    if (file(m.icon, "icon", ["png", "svg", "webp"]) && fs.statSync(path.join(dir, m.icon)).size > limits.iconBytes) wrong(`icon is too big. Keep it under ${limits.iconBytes / 1024} KB`);
    if (list(m.screenshots).length > limits.screenshots) wrong(`There can be at most ${limits.screenshots} screenshots`);
    for (const s of list(m.screenshots)) file(s, "screenshot", ["png", "jpg", "jpeg", "webp"]);

    if ("permissions" in m && !Array.isArray(m.permissions)) wrong("permissions must be a list");
    for (const v of list(m.permissions)) {
        const p = str(v), colon = p.indexOf(":"), name = colon < 0 ? p : p.slice(0, colon), host = colon < 0 ? "" : p.slice(colon + 1);
        const known = Object.hasOwn(rules.permissions, name) ? rules.permissions[name] : null;
        if (!known) wrong(`There is no "${p}" permission. Available: ${Object.keys(rules.permissions).sort().join(", ")}`);
        else if (known.takesHost && !matches("hostPattern", host)) wrong(`"${p}" must name one site, like network:api.example.com`);
        else if (!known.takesHost && colon >= 0) wrong(`"${name}" doesn't take anything after the colon`);
        else if (host === "*") note(false, "\"network:*\" lets the extension reach any site. Reviewers accept it only when people choose the address themselves", "extension.json");
    }

    const widgets = list(m.widgets), docks = list(m.docks);
    if (!widgets.length && !docks.length) wrong("Add at least one widget or dock");
    if (widgets.length > limits.widgets || docks.length > limits.docks) wrong("There are too many widgets or docks in one extension");
    const common = (o, what, seen) => {
        const id = str(o.id);
        if (!matches("partIdPattern", id)) wrong(`Every ${what} needs an id in lower case, like "clock"`);
        else if (seen.has(id)) wrong(`Two entries share the ${what} id "${id}"`);
        seen.add(id);
        text(o, "name", what + " name", limits.name);
    };
    let seen = new Set();
    for (const v of widgets) {
        const w = object(v);
        common(w, "widget", seen);
        file(w.tile, "tile", ["qml"]);
        if ("panel" in w) file(w.panel, "panel", ["qml"]);
        if ("span" in w && (int(w.span) < 1 || int(w.span) > limits.span)) wrong(`span must be a whole number from 1 to ${limits.span}`);
        preferences(list(w.preferences));
    }
    seen = new Set();
    for (const v of docks) {
        const d = object(v);
        common(d, "dock", seen);
        for (const e of checkDock(d.style, dir)) wrong(`dock "${str(d.id)}": ${e}`);
    }
    function preferences(all) {
        if (all.length > limits.preferences) wrong(`There can be at most ${limits.preferences} preferences`);
        const keys = new Set();
        for (const v of all) {
            const p = object(v), key = str(p.key), type = str(p.type), def = p.default;
            if (!/^[a-zA-Z][a-zA-Z0-9]{0,31}$/.test(key)) wrong("Every preference needs a key made of letters and numbers");
            else if (keys.has(key)) wrong(`Two preferences share the key "${key}"`);
            keys.add(key);
            text(p, "title", "preference title", 60);
            if (!rules.preferenceTypes.includes(type)) { wrong(`preference "${key}" needs a type: ${rules.preferenceTypes.join(", ")}`); continue }
            const fits = def === undefined || (type === "toggle" ? typeof def === "boolean" : type === "number" ? typeof def === "number"
                       : type === "color" ? str(def).length === 7 && matches("colorPattern", def) : typeof def === "string");
            if (!fits) wrong(`the default of preference "${key}" doesn't fit its type`);
            if (type === "choice") {
                const options = list(p.options).map(object);
                if (!options.length || !options.every(o => str(o.value) && str(o.title))) wrong(`choice "${key}" needs options, each with a value and a title`);
                else if (def !== undefined && !options.some(o => o.value === def)) wrong(`the default of choice "${key}" isn't one of its options`);
            }
        }
    }

    // ---- code
    const declared = list(m.permissions).map(str), names = new Set(declared.map(p => p.split(":")[0]));
    for (const p of code) {
        const raw = fs.readFileSync(path.join(dir, p), "utf8"), source = withoutComments(raw);
        const lineAt = at => source.slice(0, at).split("\n").length;
        imports(p, source);
        for (const rule of rules.code) {
            if (rule.permission && names.has(rule.permission)) continue;
            const found = new RegExp(rule.pattern).exec(source);
            if (found) note(rule.level === "error", rule.message, p, lineAt(found.index));
        }
        if (names.has("network") && !declared.includes("network:*"))
            for (const found of source.matchAll(/["'`]https?:\/\/([a-zA-Z0-9.-]+)/g)) {
                const host = found[1].toLowerCase();
                if (!declared.includes("network:" + host) && host !== "www.w3.org")
                    note(false, `"${host}" isn't in the permissions. Add network:${host} if this is a request, or use Dock.openLink if it's a link`, p, lineAt(found.index));
            }
    }
    // Imports can only stand at the top of a file, so read that part exactly instead of searching the text.
    function imports(p, source) {
        const lines = source.split("\n");
        for (let n = 0; n < lines.length; n++)
            for (const piece of lines[n].split(";")) {
                const s = piece.trim();
                if (!s || s.startsWith("pragma") || s.startsWith(".pragma")) continue;
                const found = /^\.?import\s+("([^"]*)"|([A-Za-z0-9_.]+))/.exec(s);
                if (!found) {
                    if (p.endsWith(".js") && s.startsWith("import")) note(true, "Use a plain .js file with .import, not JavaScript modules", p, n + 1);
                    return;   // the rest is code
                }
                const [, , local, module] = found;
                if (module) {
                    if (!rules.imports.includes(module)) note(true, `${module} can't be imported. Allowed: ${rules.imports.join(", ")}`, p, n + 1);
                } else {
                    const target = path.posix.join(path.posix.dirname(p), local ?? "");
                    if (local.includes(":") || local.startsWith("/") || target.startsWith("..")) note(true, "Imports must stay inside the extension's folder", p, n + 1);
                    else if (!fs.existsSync(path.join(dir, target))) note(true, "This import doesn't exist: " + local, p, n + 1);
                }
            }
    }
    // A qmldir may name types in the folder, nothing else: other lines can load native code.
    for (const p of qmldirs)
        fs.readFileSync(path.join(dir, p), "utf8").split("\n").forEach((l, n) => {
            const s = l.split("#")[0].trim();
            if (s && !/^(singleton\s+)?[A-Z][A-Za-z0-9_]*(\s+[0-9]+\.[0-9]+)?\s+[A-Za-z0-9_-]+\.(qml|js)$/.test(s))
                note(true, "qmldir can only list types from this folder, like: singleton Store Store.qml", p, n + 1);
        });
    return { manifest: m, notes };
}

export const describe = n => (n.file ? n.file + (n.line ? ":" + n.line : "") + ": " : "") + n.text;

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const all = path.join(here, "../extensions");
    const dirs = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync(all).map(d => path.join(all, d));
    let failed = 0;
    for (const dir of dirs) {
        const { notes, manifest } = check(dir), errors = notes.filter(n => n.error).length;
        failed += errors > 0;
        console.log(`${errors ? "✗" : "✓"} ${manifest.id ?? dir}`);
        for (const n of notes) console.log(`  ${n.error ? "must fix" : "advice  "}  ${describe(n)}`);
    }
    process.exit(failed ? 1 : 0);
}
