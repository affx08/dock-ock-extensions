#!/usr/bin/env node
// Builds everything the marketplace serves, into dist/:
//   index.json                     what the app reads
//   packages/<id>-<version>.dockext  what it installs
//   files/<id>/…                   icons and screenshots
//   everything else                the website, see site.mjs
// Needs Qt's qsb tool for docks with a shader. Set QSB to its path if it isn't found.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { check, describe } from "./check.mjs";
import { buildSite } from "./site.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const at = (...p) => path.join(root, ...p);
const dist = process.env.DIST || at("dist");
const site = JSON.parse(fs.readFileSync(at("site/site.json"), "utf8"));
const read = p => fs.readFileSync(p, "utf8");
const write = (p, data) => { fs.mkdirSync(path.dirname(path.join(dist, p)), { recursive: true }); fs.writeFileSync(path.join(dist, p), data) };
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
const pages = buildSite({ at, dist, read, write, zip, filesIn, extensions, site });
write("rules.json", read(at("rules.json")));
console.log(`${extensions.length} extensions, ${pages} pages → ${path.relative(process.cwd(), dist) || "."}`);
